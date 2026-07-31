/**
 * The provider-neutral contract every AI backend implements. Swapping providers is a config
 * change, not a code change — which is what makes an apples-to-apples benchmark possible.
 */

import type { AiAnalysisInput } from '../ai.provider';
import type { AiResponse } from './prompt';

/** An image to diagnose, already read into memory by the diagnosis service. */
export interface AiImage {
  /** Raw bytes, base64-encoded (no data: prefix). */
  readonly base64: string;
  /** e.g. "image/jpeg" — providers reject unknown types. */
  readonly mimeType: string;
}

export interface ChatInput {
  readonly message: string;
  readonly language: string;
  /** Prior turns, oldest first, so the assistant can follow the thread. */
  readonly history: readonly { readonly role: 'user' | 'assistant'; readonly text: string }[];
  /** Optional diagnosis the question is about. */
  readonly diagnosisContext?: string;
}

/**
 * Tokens actually consumed, as reported by the provider. Measured rather than estimated, because
 * image token counts vary with resolution and are the largest and least predictable part of the
 * bill. Undefined when a provider omits the field.
 */
export interface AiUsage {
  readonly inputTokens: number;
  readonly outputTokens: number;
  /** Portion of inputTokens served from cache, where the provider reports it. */
  readonly cachedInputTokens?: number;
}

export interface DiagnoseResult {
  readonly response: AiResponse;
  readonly usage?: AiUsage;
}

export interface ChatResult {
  readonly text: string;
  readonly usage?: AiUsage;
}

export interface AiProvider {
  /** Identifier used in logs and benchmark output. */
  readonly name: string;
  /** The model id actually being called — recorded so benchmark results are attributable. */
  readonly model: string;
  /** Diagnose a subject from one or more photographs. */
  diagnose(input: AiAnalysisInput, images: readonly AiImage[]): Promise<DiagnoseResult>;
  /** Answer a farming question as the AI agronomist. */
  chat(input: ChatInput): Promise<ChatResult>;
}

/** Extracts the first JSON object from a model response that may be fenced or prose-wrapped. */
export function parseJsonLoose(text: string): unknown {
  const trimmed = text.trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    // Some models wrap JSON in ```json fences or add a sentence before it.
    const start = trimmed.indexOf('{');
    const end = trimmed.lastIndexOf('}');
    if (start === -1 || end <= start) throw new Error('No JSON object in model response');
    return JSON.parse(trimmed.slice(start, end + 1));
  }
}
