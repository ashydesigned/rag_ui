import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { AppShell } from "@/components/AppShell";
import {
  assessmentCatalog,
  sampleAssessmentResult,
  type AssessmentEntry,
  type PriorityInputs,
} from "@/data/mock-data";
import {
  assessmentHeaderStats,
  assessmentStatus,
  currentPriority,
  healthLabel,
  latestAssessment,
  visibleAssessments,
} from "@/lib/assessment-state";

afterEach(cleanup);
const ready: PriorityInputs = {
  cashBalanceToman: 1000,
  emergencyBalanceToman: 100,
  emergencyTargetToman: 100,
};

describe("actual mock state and priority precedence", () => {
  it("selects cash deficit before emergency gap and the last assessment", () => {
    expect(
      currentPriority(
        { ...ready, cashBalanceToman: -1, emergencyBalanceToman: 0 },
        sampleAssessmentResult,
      ).kind,
    ).toBe("cash-deficit");
    expect(
      currentPriority(
        { ...ready, cashBalanceToman: 0, emergencyBalanceToman: 0 },
        sampleAssessmentResult,
      ).kind,
    ).toBe("emergency-gap");
    expect(currentPriority(ready, sampleAssessmentResult)).toMatchObject({
      kind: "weakest-axis",
      label: "بهبود صندوق اضطراری",
    });
    expect(currentPriority(ready, null).kind).toBe("first-assessment");
  });
  it("does not assume absent data is zero; genuine score zero remains distinct from not started", () => {
    const absent = {
      cashBalanceToman: null,
      emergencyBalanceToman: null,
      emergencyTargetToman: 100,
    };
    expect(currentPriority(absent, null).kind).toBe("first-assessment");
    expect(currentPriority(absent, sampleAssessmentResult).kind).toBe(
      "weakest-axis",
    );
    const zero = { ...sampleAssessmentResult, score: 0 };
    expect(healthLabel(null)).toBe("شروع نشده");
    expect(healthLabel(zero)).toBe("0");
    expect(
      assessmentHeaderStats(null, currentPriority(absent, null))[0]?.value,
    ).toBe("شروع نشده");
  });
  it("filters internal single-question records and selects the most recent completed assessment only", () => {
    const first = assessmentCatalog.find(
      (entry) => entry.status === "completed",
    )!;
    const newer: AssessmentEntry = {
      id: "newer",
      title: "دوم",
      kind: "assessment",
      status: "completed",
      completedAt: "2026-12-29",
      result: { ...sampleAssessmentResult, score: 85 },
    };
    const internal: AssessmentEntry = {
      ...newer,
      id: "internal",
      kind: "single-question",
      completedAt: "2026-12-30",
      result: { ...sampleAssessmentResult, score: 100 },
    };
    expect(
      visibleAssessments([...assessmentCatalog, internal]).every(
        (entry) => entry.kind === "assessment",
      ),
    ).toBe(true);
    expect(latestAssessment([newer, first, internal])?.score).toBe(85);
    expect(
      latestAssessment(
        assessmentCatalog.filter((entry) => entry.status === "not-started"),
      ),
    ).toBeNull();
    const quick = assessmentCatalog.find(
      (entry) => entry.id === "quick-check",
    )!;
    expect(assessmentStatus(quick)).toBe("شروع نشده");
  });
  it("opens the actual catalog, omits self-assessment and shows an unstarted result without score or report", () => {
    render(<AppShell />);
    expect(
      screen.queryByRole("button", { name: "تغییر تم" }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /اولویت فعلی.*تکمیل صندوق اضطراری/ }),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "آزمون‌ها و ارزیابی" }));
    fireEvent.click(screen.getByRole("button", { name: "فهرست آزمون‌ها" }));
    const catalog = document.querySelector(
      "[data-assessment-catalog]",
    ) as HTMLElement;
    expect(catalog.querySelectorAll("[data-catalog-entry]")).toHaveLength(2);
    expect(
      within(catalog).queryByText("خودارزیابی تک‌سؤالی"),
    ).not.toBeInTheDocument();
    expect(within(catalog).getByText("شروع نشده")).toBeInTheDocument();
    fireEvent.click(
      within(catalog).getByRole("button", { name: /مشاهدهٔ وضعیت سنجش سریع/ }),
    );
    const card = screen.getByRole("region", { name: "آخرین تحلیل آزمون" });
    expect(within(card).getByText("شروع نشده")).toBeInTheDocument();
    expect(within(card).queryByText("امتیاز کلی")).not.toBeInTheDocument();
    expect(within(card).queryByRole("img")).not.toBeInTheDocument();
    expect(
      within(card).queryByRole("button", { name: "مشاهدهٔ تحلیل کامل" }),
    ).not.toBeInTheDocument();
  });
});
