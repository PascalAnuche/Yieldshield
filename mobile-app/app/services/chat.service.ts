/**
 * Frontend chat service. Sends questions to the assistant; transforms responses only.
 */

import type { ServiceResult } from '@shared/types/api.types';
import type { ChatMessageInput } from '@shared/validation/user.validation';

import { request } from './apiClient';

export interface ChatReply {
  readonly message_id: string;
  readonly response: string;
  readonly sources_consulted: readonly string[];
  readonly follow_up_suggestions: readonly string[];
}

export const chatService = {
  async sendMessage(input: ChatMessageInput): Promise<ServiceResult<ChatReply>> {
    return request('/chat/message', { method: 'POST', body: input });
  },
};
