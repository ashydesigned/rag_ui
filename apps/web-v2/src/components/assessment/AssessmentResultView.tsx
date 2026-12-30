import { ArrowRight } from "lucide-react";
import { AssessmentAnalysisCard } from "@/components/assessment/AssessmentAnalysisCard";
import { BidiText } from "@/components/ui/BidiText";
import type { AssessmentEntry } from "@/data/mock-data";

/** Only the completed-result preview; the assessment runner is a separate future screen. */
export function AssessmentResultView({
  entry,
  onBack,
}: {
  entry: AssessmentEntry;
  onBack: () => void;
}) {
  return (
    <div
      data-assessment-view
      dir="rtl"
      className="min-w-0 flex-1 bg-[var(--p4-bg)] px-3 py-4 text-slate-900 sm:px-6 sm:py-6"
    >
      <div className="mx-auto w-full min-w-0 max-w-5xl">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl font-extrabold wrap-anywhere">
            <BidiText
              text={`${entry.status === "completed" ? "نتیجهٔ" : "وضعیت"} ${entry.title}`}
            />
          </h1>
          <button
            type="button"
            onClick={onBack}
            className="flex min-h-11 min-w-11 items-center gap-2 rounded-xl border border-[#e2e8f0] bg-white px-3 text-sm font-semibold text-slate-700 hover:text-[#1d4ed8] focus-visible:outline-2 focus-visible:outline-[#1d4ed8]"
          >
            <ArrowRight size={18} strokeWidth={1.85} aria-hidden="true" />{" "}
            بازگشت به گفت‌وگو
          </button>
        </div>
        <AssessmentAnalysisCard result={entry.result} />
      </div>
    </div>
  );
}
