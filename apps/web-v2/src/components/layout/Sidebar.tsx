import {
  ChevronDown,
  ClipboardCheck,
  ClipboardList,
  Folder,
  GraduationCap,
  LayoutDashboard,
  Menu,
  MessageCircle,
  Plus,
  Shield,
} from "lucide-react";
import { useCallback, useRef, useState, type ReactNode } from "react";

import { brand, folders, navItems, recentChats, usageQuota, userProfile } from "@/data/mock-data";
import { toPersianDigits } from "@/lib/format";

import { UsagePopover } from "./UsagePopover";

const navIcons = [Shield, LayoutDashboard, ClipboardCheck, ClipboardList, GraduationCap];

interface SidebarProps {
  /** Desktop icon-only rail (the pasted code calls this `collapsed`). */
  rail: boolean;
  mobileOpen: boolean;
  activeChatId: string | null;
  onToggle: () => void;
  onCloseMobile: () => void;
  onNewChat: () => void;
  onOpenChat: (chatId: string) => void;
}

export function Sidebar({
  rail: collapsed,
  mobileOpen,
  activeChatId,
  onToggle,
  onNewChat,
  onOpenChat,
}: SidebarProps) {
  const [openAcc, setOpenAcc] = useState<Record<string, boolean>>({ folders: true, chats: true });
  const [openNav, setOpenNav] = useState<Record<string, boolean>>({ dashboard: true });
  const [usageOpen, setUsageOpen] = useState(false);
  const usageRef = useRef<HTMLDivElement>(null);
  const closeUsage = useCallback(() => setUsageOpen(false), []);
  const toggle = (k: string) => setOpenAcc((p) => ({ ...p, [k]: !p[k] }));

  return (
    <aside
      aria-label="منوی اصلی"
      className={`fixed min-[1025px]:static inset-y-0 right-0 z-50 h-full flex flex-col shrink-0
      bg-[var(--bg-surface)] border-l border-[var(--border-subtle)] transition-[translate,width,visibility,box-shadow] duration-300 ease-out motion-reduce:transition-none
      ${collapsed ? "min-[1025px]:w-[60px]" : "min-[1025px]:w-[260px]"} w-[280px] max-w-[85vw]
      ${mobileOpen ? "translate-x-0 shadow-2xl min-[1025px]:shadow-none" : "translate-x-full invisible min-[1025px]:visible min-[1025px]:translate-x-0"}`}
    >
      <div
        className={`flex shrink-0 items-center gap-2.5 p-2 min-h-[62px] ${collapsed ? "justify-center" : ""}`}
      >
        {!collapsed && (
          <button
            type="button"
            className="flex min-h-11 items-center gap-2.5 flex-1 min-w-0"
            onClick={() => location.reload()}
          >
            <span className="w-9 h-9 rounded-xl bg-[var(--accent)] grid place-items-center shrink-0">
              <Shield size={18} className="text-[var(--bg-app)]" />
            </span>
            <span className="min-w-0 text-start">
              <p className="font-extrabold text-[14px] whitespace-nowrap">{brand.title}</p>
              <p className="text-[10px] text-[var(--text-muted)] -mt-1">ثروت‌سازِ هوشمند شما</p>
            </span>
          </button>
        )}
        <button
          type="button"
          aria-label={collapsed ? "باز کردن سایدبار" : "بستن سایدبار"}
          onClick={onToggle}
          className="w-11 h-11 shrink-0 rounded-xl grid place-items-center text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]"
        >
          <Menu size={18} />
        </button>
      </div>

      <div className="flex min-h-0 flex-1 flex-col px-2 pb-3">
        <button
          type="button"
          onClick={onNewChat}
          aria-label={brand.newChatLabel}
          className="w-full min-h-11 shrink-0 flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold text-[13.5px]
            bg-[var(--accent)] text-[var(--bg-app)] shadow-[0_8px_20px_-8px_var(--accent-glow)]"
        >
          <Plus size={16} /> {!collapsed && brand.newChatLabel}
        </button>

        {!collapsed && (
          <>
            <div
              data-scroll-region="history"
              aria-label="تاریخچهٔ گفت‌وگوها"
              tabIndex={0}
              className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-y-contain thin-scrollbar"
            >
              <AccRow
                icon={<Folder size={15} />}
                label={brand.foldersLabel}
                n={folders.length}
                open={Boolean(openAcc["folders"])}
                onClick={() => toggle("folders")}
              />
              {openAcc["folders"] &&
                folders.map((f) => <Item key={f.id} icon={<Folder size={15} />} label={f.name} />)}

              <AccRow
                icon={<MessageCircle size={15} />}
                label={brand.chatsLabel}
                n={recentChats.length}
                open={Boolean(openAcc["chats"])}
                onClick={() => toggle("chats")}
              />
              {openAcc["chats"] &&
                recentChats.map((c) => (
                  <Item
                    key={c.id}
                    icon={<MessageCircle size={15} />}
                    label={c.title}
                    meta={c.meta}
                    active={c.id === activeChatId}
                    onClick={() => onOpenChat(c.id)}
                  />
                ))}
            </div>

            <nav className="mt-3 shrink-0 border-t border-[var(--border-subtle)] pt-1">
              {navItems.map((n, i) => {
                const I = navIcons[i] ?? Shield;
                const open = Boolean(openNav[n.id]);
                return (
                  <div key={n.id}>
                    <button
                      type="button"
                      {...(n.children ? { "aria-expanded": open } : {})}
                      onClick={() =>
                        n.children && setOpenNav((p) => ({ ...p, [n.id]: !p[n.id] }))
                      }
                      className="w-full h-11 flex items-center gap-2.5 px-2.5 rounded-xl text-[13px] font-medium
                      text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] whitespace-nowrap"
                    >
                      <I size={16} className="shrink-0 text-[var(--text-muted)]" />
                      <span className="truncate">{n.label}</span>
                      {n.badge && (
                        <span className="ms-auto text-[10px] font-bold px-2 rounded-full bg-[var(--accent-soft)] text-[var(--text-primary)]">
                          {n.badge}
                        </span>
                      )}
                      {n.children && (
                        <ChevronDown
                          size={14}
                          className={`ms-auto shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
                        />
                      )}
                    </button>
                    {open &&
                      n.children?.map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          className="w-full h-11 ps-9 flex items-center rounded-xl text-[12.5px]
                      text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] whitespace-nowrap truncate"
                        >
                          {s.label}
                        </button>
                      ))}
                  </div>
                );
              })}
            </nav>
          </>
        )}
      </div>

      <div ref={usageRef} className="relative shrink-0 p-2 border-t border-[var(--border-subtle)]">
        <UsagePopover
          open={usageOpen}
          usage={usageQuota}
          containerRef={usageRef}
          onClose={closeUsage}
        />
        <div className={`flex items-center gap-2.5 ${collapsed ? "flex-col" : ""}`}>
          <span
            aria-hidden="true"
            className="w-9 h-9 shrink-0 rounded-full grid place-items-center text-[var(--bg-app)] font-bold text-xs
            bg-linear-to-br from-neutral-600 to-neutral-800"
          >
            {userProfile.initials}
          </span>
          {!collapsed && (
            <span className="min-w-0">
              <p className="text-[12.5px] font-bold whitespace-nowrap">{userProfile.name}</p>
              <p className="text-[10px] text-[var(--text-muted)] -mt-0.5">
                {userProfile.plan} · فعال
              </p>
            </span>
          )}
          <button
            type="button"
            aria-label="وضعیت مصرف"
            aria-expanded={usageOpen}
            onClick={() => setUsageOpen((v) => !v)}
            className={`relative w-11 h-11 shrink-0 grid place-items-center rounded-full hover:scale-105 transition-transform ${collapsed ? "" : "ms-auto"}`}
          >
            <svg viewBox="0 0 40 40" className="absolute inset-0 -rotate-90" aria-hidden="true">
              <circle
                cx="20"
                cy="20"
                r="16"
                stroke="var(--border-subtle)"
                strokeWidth="4"
                fill="none"
              />
              <circle
                cx="20"
                cy="20"
                r="16"
                stroke="var(--accent)"
                strokeWidth="4"
                fill="none"
                strokeDasharray="100.5"
                strokeDashoffset={100.5 * (1 - usageQuota.percent / 100)}
                strokeLinecap="round"
              />
            </svg>
            <b className="text-[8.5px] font-black text-[var(--text-primary)] num">
              {toPersianDigits(usageQuota.percent)}٪
            </b>
          </button>
        </div>
      </div>
    </aside>
  );
}

interface AccRowProps {
  icon: ReactNode;
  label: string;
  n: number;
  open: boolean;
  onClick: () => void;
}

function AccRow({ icon, label, n, open, onClick }: AccRowProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-expanded={open}
      className="w-full min-h-11 flex items-center gap-2 py-2 px-1 text-[12.5px] font-bold text-[var(--text-muted)]"
    >
      {icon}
      <span>{label}</span>
      <span className="ms-auto text-[10px] font-bold px-2 rounded-full bg-[var(--bg-elevated)] num">
        {toPersianDigits(n)}
      </span>
      <ChevronDown size={14} className={`transition-transform ${open ? "rotate-180" : ""}`} />
    </button>
  );
}

interface ItemProps {
  icon: ReactNode;
  label: string;
  meta?: string;
  active?: boolean;
  onClick?: () => void;
}

function Item({ icon, label, meta, active, onClick }: ItemProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? "true" : undefined}
      className={`w-full h-11 flex items-center gap-2.5 px-2.5 rounded-xl text-[13px]
      ${active ? "bg-[var(--bg-active)] font-bold text-[var(--text-primary)]" : "text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]"}`}
    >
      <span className="shrink-0 text-[var(--text-muted)]">{icon}</span>
      <span className="min-w-0 text-start">
        <span className="block truncate whitespace-nowrap">{label}</span>
        {meta && (
          <span className="block text-[10px] text-[var(--text-muted)] -mt-1 num">{meta}</span>
        )}
      </span>
    </button>
  );
}
