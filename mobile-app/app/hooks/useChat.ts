/**
 * Chat hook — sends questions to the assistant and reads/writes the shared chat store, so a
 * conversation survives navigating away and shows up on the chat-history screen.
 */

import { useCallback, useState } from 'react';

import type { ApiErrorBody } from '@shared/types/api.types';

import { chatService } from '../services/chat.service';
import { conversationIdFor, useChatStore, type ChatTurn } from '../store/ChatStore';

export type { ChatTurn } from '../store/ChatStore';

interface UseChatResult {
  readonly turns: readonly ChatTurn[];
  readonly isSending: boolean;
  readonly error: ApiErrorBody | null;
  send(message: string): Promise<void>;
}

/** Chat for a diagnosis thread (pass its id) or the general thread (pass undefined/null). */
export function useChat(diagnosisId?: string | null): UseChatResult {
  const { messagesFor, appendTurns } = useChatStore();
  const conversationId = conversationIdFor(diagnosisId);
  const turns = messagesFor(conversationId);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<ApiErrorBody | null>(null);

  const send = useCallback(
    async (message: string): Promise<void> => {
      const diagId = diagnosisId ?? null;
      appendTurns(conversationId, diagId, [
        { id: `u-${Date.now()}`, role: 'user', message, at: new Date().toISOString() },
      ]);
      setIsSending(true);
      setError(null);

      const result = await chatService.sendMessage({ message, diagnosis_id: diagId ?? undefined });
      setIsSending(false);

      if (result.error) {
        setError(result.error);
        return;
      }
      appendTurns(conversationId, diagId, [
        { id: result.data.message_id, role: 'assistant', message: result.data.response, at: new Date().toISOString() },
      ]);
    },
    [conversationId, diagnosisId, appendTurns]
  );

  return { turns, isSending, error, send };
}
