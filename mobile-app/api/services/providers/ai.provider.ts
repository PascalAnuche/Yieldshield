/**
 * AI provider dispatcher. All calls use the server-side key (never exposed to clients). The AI
 * response is validated before it is trusted; malformed responses are handled gracefully
 * (.agent/rules/security.md). User text is sanitised by the shared validation layer before it
 * reaches here.
 *
 * The concrete backend (Claude / GPT / Gemini) is chosen by AI_PROVIDER so the model can be
 * swapped — or benchmarked head-to-head — without touching calling code. Every provider is given
 * the same prompt and the same response schema, so a comparison changes one variable only.
 */

import type { AiResult, Recommendation } from '@shared/types/diagnosis.types';

import { loadConfig } from '../../config/env';
import { AppError } from '../../utils/AppError';
import { logger } from '../../utils/logger';
import { createAnthropicProvider } from './ai/anthropic';
import { createGoogleProvider } from './ai/google';
import { createOpenAiProvider } from './ai/openai';
import type { AiImage, AiProvider, ChatInput } from './ai/types';

export type { AiImage, ChatInput } from './ai/types';

export interface AiAnalysisInput {
  readonly category: string;
  readonly speciesOrVariety?: string;
  readonly age?: string;
  readonly symptomsText?: string;
  readonly language: string;
  /** Signed URLs of the stored images — used for context (count) and audit, not for fetching. */
  readonly imageUrls: readonly string[];
}

export interface AiAnalysisOutput {
  readonly aiResult: AiResult;
  readonly recommendations: readonly Recommendation[];
}

/** Sensible default model per provider; override with AI_MODEL. */
const DEFAULT_MODELS = {
  anthropic: 'claude-opus-5',
  openai: 'gpt-5.6-terra',
  google: 'gemini-3.1-pro',
} as const;

type RealProvider = keyof typeof DEFAULT_MODELS;

const KEY_BY_PROVIDER: Record<RealProvider, keyof ReturnType<typeof loadConfig>> = {
  anthropic: 'ANTHROPIC_API_KEY',
  openai: 'OPENAI_API_KEY',
  google: 'GOOGLE_API_KEY',
};

/**
 * Build the configured provider, or null when running on the offline dev analyzer.
 * Exported so the benchmark script can construct providers directly.
 */
export function resolveProvider(overrides?: {
  provider?: RealProvider;
  model?: string;
}): AiProvider | null {
  const config = loadConfig();
  const selected = overrides?.provider ?? config.AI_PROVIDER;
  if (selected === 'dev') return null;

  const provider = selected as RealProvider;
  const apiKey = config[KEY_BY_PROVIDER[provider]] as string | undefined;
  if (!apiKey) {
    throw new Error(
      `AI_PROVIDER is "${provider}" but ${KEY_BY_PROVIDER[provider]} is not set. Add the key or set AI_PROVIDER=dev.`
    );
  }

  const model = overrides?.model ?? config.AI_MODEL ?? DEFAULT_MODELS[provider];
  switch (provider) {
    case 'anthropic':
      return createAnthropicProvider({ apiKey, model });
    case 'openai':
      return createOpenAiProvider({ apiKey, model });
    case 'google':
      return createGoogleProvider({ apiKey, model });
  }
}

/** Diagnose from photographs. `images` carries the bytes; storage stays an implementation detail. */
export async function analyzeImages(
  input: AiAnalysisInput,
  images: readonly AiImage[] = []
): Promise<AiAnalysisOutput> {
  const provider = resolveProvider();

  // No provider configured (or explicitly `dev`): use the built-in deterministic analyzer so the
  // whole pipeline stays exercisable offline. Never reached in production once a key is set.
  if (!provider || images.length === 0) {
    const { devAnalyze } = await import('./ai.dev');
    return devAnalyze(input);
  }

  try {
    const parsed = await provider.diagnose(input, images);
    const { recommendations, ...aiResult } = parsed;
    logger.info({
      event: 'ai_diagnosis_ok',
      provider: provider.name,
      model: provider.model,
      confidence: aiResult.top_diagnosis.confidence_score,
    });
    return { aiResult, recommendations };
  } catch (error) {
    logger.warn({
      event: 'ai_diagnosis_failed',
      provider: provider.name,
      model: provider.model,
      reason: error instanceof Error ? error.message.slice(0, 200) : 'unknown',
    });
    throw AppError.aiUnavailable('We could not read the diagnosis result. Please try again.');
  }
}

/** Answer a farming question. Falls back to a canned reply when no provider is configured. */
export async function answerChat(input: ChatInput): Promise<string> {
  const provider = resolveProvider();
  if (!provider) {
    const { devChat } = await import('./ai.dev');
    return devChat(input);
  }

  try {
    return await provider.chat(input);
  } catch (error) {
    logger.warn({
      event: 'ai_chat_failed',
      provider: provider.name,
      reason: error instanceof Error ? error.message.slice(0, 200) : 'unknown',
    });
    throw AppError.aiUnavailable('The assistant is unavailable right now. Please try again.');
  }
}
