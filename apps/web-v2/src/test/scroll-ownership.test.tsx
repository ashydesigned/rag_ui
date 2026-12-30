import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { AppShell } from "@/components/AppShell";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { UnifiedModal } from "@/components/ui/UnifiedModal";

describe("App scroll ownership", () => {
  it("keeps the scrollable page in AppShell and isolates only the sidebar history and prompt", () => {
    render(<AppShell />);
    const main = screen.getByRole("main", { name: "محتوای اصلی" });
    const sidebar = screen.getByRole("complementary", { name: "منوی اصلی" });
    const history = sidebar.querySelector('[data-scroll-region="history"]');
    const prompt = main.querySelector('[data-scroll-region="prompt"]');

    expect(main).toHaveAttribute("data-scroll-region", "main");
    expect(main).toHaveClass("overflow-y-auto", "no-scrollbar");
    expect(history).toHaveClass("overflow-y-auto", "overscroll-y-contain");
    expect(history).not.toContainElement(sidebar.querySelector("nav"));
    expect(sidebar).not.toHaveClass("overflow-y-auto");
    expect(prompt).toHaveClass("overscroll-y-contain");
    expect([...main.querySelectorAll(".overflow-y-auto")]).toEqual([prompt]);
    expect(main.querySelector(".overflow-x-auto")).toBeNull();
  });

  it("restores a named conversation's shell position when switching chats", () => {
    render(<AppShell />);
    const main = screen.getByRole("main");
    Object.defineProperties(main, {
      scrollHeight: { configurable: true, value: 2000 },
      clientHeight: { configurable: true, value: 500 },
    });
    fireEvent.click(screen.getByRole("button", { name: /برنامهٔ تسویهٔ بدهی/ }));
    main.scrollTop = 200;
    fireEvent.scroll(main);
    fireEvent.click(screen.getByRole("button", { name: /ساخت صندوق اضطراری/ }));
    main.scrollTop = 500;
    fireEvent.scroll(main);
    fireEvent.click(screen.getByRole("button", { name: /برنامهٔ تسویهٔ بدهی/ }));
    expect(main.scrollTop).toBe(200);
  });

  it("allows modal scrolling only inside its body", () => {
    render(
      <UnifiedModal open onClose={vi.fn()} title="پنجره آزمایشی" footer={<button>تأیید</button>}>
        محتوای طولانی
      </UnifiedModal>,
    );
    const modal = screen.getByRole("dialog");
    const body = modal.querySelector('[data-scroll-region="modal"]');
    expect(body).toHaveClass("overflow-y-auto", "overscroll-contain");
    expect([...modal.querySelectorAll(".overflow-y-auto")]).toEqual([body]);
    expect(body).not.toContainElement(screen.getByRole("button", { name: "تأیید" }));
  });

  it("limits mobile horizontal overflow to the table wrapper", () => {
    render(
      <Table><TableBody><TableRow><TableCell>تراکنش</TableCell></TableRow></TableBody></Table>,
    );
    const wrapper = screen.getByRole("table").parentElement;
    expect(wrapper).toHaveAttribute("data-scroll-region", "table");
    expect(wrapper).toHaveClass("max-sm:overflow-x-auto", "max-sm:overscroll-x-contain");
    expect(wrapper).not.toHaveClass("overflow-auto", "overflow-y-auto");
  });
});
