/**
 * Chat service. Forwards sanitised user questions to the AI assistant with optional diagnosis
 * context, in the user's language. AI inputs are validated by the shared schema before reaching
 * here; the server-side AI key is never exposed (.agent/rules/security.md).
 */

import { z } from 'zod';

import { Language } from '@shared/constants/ENUMS';
import type { PaginationMeta } from '@shared/types/api.types';
import type { ChatMessageInput } from '@shared/validation/user.validation';

import { loadConfig } from '../config/env';
import { db } from '../db/knex';
import { TABLES, type ChatMessageRow, type DiagnosisRow, type UserRow } from '../models/tables';
import { AppError } from '../utils/AppError';
import { logger } from '../utils/logger';

export interface ChatReply {
  readonly message_id: string;
  readonly response: string;
  readonly sources_consulted: readonly string[];
  readonly follow_up_suggestions: readonly string[];
}

const replySchema = z.object({
  message_id: z.string(),
  response: z.string(),
  sources_consulted: z.array(z.string()).default([]),
  follow_up_suggestions: z.array(z.string()).default([]),
});

export const chatService = {
  async sendMessage(userId: string, input: ChatMessageInput): Promise<ChatReply> {
    const config = loadConfig();
    const user = await db<UserRow>(TABLES.USERS).where({ id: userId }).first();
    const language = user?.language ?? Language.EN;

    let diagnosisContext: DiagnosisRow | null = null;
    if (input.diagnosis_id) {
      diagnosisContext =
        (await db<DiagnosisRow>(TABLES.DIAGNOSES)
          .where({ id: input.diagnosis_id, user_id: userId })
          .first()) ?? null;
    }

    let raw: unknown;
    try {
      const response = await fetch(`${config.AI_SERVICE_URL}/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${config.AI_SERVICE_API_KEY}`,
        },
        body: JSON.stringify({
          message: input.message,
          language,
          diagnosis_context: diagnosisContext
            ? { category: diagnosisContext.category, ai_result: diagnosisContext.ai_result }
            : null,
        }),
      });
      if (!response.ok) throw AppError.aiUnavailable();
      raw = await response.json();
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.warn({ event: 'chat_service_unreachable' });
      throw AppError.aiUnavailable('The assistant is unavailable right now. Please try again.');
    }

    const parsed = replySchema.safeParse(raw);
    if (!parsed.success) {
      logger.error({ event: 'chat_response_malformed' });
      throw AppError.aiUnavailable('We could not read the assistant reply. Please try again.');
    }

    // Persist both turns for premium history.
    await db(TABLES.CHAT_MESSAGES).insert([
      { user_id: userId, diagnosis_id: input.diagnosis_id ?? null, role: 'user', message: input.message },
      { user_id: userId, diagnosis_id: input.diagnosis_id ?? null, role: 'assistant', message: parsed.data.response },
    ]);

    return parsed.data;
  },

  async getHistory(
    userId: string,
    page: number,
    perPage: number
  ): Promise<{ data: ChatMessageRow[]; meta: PaginationMeta }> {
    const base = db<ChatMessageRow>(TABLES.CHAT_MESSAGES).where({ user_id: userId });
    const [{ count }] = await base.clone().count<{ count: string }[]>('* as count');
    const total = Number(count);

    const rows = await base
      .clone()
      .orderBy('created_at', 'desc')
      .limit(perPage)
      .offset((page - 1) * perPage);

    return {
      data: rows,
      meta: { page, per_page: perPage, total, total_pages: Math.max(1, Math.ceil(total / perPage)) },
    };
  },
};
