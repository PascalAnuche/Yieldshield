/**
 * Model list prices and cost arithmetic, shared by the runtime cost log and the benchmark so both
 * report the same number.
 *
 * These are published list prices in USD per 1,000,000 tokens, correct when written — providers
 * change them. `AI_SETUP.md` explains how to sanity-check the figures. An unknown model yields
 * null rather than a guess: a wrong cost estimate is worse than a missing one.
 */

import type { AiUsage } from './types';

export interface ModelRate {
  readonly input: number;
  readonly output: number;
  /** Multiplier applied to input tokens served from cache. Anthropic reads at 10% of base. */
  readonly cachedInputMultiplier?: number;
}

export const MODEL_RATES: Readonly<Record<string, ModelRate>> = {
  // Anthropic
  'claude-fable-5': { input: 10, output: 50, cachedInputMultiplier: 0.1 },
  'claude-opus-5': { input: 5, output: 25, cachedInputMultiplier: 0.1 },
  'claude-opus-4-8': { input: 5, output: 25, cachedInputMultiplier: 0.1 },
  'claude-opus-4-7': { input: 5, output: 25, cachedInputMultiplier: 0.1 },
  'claude-opus-4-6': { input: 5, output: 25, cachedInputMultiplier: 0.1 },
  'claude-sonnet-5': { input: 3, output: 15, cachedInputMultiplier: 0.1 },
  'claude-sonnet-4-6': { input: 3, output: 15, cachedInputMultiplier: 0.1 },
  'claude-haiku-4-5': { input: 1, output: 5, cachedInputMultiplier: 0.1 },
  // OpenAI
  'gpt-5.6-terra': { input: 2.5, output: 15 },
  'gpt-5.6-sol': { input: 5, output: 30 },
  // Google
  'gemini-3.1-pro': { input: 2, output: 12 },
  'gemini-3.6-flash': { input: 1.5, output: 7.5 },
};

/** USD for one request, or null when the model's price isn't known to us. */
export function estimateCostUsd(model: string, usage: AiUsage): number | null {
  const rate = MODEL_RATES[model];
  if (!rate) return null;

  const cached = usage.cachedInputTokens ?? 0;
  const fresh = Math.max(0, usage.inputTokens - cached);
  const cachedRate = rate.input * (rate.cachedInputMultiplier ?? 1);

  return (fresh * rate.input + cached * cachedRate + usage.outputTokens * rate.output) / 1_000_000;
}

/** Formats a per-request cost for logs and reports, keeping sub-cent amounts legible. */
export function formatUsd(amount: number): string {
  if (amount >= 1) return `$${amount.toFixed(2)}`;
  if (amount >= 0.01) return `$${amount.toFixed(3)}`;
  return `$${amount.toFixed(5)}`;
}
