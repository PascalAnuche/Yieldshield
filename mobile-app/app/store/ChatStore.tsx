/**
 * Chat store — holds the user's conversations for the app session so the Ask-AI thread survives
 * navigation and can be listed on the chat-history screen. In-memory for now (matching the app's
 * other stores); swapping in device/server persistence is a drop-in later (chat is still on mock,
 * and `GET /chat/history` is Premium-gated server-side).
 *
 * A conversation is keyed by the diagnosis it discusses, or the shared "general" thread. Its title
 * is the first question asked, ChatGPT-style.
 */

import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';

export interface ChatTurn {
  readonly id: string;
  readonly role: 'user' | 'assistant';
  readonly message: string;
  readonly at: string;
}

export interface Conversation {
  readonly id: string;
  readonly diagnosisId: string | null;
  readonly title: string;
  readonly messages: readonly ChatTurn[];
  readonly updatedAt: string;
}

/** Conversation id for questions not tied to a specific diagnosis. */
export const GENERAL_CONVERSATION = 'general';

/** The conversation id for a given diagnosis (or the general thread). */
export function conversationIdFor(diagnosisId: string | null | undefined): string {
  return diagnosisId ?? GENERAL_CONVERSATION;
}

interface ChatStoreValue {
  /** Conversations that have at least one message, newest activity first. */
  readonly conversations: readonly Conversation[];
  messagesFor(conversationId: string): readonly ChatTurn[];
  appendTurns(conversationId: string, diagnosisId: string | null, turns: readonly ChatTurn[]): void;
  deleteConversation(conversationId: string): void;
}

const ChatStoreContext = createContext<ChatStoreValue | undefined>(undefined);

function firstQuestion(turns: readonly ChatTurn[]): string {
  return turns.find((turn) => turn.role === 'user')?.message ?? '';
}

export function ChatProvider({ children }: { readonly children: React.ReactNode }) {
  const [byId, setById] = useState<Readonly<Record<string, Conversation>>>({});

  const messagesFor = useCallback(
    (conversationId: string): readonly ChatTurn[] => byId[conversationId]?.messages ?? [],
    [byId]
  );

  const appendTurns = useCallback(
    (conversationId: string, diagnosisId: string | null, turns: readonly ChatTurn[]) => {
      if (turns.length === 0) return;
      setById((prev) => {
        const existing = prev[conversationId];
        const messages = [...(existing?.messages ?? []), ...turns];
        return {
          ...prev,
          [conversationId]: {
            id: conversationId,
            diagnosisId,
            title: existing?.title || firstQuestion(messages) || 'New chat',
            messages,
            updatedAt: new Date().toISOString(),
          },
        };
      });
    },
    []
  );

  const deleteConversation = useCallback((conversationId: string) => {
    setById((prev) => {
      if (!prev[conversationId]) return prev;
      const next = { ...prev };
      delete next[conversationId];
      return next;
    });
  }, []);

  const conversations = useMemo(
    () =>
      Object.values(byId)
        .filter((conversation) => conversation.messages.length > 0)
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    [byId]
  );

  const value = useMemo<ChatStoreValue>(
    () => ({ conversations, messagesFor, appendTurns, deleteConversation }),
    [conversations, messagesFor, appendTurns, deleteConversation]
  );

  return <ChatStoreContext.Provider value={value}>{children}</ChatStoreContext.Provider>;
}

export function useChatStore(): ChatStoreValue {
  const context = useContext(ChatStoreContext);
  if (!context) throw new Error('useChatStore must be used within a ChatProvider.');
  return context;
}
