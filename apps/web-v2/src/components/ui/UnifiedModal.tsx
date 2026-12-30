import { BidiText } from "@/components/ui/BidiText";
import React, { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

export interface UnifiedModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  size?: "sm" | "md" | "lg" | "xl";
  dismissible?: boolean;
}

const SIZE_CLASSES: Record<NonNullable<UnifiedModalProps["size"]>, string> = {
  sm: "max-w-md",
  md: "max-w-lg",
  lg: "max-w-2xl",
  xl: "max-w-4xl",
};

export function UnifiedModal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = "md",
  dismissible = true,
}: UnifiedModalProps) {
  const titleId = useId();
  const descriptionId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    dialogRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && dismissible) {
        event.preventDefault();
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      previousFocusRef.current?.focus();
    };
  }, [open, dismissible, onClose]);

  if (!open) return null;

  return createPortal(
    <div
      dir="rtl"
      className="fixed inset-0 z-[60] overscroll-none flex items-center justify-center bg-slate-900/45 p-3 sm:p-4"
      onMouseDown={(event) => {
        if (dismissible && event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        data-unified-modal
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        tabIndex={-1}
        className={`flex min-w-0 max-h-[88dvh] w-full flex-col wrap-anywhere rounded-2xl border border-[#e2e8f0] bg-white text-slate-900 shadow-xl outline-none ${SIZE_CLASSES[size]}`}
      >
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-[#e2e8f0] px-4 py-3.5 sm:px-5">
          <div className="min-w-0 flex-1 wrap-anywhere">
            <h2
              id={titleId}
              className="text-base font-bold text-slate-900 sm:text-lg"
            >
              <BidiText text={title} />
            </h2>
          </div>
          {dismissible ? (
            <button
              type="button"
              onClick={onClose}
              aria-label="بستن پنجره"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-slate-500 transition hover:bg-[#f5f7fb] hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-[#1d4ed8]"
            >
              <X className="h-5 w-5" strokeWidth={1.85} />
            </button>
          ) : null}
        </div>
        <div
          data-scroll-region="modal"
          tabIndex={0}
          className="min-h-0 min-w-0 flex-1 wrap-anywhere overflow-x-hidden overflow-y-auto overscroll-contain px-4 py-4 sm:px-5"
        >
          {description ? (
            <p
              id={descriptionId}
              className="mb-3 text-xs text-slate-600 sm:text-sm"
            >
              <BidiText text={description} />
            </p>
          ) : null}
          {children}
        </div>
        {footer ? (
          <div className="flex min-w-0 shrink-0 flex-wrap items-center justify-end gap-2 [&_button]:min-h-11 [&_button]:min-w-11 [&_button]:max-w-full [&_button]:whitespace-normal [&_button]:wrap-anywhere border-t border-[#e2e8f0] bg-[#f5f7fb]/60 px-4 py-3 sm:px-5">
            {footer}
          </div>
        ) : null}
      </div>
    </div>,
    document.body,
  );
}
