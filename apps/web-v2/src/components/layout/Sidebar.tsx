import { BidiText } from "@/components/ui/BidiText";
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
import { useCallback, useState, type ReactNode } from "react";

import {
  brand,
  folders,
  navItems,
  recentChats,
  usageQuota,
  userProfile,
  type RecentChat,
  type UserProfile,
} from "@/data/mock-data";
import { toPersianDigits } from "@/lib/format";
import { UnifiedModal } from "@/components/ui/UnifiedModal";

const navIcons = [
  Shield,
  LayoutDashboard,
  ClipboardCheck,
  ClipboardList,
  GraduationCap,
];

interface SidebarProps {
  /** Desktop icon-only rail (the pasted code calls this `collapsed`). */
  rail: boolean;
  mobileOpen: boolean;
  drawerMode: boolean;
  focusMode: boolean;
  chats?: readonly RecentChat[];
  profile?: UserProfile;
  onOpenAccount: () => void;
  onOpenAssessment: (id: string) => void;
  assessmentActive: string | null;
  activeChatId: string | null;
  onToggle: () => void;
  onNewChat: () => void;
  onOpenChat: (chatId: string) => void;
}

export function Sidebar({
  rail: collapsed,
  mobileOpen,
  drawerMode,
  focusMode,
  chats = recentChats,
  profile = userProfile,
  onOpenAccount,
  onOpenAssessment,
  assessmentActive,
  activeChatId,
  onToggle,
  onNewChat,
  onOpenChat,
}: SidebarProps) {
  const [openAcc, setOpenAcc] = useState<Record<string, boolean>>({
    folders: true,
    chats: true,
  });
  const [openNav, setOpenNav] = useState<Record<string, boolean>>({
    dashboard: true,
  });
  const [compactMenuOpen, setCompactMenuOpen] = useState(false);
  const closeCompactMenu = useCallback(() => setCompactMenuOpen(false), []);
  const toggle = (k: string) => setOpenAcc((p) => ({ ...p, [k]: !p[k] }));

  const renderFinanceItems = (isRail: boolean) =>
    navItems.map((n, i) => {
      const I = navIcons[i] ?? Shield;
      const open = !isRail && Boolean(openNav[n.id]);
      return (
        <div key={n.id}>
          <button
            type="button"
            aria-label={n.label}
            title={isRail ? n.label : undefined}
            {...(n.children ? { "aria-expanded": open } : {})}
            onClick={() => {
              if (!n.children) return;
              if (isRail) {
                setOpenNav({ [n.id]: true });
                onToggle();
              } else setOpenNav((p) => ({ [n.id]: !p[n.id] }));
            }}
            className={`w-full h-11 flex items-center gap-2.5 rounded-xl text-[13px] font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] whitespace-nowrap ${isRail ? "justify-center" : "px-2.5"}`}
          >
            <I
              size={16}
              strokeWidth={1.85}
              className="shrink-0 text-[var(--text-muted)]"
            />
            {!isRail && (
              <span className="truncate">
                <BidiText text={n.label} />
              </span>
            )}
            {!isRail && n.badge && (
              <span className="ms-auto text-[10px] font-bold px-2 rounded-full bg-[var(--accent-soft)] text-[var(--text-primary)]">
                <BidiText text={n.badge} />
              </span>
            )}
            {!isRail && n.children && (
              <ChevronDown
                size={14}
                strokeWidth={1.85}
                className={`ms-auto shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
              />
            )}
          </button>
          {open &&
            n.children?.map((s) => (
              <button
                key={s.id}
                type="button"
                {...(n.id === "assessments"
                  ? {
                      onClick: () => {
                        onOpenAssessment(s.id);
                        closeCompactMenu();
                      },
                      "aria-current":
                        assessmentActive === s.id
                          ? ("page" as const)
                          : undefined,
                    }
                  : {})}
                className={`w-full h-11 ps-9 flex items-center rounded-xl text-[12.5px] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] whitespace-nowrap truncate ${n.id === "assessments" && assessmentActive === s.id ? "bg-[var(--accent-soft)] font-bold" : ""}`}
              >
                <BidiText text={s.label} />
              </button>
            ))}
        </div>
      );
    });

  return (
    <aside
      id="app-sidebar"
      aria-label="منوی اصلی"
      data-sidebar-mode={
        drawerMode ? "drawer" : collapsed ? "rail" : "expanded"
      }
      inert={drawerMode && !mobileOpen}
      className={`fixed ${focusMode ? "" : "min-[1025px]:static"} inset-y-0 right-0 z-50 h-full flex flex-col shrink-0
      bg-[var(--bg-surface)] border-l border-[var(--border-subtle)] transition-[translate,width,visibility,box-shadow] duration-300 ease-out motion-reduce:transition-none
      ${focusMode ? "" : collapsed ? "min-[1025px]:w-[60px]" : "min-[1025px]:w-[260px]"} w-[280px] max-w-[85vw]
      ${mobileOpen ? "translate-x-0 shadow-2xl" : "translate-x-full invisible"}
      ${focusMode ? "" : "min-[1025px]:visible min-[1025px]:translate-x-0 min-[1025px]:shadow-none"}`}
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
              <Shield
                size={18}
                strokeWidth={1.85}
                className="text-[var(--bg-app)]"
              />
            </span>
            <span className="min-w-0 text-start">
              <p className="font-extrabold text-[14px] truncate">
                <BidiText text={brand.title} />
              </p>
              <p className="text-[10px] text-[var(--text-muted)] -mt-1">
                ثروت‌سازِ هوشمند شما
              </p>
            </span>
          </button>
        )}
        <button
          type="button"
          data-sidebar-toggle
          aria-label={collapsed ? "باز کردن سایدبار" : "بستن سایدبار"}
          onClick={onToggle}
          className="w-11 h-11 shrink-0 rounded-xl grid place-items-center text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]"
        >
          <Menu size={18} strokeWidth={1.85} />
        </button>
      </div>

      <div className="flex min-h-0 flex-1 flex-col px-[7px] pb-3">
        <button
          type="button"
          onClick={onNewChat}
          aria-label={brand.newChatLabel}
          className="w-full min-h-11 shrink-0 flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold text-[13.5px]
            bg-[var(--accent)] text-[var(--bg-app)] shadow-[0_8px_20px_-8px_var(--accent-glow)]"
        >
          <Plus size={16} strokeWidth={1.85} />{" "}
          {!collapsed && <BidiText text={brand.newChatLabel} />}
        </button>

        {collapsed ? (
          <div className="min-h-0 flex-1" aria-hidden="true" />
        ) : (
          <div
            data-scroll-region="history"
            aria-label="تاریخچهٔ گفت‌وگوها"
            tabIndex={0}
            className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-y-contain thin-scrollbar"
          >
            <AccRow
              icon={<Folder size={15} strokeWidth={1.85} />}
              label={brand.foldersLabel}
              n={folders.length}
              open={Boolean(openAcc["folders"])}
              onClick={() => toggle("folders")}
            />
            {openAcc["folders"] &&
              folders.map((f) => (
                <Item
                  key={f.id}
                  icon={<Folder size={15} strokeWidth={1.85} />}
                  label={f.name}
                />
              ))}

            <AccRow
              icon={<MessageCircle size={15} strokeWidth={1.85} />}
              label={brand.chatsLabel}
              n={chats.length}
              open={Boolean(openAcc["chats"])}
              onClick={() => toggle("chats")}
            />
            {openAcc["chats"] &&
              chats.map((c) => (
                <Item
                  key={c.id}
                  icon={<MessageCircle size={15} strokeWidth={1.85} />}
                  label={c.title}
                  meta={c.meta}
                  active={c.id === activeChatId}
                  onClick={() => onOpenChat(c.id)}
                />
              ))}
          </div>
        )}

        <nav
          aria-label="منوی مالی"
          data-sidebar-financial
          className="mt-3 shrink-0 border-t border-[var(--border-subtle)] pt-1"
        >
          <button
            type="button"
            aria-label="منوی مالی"
            onClick={() => setCompactMenuOpen(true)}
            className="hidden [@media(max-height:520px)]:flex w-full h-11 items-center justify-center gap-2 rounded-xl hover:bg-[var(--bg-hover)]"
          >
            <LayoutDashboard size={16} strokeWidth={1.85} />
            {!collapsed && "منوی مالی"}
          </button>
          <div className="[@media(max-height:520px)]:hidden">
            {renderFinanceItems(collapsed)}
          </div>
        </nav>
      </div>

      <div
        data-sidebar-account
        className="relative shrink-0 border-t border-[var(--border-subtle)] p-[7px]"
      >
        <button
          type="button"
          aria-label="حساب کاربری"
          title={collapsed ? profile.name : undefined}
          onClick={onOpenAccount}
          className={`flex min-h-11 w-full items-center gap-2 rounded-xl hover:bg-[var(--bg-hover)] ${collapsed ? "justify-center" : "text-start"}`}
        >
          <span
            aria-hidden="true"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[var(--p4-primary)] text-xs font-bold text-white"
          >
            {profile.initials}
          </span>
          {!collapsed && (
            <>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[12.5px] font-bold">
                  <BidiText text={profile.name} />
                </span>
                <span className="block truncate text-[10px] text-[var(--text-muted)]">
                  <BidiText text={profile.plan} /> · فعال
                </span>
              </span>
              <span
                aria-hidden="true"
                className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-[var(--border-subtle)] text-[10px] font-black num"
              >
                <BidiText text={toPersianDigits(usageQuota.percent) + "٪"} />
              </span>
            </>
          )}
        </button>
      </div>
      <UnifiedModal
        open={compactMenuOpen}
        onClose={closeCompactMenu}
        title="منوی مالی"
      >
        {renderFinanceItems(false)}
      </UnifiedModal>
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
      <span>
        <BidiText text={label} />
      </span>
      <span className="ms-auto text-[10px] font-bold px-2 rounded-full bg-[var(--bg-elevated)] num">
        <BidiText text={toPersianDigits(n)} />
      </span>
      <ChevronDown
        size={14}
        strokeWidth={1.85}
        className={`transition-transform ${open ? "rotate-180" : ""}`}
      />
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
        <span className="block truncate whitespace-nowrap">
          <BidiText text={label} />
        </span>
        {meta && (
          <span className="block text-[10px] text-[var(--text-muted)] -mt-1 num">
            <BidiText text={meta} />
          </span>
        )}
      </span>
    </button>
  );
}
