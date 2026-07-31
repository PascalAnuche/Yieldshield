/**
 * Head-to-head AI provider benchmark.
 *
 * Runs the same labelled photographs through each configured provider with an identical prompt
 * and schema, then reports accuracy, confidence calibration, latency, and cost. This is how the
 * model gets chosen on evidence rather than on marketing.
 *
 *   npm run bench:ai -- --cases bench/cases.json --providers anthropic,google,openai
 *
 * cases.json shape (paths are relative to the file):
 *   [
 *     { "image": "maize-blight-1.jpg", "category": "crop", "species": "Maize",
 *       "expected": ["Northern Leaf Blight", "Exserohilum turcicum"],
 *       "symptoms": "grey lesions on lower leaves" }
 *   ]
 *
 * `expected` lists acceptable names (synonyms welcome); a case counts correct when the top
 * diagnosis matches any of them. Set "expected": [] for a healthy subject.
 */

import { readFileSync } from 'node:fs';
import { basename, dirname, resolve } from 'node:path';

import { resolveProvider } from '../services/providers/ai.provider';
import type { AiImage } from '../services/providers/ai/types';

interface BenchCase {
  readonly image: string;
  readonly category: string;
  readonly species?: string;
  readonly symptoms?: string;
  readonly expected: readonly string[];
}

/** Published rates, USD per 1M tokens, for a rough cost-per-diagnosis estimate. */
const RATES: Readonly<Record<string, { input: number; output: number }>> = {
  'claude-opus-5': { input: 5, output: 25 },
  'claude-sonnet-5': { input: 3, output: 15 },
  'claude-haiku-4-5': { input: 1, output: 5 },
  'gpt-5.6-terra': { input: 2.5, output: 15 },
  'gpt-5.6-sol': { input: 5, output: 30 },
  'gemini-3.1-pro': { input: 2, output: 12 },
  'gemini-3.6-flash': { input: 1.5, output: 7.5 },
};

function mimeFor(file: string): string {
  const lower = file.toLowerCase();
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.webp')) return 'image/webp';
  return 'image/jpeg';
}

/** Loose match: case- and punctuation-insensitive containment either way. */
function matches(actual: string, expected: readonly string[]): boolean {
  const norm = (value: string) => value.toLowerCase().replace(/[^a-z0-9 ]/g, '').trim();
  const a = norm(actual);
  return expected.some((candidate) => {
    const e = norm(candidate);
    return a.includes(e) || e.includes(a);
  });
}

function arg(name: string, fallback?: string): string | undefined {
  const index = process.argv.indexOf(`--${name}`);
  return index !== -1 ? process.argv[index + 1] : fallback;
}

interface Row {
  provider: string;
  model: string;
  correct: number;
  total: number;
  errors: number;
  latencyMs: number[];
  confidenceWhenRight: number[];
  confidenceWhenWrong: number[];
}

async function main(): Promise<void> {
  const casesPath = resolve(arg('cases', 'bench/cases.json')!);
  const providerNames = (arg('providers', 'anthropic')!).split(',').map((p) => p.trim());
  const modelOverride = arg('model');

  const cases = JSON.parse(readFileSync(casesPath, 'utf8')) as BenchCase[];
  const caseDir = dirname(casesPath);
  console.log(`${cases.length} cases × ${providerNames.length} provider(s)\n`);

  const rows: Row[] = [];

  for (const name of providerNames) {
    const provider = resolveProvider({
      provider: name as 'anthropic' | 'openai' | 'google',
      model: modelOverride,
    });
    if (!provider) {
      console.log(`skipping ${name}: no provider resolved`);
      continue;
    }

    const row: Row = {
      provider: provider.name,
      model: provider.model,
      correct: 0,
      total: 0,
      errors: 0,
      latencyMs: [],
      confidenceWhenRight: [],
      confidenceWhenWrong: [],
    };

    console.log(`── ${provider.name} (${provider.model}) ──`);
    for (const testCase of cases) {
      const buffer = readFileSync(resolve(caseDir, testCase.image));
      const images: AiImage[] = [
        { base64: buffer.toString('base64'), mimeType: mimeFor(testCase.image) },
      ];

      const started = Date.now();
      try {
        const result = await provider.diagnose(
          {
            category: testCase.category,
            speciesOrVariety: testCase.species,
            symptomsText: testCase.symptoms,
            language: 'en',
            imageUrls: [testCase.image],
          },
          images
        );
        const elapsed = Date.now() - started;
        row.latencyMs.push(elapsed);
        row.total += 1;

        const top = result.top_diagnosis;
        const ok = testCase.expected.length === 0
          ? top.confidence_score < 0.5
          : matches(top.name, testCase.expected);
        if (ok) {
          row.correct += 1;
          row.confidenceWhenRight.push(top.confidence_score);
        } else {
          row.confidenceWhenWrong.push(top.confidence_score);
        }

        console.log(
          `  ${ok ? 'HIT ' : 'MISS'} ${basename(testCase.image).padEnd(28)} ` +
            `${top.name.slice(0, 34).padEnd(34)} ${(top.confidence_score * 100).toFixed(0)}%  ${elapsed}ms`
        );
      } catch (error) {
        row.errors += 1;
        row.total += 1;
        console.log(
          `  ERR  ${basename(testCase.image).padEnd(28)} ${
            error instanceof Error ? error.message.slice(0, 60) : 'unknown'
          }`
        );
      }
    }
    rows.push(row);
    console.log('');
  }

  const mean = (values: readonly number[]): number =>
    values.length === 0 ? 0 : values.reduce((sum, v) => sum + v, 0) / values.length;

  console.log('=== SUMMARY ===');
  console.log(
    'provider/model'.padEnd(34) +
      'accuracy'.padEnd(12) +
      'conf✓'.padEnd(8) +
      'conf✗'.padEnd(8) +
      'p50 ms'.padEnd(9) +
      'est $/1k'
  );
  for (const row of rows) {
    const accuracy = row.total === 0 ? 0 : (row.correct / row.total) * 100;
    const sorted = [...row.latencyMs].sort((a, b) => a - b);
    const p50 = sorted[Math.floor(sorted.length / 2)] ?? 0;
    const rate = RATES[row.model];
    // ~3,200 input tokens (prompt + one image) and ~800 output tokens per diagnosis.
    const per1k = rate ? ((3200 * rate.input + 800 * rate.output) / 1_000_000) * 1000 : NaN;

    console.log(
      `${row.provider}/${row.model}`.slice(0, 33).padEnd(34) +
        `${accuracy.toFixed(0)}% (${row.correct}/${row.total})`.padEnd(12) +
        `${(mean(row.confidenceWhenRight) * 100).toFixed(0)}%`.padEnd(8) +
        `${(mean(row.confidenceWhenWrong) * 100).toFixed(0)}%`.padEnd(8) +
        `${p50}`.padEnd(9) +
        (Number.isNaN(per1k) ? 'n/a' : `$${per1k.toFixed(2)}`)
    );
    if (row.errors > 0) console.log(`  (${row.errors} request error(s))`);
  }

  console.log(
    '\nconf✓ / conf✗ = mean confidence when right vs wrong. A well-calibrated model scores' +
      '\nnoticeably lower when it is wrong — that gap is what makes the expert-referral safety' +
      '\nnet work, so weigh it alongside raw accuracy.'
  );
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
