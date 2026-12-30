import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { AppShell, SIDEBAR_PREFERENCE_KEY } from "@/components/AppShell";
import { recentChats } from "@/data/mock-data";

const sixChats = [
  ...recentChats,
  ...recentChats
    .slice(0, 2)
    .map((chat) => ({ ...chat, id: `test-${chat.id}` })),
];

const initialWidth = window.innerWidth;
beforeEach(() => {
  window.innerWidth = 1440;
});
afterEach(() => {
  window.innerWidth = initialWidth;
  cleanup();
  localStorage.removeItem(SIDEBAR_PREFERENCE_KEY);
});

describe("BUG-26: stable sidebar", () => {
  it("keeps history, finance, and account as independent sibling regions for zero and six chats", () => {
    const { rerender } = render(<AppShell chats={[]} />);
    const shell = screen.getByRole("complementary");
    const history = shell.querySelector('[data-scroll-region="history"]')!;
    const finance = shell.querySelector<HTMLElement>("[data-sidebar-financial]")!;
    const account = shell.querySelector<HTMLElement>("[data-sidebar-account]")!;
    expect(history).toHaveClass("min-h-0", "flex-1", "overflow-y-auto");
    expect(finance).toHaveClass("shrink-0");
    expect(account).toHaveClass("shrink-0");
    expect(history).not.toContainElement(finance);
    expect(history).not.toContainElement(account);
    expect(
      within(history as HTMLElement).getByRole("button", {
        name: /گفت‌وگوهای شما/,
      }),
    ).toHaveTextContent("۰");
    rerender(<AppShell chats={sixChats} />);
    expect(shell.querySelector("[data-sidebar-financial]")).toBe(finance);
    expect(shell.querySelector("[data-sidebar-account]")).toBe(account);
    expect(
      within(history as HTMLElement).getByRole("button", {
        name: /گفت‌وگوهای شما/,
      }),
    ).toHaveTextContent("۶");
  });

  it("remembers desktop rail across remounts; account and financial icons still exist", () => {
    const { unmount } = render(<AppShell />);
    const sidebar = screen.getByRole("complementary");
    fireEvent.click(
      within(sidebar).getByRole("button", { name: "بستن سایدبار" }),
    );
    expect(sidebar).toHaveAttribute("data-sidebar-mode", "rail");
    expect(localStorage.getItem(SIDEBAR_PREFERENCE_KEY)).toBe("true");
    expect(
      within(sidebar).getByRole("button", { name: "داشبورد مالی من" }),
    ).toBeInTheDocument();
    fireEvent.click(
      within(sidebar).getByRole("button", { name: "حساب کاربری" }),
    );
    expect(
      screen.getByRole("dialog", { name: "حساب کاربری" }),
    ).toBeInTheDocument();
    unmount();
    render(<AppShell />);
    expect(screen.getByRole("complementary")).toHaveAttribute(
      "data-sidebar-mode",
      "rail",
    );
  });

  it("focus mode uses a manual drawer and preserves rail preference", () => {
    localStorage.setItem(SIDEBAR_PREFERENCE_KEY, "true");
    render(<AppShell />);
    const main = screen.getByRole("main");
    fireEvent.click(within(main).getByRole("button", { name: "حالت تمرکز" }));
    const sidebar = document.querySelector("aside")!;
    expect(sidebar).toHaveAttribute("data-sidebar-mode", "drawer");
    expect(sidebar).toHaveAttribute("inert");
    fireEvent.click(
      within(main).getByRole("button", { name: "باز کردن سایدبار" }),
    );
    expect(sidebar).not.toHaveAttribute("inert");
    fireEvent.click(
      within(sidebar).getByRole("button", { name: /برنامهٔ تسویهٔ بدهی/ }),
    );
    expect(sidebar).not.toHaveAttribute("inert");
    fireEvent.click(
      within(sidebar).getByRole("button", { name: "گفت‌وگوی تازه" }),
    );
    expect(sidebar).not.toHaveAttribute("inert");
    fireEvent.click(
      within(sidebar).getByRole("button", { name: "بستن سایدبار" }),
    );
    expect(sidebar).toHaveAttribute("inert");
    fireEvent.click(
      within(main).getByRole("button", { name: "خروج از حالت تمرکز" }),
    );
    expect(sidebar).toHaveAttribute("data-sidebar-mode", "rail");
    expect(localStorage.getItem(SIDEBAR_PREFERENCE_KEY)).toBe("true");
  });
});
