import { useState } from "react";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from "@tanstack/react-router";
import { UnifiedModal } from "@/components/ui/UnifiedModal";
import {
  CurrencyInput,
  numberToPersianWords,
} from "@/components/ui/CurrencyInput";
import { ExamExitGuard } from "@/components/ui/ExamExitGuard";
import { AppShell } from "@/components/AppShell";

afterEach(cleanup);

function ModalFixture() {
  const [open, setOpen] = useState(false);
  const [nested, setNested] = useState(false);
  const [text, setText] = useState("");
  return (
    <>
      <button onClick={() => setOpen(true)}>بازکردن پنجره</button>
      <button>کنترل بیرون</button>
      <UnifiedModal
        open={open}
        onClose={() => setOpen(false)}
        title="پنجره اول"
        footer={<button onClick={() => setOpen(false)}>انصراف</button>}
      >
        <input
          aria-label="نام"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button onClick={() => setNested(true)}>بازکردن پنجره دوم</button>
        <UnifiedModal
          open={nested}
          onClose={() => setNested(false)}
          title="پنجره دوم"
        >
          <button>عملیات داخل</button>
        </UnifiedModal>
      </UnifiedModal>
    </>
  );
}

describe("shared modal and keyboard controls", () => {
  it("captures focus, does not refocus on rerender, closes by Escape, restores opener", async () => {
    render(<ModalFixture />);
    const opener = screen.getByRole("button", { name: "بازکردن پنجره" });
    opener.focus();
    fireEvent.click(opener);
    const modal = screen.getByRole("dialog", { name: "پنجره اول" });
    await waitFor(() =>
      expect(modal).toContainElement(document.activeElement as HTMLElement),
    );
    const input = within(modal).getByRole("textbox", { name: "نام" });
    input.focus();
    fireEvent.change(input, { target: { value: "محمد" } });
    expect(input).toHaveFocus();
    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    await waitFor(() => expect(opener).toHaveFocus());
  });
  it("closes only the top modal and returns focus to its own opener", async () => {
    render(<ModalFixture />);
    const outer = screen.getByRole("button", { name: "بازکردن پنجره" });
    outer.focus();
    fireEvent.click(outer);
    const inner = screen.getByRole("button", { name: "بازکردن پنجره دوم" });
    inner.focus();
    fireEvent.click(inner);
    expect(
      screen.getByRole("dialog", { name: "پنجره دوم" }),
    ).toBeInTheDocument();
    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(() =>
      expect(
        screen.queryByRole("dialog", { name: "پنجره دوم" }),
      ).not.toBeInTheDocument(),
    );
    expect(
      screen.getByRole("dialog", { name: "پنجره اول" }),
    ).toBeInTheDocument();
    await waitFor(() => expect(inner).toHaveFocus());
  });
  it("retains accessible names on all current app buttons", () => {
    render(<AppShell />);
    for (const control of screen.getAllByRole("button"))
      expect(control).toHaveAccessibleName();
  });
  it("does not close a non-dismissible modal on Escape", () => {
    const close = vi.fn();
    render(
      <UnifiedModal
        open
        onClose={close}
        title="پنجره ضروری"
        dismissible={false}
      >
        <button>ادامه</button>
      </UnifiedModal>,
    );
    fireEvent.keyDown(document, { key: "Escape" });
    expect(close).not.toHaveBeenCalled();
    expect(
      screen.queryByRole("button", { name: "بستن پنجره" }),
    ).not.toBeInTheDocument();
  });
});

function AmountFixture({ required = false }: { required?: boolean }) {
  const [value, setValue] = useState<number | null>(null);
  return (
    <CurrencyInput
      label="مبلغ"
      valueToman={value}
      onChangeToman={setValue}
      required={required}
      quickChipsToman={[5000]}
    />
  );
}

describe("exact currency input", () => {
  it("round-trips rials below ten without rounding away a rial", () => {
    render(<AmountFixture />);
    const input = screen.getByRole("textbox");
    fireEvent.click(screen.getByRole("button", { name: "ریال" }));
    fireEvent.change(input, { target: { value: "۱۱" } });
    expect(input).toHaveValue("۱۱");
    fireEvent.click(screen.getByRole("button", { name: "تومان" }));
    expect(input).toHaveValue("۱٫۱");
    expect(screen.getByText("یک و یک دهم تومان")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "ریال" }));
    expect(input).toHaveValue("۱۱");
  });
  it("localizes Persian/Arabic/Latin digits, rejects letters and invalid decimal precision, and clears errors with valid input/chips", () => {
    render(<AmountFixture />);
    const input = screen.getByRole("textbox");
    fireEvent.change(input, { target: { value: "١٢,300" } });
    expect(input).toHaveValue("۱۲٬۳۰۰");
    fireEvent.change(input, { target: { value: "abc" } });
    expect(input).toHaveValue("۱۲٬۳۰۰");
    expect(screen.getByRole("alert")).toHaveTextContent("حذف کنید");
    expect(input).toHaveAttribute("aria-invalid", "true");
    fireEvent.change(input, { target: { value: "۱۲٫۳۴" } });
    expect(screen.getByRole("alert")).toHaveTextContent("یک رقم اعشار");
    fireEvent.click(screen.getByRole("button", { name: /۵٬۰۰۰/ }));
    expect(input).toHaveValue("۵٬۰۰۰");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(numberToPersianWords(999999999999999)).not.toBe("");
  });
  it("reports a required amount in Persian with a recovery action", () => {
    render(<AmountFixture required />);
    const input = screen.getByRole("textbox");
    fireEvent.blur(input);
    expect(screen.getByRole("alert")).toHaveTextContent(
      "مبلغ را به عدد وارد کنید",
    );
    expect(input).toHaveAttribute("required");
    expect(input).toHaveAttribute(
      "aria-describedby",
      screen.getByRole("alert").id,
    );
    fireEvent.change(input, { target: { value: "123" } });
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});

describe("exam route exit protection", () => {
  it("blocks dirty navigation, permits staying, and proceeds only after explicit leave", async () => {
    const root = createRootRoute({ component: () => <Outlet /> });
    function Exam() {
      const [dirty, setDirty] = useState(false);
      return (
        <>
          <button onClick={() => setDirty(true)}>ویرایش پاسخ</button>
          <button onClick={() => router.history.push("/next")}>
            ترک آزمون
          </button>
          <ExamExitGuard dirty={dirty} />
        </>
      );
    }
    const exam = createRoute({
      getParentRoute: () => root,
      path: "/",
      component: Exam,
    });
    const next = createRoute({
      getParentRoute: () => root,
      path: "next",
      component: () => <p>صفحه مقصد</p>,
    });
    const router = createRouter({
      routeTree: root.addChildren([exam, next]),
      history: createMemoryHistory({ initialEntries: ["/"] }),
    });
    render(<RouterProvider router={router} />);
    fireEvent.click(await screen.findByRole("button", { name: "ویرایش پاسخ" }));
    fireEvent.click(screen.getByRole("button", { name: "ترک آزمون" }));
    const first = await screen.findByRole("dialog", { name: "خروج از آزمون؟" });
    expect(router.history.location.pathname).toBe("/");
    fireEvent.click(within(first).getByRole("button", { name: "ادامه آزمون" }));
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    expect(router.history.location.pathname).toBe("/");
    fireEvent.click(screen.getByRole("button", { name: "ترک آزمون" }));
    const second = await screen.findByRole("dialog", {
      name: "خروج از آزمون؟",
    });
    fireEvent.click(
      within(second).getByRole("button", { name: "خروج بدون ذخیره" }),
    );
    await screen.findByText("صفحه مقصد");
    expect(router.history.location.pathname).toBe("/next");
  });
});
