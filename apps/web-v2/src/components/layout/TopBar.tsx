import { CheckSquare, FileSearch, HeartPulse, Menu, Moon, Sun, Timer } from "lucide-react";

import type { TopBarStat } from "@/data/mock-data";
import { toPersianDigits } from "@/lib/format";

const icons = [HeartPulse, Timer, CheckSquare, FileSearch];

interface TopBarProps {
  stats: TopBarStat[];
  weeklyDone: number;
  weeklyTotal: number;
  theme: "dark" | "light";
  onToggleTheme: () => void;
  onOpenSidebar: () => void;
}

export function TopBar({
  stats,
  weeklyDone,
  weeklyTotal,
  theme,
  onToggleTheme,
  onOpenSidebar,
}: TopBarProps) {
  const weekly = `${toPersianDigits(weeklyDone)} از ${toPersianDigits(weeklyTotal)}`;

  return (
    <header
      className="sticky top-0 z-30 h-[62px] shrink-0 flex items-center gap-2 px-4
      bg-[var(--bg-surface)]/90 backdrop-blur border-b border-[var(--border-subtle)]"
    >
      <button
        type="button"
        aria-label="باز کردن سایدبار"
        onClick={onOpenSidebar}
        className="md:hidden w-9 h-9 shrink-0 rounded-xl grid place-items-center border border-[var(--border-subtle)]"
      >
        <Menu size={18} />
      </button>
      <div
        className="flex-1 min-w-0 flex items-center gap-2 overflow-x-auto no-scrollbar overscroll-x-contain
        snap-x scroll-px-3.5 max-md:px-3.5 max-md:mask-x-from-[calc(100%-14px)]"
      >
        {stats.map((s, i) => {
          const I = icons[i] ?? FileSearch;
          return (
            <button
              key={s.id}
              type="button"
              className="shrink-0 snap-start flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-semibold
              bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--accent)]
              hover:text-[var(--text-primary)] transition-colors whitespace-nowrap"
            >
              <I size={14} />
              {s.id === "weekly" ? (
                <>
                  <span className="hidden sm:inline">{s.label}</span>
                  <b className="font-extrabold num">{weekly}</b>
                </>
              ) : s.id === "priority" || s.id === "review" ? (
                <span>
                  {s.label}
                  {s.value && (
                    <>
                      {" · "}
                      <b className="font-extrabold">{s.value}</b>
                    </>
                  )}
                </span>
              ) : (
                <>
                  <span className="hidden sm:inline">{s.label}</span>
                  <b className="font-extrabold num">{s.value}</b>
                </>
              )}
            </button>
          );
        })}
      </div>
      <button
        type="button"
        aria-label="تغییر تم"
        onClick={onToggleTheme}
        className="w-10 h-10 shrink-0 rounded-xl grid place-items-center border border-[var(--border-subtle)]
          text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:rotate-12 transition-transform"
      >
        {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
      </button>
    </header>
  );
}
