import type {
  AssessmentEntry,
  AssessmentResult,
  PriorityInputs,
  TopBarStat,
} from "@/data/mock-data";

export function visibleAssessments(catalog: readonly AssessmentEntry[]) {
  return catalog.filter((entry) => entry.kind === "assessment");
}

export function latestAssessment(
  catalog: readonly AssessmentEntry[],
): AssessmentResult | null {
  let latest: { result: AssessmentResult; date: number } | null = null;
  for (const entry of visibleAssessments(catalog)) {
    if (entry.status !== "completed") continue;
    const date = Date.parse(entry.completedAt);
    if (!Number.isFinite(date)) continue;
    if (!latest || date > latest.date) latest = { result: entry.result, date };
  }
  return latest?.result ?? null;
}

export function assessmentStatus(entry: AssessmentEntry) {
  return entry.status === "not-started"
    ? "شروع نشده"
    : entry.result.sample
      ? "تکمیل‌شده (نمونه)"
      : "تکمیل‌شده";
}

export function healthLabel(result: AssessmentResult | null) {
  return result ? String(result.score) : "شروع نشده";
}

function known(value: number | null): value is number {
  return value !== null && Number.isFinite(value);
}

export type CurrentPriority = {
  kind: "cash-deficit" | "emergency-gap" | "weakest-axis" | "first-assessment";
  label: string;
  detail: string;
};

/** User-defined precedence, never coercing absent financial values to zero. */
export function currentPriority(
  inputs: PriorityInputs,
  latest: AssessmentResult | null,
): CurrentPriority {
  if (known(inputs.cashBalanceToman) && inputs.cashBalanceToman < 0)
    return {
      kind: "cash-deficit",
      label: "رفع کسری نقد",
      detail: "بررسی کسری جریان نقد در پروندهٔ مالی.",
    };
  if (
    known(inputs.emergencyBalanceToman) &&
    known(inputs.emergencyTargetToman) &&
    inputs.emergencyBalanceToman >= 0 &&
    inputs.emergencyTargetToman > inputs.emergencyBalanceToman
  )
    return {
      kind: "emergency-gap",
      label: "تکمیل صندوق اضطراری",
      detail: "بررسی فاصلهٔ موجودی صندوق اضطراری تا هدف ثبت‌شده.",
    };
  const weakest = latest?.axes
    .filter(
      (axis) =>
        Number.isFinite(axis.score) && axis.score >= 0 && axis.score <= 100,
    )
    .reduce<AssessmentResult["axes"][number] | null>(
      (min, axis) => (!min || axis.score < min.score ? axis : min),
      null,
    );
  if (weakest)
    return {
      kind: "weakest-axis",
      label: `بهبود ${weakest.label}`,
      detail: "مرور ضعیف‌ترین محورِ آخرین ارزیابی تکمیل‌شده.",
    };
  return {
    kind: "first-assessment",
    label: "شروع نخستین آزمون",
    detail: "برای مشاهدهٔ نتیجه، نخستین آزمون را تکمیل کنید.",
  };
}

export function assessmentHeaderStats(
  result: AssessmentResult | null,
  priority: CurrentPriority,
): TopBarStat[] {
  return [
    {
      id: "health",
      label: result?.sample ? "سلامت مالی (نمونه)" : "سلامت مالی",
      value: healthLabel(result),
    },
    { id: "priority", label: "اولویت فعلی (نمونه)", value: priority.label },
    { id: "weekly", label: "اقدام‌های هفته" },
    { id: "review", label: "بررسی وضعیت" },
  ];
}
