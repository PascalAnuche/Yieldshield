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
import { estimateCostUsd, MODEL_RATES } from '../services/providers/ai/pricing';
import type { AiImage } from '../services/providers/ai/types';

interface BenchCase {
  readonly image: string;
  readonly category: string;
  readonly species?: string;
  readonly symptoms?: string;
  readonly expected: readonly string[];
}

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
  /** Measured from provider-reported usage, so cost is observed rather than assumed. */
  inputTokens: number;
  outputTokens: number;
  costUsd: number;
  /** Requests whose usage the provider reported, so partial data is never presented as complete. */
  measured: number;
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
      inputTokens: 0,
      outputTokens: 0,
      costUsd: 0,
      measured: 0,
    };

    console.log(`── ${provider.name} (${provider.model}) ──`);
    for (const testCase of cases) {
      const buffer = readFileSync(resolve(caseDir, testCase.image));
      const images: AiImage[] = [
        { base64: buffer.toString('base64'), mimeType: mimeFor(testCase.image) },
      ];

      const started = Date.now();
      try {
        const { response, usage } = await provider.diagnose(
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

        if (usage) {
          row.measured += 1;
          row.inputTokens += usage.inputTokens;
          row.outputTokens += usage.outputTokens;
          row.costUsd += estimateCostUsd(provider.model, usage) ?? 0;
        }

        const top = response.top_diagnosis;
        const ok = testCase.expected.length === 0
          ? top.confidence_score < 0.5
          : matches(top.name, testCase.expected);
        if (ok) {
          row.correct += 1;
          row.confidenceWhenRight.push(top.confidence_score);
        } else {
          row.confidenceWhenWrong.push(top.confidence_score);
        }

        const tokens = usage ? ` ${usage.inputTokens}in/${usage.outputTokens}out` : '';
        console.log(
          `  ${ok ? 'HIT ' : 'MISS'} ${basename(testCase.image).padEnd(28)} ` +
            `${top.name.slice(0, 34).padEnd(34)} ${(top.confidence_score * 100).toFixed(0)}%  ${elapsed}ms${tokens}`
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
    'provider/model'.padEnd(30) +
      'accuracy'.padEnd(12) +
      'conf✓'.padEnd(7) +
      'conf✗'.padEnd(7) +
      'p50 ms'.padEnd(8) +
      'tokens in/out'.padEnd(15) +
      '$/1k diagnoses'
  );
  for (const row of rows) {
    const accuracy = row.total === 0 ? 0 : (row.correct / row.total) * 100;
    const sorted = [...row.latencyMs].sort((a, b) => a - b);
    const p50 = sorted[Math.floor(sorted.length / 2)] ?? 0;

    // Measured, not assumed: mean observed cost per request, projected to 1,000 diagnoses.
    const priced = row.measured > 0 && MODEL_RATES[row.model] !== undefined;
    const per1k = priced ? (row.costUsd / row.measured) * 1000 : NaN;
    const tokens =
      row.measured > 0
        ? `${Math.round(row.inputTokens / row.measured)}/${Math.round(row.outputTokens / row.measured)}`
        : 'not reported';

    console.log(
      `${row.provider}/${row.model}`.slice(0, 29).padEnd(30) +
        `${accuracy.toFixed(0)}% (${row.correct}/${row.total})`.padEnd(12) +
        `${(mean(row.confidenceWhenRight) * 100).toFixed(0)}%`.padEnd(7) +
        `${(mean(row.confidenceWhenWrong) * 100).toFixed(0)}%`.padEnd(7) +
        `${p50}`.padEnd(8) +
        tokens.padEnd(15) +
        (Number.isNaN(per1k) ? 'n/a' : `$${per1k.toFixed(2)}`)
    );
    if (row.errors > 0) console.log(`  (${row.errors} request error(s))`);
    if (row.measured > 0 && row.measured < row.total) {
      console.log(`  (usage reported on ${row.measured}/${row.total} requests)`);
    }
    if (row.measured > 0 && !priced) {
      console.log(`  (no list price on file for ${row.model} — tokens measured, cost not computed)`);
    }
  }

  console.log(
    '\nconf✓ / conf✗ = mean confidence when right vs wrong. A well-calibrated model scores' +
      '\nnoticeably lower when it is wrong — that gap is what makes the expert-referral safety' +
      '\nnet work, so weigh it alongside raw accuracy.' +
      '\n\nTokens are measured from each provider\'s usage report; cost applies the list prices in' +
      '\nservices/providers/ai/pricing.ts. Since images dominate input tokens, this figure only' +
      '\nreflects real spend if the benchmark photos match what your users actually upload.'
  );
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
