/**
 * Chat hook — manages the local message list and sends questions to the assistant.
 */

import { useCallback, useState } from 'react';

import type { ApiErrorBody } from '@shared/types/api.types';

import { chatService } from '../services/chat.service';

export interface ChatTurn {
  readonly id: string;
  readonly role: 'user' | 'assistant';
  readonly message: string;
}

interface UseChatResult {
  readonly turns: readonly ChatTurn[];
  readonly isSending: boolean;
  readonly error: ApiErrorBody | null;
  send(message: string, diagnosisId?: string): Promise<void>;
}

export function useChat(): UseChatResult {
  const [turns, setTurns] = useState<readonly ChatTurn[]>([]);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<ApiErrorBody | null>(null);

  const send = useCallback(
    async (message: string, diagnosisId?: string): Promise<void> => {
      const userTurn: ChatTurn = { id: `u-${Date.now()}`, role: 'user', message };
      setTurns((prev) => [...prev, userTurn]);
      setIsSending(true);
      setError(null);

      const result = await chatService.sendMessage({ message, diagnosis_id: diagnosisId });
      setIsSending(false);

      if (result.error) {
        setError(result.error);
        return;
      }
      setTurns((prev) => [...prev, { id: result.data.message_id, role: 'assistant', message: result.data.response }]);
    },
    []
  );

  return { turns, isSending, error, send };
}
