/**
 * Anthropic (Claude) adapter. Uses the Messages API with structured JSON output so the response
 * validates against the shared schema without post-processing.
 *
 * Model ids come from config so a benchmark can sweep tiers (opus / sonnet / haiku) without a
 * code change. The API key is server-side only and never reaches a client.
 */

import { aiResponseSchema, AI_JSON_SCHEMA, buildUserPrompt, SYSTEM_PROMPT, type AiResponse } from './prompt';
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

const API_URL = 'https://api.anthropic.com/v1/messages';
const API_VERSION = '2023-06-01';

/** Upper bound for one provider call when the caller sets none. */
const DEFAULT_TIMEOUT_MS = 60000;

interface AnthropicConfig {
  readonly apiKey: string;
  readonly model: string;
  /** Abort the HTTP call after this long, so a stalled provider can be retried. */
  readonly timeoutMs?: number;
}

interface ContentBlock {
  readonly type: string;
  readonly text?: string;
}

interface Reply {
  readonly text: string;
  readonly usage?: AiUsage;
}

async function callMessages(
  config: AnthropicConfig,
  body: Record<string, unknown>
): Promise<Reply> {
  const response = await fetch(API_URL, {
    signal: AbortSignal.timeout(config.timeoutMs ?? DEFAULT_TIMEOUT_MS),
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': config.apiKey,
      'anthropic-version': API_VERSION,
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw new Error(`Anthropic ${response.status}: ${detail.slice(0, 300)}`);
  }

  const json = (await response.json()) as {
    content?: readonly ContentBlock[];
    stop_reason?: string;
    usage?: {
      input_tokens?: number;
      output_tokens?: number;
      cache_read_input_tokens?: number;
    };
  };

  // A safety decline arrives as a normal 200 with stop_reason "refusal" and no usable content.
  if (json.stop_reason === 'refusal') {
    throw new Error('Anthropic declined this request');
  }

  const text = (json.content ?? [])
    .filter((block) => block.type === 'text' && typeof block.text === 'string')
    .map((block) => block.text as string)
    .join('');

  if (!text) throw new Error('Anthropic returned no text content');

  const usage = json.usage
    ? {
        inputTokens: json.usage.input_tokens ?? 0,
        outputTokens: json.usage.output_tokens ?? 0,
        cachedInputTokens: json.usage.cache_read_input_tokens,
      }
    : undefined;

  return { text, usage };
}

export function createAnthropicProvider(config: AnthropicConfig): AiProvider {
  return {
    name: 'anthropic',
    model: config.model,

    async diagnose(input: AiAnalysisInput, images: readonly AiImage[]): Promise<DiagnoseResult> {
      const content = [
        ...images.map((image) => ({
          type: 'image',
          source: { type: 'base64', media_type: image.mimeType, data: image.base64 },
        })),
        { type: 'text', text: buildUserPrompt(input) },
      ];

      const reply = await callMessages(config, {
        model: config.model,
        max_tokens: 4096,
        system: SYSTEM_PROMPT,
        // Constrains the reply to the shared schema — no prose, no fenced JSON.
        output_config: { format: { type: 'json_schema', schema: AI_JSON_SCHEMA } },
        messages: [{ role: 'user', content }],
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

      return callMessages(config, {
        model: config.model,
        max_tokens: 1024,
        system,
        messages: [
          ...input.history.map((turn) => ({ role: turn.role, content: turn.text })),
          { role: 'user', content: input.message },
        ],
      });
    },
  };
}
