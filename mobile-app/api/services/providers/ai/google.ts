/**
 * Google (Gemini) adapter. Uses generateContent with a response schema so the reply validates
 * against the shared contract without post-processing.
 *
 * Gemini's schema dialect is a subset of JSON Schema: it rejects `additionalProperties` and
 * union types like ["string","null"], so the shared schema is translated below rather than
 * passed through.
 */

import { aiResponseSchema, buildUserPrompt, SYSTEM_PROMPT, type AiResponse } from './prompt';
import {
  parseJsonLoose,
  type AiImage,
  type AiProvider,
  type AiUsage,
  type ChatInput,
  type ChatResult,
  type DiagnoseResult,
} from './types';
import type { AiAnalysisInput } from '../ai.provider';

const API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

/** Upper bound for one provider call when the caller sets none. */
const DEFAULT_TIMEOUT_MS = 60000;

interface GoogleConfig {
  readonly apiKey: string;
  readonly model: string;
  /** Abort the HTTP call after this long, so a stalled provider can be retried. */
  readonly timeoutMs?: number;
}

/** The shared contract in Gemini's schema dialect (no additionalProperties, no union types). */
const GEMINI_SCHEMA = {
  type: 'OBJECT',
  properties: {
    top_diagnosis: {
      type: 'OBJECT',
      properties: {
        name: { type: 'STRING' },
        local_name: { type: 'STRING', nullable: true },
        confidence_score: { type: 'NUMBER' },
        confidence_label: { type: 'STRING', enum: ['high', 'moderate', 'low'] },
        description: { type: 'STRING' },
      },
      required: ['name', 'confidence_score', 'confidence_label', 'description'],
    },
    alternatives: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: { name: { type: 'STRING' }, confidence_score: { type: 'NUMBER' } },
        required: ['name', 'confidence_score'],
      },
    },
    recommendations: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          type: { type: 'STRING', enum: ['treatment', 'prevention'] },
          step: { type: 'INTEGER' },
          description: { type: 'STRING' },
        },
        required: ['type', 'step', 'description'],
      },
    },
  },
  required: ['top_diagnosis', 'alternatives', 'recommendations'],
} as const;

interface GeminiPart {
  readonly text?: string;
}

interface Reply {
  readonly text: string;
  readonly usage?: AiUsage;
}

async function callGenerate(
  config: GoogleConfig,
  body: Record<string, unknown>
): Promise<Reply> {
  const response = await fetch(`${API_BASE}/${config.model}:generateContent`, {
    signal: AbortSignal.timeout(config.timeoutMs ?? DEFAULT_TIMEOUT_MS),
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': config.apiKey,
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw new Error(`Gemini ${response.status}: ${detail.slice(0, 300)}`);
  }

  const json = (await response.json()) as {
    candidates?: readonly {
      content?: { parts?: readonly GeminiPart[] };
      finishReason?: string;
    }[];
    usageMetadata?: {
      promptTokenCount?: number;
      candidatesTokenCount?: number;
      cachedContentTokenCount?: number;
    };
  };

  const candidate = json.candidates?.[0];
  // Gemini reports safety blocks via finishReason rather than an error status.
  if (candidate?.finishReason === 'SAFETY' || candidate?.finishReason === 'PROHIBITED_CONTENT') {
    throw new Error('Gemini declined this request');
  }

  const text = (candidate?.content?.parts ?? [])
    .map((part) => part.text ?? '')
    .join('');

  if (!text) throw new Error('Gemini returned no text content');

  const usage = json.usageMetadata
    ? {
        inputTokens: json.usageMetadata.promptTokenCount ?? 0,
        outputTokens: json.usageMetadata.candidatesTokenCount ?? 0,
        cachedInputTokens: json.usageMetadata.cachedContentTokenCount,
      }
    : undefined;

  return { text, usage };
}

export function createGoogleProvider(config: GoogleConfig): AiProvider {
  return {
    name: 'google',
    model: config.model,

    async diagnose(input: AiAnalysisInput, images: readonly AiImage[]): Promise<DiagnoseResult> {
      const parts = [
        ...images.map((image) => ({
          inline_data: { mime_type: image.mimeType, data: image.base64 },
        })),
        { text: buildUserPrompt(input) },
      ];

      const reply = await callGenerate(config, {
        systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents: [{ role: 'user', parts }],
        generationConfig: {
          maxOutputTokens: 4096,
          responseMimeType: 'application/json',
          responseSchema: GEMINI_SCHEMA,
        },
      });

      const response: AiResponse = aiResponseSchema.parse(parseJsonLoose(reply.text));
      return { response, usage: reply.usage };
    },

    async chat(input: ChatInput): Promise<ChatResult> {
      const system = [
        SYSTEM_PROMPT.split('\nRespond with JSON')[0],
        '\nYou are now answering a follow-up question in conversation. Reply in plain prose — no JSON.',
        'Be brief and practical: a farmer is reading this on a phone. Two short paragraphs at most.',
        input.diagnosisContext ? `\nThis conversation is about: ${input.diagnosisContext}` : '',
      ].join('\n');

      return callGenerate(config, {
        systemInstruction: { parts: [{ text: system }] },
        contents: [
          // Gemini names the assistant role "model".
          ...input.history.map((turn) => ({
            role: turn.role === 'assistant' ? 'model' : 'user',
            parts: [{ text: turn.text }],
          })),
          { role: 'user', parts: [{ text: input.message }] },
        ],
        generationConfig: { maxOutputTokens: 1024 },
      });
    },
  };
}
