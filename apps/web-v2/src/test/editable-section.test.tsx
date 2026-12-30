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
import { AppShell } from "@/components/AppShell";
import {
  EditableSection,
  type SectionField,
} from "@/components/ui/EditableSection";
import { GuideCard } from "@/components/ui/GuideCard";

afterEach(cleanup);

function Fixture({
  fail = false,
  save = vi.fn(),
}: {
  fail?: boolean;
  save?: (fields: readonly SectionField[]) => void;
}) {
  const [first, setFirst] = useState<readonly SectionField[]>([
    {
      id: "name",
      label: "عنوان",
      kind: "text",
      value: "بخش اول",
      required: true,
    },
  ]);
  const [second, setSecond] = useState<readonly SectionField[]>([
    {
      id: "amount",
      label: "مبلغ",
      kind: "currency",
      value: 5000,
      required: true,
    },
  ]);
  return (
    <>
      <EditableSection
        title="مشخصات"
        fields={first}
        onSave={(fields) => {
          if (fail) throw new Error("failure");
          save(fields);
          setFirst(fields);
        }}
      />
      <EditableSection
        title="بودجه"
        fields={second}
        onSave={(fields) => {
          save(fields);
          setSecond(fields);
        }}
      />
    </>
  );
}

describe("section-local editing", () => {
  it("opens only the chosen fields, leaves cards read-only, updates the same section and announces success", async () => {
    const save = vi.fn();
    render(<Fixture save={save} />);
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    const pencil = screen.getByRole("button", { name: "ویرایش مشخصات" });
    pencil.focus();
    fireEvent.click(pencil);
    const modal = screen.getByRole("dialog", { name: "ویرایش مشخصات" });
    expect(within(modal).queryByText("مبلغ")).not.toBeInTheDocument();
    fireEvent.change(within(modal).getByRole("textbox", { name: "عنوان" }), {
      target: { value: "عنوان تازه" },
    });
    fireEvent.click(within(modal).getByRole("button", { name: "ثبت" }));
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    expect(save).toHaveBeenCalledWith([
      {
        id: "name",
        label: "عنوان",
        kind: "text",
        value: "عنوان تازه",
        required: true,
      },
    ]);
    expect(screen.getByText("عنوان تازه")).toBeInTheDocument();
    expect(screen.getByText(/۵٬۰۰۰/)).toBeInTheDocument();
    expect(
      within(screen.getByRole("region", { name: "مشخصات" })).getByRole(
        "status",
      ),
    ).toHaveTextContent("با موفقیت ثبت شد");
    await waitFor(() => expect(pencil).toHaveFocus());
  });

  it("cancels and reopens the original value, without saving or showing success", () => {
    const save = vi.fn();
    render(<Fixture save={save} />);
    const pencil = screen.getByRole("button", { name: "ویرایش مشخصات" });
    fireEvent.click(pencil);
    fireEvent.change(screen.getByRole("textbox"), {
      target: { value: "لغو شود" },
    });
    fireEvent.click(screen.getByRole("button", { name: "انصراف" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    fireEvent.click(pencil);
    expect(screen.getByRole("textbox")).toHaveValue("بخش اول");
    expect(save).not.toHaveBeenCalled();
  });

  it("retains entered data and stays open on save failure; rejects blank required text", () => {
    const save = vi.fn();
    render(<Fixture fail save={save} />);
    fireEvent.click(screen.getByRole("button", { name: "ویرایش مشخصات" }));
    const input = screen.getByRole("textbox");
    fireEvent.change(input, { target: { value: "  " } });
    fireEvent.click(screen.getByRole("button", { name: "ثبت" }));
    expect(
      screen.getByText(/الزامی است؛ مقدار را وارد کنید/),
    ).toBeInTheDocument();
    fireEvent.change(input, { target: { value: "متن قابل بازیابی" } });
    fireEvent.click(screen.getByRole("button", { name: "ثبت" }));
    expect(
      screen.getByText(/ثبت انجام نشد؛ داده‌ها حفظ شده‌اند/),
    ).toBeInTheDocument();
    expect(input).toHaveValue("متن قابل بازیابی");
    expect(save).not.toHaveBeenCalled();
  });

  it("uses CurrencyInput for amounts and does not save rejected letters", () => {
    const save = vi.fn();
    render(<Fixture save={save} />);
    fireEvent.click(screen.getByRole("button", { name: "ویرایش بودجه" }));
    const dialog = screen.getByRole("dialog", { name: "ویرایش بودجه" });
    expect(within(dialog).queryByText("عنوان")).not.toBeInTheDocument();
    const amount = within(dialog).getByRole("textbox");
    fireEvent.change(amount, { target: { value: "abc" } });
    fireEvent.click(within(dialog).getByRole("button", { name: "ثبت" }));
    expect(save).not.toHaveBeenCalled();
    expect(dialog).toBeInTheDocument();
    fireEvent.change(amount, { target: { value: "12345" } });
    fireEvent.click(within(dialog).getByRole("button", { name: "ثبت" }));
    expect(save).toHaveBeenCalledWith([
      {
        id: "amount",
        label: "مبلغ",
        kind: "currency",
        value: 12345,
        required: true,
      },
    ]);
    expect(screen.getByText(/۱۲٬۳۴۵/)).toBeInTheDocument();
  });

  it("refreshes the actual mock account and side rail without editing plan/usage", async () => {
    render(<AppShell />);
    const account = within(screen.getByRole("complementary")).getByRole(
      "button",
      { name: "حساب کاربری" },
    );
    fireEvent.click(account);
    const pencil = screen.getByRole("button", { name: "ویرایش مشخصات حساب" });
    pencil.focus();
    fireEvent.click(pencil);
    const modal = screen.getByRole("dialog", { name: "ویرایش مشخصات حساب" });
    expect(within(modal).getAllByRole("textbox")).toHaveLength(1);
    fireEvent.change(
      within(modal).getByRole("textbox", { name: "نام نمایشی" }),
      { target: { value: "آرش رضایی" } },
    );
    fireEvent.click(within(modal).getByRole("button", { name: "ثبت" }));
    const parent = await screen.findByRole("dialog", { name: "حساب کاربری" });
    expect(within(parent).getByText("آرش رضایی")).toBeInTheDocument();
    expect(within(parent).getByText("پلن حرفه‌ای")).toBeInTheDocument();
    expect(within(parent).getByRole("status")).toHaveTextContent(
      "تغییرات با موفقیت ثبت شد",
    );
    fireEvent.click(within(parent).getByRole("button", { name: "بستن پنجره" }));
    expect(within(account).getByText("آرش رضایی")).toBeInTheDocument();
  });
});

describe("shared guide card", () => {
  it.each(["فرم", "کاربرگ", "آزمون"])(
    "uses the same accessible disclosure and Persian example for %s",
    (kind) => {
      render(
        <GuideCard
          title={`راهنمای ${kind}`}
          instructions="مقدار واقعی را وارد کنید."
          example="برای نمونه، مبلغ ۵۰۰۰ تومان."
        />,
      );
      const trigger = screen.getByRole("button", { name: `راهنمای ${kind}` });
      expect(trigger).toHaveAttribute("aria-expanded", "false");
      expect(screen.queryByText("مثال")).not.toBeInTheDocument();
      fireEvent.click(trigger);
      expect(trigger).toHaveAttribute("aria-expanded", "true");
      expect(
        screen.getByRole("region", { name: `راهنمای ${kind}` }),
      ).toBeInTheDocument();
      expect(screen.getByText("مثال")).toBeInTheDocument();
      expect(document.querySelector("[data-guide-video]")).toBeNull();
      fireEvent.click(trigger);
      expect(screen.queryByText("مثال")).not.toBeInTheDocument();
    },
  );
  it("renders the optional video slot only when expanded", () => {
    render(
      <GuideCard
        title="راهنما"
        instructions="متن"
        example="مثال فارسی"
        video={<video controls aria-label="ویدیوی راهنما" />}
      />,
    );
    expect(document.querySelector("video")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "راهنما" }));
    expect(document.querySelector("[data-guide-video] video")).not.toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "راهنما" }));
    expect(document.querySelector("video")).toBeNull();
  });
});
