import type { RefObject } from "react";
import type { UsageQuota } from "@/data/mock-data";
import { BidiText } from "@/components/ui/BidiText";
import { Progress } from "@/components/ui/progress";
import { UnifiedModal } from "@/components/ui/UnifiedModal";

interface UsagePopoverProps {
  open: boolean;
  usage: UsageQuota;
  /** Kept for previous callers; UnifiedModal handles focus and outside clicks. */
  containerRef?: RefObject<HTMLElement | null>;
  onClose: () => void;
  onManage?: () => void;
}

/** Compatibility entry point: usage details now use the one shared modal. */
export function UsagePopover({
  open,
  usage,
  onClose,
  onManage,
}: UsagePopoverProps) {
  return (
    <UnifiedModal
      open={open}
      onClose={onClose}
      title={usage.usageLabel}
      size="sm"
      footer={
        onManage ? (
          <button
            type="button"
            onClick={onManage}
            className="min-h-11 min-w-11 rounded-xl bg-[#1d4ed8] px-4 text-sm font-bold text-white"
          >
            <BidiText text={usage.manageLabel} />
          </button>
        ) : undefined
      }
    >
      <p className="font-bold">
        <BidiText text={usage.planName} />
      </p>
      <p className="mt-1 text-sm text-slate-600">
        <BidiText text={usage.renewLabel + " · " + usage.renewDate} />
      </p>
      <div className="mt-4 flex items-center justify-between gap-2 text-sm">
        <span>مصرف‌شده</span>
        <BidiText text={usage.percent + "%"} />
      </div>
      <Progress
        value={usage.percent}
        aria-label={usage.usageLabel}
        className="my-2"
      />
      <p className="text-sm text-slate-600">
        <BidiText text={usage.remainingLabel + " · " + usage.remainingValue} />
      </p>
    </UnifiedModal>
  );
}
