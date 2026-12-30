import { BidiText } from "@/components/ui/BidiText";
import {
  CheckSquare,
  FileSearch,
  HeartPulse,
  Menu,
  Maximize2,
  Minimize2,
  Timer,
  UserRound,
} from "lucide-react";

import type { TopBarStat } from "@/data/mock-data";
import { toPersianDigits } from "@/lib/format";

const icons = {
  health: HeartPulse,
  priority: Timer,
  weekly: CheckSquare,
  review: FileSearch,
};

interface TopBarProps {
  stats: TopBarStat[];
  weeklyDone: number;
  weeklyTotal: number;
  onOpenSidebar: (opener: HTMLButtonElement) => void;
  sidebarOpen: boolean;
  focusMode: boolean;
  onToggleFocus: () => void;
  onOpenAccount: () => void;
}

export function TopBar({
  stats,
  weeklyDone,
  weeklyTotal,
  onOpenSidebar,
  sidebarOpen,
  focusMode,
  onToggleFocus,
  onOpenAccount,
}: TopBarProps) {
  const weekly = `${toPersianDigits(weeklyDone)} از ${toPersianDigits(weeklyTotal)}`;

  return (
    <header
      className="sticky top-0 z-30 min-h-[62px] shrink-0 flex items-center gap-2 px-3 py-2 sm:px-4
      bg-[var(--bg-surface)]/90 backdrop-blur border-b border-[var(--border-subtle)]"
    >
      <button
        type="button"
        aria-label="باز کردن سایدبار"
        aria-controls="app-sidebar"
        aria-expanded={sidebarOpen}
        onClick={(event) => onOpenSidebar(event.currentTarget)}
        className={`${focusMode ? "" : "min-[1025px]:hidden"} w-11 h-11 shrink-0 rounded-xl grid place-items-center border border-[var(--border-subtle)]`}
      >
        <Menu size={18} strokeWidth={1.85} />
      </button>
      <div className="flex-1 min-w-0 flex flex-wrap items-center gap-2">
        {stats.map((s) => {
          const I = icons[s.id];
          return (
            <button
              key={s.id}
              type="button"
              aria-label={[s.label, s.id === "weekly" ? weekly : s.value]
                .filter(Boolean)
                .join("، ")}
              className="max-w-full min-h-11 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-semibold
              bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--accent)]
              hover:text-[var(--text-primary)] transition-colors text-start wrap-anywhere"
            >
              <I
                size={14}
                strokeWidth={1.85}
                className={`shrink-0 ${s.id === "weekly" ? "text-[var(--p4-success)]" : "text-[var(--p4-primary)]"}`}
              />
              {s.id === "weekly" ? (
                <>
                  <span className="hidden sm:inline">
                    <BidiText text={s.label} />
                  </span>
                  <b className="font-extrabold num">
                    <BidiText text={weekly} />
                  </b>
                </>
              ) : s.id === "priority" || s.id === "review" ? (
                <span>
                  <BidiText text={s.label} />
                  {s.value && (
                    <>
                      {" · "}
                      <b className="font-extrabold">
                        {s.value !== undefined && <BidiText text={s.value} />}
                      </b>
                    </>
                  )}
                </span>
              ) : (
                <>
                  <span className="hidden sm:inline">
                    <BidiText text={s.label} />
                  </span>
                  <b className="font-extrabold num">
                    {s.value !== undefined && <BidiText text={s.value} />}
                  </b>
                </>
              )}
            </button>
          );
        })}
      </div>
      <button
        type="button"
        aria-label="حساب کاربری"
        onClick={onOpenAccount}
        className={`${focusMode ? "" : "min-[1025px]:hidden"} w-11 h-11 shrink-0 rounded-xl grid place-items-center border border-[var(--border-subtle)]`}
      >
        <UserRound size={18} strokeWidth={1.85} />
      </button>
      <button
        type="button"
        aria-label={focusMode ? "خروج از حالت تمرکز" : "حالت تمرکز"}
        aria-pressed={focusMode}
        onClick={onToggleFocus}
        className="hidden min-[1025px]:grid w-11 h-11 shrink-0 rounded-xl place-items-center border border-[var(--border-subtle)]"
      >
        {focusMode ? (
          <Minimize2 size={18} strokeWidth={1.85} />
        ) : (
          <Maximize2 size={18} strokeWidth={1.85} />
        )}
      </button>
    </header>
  );
}
