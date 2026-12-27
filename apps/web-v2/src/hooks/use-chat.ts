import { useCallback, useEffect, useRef, useState } from "react";

import {
  debtCard,
  defaultReply,
  quickPrompts,
  sampleConversation,
  type AssistantReply,
  type ChatMessage,
} from "@/data/mock-data";
import { persianTimeNow } from "@/lib/format";

const REPLY_DELAY_MS = 1100;

/** Conversation state for the chat shell. Replies are scripted from mock data for now. */
export function useChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [debtChoices, setDebtChoices] = useState<Record<string, string>>({});
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const seq = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cancelPending = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    setIsTyping(false);
  }, []);

  useEffect(() => cancelPending, [cancelPending]);

  const nextId = () => `m-${++seq.current}`;

  const queueReplies = useCallback((replies: AssistantReply[]) => {
    if (timer.current) clearTimeout(timer.current);
    setIsTyping(true);
    timer.current = setTimeout(() => {
      timer.current = null;
      const time = persianTimeNow();
      setMessages((prev) => [
        ...prev,
        ...replies.map((reply): ChatMessage => ({
          id: nextId(),
          role: "assistant",
          text: reply.text,
          time,
          ...(reply.card ? { card: reply.card } : {}),
        })),
      ]);
      setIsTyping(false);
    }, REPLY_DELAY_MS);
  }, []);

  const send = useCallback(
    (rawText: string) => {
      const text = rawText.trim();
      if (!text) return;
      setMessages((prev) => [
        ...prev,
        { id: nextId(), role: "user", text, time: persianTimeNow() },
      ]);
      const scripted = quickPrompts.find((q) => q.prompt === text);
      queueReplies([scripted?.reply ?? defaultReply]);
    },
    [queueReplies],
  );

  const reset = useCallback(() => {
    cancelPending();
    setMessages([]);
    setDebtChoices({});
    setActiveChatId(null);
  }, [cancelPending]);

  const openChat = useCallback(
    (chatId: string) => {
      cancelPending();
      setMessages(sampleConversation);
      setDebtChoices({});
      setActiveChatId(chatId);
    },
    [cancelPending],
  );

  const chooseDebt = useCallback(
    (messageId: string, optionId: string) => {
      if (debtChoices[messageId]) return;
      const option = debtCard.options.find((o) => o.id === optionId);
      if (!option) return;
      setDebtChoices((prev) => ({ ...prev, [messageId]: optionId }));
      queueReplies([{ text: option.confirmation }, { text: debtCard.followUp, card: "priority" }]);
    },
    [debtChoices, queueReplies],
  );

  return { messages, isTyping, debtChoices, activeChatId, send, reset, openChat, chooseDebt };
}
