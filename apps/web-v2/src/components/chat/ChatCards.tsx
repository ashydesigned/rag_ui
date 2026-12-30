import type { CurrentPriority } from "@/lib/assessment-state";
import { BidiText } from "@/components/ui/BidiText";
import {
  AlertTriangle,
  CalendarClock,
  Check,
  CreditCard,
  FileText,
  Plus,
  UserRound,
} from "lucide-react";

import { debtCard, priorityCard } from "@/data/mock-data";

const optIcons = [UserRound, CreditCard, FileText, CalendarClock];

/** The data labels carry their own "+" / "✓" prefix; the icons replace it here. */
const stripMark = (label: string) => label.replace(/^[+✓]\s*/, "");

interface DebtCardProps {
  selectedId: string | undefined;
  onSelect: (optionId: string) => void;
}

export function DebtClassificationCard({
  selectedId,
  onSelect,
}: DebtCardProps) {
  return (
    <div className="mt-3 rounded-2xl border border-[var(--border-subtle)] overflow-clip bg-[var(--bg-elevated)]">
      <div className="flex flex-wrap items-center gap-2.5 p-3.5 border-b border-dashed border-[var(--border-strong)]">
        <span className="w-9 h-9 rounded-xl bg-[var(--accent-soft)] text-[var(--text-primary)] grid place-items-center shrink-0">
          <AlertTriangle size={17} strokeWidth={1.85} />
        </span>
        <div className="min-w-0">
          <p className="text-[13px] font-extrabold">
            <BidiText text="بدهی ۱۰۰ میلیون تومانی" />
          </p>
          <p className="text-[10.5px] text-[var(--text-muted)]">
            دستهٔ این بدهی را مشخص کن تا برنامهٔ دقیق بسازم
          </p>
        </div>
        <div className="ms-auto max-w-full wrap-anywhere text-end">
          <b className="block text-[16px] font-black num">
            <BidiText text="100,000,000" />
          </b>
          <span className="text-[10px] text-[var(--text-muted)]">تومان</span>
        </div>
      </div>
      <div
        data-card-grid="debt"
        className="grid min-w-0 grid-cols-1 gap-2 p-3.5 sm:grid-cols-2"
      >
        {debtCard.options.map((option, i) => {
          const Icon = optIcons[i] ?? UserRound;
          const selected = selectedId === option.id;
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={selected}
              disabled={selectedId !== undefined && !selected}
              onClick={() => onSelect(option.id)}
              className={`flex min-w-0 min-h-11 items-center gap-2 px-3 py-2.5 rounded-xl text-[12.5px] font-bold border
              transition-all disabled:pointer-events-none disabled:opacity-45 ${
                selected
                  ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--accent)]"
              }`}
            >
              <Icon size={15} strokeWidth={1.85} className="shrink-0" />
              <span className="min-w-0 wrap-anywhere">
                <BidiText text={option.label} />
              </span>
              {selected && (
                <Check
                  size={14}
                  strokeWidth={1.85}
                  className="ms-auto shrink-0"
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

interface PriorityCardProps {
  priority: CurrentPriority;
  added: boolean;
  onToggle: () => void;
}

export function WeeklyPriorityCard({
  priority,
  added,
  onToggle,
}: PriorityCardProps) {
  return (
    <div className="mt-3 rounded-2xl border border-[var(--border-subtle)] p-4 bg-[var(--bg-elevated)]">
      <p className="text-[13px] font-extrabold mb-1">
        <BidiText text={priorityCard.title + " · " + priority.label} />
      </p>
      <p className="text-[12.5px] text-[var(--text-secondary)] leading-7 num">
        <BidiText text={priority.detail} />
      </p>
      <button
        type="button"
        disabled={added}
        onClick={onToggle}
        className={`mt-3 w-full min-h-11 py-2.5 rounded-xl text-[13px] font-bold flex items-center justify-center gap-2 transition-all
        ${
          added
            ? "bg-emerald-50 text-[var(--text-primary)] border border-[var(--p4-success)]"
            : "bg-[var(--accent)] text-[var(--accent-contrast)] hover:opacity-90"
        }`}
      >
        {added ? (
          <>
            <Check
              size={15}
              strokeWidth={1.85}
              className="text-[var(--p4-success)]"
            />{" "}
            <BidiText text={stripMark(priorityCard.addedLabel)} />
          </>
        ) : (
          <>
            <Plus size={15} strokeWidth={1.85} />{" "}
            <BidiText text={stripMark(priorityCard.addLabel)} />
          </>
        )}
      </button>
    </div>
  );
}
