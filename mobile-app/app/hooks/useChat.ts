/**
 * Chat hook — sends questions to the assistant and reads/writes the shared chat store, so a
 * conversation survives navigating away and shows up on the chat-history screen.
 */

import { useCallback, useState } from 'react';

import type { ApiErrorBody } from '@shared/types/api.types';

import { chatService } from '../services/chat.service';
import { useChatStore, type ChatTurn } from '../store/ChatStore';

export type { ChatTurn } from '../store/ChatStore';

interface UseChatResult {
  readonly turns: readonly ChatTurn[];
  readonly isSending: boolean;
  readonly error: ApiErrorBody | null;
  send(message: string): Promise<void>;
}

/** Chat for a specific conversation. `diagnosisId` is the optional diagnosis context sent to the AI
 *  (a diagnosis thread uses the diagnosis id as its conversation id). */
export function useChat(conversationId: string, diagnosisId: string | null): UseChatResult {
  const { messagesFor, appendTurns } = useChatStore();
  const turns = messagesFor(conversationId);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<ApiErrorBody | null>(null);

  const send = useCallback(
    async (message: string): Promise<void> => {
      appendTurns(conversationId, diagnosisId, [
        { id: `u-${Date.now()}`, role: 'user', message, at: new Date().toISOString() },
      ]);
      setIsSending(true);
      setError(null);

      const result = await chatService.sendMessage({ message, diagnosis_id: diagnosisId ?? undefined });
      setIsSending(false);

      if (result.error) {
        setError(result.error);
        return;
      }
      appendTurns(conversationId, diagnosisId, [
        { id: result.data.message_id, role: 'assistant', message: result.data.response, at: new Date().toISOString() },
      ]);
    },
    [conversationId, diagnosisId, appendTurns]
  );

  return { turns, isSending, error, send };
}
