import { useId, useState } from "react";
import { ArrowLeft, FileText } from "lucide-react";
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
} from "recharts";
import { BidiText } from "@/components/ui/BidiText";
import { UnifiedModal } from "@/components/ui/UnifiedModal";
import { toPersianDigits } from "@/lib/format";
import type { AssessmentResult } from "@/data/mock-data";

/** Latest-result card: chart, summary and one full-report entry point. */
export function AssessmentAnalysisCard({
  result,
}: {
  result: AssessmentResult | null;
}) {
  const headingId = useId();
  const [openResult, setOpenResult] = useState<AssessmentResult | null>(null);
  const close = () => setOpenResult(null);
  return (
    <section
      data-assessment-analysis
      aria-labelledby={headingId}
      dir="rtl"
      className="min-w-0 rounded-2xl border border-[#e2e8f0] bg-white p-4 text-slate-900 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 id={headingId} className="text-lg font-extrabold wrap-anywhere">
            آخرین تحلیل آزمون
          </h2>
          {result && (
            <p className="mt-1 text-sm text-slate-500">
              <BidiText text={result.title} />
            </p>
          )}
        </div>
        {result?.sample && (
          <span className="rounded-full bg-[#f5f7fb] px-3 py-1 text-xs font-semibold text-slate-600">
            نتیجهٔ نمونه
          </span>
        )}
      </div>
      {result ? (
        <div
          data-analysis-layout
          className="mt-5 grid min-w-0 grid-cols-1 items-center gap-5 min-[1025px]:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] min-[1025px]:gap-7"
        >
          <figure data-analysis-chart className="m-0 min-w-0">
            <figcaption className="text-center text-sm font-medium text-slate-600">
              امتیاز محورهای آزمون از صد
            </figcaption>
            <div
              role="img"
              dir="ltr"
              aria-label={result.axes
                .map(
                  (axis) =>
                    `${axis.label}: ${toPersianDigits(axis.score)} از ۱۰۰`,
                )
                .join("؛ ")}
              className="h-[260px] w-full min-w-0 sm:h-[310px]"
            >
              <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                <RadarChart
                  data={result.axes.map((axis) => ({
                    ...axis,
                    tick: `${axis.shortLabel} ${toPersianDigits(axis.score)}`,
                  }))}
                  cx="50%"
                  cy="50%"
                  outerRadius="69%"
                  margin={{ top: 12, right: 8, bottom: 12, left: 8 }}
                >
                  <PolarGrid stroke="#cbd5e1" />
                  <PolarAngleAxis
                    dataKey="tick"
                    tick={{ fill: "#475569", fontSize: 12, fontWeight: 500 }}
                    tickLine={false}
                  />
                  <PolarRadiusAxis
                    domain={[0, 100]}
                    tick={false}
                    axisLine={false}
                  />
                  <Radar
                    dataKey="score"
                    stroke="#1d4ed8"
                    strokeWidth={2}
                    fill="#1d4ed8"
                    fillOpacity={0.16}
                    dot={{
                      r: 3,
                      fill: "#1d4ed8",
                      stroke: "#fff",
                      strokeWidth: 1,
                    }}
                    isAnimationActive={false}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </figure>
          <div
            data-analysis-summary
            className="min-w-0 border-t border-[#e2e8f0] pt-5 min-[1025px]:border-t-0 min-[1025px]:border-s min-[1025px]:ps-6 min-[1025px]:pt-0"
          >
            <p className="text-sm font-medium text-slate-600">امتیاز کلی</p>
            <div className="mt-1 flex flex-wrap items-baseline gap-2">
              <span className="text-4xl font-extrabold text-[#1d4ed8] tabular-nums">
                <BidiText text={result.score} />
              </span>
              <span className="text-sm text-slate-500">
                از <BidiText text={100} />
              </span>
            </div>
            <h3 className="mt-4 font-bold">خلاصهٔ تحلیل</h3>
            <p className="mt-2 text-sm leading-7 text-slate-700 wrap-anywhere">
              <BidiText text={result.summary} />
            </p>
            <button
              type="button"
              onClick={(event) => {
                event.currentTarget.focus({ preventScroll: true });
                setOpenResult(result);
              }}
              className="mt-5 flex min-h-11 w-full min-w-11 items-center justify-center gap-2 rounded-xl bg-[#1d4ed8] px-4 py-2 text-center text-sm font-bold text-white hover:bg-[#1e40af] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d4ed8] sm:w-fit"
            >
              <FileText
                size={18}
                strokeWidth={1.85}
                aria-hidden="true"
                className="shrink-0"
              />
              مشاهدهٔ تحلیل کامل
              <ArrowLeft
                size={16}
                strokeWidth={1.85}
                aria-hidden="true"
                className="shrink-0"
              />
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-5 border-t border-[#e2e8f0] pt-5">
          <p className="font-bold text-slate-700">شروع نشده</p>
          <p className="mt-2 text-sm leading-7 text-slate-600">
            بعد از تکمیل نخستین آزمون، نمودار و تحلیل در همین کارت نمایش داده
            می‌شوند.
          </p>
        </div>
      )}
      <UnifiedModal
        open={openResult !== null && openResult === result}
        onClose={close}
        title="تحلیل کامل آزمون"
        {...(openResult?.sample
          ? {
              description:
                "این گزارش صرفاً یک نمونه برای نمایش رابط کاربری است.",
            }
          : {})}
        size="lg"
        footer={
          <button
            type="button"
            onClick={close}
            className="min-h-11 min-w-11 rounded-xl bg-[#1d4ed8] px-5 text-sm font-bold text-white"
          >
            بستن گزارش
          </button>
        }
      >
        {openResult && (
          <div data-analysis-report className="min-w-0 space-y-5">
            {openResult.report.map((part) => (
              <section
                key={part.id}
                className="min-w-0 border-b border-[#e2e8f0] pb-4 last:border-b-0 last:pb-0"
              >
                <h3 className="text-base font-bold text-slate-900">
                  <BidiText text={part.heading} />
                </h3>
                <ul className="mt-2 list-disc space-y-2 ps-5 text-sm leading-7 text-slate-700 wrap-anywhere">
                  {part.items.map((item, i) => (
                    <li key={i}>
                      <BidiText text={item} />
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}
      </UnifiedModal>
    </section>
  );
}
