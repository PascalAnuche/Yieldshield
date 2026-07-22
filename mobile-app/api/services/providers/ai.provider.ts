/**
 * AI diagnosis provider. All calls use the server-side key (never exposed to clients). The AI
 * response is validated before it is trusted; malformed responses are handled gracefully
 * (.agent/rules/security.md). User text is sanitised by the shared validation layer before it
 * reaches here.
 */

import { z } from 'zod';

import { RecommendationType } from '@shared/constants/ENUMS';
import type { AiResult, Recommendation } from '@shared/types/diagnosis.types';

import { loadConfig } from '../../config/env';
import { AppError } from '../../utils/AppError';
import { logger } from '../../utils/logger';

export interface AiAnalysisInput {
  readonly category: string;
  readonly speciesOrVariety?: string;
  readonly age?: string;
  readonly symptomsText?: string;
  readonly language: string;
  readonly imageUrls: readonly string[];
}

export interface AiAnalysisOutput {
  readonly aiResult: AiResult;
  readonly recommendations: readonly Recommendation[];
}

const aiResponseSchema = z.object({
  top_diagnosis: z.object({
    name: z.string(),
    local_name: z.string().nullable().default(null),
    confidence_score: z.number().min(0).max(1),
    confidence_label: z.string(),
    description: z.string(),
  }),
  alternatives: z
    .array(z.object({ name: z.string(), confidence_score: z.number().min(0).max(1) }))
    .default([]),
  recommendations: z
    .array(
      z.object({
        type: z.nativeEnum(RecommendationType),
        step: z.number().int().positive(),
        description: z.string(),
      })
    )
    .default([]),
});

export async function analyzeImages(input: AiAnalysisInput): Promise<AiAnalysisOutput> {
  const config = loadConfig();

  // Development/staging without a real AI service configured: use the built-in deterministic
  // analyzer so the whole pipeline can be exercised. A real key (not `dev-*`) always takes the
  // network path, and production never uses the built-in analyzer.
  if (config.NODE_ENV !== 'production' && config.AI_SERVICE_API_KEY.startsWith('dev-')) {
    const { devAnalyze } = await import('./ai.dev');
    return devAnalyze(input);
  }

  let raw: unknown;
  try {
    const response = await fetch(`${config.AI_SERVICE_URL}/analyze`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.AI_SERVICE_API_KEY}`,
      },
      body: JSON.stringify(input),
    });

    if (!response.ok) {
      logger.warn({ event: 'ai_service_non_ok', status: response.status });
      throw AppError.aiUnavailable();
    }
    raw = await response.json();
  } catch (error) {
    if (error instanceof AppError) throw error;
    logger.warn({ event: 'ai_service_unreachable' });
    throw AppError.aiUnavailable();
  }

  const parsed = aiResponseSchema.safeParse(raw);
  if (!parsed.success) {
    logger.error({ event: 'ai_response_malformed' });
    throw AppError.aiUnavailable('We could not read the diagnosis result. Please try again.');
  }

  const { recommendations, ...aiResult } = parsed.data;
  return { aiResult, recommendations };
}
