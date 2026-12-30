import { healthLabel, type CurrentPriority } from "@/lib/assessment-state";
import type { AssessmentResult } from "@/data/mock-data";
import { BidiText } from "@/components/ui/BidiText";
import { Paperclip, Send, Shield } from "lucide-react";
import { useState, type KeyboardEvent } from "react";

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
  latestAssessment: AssessmentResult | null;
  priority: CurrentPriority;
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
  latestAssessment,
  priority,
  messages,
  isTyping,
  debtChoices,
  priorityAdded,
  onSend,
  onChooseDebt,
  onTogglePriority,
}: ChatViewProps) {
  const [input, setInput] = useState("");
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

  return (
    <div className="flex flex-auto min-w-0 flex-col">
      <div className="flex flex-auto min-w-0 flex-col">
        {!started ? (
          <div className="flex flex-auto flex-col items-center justify-center text-center px-6 py-6 gap-1.5">
            <span className="w-[74px] h-[74px] rounded-3xl bg-[var(--accent)] grid place-items-center mb-4 shadow-[0_18px_40px_-10px_var(--accent-glow)]">
              <Shield
                size={34}
                strokeWidth={1.85}
                className="text-[var(--accent-contrast)]"
              />
            </span>
            <h1 className="text-[27px] font-black leading-relaxed">
              <BidiText text={welcome.headline} />
            </h1>
            <p className="text-[14px] text-[var(--text-secondary)] max-w-[480px]">
              <BidiText text={welcome.subtitle} />
            </p>
            <div className="flex gap-7 mt-4 flex-wrap justify-center">
              {[
                {
                  id: "health",
                  value: healthLabel(latestAssessment),
                  label: latestAssessment?.sample
                    ? "امتیاز سلامت مالی (نمونه)"
                    : "امتیاز سلامت مالی",
                },
                ...welcome.stats,
              ].map((s) => (
                <div key={s.id} className="text-center">
                  <b className="block text-[18px] font-black num">
                    <BidiText text={s.value} />
                  </b>
                  <span className="text-[10.5px] text-[var(--text-muted)] font-semibold">
                    <BidiText text={s.label} />
                  </span>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-3 text-[11px] font-extrabold text-[var(--text-muted)] w-full max-w-[560px] my-5">
              <i className="flex-1 h-px bg-[var(--border-subtle)]" />
              <BidiText text={welcome.quickStartLabel} />
              <i className="flex-1 h-px bg-[var(--border-subtle)]" />
            </div>
            <div
              data-card-grid="quick"
              className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-[620px] min-w-0"
            >
              {quickPrompts.map((q) => {
                const Icon = iconMap[q.icon];
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => send(q.prompt)}
                    className="flex min-w-0 min-h-11 items-start gap-3 p-3.5 rounded-2xl text-start bg-[var(--bg-surface)]
                      border border-[var(--border-subtle)] hover:border-[var(--accent)] hover:-translate-y-0.5
                      transition-all shadow-xs"
                  >
                    <Icon
                      size={20}
                      strokeWidth={1.85}
                      className="shrink-0 mt-0.5"
                    />
                    <span className="min-w-0">
                      <b className="block text-[13px] font-extrabold">
                        <BidiText text={q.title} />
                      </b>
                      <span className="block text-[11px] text-[var(--text-muted)]">
                        <BidiText text={q.description} />
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="w-full max-w-[820px] mx-auto p-5 flex flex-col gap-4">
            {messages.map((m) => {
              const isUser = m.role === "user";
              return (
                <div
                  key={m.id}
                  className={`flex min-w-0 gap-2.5 max-w-full sm:max-w-[86%] ${m.card ? "w-full" : ""} ${isUser ? "self-start flex-row-reverse" : "self-end"}`}
                >
                  <span
                    className={`w-8 h-8 rounded-xl grid place-items-center shrink-0 mt-1 text-[11.5px] font-bold
                      ${isUser ? "bg-[var(--bg-elevated)] text-[var(--text-secondary)]" : "bg-[var(--accent)] text-[var(--accent-contrast)]"}`}
                  >
                    {isUser ? (
                      userProfile.initials
                    ) : (
                      <Shield size={15} strokeWidth={1.85} />
                    )}
                  </span>
                  <div
                    className={`min-w-0 max-w-full ${m.card ? "flex-1" : ""} px-4 py-3 rounded-[18px] text-[14px] leading-[1.9] whitespace-pre-wrap wrap-anywhere
                      ${
                        isUser
                          ? "bg-(image:--bubble-user-grad) text-[var(--text-primary)] rounded-es-md shadow-md font-medium"
                          : "bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-ee-md"
                      }`}
                  >
                    <BidiText text={m.text} />
                    {m.card === "debt" && (
                      <DebtClassificationCard
                        selectedId={debtChoices[m.id]}
                        onSelect={(optionId) => onChooseDebt(m.id, optionId)}
                      />
                    )}
                    {m.card === "priority" && (
                      <WeeklyPriorityCard
                        priority={priority}
                        added={priorityAdded}
                        onToggle={onTogglePriority}
                      />
                    )}
                    <span className="block text-[10px] opacity-55 mt-1.5 num">
                      <BidiText text={m.time} />
                    </span>
                  </div>
                </div>
              );
            })}
            {isTyping && (
              <div
                className="self-end flex gap-2.5"
                role="status"
                aria-label={composer.typingLabel}
              >
                <span className="w-8 h-8 rounded-xl bg-[var(--accent)] grid place-items-center text-[var(--accent-contrast)]">
                  <Shield size={15} strokeWidth={1.85} />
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

      <div className="sticky bottom-0 z-20 shrink-0 bg-[var(--bg-app)] px-4 pb-3.5 pt-2">
        <div className="max-w-[820px] mx-auto">
          <div className="flex flex-wrap gap-2 pb-2.5">
            {suggestionChips.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => send(c)}
                className="max-w-full min-h-11 px-3.5 py-1.5 rounded-full text-[12px] font-semibold text-[var(--text-secondary)]
                  bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--accent)]
                  hover:text-[var(--text-primary)] transition-colors"
              >
                <BidiText text={c} />
              </button>
            ))}
          </div>
          <div
            className="flex items-end gap-2.5 p-2.5 rounded-[20px] bg-[var(--bg-surface)]
              border-[1.5px] border-[var(--border-subtle)] focus-within:border-[var(--accent)] shadow-lg transition-all"
          >
            <textarea
              rows={1}
              data-scroll-region="prompt"
              dir="auto"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder={composer.placeholder}
              aria-label={composer.placeholder}
              className="flex-1 min-w-0 bg-transparent outline-hidden resize-none text-[14px] leading-8 min-h-11 max-h-[120px] field-sizing-content overflow-y-auto overscroll-y-contain placeholder:text-[var(--text-muted)]"
            />
            <button
              type="button"
              aria-label={composer.sendLabel}
              onClick={() => send(input)}
              className="w-11 h-11 shrink-0 rounded-2xl bg-[var(--accent)] text-[var(--accent-contrast)] grid place-items-center hover:scale-105 transition-transform"
            >
              <Send size={18} strokeWidth={1.85} className="rotate-180" />
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 pt-2.5 px-1 text-[11px] text-[var(--text-muted)]">
            <label className="flex min-h-11 min-w-11 items-center gap-1.5 font-bold cursor-pointer select-none">
              <input
                type="checkbox"
                defaultChecked
                className="w-3.5 h-3.5 accent-[var(--accent)]"
              />
              <Paperclip size={12} strokeWidth={1.85} />{" "}
              <BidiText text={composer.linkedLabel} />
            </label>
            <span className="w-1 h-1 rounded-full bg-[var(--border-subtle)]" />
            <span>
              <BidiText text={composer.disclaimer} />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
