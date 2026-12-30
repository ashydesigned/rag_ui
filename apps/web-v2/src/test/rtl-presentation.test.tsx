import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AppShell } from "@/components/AppShell";
import { BidiText } from "@/components/ui/BidiText";
import {
  CurrencyInput,
  numberToPersianWords,
} from "@/components/ui/CurrencyInput";
import { UnifiedModal } from "@/components/ui/UnifiedModal";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";

describe("RTL display and presentation", () => {
  it("isolates localized numbers, dates, filenames, IDs and complete Latin phrases", () => {
    const raw =
      "مبلغ 1,500,000 در تاریخ 1405/09/30 ساعت 14:25، فایل report-2026.csv و شناسه REQ-123 و Open AI و نسبت 25%";
    const { container } = render(
      <div dir="rtl">
        <BidiText text={raw} />
      </div>,
    );
    const values = [...container.querySelectorAll("bdi")].map(
      (el) => el.textContent,
    );
    expect(values).toEqual([
      "۱٬۵۰۰٬۰۰۰",
      "۱۴۰۵/۰۹/۳۰",
      "۱۴:۲۵",
      "report-2026.csv",
      "REQ-123",
      "Open AI",
      "۲۵٪",
    ]);
    expect(
      [...container.querySelectorAll("bdi")].every((el) => el.dir === "ltr"),
    ).toBe(true);
    expect(container.textContent).toContain("شناسه REQ-123");
    expect(raw).toContain("1,500,000");
  });
  it("preserves an all-numeric source identifier verbatim when explicitly identified", () => {
    const { container } = render(<BidiText text="00012345" literal />);
    expect(container.querySelector("bdi")).toHaveTextContent("00012345");
    expect(container.querySelector("bdi")).toHaveAttribute("dir", "ltr");
  });
  it("isolates identifiers in the rendered chat without changing the input content", () => {
    render(<AppShell />);
    const field = screen.getByRole("textbox");
    fireEvent.change(field, {
      target: { value: "مبلغ 500 و فایل budget.csv با شناسه ID-203" },
    });
    expect(field).toHaveValue("مبلغ 500 و فایل budget.csv با شناسه ID-203");
    fireEvent.keyDown(field, { key: "Enter" });
    expect(screen.getByText("budget.csv").tagName).toBe("BDI");
    expect(screen.getByText("ID-203").tagName).toBe("BDI");
    expect(screen.getByText("۵۰۰").tagName).toBe("BDI");
  });
  it("uses touch-size unit selectors and quick amounts, and keeps Persian number formatting", () => {
    const change = vi.fn();
    render(
      <CurrencyInput
        label="مبلغ"
        valueToman={1500000}
        onChangeToman={change}
        quickChipsToman={[2000000]}
      />,
    );
    expect(screen.getByRole("textbox")).toHaveValue("۱٬۵۰۰٬۰۰۰");
    for (const button of screen.getAllByRole("button"))
      expect(button).toHaveClass("min-h-11", "min-w-11");
    fireEvent.click(screen.getByRole("button", { name: /۲٬۰۰۰٬۰۰۰/ }));
    expect(change).toHaveBeenCalledWith(2000000);
    expect(numberToPersianWords(123)).toBe("صد و بیست و سه");
  });
  it("places modal title and footer outside the scrollable body and uses RTL table labels", () => {
    render(
      <UnifiedModal
        open
        onClose={vi.fn()}
        title="گزارش report.csv"
        footer={<button>تأیید</button>}
      >
        <Table>
          <TableBody>
            <TableRow>
              <TableCell>شماره CASE-12</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </UnifiedModal>,
    );
    const modal = screen.getByRole("dialog");
    const body = modal.querySelector('[data-scroll-region="modal"]')!;
    expect(within(modal).getByText("report.csv").tagName).toBe("BDI");
    expect(within(modal).getByText("CASE-12").tagName).toBe("BDI");
    expect(body.contains(screen.getByRole("heading"))).toBe(false);
    expect(body.contains(screen.getByRole("button", { name: "تأیید" }))).toBe(
      false,
    );
  });
});
