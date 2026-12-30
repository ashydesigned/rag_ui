import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { AssessmentAnalysisCard } from "@/components/assessment/AssessmentAnalysisCard";
import { AppShell } from "@/components/AppShell";
import { sampleAssessmentResult } from "@/data/mock-data";

// Browser geometry is verified separately; jsdom needs ResizeObserver for Recharts.
beforeAll(() => {
  if (!globalThis.ResizeObserver) {
    globalThis.ResizeObserver = class {
      observe() {}
      unobserve() {}
      disconnect() {}
    };
  }
});
afterEach(cleanup);

describe("unified assessment analysis", () => {
  it("places one summary and the chart in the same card, exposes report only via UnifiedModal", async () => {
    render(<AssessmentAnalysisCard result={sampleAssessmentResult} />);
    const card = screen.getByRole("region", { name: "آخرین تحلیل آزمون" });
    const chart = card.querySelector("[data-analysis-chart]");
    const summary = card.querySelector("[data-analysis-summary]");
    expect(chart?.parentElement).toBe(summary?.parentElement);
    expect(card.querySelectorAll("[data-analysis-summary]")).toHaveLength(1);
    expect(within(card).getByRole("img")).toHaveAccessibleName(
      /صندوق اضطراری: ۵۰ از ۱۰۰/,
    );
    expect(screen.queryByText("نقاط قوت")).not.toBeInTheDocument();
    const opener = within(card).getByRole("button", {
      name: "مشاهدهٔ تحلیل کامل",
    });
    fireEvent.click(opener);
    const dialog = screen.getByRole("dialog", { name: "تحلیل کامل آزمون" });
    expect(dialog).toHaveAttribute("data-unified-modal");
    expect(within(dialog).getByText("نقاط قوت")).toBeInTheDocument();
    expect(within(dialog).getByText("موارد قابل اصلاح")).toBeInTheDocument();
    expect(
      within(dialog).getByText("گام پیشنهادی در نمونه"),
    ).toBeInTheDocument();
    expect(document.querySelectorAll("[data-analysis-report]")).toHaveLength(1);
    expect(within(dialog).queryByText("خلاصهٔ تحلیل")).not.toBeInTheDocument();
    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    await waitFor(() => expect(opener).toHaveFocus());
    expect(screen.queryByText("نقاط قوت")).not.toBeInTheDocument();
  });

  it("does not invent a zero score, chart or full report before the first completed assessment", () => {
    render(<AssessmentAnalysisCard result={null} />);
    expect(screen.getByText("شروع نشده")).toBeInTheDocument();
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(screen.queryByText("امتیاز کلی")).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "مشاهدهٔ تحلیل کامل" }),
    ).not.toBeInTheDocument();
  });

  it("opens the sample result from the actual sidebar without discarding the chat draft", () => {
    render(<AppShell />);
    const draft = screen.getByRole("textbox");
    fireEvent.change(draft, { target: { value: "پیش‌نویس گفت‌وگو" } });
    fireEvent.click(screen.getByRole("button", { name: "آزمون‌ها و ارزیابی" }));
    const resultButton = screen.getByRole("button", {
      name: "آزمون سلامت مالی",
    });
    fireEvent.click(resultButton);
    expect(resultButton).toHaveAttribute("aria-current", "page");
    expect(
      screen.getByRole("heading", { name: "نتیجهٔ آزمون سلامت مالی" }),
    ).toBeInTheDocument();
    expect(screen.getByText("نتیجهٔ نمونه")).toBeInTheDocument();
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    expect(document.querySelectorAll("[data-scroll-region=main]")).toHaveLength(
      1,
    );
    fireEvent.click(screen.getByRole("button", { name: "بازگشت به گفت‌وگو" }));
    expect(screen.getByRole("textbox")).toHaveValue("پیش‌نویس گفت‌وگو");
    expect(
      screen.queryByRole("heading", { name: "نتیجهٔ آزمون سلامت مالی" }),
    ).not.toBeInTheDocument();
  });
});
