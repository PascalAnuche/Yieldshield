/**
 * Chat service. Forwards sanitised user questions to the AI assistant with optional diagnosis
 * context, in the user's language. AI inputs are validated by the shared schema before reaching
 * here; the server-side AI key is never exposed (.agent/rules/security.md).
 */

import { AccessTier, Language } from '@shared/constants/ENUMS';
import type { PaginationMeta } from '@shared/types/api.types';
import type { ChatMessageInput } from '@shared/validation/user.validation';

import { db } from '../db/knex';
import { TABLES, type ChatMessageRow, type DiagnosisRow, type UserRow } from '../models/tables';
import { answerChat } from './providers/ai.provider';
import { usageService } from './usage.service';

export interface ChatReply {
  readonly message_id: string;
  readonly response: string;
  readonly sources_consulted: readonly string[];
  readonly follow_up_suggestions: readonly string[];
}

export const chatService = {
  async sendMessage(userId: string, input: ChatMessageInput): Promise<ChatReply> {
    const user = await db<UserRow>(TABLES.USERS).where({ id: userId }).first();
    const language = user?.language ?? Language.EN;

    // Checked before the provider call, so an over-quota question costs nothing. The stored tier
    // is used rather than the token claim, which would be stale for a user who just upgraded.
    await usageService.assertChatAllowed(userId, user?.tier ?? AccessTier.FREE);

    let diagnosisContext: DiagnosisRow | null = null;
    if (input.diagnosis_id) {
      diagnosisContext =
        (await db<DiagnosisRow>(TABLES.DIAGNOSES)
          .where({ id: input.diagnosis_id, user_id: userId })
          .first()) ?? null;
    }

    // Recent turns for this thread give the assistant continuity without unbounded context.
    const priorRows = await db<ChatMessageRow>(TABLES.CHAT_MESSAGES)
      .where({ user_id: userId, diagnosis_id: input.diagnosis_id ?? null })
      .orderBy('created_at', 'desc')
      .limit(10);
    const history = priorRows
      .reverse()
      .map((row) => ({ role: row.role as 'user' | 'assistant', text: row.message }));

    const response = await answerChat({
      message: input.message,
      language,
      history,
      diagnosisContext: diagnosisContext
        ? `${diagnosisContext.category} — ${diagnosisContext.ai_result?.top_diagnosis.name ?? 'no diagnosis yet'}`
        : undefined,
    });

    // Persist both turns so the thread survives and can be reviewed.
    await db(TABLES.CHAT_MESSAGES).insert([
      { user_id: userId, diagnosis_id: input.diagnosis_id ?? null, role: 'user', message: input.message },
      { user_id: userId, diagnosis_id: input.diagnosis_id ?? null, role: 'assistant', message: response },
    ]);

    return {
      message_id: `msg-${Date.now()}`,
      response,
      sources_consulted: [],
      follow_up_suggestions: [],
    };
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
