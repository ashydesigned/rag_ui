import { useCallback } from "react";
import { useBlocker } from "@tanstack/react-router";

import { UnifiedModal } from "@/components/ui/UnifiedModal";

/**
 * Mount inside an exam route and set dirty while answers have unsaved edits.
 * Route transitions and browser back/forward resolve through UnifiedModal.
 * Closing/reloading a browser tab can only use the browser's native warning.
 */
export function ExamExitGuard({ dirty }: { dirty: boolean }) {
  const shouldBlock = useCallback(() => dirty, [dirty]);
  const blocker = useBlocker({
    shouldBlockFn: shouldBlock,
    withResolver: true,
    enableBeforeUnload: dirty,
    disabled: !dirty,
  });

  const stay = () => {
    if (blocker.status === "blocked") blocker.reset();
  };
  const leave = () => {
    if (blocker.status === "blocked") blocker.proceed();
  };

  return (
    <UnifiedModal
      open={blocker.status === "blocked"}
      onClose={stay}
      title="خروج از آزمون؟"
      description="پاسخ‌های ذخیره‌نشده ممکن است از دست بروند."
      size="sm"
      footer={
        <>
          <button
            type="button"
            onClick={stay}
            className="min-h-11 min-w-11 rounded-xl bg-[#1d4ed8] px-4 text-sm font-bold text-white"
          >
            ادامه آزمون
          </button>
          <button
            type="button"
            onClick={leave}
            className="min-h-11 min-w-11 rounded-xl border border-[#e2e8f0] px-4 text-sm font-bold text-[#be123c]"
          >
            خروج بدون ذخیره
          </button>
        </>
      }
    >
      <p className="text-sm text-slate-700">
        برای حفظ پاسخ‌ها، ادامه آزمون را انتخاب کنید؛ در غیر این صورت، خروج بدون
        ذخیره را تأیید کنید.
      </p>
    </UnifiedModal>
  );
}
