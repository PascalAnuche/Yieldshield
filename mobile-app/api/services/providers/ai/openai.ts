/**
 * OpenAI (GPT) adapter. Uses Chat Completions with a JSON-schema response format so the reply
 * validates against the shared schema without post-processing.
 */

import { aiResponseSchema, AI_JSON_SCHEMA, buildUserPrompt, SYSTEM_PROMPT, type AiResponse } from './prompt';
import { parseJsonLoose, type AiImage, type AiProvider, type ChatInput } from './types';
import type { AiAnalysisInput } from '../ai.provider';

const API_URL = 'https://api.openai.com/v1/chat/completions';

interface OpenAiConfig {
  readonly apiKey: string;
  readonly model: string;
}

async function callChat(config: OpenAiConfig, body: Record<string, unknown>): Promise<string> {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw new Error(`OpenAI ${response.status}: ${detail.slice(0, 300)}`);
  }

  const json = (await response.json()) as {
    choices?: readonly { message?: { content?: string | null }; finish_reason?: string }[];
  };

  const choice = json.choices?.[0];
  const text = choice?.message?.content;
  if (!text) throw new Error('OpenAI returned no message content');
  return text;
}

export function createOpenAiProvider(config: OpenAiConfig): AiProvider {
  return {
    name: 'openai',
    model: config.model,

    async diagnose(input: AiAnalysisInput, images: readonly AiImage[]): Promise<AiResponse> {
      const content = [
        ...images.map((image) => ({
          type: 'image_url',
          image_url: { url: `data:${image.mimeType};base64,${image.base64}` },
        })),
        { type: 'text', text: buildUserPrompt(input) },
      ];

      const text = await callChat(config, {
        model: config.model,
        max_completion_tokens: 4096,
        response_format: {
          type: 'json_schema',
          json_schema: { name: 'diagnosis', strict: true, schema: AI_JSON_SCHEMA },
        },
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content },
        ],
      });

      return aiResponseSchema.parse(parseJsonLoose(text));
    },

    async chat(input: ChatInput): Promise<string> {
      const system = [
        SYSTEM_PROMPT.split('\nRespond with JSON')[0],
        '\nYou are now answering a follow-up question in conversation. Reply in plain prose — no JSON.',
        'Be brief and practical: a farmer is reading this on a phone. Two short paragraphs at most.',
        input.diagnosisContext ? `\nThis conversation is about: ${input.diagnosisContext}` : '',
      ].join('\n');

      return callChat(config, {
        model: config.model,
        max_completion_tokens: 1024,
        messages: [
          { role: 'system', content: system },
          ...input.history.map((turn) => ({ role: turn.role, content: turn.text })),
          { role: 'user', content: input.message },
        ],
      });
    },
  };
}
