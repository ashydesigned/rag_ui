import { Paperclip, Send, Shield } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";

import { iconMap } from "@/components/icons";
import {
  composer,
  quickPrompts,
  suggestionChips,
  userProfile,
  welcome,
  type ChatMessage,
} from "@/data/mock-data";

import { DebtClassificationCard, WeeklyPriorityCard } from "./ChatCards";

interface ChatViewProps {
  messages: ChatMessage[];
  isTyping: boolean;
  debtChoices: Record<string, string>;
  priorityAdded: boolean;
  onSend: (text: string) => void;
  onChooseDebt: (messageId: string, optionId: string) => void;
  onTogglePriority: () => void;
}

const TYPING_DELAYS = [0, 0.18, 0.36];

export function ChatView({
  messages,
  isTyping,
  debtChoices,
  priorityAdded,
  onSend,
  onChooseDebt,
  onTogglePriority,
}: ChatViewProps) {
  const [input, setInput] = useState("");
  const boxRef = useRef<HTMLDivElement>(null);
  const started = messages.length > 0;

  const send = (text: string) => {
    if (!text.trim() || isTyping) return;
    onSend(text);
    setInput("");
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      send(input);
    }
  };

  useEffect(() => {
    boxRef.current?.scrollTo({ top: 1e9, behavior: "smooth" });
  }, [messages, isTyping]);

  return (
    <div className="flex-1 min-h-0 flex flex-col">
      <div ref={boxRef} className="flex-1 overflow-y-auto">
        {!started ? (
          <div className="min-h-full flex flex-col items-center justify-center text-center px-6 py-6 gap-1.5">
            <span className="w-[74px] h-[74px] rounded-3xl bg-[var(--accent)] grid place-items-center mb-4 shadow-[0_18px_40px_-10px_var(--accent-glow)]">
              <Shield size={34} className="text-[var(--bg-app)]" />
            </span>
            <h1 className="text-[27px] font-black leading-relaxed">{welcome.headline}</h1>
            <p className="text-[14px] text-[var(--text-secondary)] max-w-[480px]">
              {welcome.subtitle}
            </p>
            <div className="flex gap-7 mt-4 flex-wrap justify-center">
              {welcome.stats.map((s) => (
                <div key={s.id} className="text-center">
                  <b className="block text-[18px] font-black num">{s.value}</b>
                  <span className="text-[10.5px] text-[var(--text-muted)] font-semibold">
                    {s.label}
                  </span>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-3 text-[11px] font-extrabold text-[var(--text-muted)] w-full max-w-[560px] my-5">
              <i className="flex-1 h-px bg-[var(--border-subtle)]" />
              {welcome.quickStartLabel}
              <i className="flex-1 h-px bg-[var(--border-subtle)]" />
            </div>
            <div className="grid grid-cols-2 gap-3 w-full max-w-[620px] max-sm:grid-cols-1">
              {quickPrompts.map((q) => {
                const Icon = iconMap[q.icon];
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => send(q.prompt)}
                    className="flex items-start gap-3 p-3.5 rounded-2xl text-start bg-[var(--bg-surface)]
                      border border-[var(--border-subtle)] hover:border-[var(--accent)] hover:-translate-y-0.5
                      transition-all shadow-xs"
                  >
                    <Icon size={20} className="shrink-0 mt-0.5" />
                    <span className="min-w-0">
                      <b className="block text-[13px] font-extrabold">{q.title}</b>
                      <span className="block text-[11px] text-[var(--text-muted)]">
                        {q.description}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="max-w-[820px] mx-auto p-5 flex flex-col gap-4">
            {messages.map((m) => {
              const isUser = m.role === "user";
              return (
                <div
                  key={m.id}
                  className={`flex gap-2.5 max-w-[86%] ${isUser ? "self-start flex-row-reverse" : "self-end"}`}
                >
                  <span
                    className={`w-8 h-8 rounded-xl grid place-items-center shrink-0 mt-1 text-[11.5px] font-bold
                      ${isUser ? "bg-[var(--bg-elevated)] text-[var(--text-secondary)]" : "bg-[var(--accent)] text-[var(--bg-app)]"}`}
                  >
                    {isUser ? userProfile.initials : <Shield size={15} />}
                  </span>
                  <div
                    className={`min-w-0 px-4 py-3 rounded-[18px] text-[14px] leading-[1.9] whitespace-pre-wrap
                      ${
                        isUser
                          ? "bg-(image:--bubble-user-grad) text-black rounded-es-md shadow-md font-medium"
                          : "bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-ee-md"
                      }`}
                  >
                    {m.text}
                    {m.card === "debt" && (
                      <DebtClassificationCard
                        selectedId={debtChoices[m.id]}
                        onSelect={(optionId) => onChooseDebt(m.id, optionId)}
                      />
                    )}
                    {m.card === "priority" && (
                      <WeeklyPriorityCard added={priorityAdded} onToggle={onTogglePriority} />
                    )}
                    <span className="block text-[10px] opacity-55 mt-1.5 num">{m.time}</span>
                  </div>
                </div>
              );
            })}
            {isTyping && (
              <div className="self-end flex gap-2.5" role="status" aria-label={composer.typingLabel}>
                <span className="w-8 h-8 rounded-xl bg-[var(--accent)] grid place-items-center text-[var(--bg-app)]">
                  <Shield size={15} />
                </span>
                <div className="px-5 py-4 rounded-[18px] bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex gap-1.5">
                  {TYPING_DELAYS.map((d) => (
                    <i
                      key={d}
                      className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] animate-bounce"
                      style={{ animationDelay: `${d}s` }}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="shrink-0 px-4 pb-3.5 pt-2">
        <div className="max-w-[820px] mx-auto">
          <div className="flex gap-2 overflow-x-auto pb-2.5 no-scrollbar">
            {suggestionChips.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => send(c)}
                className="shrink-0 px-3.5 py-1.5 rounded-full text-[12px] font-semibold text-[var(--text-secondary)]
                  bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--accent)]
                  hover:text-[var(--text-primary)] transition-colors"
              >
                {c}
              </button>
            ))}
          </div>
          <div
            className="flex items-end gap-2.5 p-2.5 rounded-[20px] bg-[var(--bg-surface)]
              border-[1.5px] border-[var(--border-subtle)] focus-within:border-[var(--accent)] shadow-lg transition-all"
          >
            <textarea
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder={composer.placeholder}
              aria-label={composer.placeholder}
              className="flex-1 min-w-0 bg-transparent outline-hidden resize-none text-[14px] leading-8 max-h-[120px] placeholder:text-[var(--text-muted)]"
            />
            <button
              type="button"
              aria-label={composer.sendLabel}
              onClick={() => send(input)}
              className="w-[42px] h-[42px] shrink-0 rounded-2xl bg-[var(--accent)] text-[var(--bg-app)] grid place-items-center hover:scale-105 transition-transform"
            >
              <Send size={18} className="rotate-180" />
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 pt-2.5 px-1 text-[11px] text-[var(--text-muted)]">
            <label className="flex items-center gap-1.5 font-bold cursor-pointer select-none">
              <input type="checkbox" defaultChecked className="w-3.5 h-3.5 accent-[var(--accent)]" />
              <Paperclip size={12} /> {composer.linkedLabel}
            </label>
            <span className="w-1 h-1 rounded-full bg-[var(--border-subtle)]" />
            <span>{composer.disclaimer}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
