import { ArrowUpCircle, Settings } from "lucide-react";
import { useEffect, type RefObject } from "react";

import type { UsageQuota } from "@/data/mock-data";
import { toPersianDigits } from "@/lib/format";

interface UsagePopoverProps {
  open: boolean;
  usage: UsageQuota;
  /** Wrapper holding both the ring button and this popover; clicks inside it don't close. */
  containerRef: RefObject<HTMLElement | null>;
  onClose: () => void;
}

export function UsagePopover({ open, usage, containerRef, onClose }: UsagePopoverProps) {
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) onClose();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, containerRef, onClose]);

  if (!open) return null;

  const percent = `${toPersianDigits(usage.percent)}٪`;

  return (
    <div
      role="dialog"
      aria-label={usage.usageLabel}
      className="absolute bottom-[calc(100%+10px)] start-2 w-[280px] z-50 p-4 rounded-2xl
      bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-2xl"
    >
      <div className="flex items-center gap-2.5 mb-3">
        <span className="w-9 h-9 shrink-0 rounded-xl bg-[var(--accent-soft)] text-[var(--text-primary)] grid place-items-center">
          <ArrowUpCircle size={18} />
        </span>
        <div className="min-w-0">
          <p className="text-[13px] font-extrabold">{usage.planName}</p>
          <p className="text-[10.5px] text-[var(--text-muted)]">
            تمدید خودکار · {usage.renewDate}
          </p>
        </div>
      </div>
      <p className="text-[12px] text-[var(--text-secondary)]">مصرف اعتبار این ماه</p>
      <div
        role="progressbar"
        aria-valuenow={usage.percent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={usage.usageLabel}
        className="h-2 my-2 rounded-full bg-[var(--bg-elevated)] overflow-hidden"
      >
        <div
          className="h-full rounded-full bg-[var(--accent)] transition-all duration-1000"
          style={{ width: `${usage.percent}%` }}
        />
      </div>
      <div className="flex justify-between text-[12px] text-[var(--text-secondary)]">
        <span>مصرف‌شده</span>
        <b className="num">{percent}</b>
      </div>
      <div className="flex justify-between text-[12px] text-[var(--text-secondary)] mt-1">
        <span>باقی‌مانده</span>
        <b className="num text-[var(--text-primary)]">{usage.remainingValue}</b>
      </div>
      <button
        type="button"
        className="w-full mt-3.5 py-2.5 rounded-xl text-[13px] font-bold
        bg-[var(--accent-soft)] text-[var(--text-primary)] border border-[var(--border-strong)]
        hover:bg-[var(--accent)] hover:text-[var(--bg-app)] transition-colors flex items-center justify-center gap-2"
      >
        <Settings size={15} /> {usage.manageLabel}
      </button>
    </div>
  );
}
