import { ArrowLeft, ArrowRight } from "lucide-react";
import { BidiText } from "@/components/ui/BidiText";
import { assessmentStatus, visibleAssessments } from "@/lib/assessment-state";
import type { AssessmentEntry } from "@/data/mock-data";

export function AssessmentCatalogView({
  entries,
  onSelect,
  onBack,
}: {
  entries: readonly AssessmentEntry[];
  onSelect: (id: string) => void;
  onBack: () => void;
}) {
  return (
    <div
      data-assessment-catalog
      dir="rtl"
      className="min-w-0 flex-1 bg-[var(--p4-bg)] px-3 py-4 text-[var(--p4-text)] sm:px-6 sm:py-6"
    >
      <div className="mx-auto w-full min-w-0 max-w-5xl">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl font-extrabold">فهرست آزمون‌ها</h1>
          <button
            type="button"
            onClick={onBack}
            className="flex min-h-11 min-w-11 items-center gap-2 rounded-xl border border-[var(--p4-border)] bg-white px-3 text-sm font-semibold"
          >
            <ArrowRight size={18} strokeWidth={1.85} aria-hidden="true" />
            بازگشت به گفت‌وگو
          </button>
        </div>
        <div className="grid min-w-0 grid-cols-1 gap-3 min-[1025px]:grid-cols-2">
          {visibleAssessments(entries).map((entry) => (
            <article
              key={entry.id}
              data-catalog-entry={entry.id}
              className="min-w-0 space-y-3 rounded-2xl border border-[var(--p4-border)] bg-white p-4 wrap-anywhere"
            >
              <h2 className="font-bold">
                <BidiText text={entry.title} />
              </h2>
              <p className="flex items-center gap-2 text-sm text-[var(--p4-text-muted)]">
                {entry.status === "completed" && (
                  <span
                    aria-hidden="true"
                    className="h-2.5 w-2.5 shrink-0 rounded-full bg-[var(--p4-success)]"
                  />
                )}
                {assessmentStatus(entry)}
              </p>
              <button
                type="button"
                aria-label={`مشاهدهٔ وضعیت ${entry.title}`}
                onClick={() => onSelect(entry.id)}
                className="flex min-h-11 min-w-11 items-center gap-2 rounded-xl border border-[var(--p4-border)] px-3 text-sm font-bold text-[var(--p4-primary)] hover:bg-[var(--bg-hover)]"
              >
                مشاهدهٔ وضعیت{" "}
                <ArrowLeft size={16} strokeWidth={1.85} aria-hidden="true" />
              </button>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
