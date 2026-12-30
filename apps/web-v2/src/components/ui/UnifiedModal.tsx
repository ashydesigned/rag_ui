import { BidiText } from "@/components/ui/BidiText";
import React, { useRef } from "react";
import * as Dialog from "@radix-ui/react-dialog";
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
  const previousFocusRef = useRef<HTMLElement | null>(null);

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        if (!next && dismissible) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay
          data-modal-overlay
          className="fixed inset-0 z-[60] bg-slate-900/45 overscroll-none"
        />
        <Dialog.Content
          data-unified-modal
          aria-modal="true"
          {...(!description ? { "aria-describedby": undefined } : {})}
          onOpenAutoFocus={() => {
            previousFocusRef.current =
              document.activeElement instanceof HTMLElement
                ? document.activeElement
                : null;
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            const previous = previousFocusRef.current;
            if (previous?.isConnected) previous.focus({ preventScroll: true });
          }}
          onEscapeKeyDown={(event) => {
            if (!dismissible) event.preventDefault();
          }}
          onPointerDownOutside={(event) => {
            if (!dismissible) event.preventDefault();
          }}
          className={`fixed top-1/2 left-1/2 z-[60] -translate-x-1/2 -translate-y-1/2 flex min-w-0 max-h-[88dvh] w-[calc(100%_-_24px)] sm:w-[calc(100%_-_32px)] flex-col wrap-anywhere overflow-clip rounded-2xl border border-[#e2e8f0] bg-white text-slate-900 shadow-xl outline-none ${SIZE_CLASSES[size]}`}
          dir="rtl"
        >
          <div className="flex shrink-0 items-start justify-between gap-3 border-b border-[#e2e8f0] px-4 py-3.5 sm:px-5">
            <div className="min-w-0 flex-1 wrap-anywhere">
              <Dialog.Title className="text-base font-bold text-slate-900 sm:text-lg">
                <BidiText text={title} />
              </Dialog.Title>
            </div>
            {dismissible ? (
              <Dialog.Close
                type="button"
                aria-label="بستن پنجره"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-slate-500 transition hover:bg-[#f5f7fb] hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-[#1d4ed8]"
              >
                <X className="h-5 w-5" strokeWidth={1.85} />
              </Dialog.Close>
            ) : null}
          </div>
          <div
            data-scroll-region="modal"
            tabIndex={0}
            className="min-h-0 min-w-0 flex-1 wrap-anywhere overflow-x-hidden overflow-y-auto overscroll-contain px-4 py-4 sm:px-5"
          >
            {description ? (
              <Dialog.Description className="mb-3 text-xs text-slate-600 sm:text-sm">
                <BidiText text={description} />
              </Dialog.Description>
            ) : null}
            {children}
          </div>
          {footer ? (
            <div className="flex min-w-0 shrink-0 flex-wrap items-center justify-end gap-2 [&_button]:min-h-11 [&_button]:min-w-11 [&_button]:max-w-full [&_button]:whitespace-normal [&_button]:wrap-anywhere border-t border-[#e2e8f0] bg-[#f5f7fb]/60 px-4 py-3 sm:px-5">
              {footer}
            </div>
          ) : null}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
