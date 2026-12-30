import { BidiText } from "@/components/ui/BidiText";
import { useCallback, useEffect, useRef, useState } from "react";

import { AssessmentCatalogView } from "@/components/assessment/AssessmentCatalogView";
import {
  assessmentHeaderStats,
  currentPriority,
  latestAssessment,
  visibleAssessments,
} from "@/lib/assessment-state";
import { AssessmentResultView } from "@/components/assessment/AssessmentResultView";
import { ChatView } from "@/components/chat/ChatView";
import { Sidebar } from "@/components/layout/Sidebar";
import { TopBar } from "@/components/layout/TopBar";
import { EditableSection } from "@/components/ui/EditableSection";
import { UnifiedModal } from "@/components/ui/UnifiedModal";
import { toPersianDigits } from "@/lib/format";
import {
  assessmentCatalog,
  samplePriorityInputs,
  weeklyActions,
  userProfile,
  profileEditGuide,
  usageQuota,
  type RecentChat,
} from "@/data/mock-data";
import { useChat } from "@/hooks/use-chat";
import { useIsMobile } from "@/hooks/use-mobile";

export const SIDEBAR_PREFERENCE_KEY = "rag-ui.sidebar.collapsed";

/** Top-level shell: owns shared state and the only main vertical scroll region. */
export function AppShell({ chats }: { chats?: readonly RecentChat[] } = {}) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [profile, setProfile] = useState(userProfile);
  const [priorityAdded, setPriorityAdded] = useState(false);
  const [view, setView] = useState<"chat" | "assessment" | "catalog">("chat");
  const assessmentReturnScroll = useRef(0);
  const [assessmentId, setAssessmentId] = useState("health-test");
  const latest = latestAssessment(assessmentCatalog);
  const priority = currentPriority(samplePriorityInputs, latest);
  const selectedAssessment = visibleAssessments(assessmentCatalog).find(
    (entry) => entry.id === assessmentId,
  );
  const isMobile = useIsMobile();
  const drawerMode = isMobile || focusMode;
  const chat = useChat();
  const mainRef = useRef<HTMLElement>(null);
  const drawerOpener = useRef<HTMLElement | null>(null);
  const drawerWasOpen = useRef(false);
  const openMobile = (opener: HTMLButtonElement) => {
    drawerOpener.current = opener;
    setMobileOpen(true);
  };
  const followLatest = useRef(true);
  const savedScroll = useRef(new Map<string, number>());
  const restoreScroll = useRef<number | null>(null);

  // Updates scroll the shell, not a nested message list. Don't pull users
  // away from older messages when a reply arrives.
  useEffect(() => {
    const main = mainRef.current;
    if (!main || view !== "chat") return;
    if (restoreScroll.current !== null) {
      main.scrollTop = restoreScroll.current;
      restoreScroll.current = null;
    } else if (chat.messages.length === 0) {
      main.scrollTop = 0;
    } else if (followLatest.current) {
      main.scrollTop = main.scrollHeight;
    }
  }, [chat.activeChatId, chat.messages, chat.isTyping, view]);

  const rememberScroll = () => {
    if (view === "chat" && chat.activeChatId && mainRef.current) {
      savedScroll.current.set(chat.activeChatId, mainRef.current.scrollTop);
    }
  };

  const openAssessment = (id: string) => {
    if (view === "chat") {
      rememberScroll();
      assessmentReturnScroll.current = mainRef.current?.scrollTop ?? 0;
    }
    if (id === "assessment-catalog") {
      setView("catalog");
    } else if (
      visibleAssessments(assessmentCatalog).some((entry) => entry.id === id)
    ) {
      setAssessmentId(id);
      setView("assessment");
    }
  };
  const returnToChat = () => {
    if (view !== "chat") {
      restoreScroll.current = assessmentReturnScroll.current;
      setView("chat");
    }
  };
  useEffect(() => {
    if (view !== "chat" && mainRef.current) mainRef.current.scrollTop = 0;
  }, [view, assessmentId]);

  const handleMainScroll = () => {
    if (view !== "chat") return;
    const main = mainRef.current;
    if (main) {
      followLatest.current =
        main.scrollHeight - main.clientHeight - main.scrollTop <= 32;
    }
  };

  // Read after hydration; mobile and focus mode never overwrite the desktop choice.
  useEffect(() => {
    try {
      setCollapsed(localStorage.getItem(SIDEBAR_PREFERENCE_KEY) === "true");
    } catch {
      /* storage can be blocked by browser privacy settings */
    }
  }, []);
  const toggleDesktopSidebar = () => {
    const next = !collapsed;
    setCollapsed(next);
    try {
      localStorage.setItem(SIDEBAR_PREFERENCE_KEY, String(next));
    } catch {
      /* session still works */
    }
  };
  const closeMobile = useCallback(() => setMobileOpen(false), []);
  useEffect(() => {
    if (drawerMode && mobileOpen) {
      drawerWasOpen.current = true;
      // The drawer changes inert/visibility with a CSS transition. Focus
      // only once it can actually receive it, including on touch devices.
      let frame = 0;
      const start = performance.now();
      const focusDrawer = () => {
        const target = document.querySelector<HTMLElement>(
          "#app-sidebar [data-sidebar-toggle]",
        );
        if (
          document
            .getElementById("app-sidebar")
            ?.contains(document.activeElement)
        )
          return;
        target?.focus({ preventScroll: true });
        if (
          document.activeElement !== target &&
          performance.now() - start < 450
        )
          frame = requestAnimationFrame(focusDrawer);
      };
      frame = requestAnimationFrame(focusDrawer);
      return () => cancelAnimationFrame(frame);
    } else if (drawerWasOpen.current) {
      drawerWasOpen.current = false;
      const frame = requestAnimationFrame(() => {
        if (drawerOpener.current?.isConnected)
          drawerOpener.current.focus({ preventScroll: true });
      });
      return () => cancelAnimationFrame(frame);
    }
    return undefined;
  }, [drawerMode, mobileOpen]);
  const closeAccount = useCallback(() => setAccountOpen(false), []);
  useEffect(() => {
    if (!drawerMode || !mobileOpen || accountOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.key === "Escape" &&
        !event.defaultPrevented &&
        !document.querySelector('[aria-modal="true"]')
      ) {
        event.preventDefault();
        closeMobile();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [drawerMode, mobileOpen, accountOpen, closeMobile]);

  return (
    <div
      dir="rtl"
      data-app-shell
      data-focus-mode={focusMode}
      className="h-dvh w-full flex overflow-clip"
    >
      <div
        aria-hidden="true"
        className={`fixed inset-0 z-40 bg-black/60 ${focusMode ? "" : "min-[1025px]:hidden"} transition-opacity duration-300 motion-reduce:transition-none ${
          mobileOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        onClick={closeMobile}
      />
      <Sidebar
        rail={collapsed && !drawerMode}
        drawerMode={drawerMode}
        focusMode={focusMode}
        {...(chats ? { chats } : {})}
        onOpenAccount={() => setAccountOpen(true)}
        profile={profile}
        onOpenAssessment={openAssessment}
        assessmentActive={
          view === "catalog"
            ? "assessment-catalog"
            : view === "assessment"
              ? assessmentId
              : null
        }
        mobileOpen={mobileOpen}
        activeChatId={view === "chat" ? chat.activeChatId : null}
        onToggle={() => (drawerMode ? closeMobile() : toggleDesktopSidebar())}
        onNewChat={() => {
          rememberScroll();
          restoreScroll.current = null;
          followLatest.current = true;
          setView("chat");
          chat.reset();
          setPriorityAdded(false);
        }}
        onOpenChat={(chatId) => {
          if (chat.activeChatId === chatId) {
            returnToChat();
            return;
          }
          rememberScroll();
          setView("chat");
          restoreScroll.current = savedScroll.current.get(chatId) ?? null;
          followLatest.current = restoreScroll.current === null;
          chat.openChat(chatId);
        }}
      />
      <main
        ref={mainRef}
        data-scroll-region="main"
        inert={drawerMode && mobileOpen}
        aria-label="محتوای اصلی"
        tabIndex={0}
        onScroll={handleMainScroll}
        className="flex min-h-0 min-w-0 flex-1 flex-col overflow-x-hidden overflow-y-auto overscroll-y-contain no-scrollbar"
      >
        <TopBar
          stats={view === "chat" ? assessmentHeaderStats(latest, priority) : []}
          weeklyDone={Math.min(
            weeklyActions.done + (priorityAdded ? 1 : 0),
            weeklyActions.total,
          )}
          weeklyTotal={weeklyActions.total}
          onOpenSidebar={openMobile}
          sidebarOpen={drawerMode && mobileOpen}
          focusMode={focusMode}
          onToggleFocus={() => setFocusMode((value) => !value)}
          onOpenAccount={() => setAccountOpen(true)}
        />
        {view === "assessment" && selectedAssessment && (
          <AssessmentResultView
            entry={selectedAssessment}
            onBack={returnToChat}
          />
        )}
        {view === "catalog" && (
          <AssessmentCatalogView
            entries={assessmentCatalog}
            onSelect={openAssessment}
            onBack={returnToChat}
          />
        )}
        <div
          className={view === "chat" ? "contents" : "hidden"}
          aria-hidden={view !== "chat"}
        >
          <ChatView
            latestAssessment={latest}
            priority={priority}
            messages={chat.messages}
            isTyping={chat.isTyping}
            debtChoices={chat.debtChoices}
            priorityAdded={priorityAdded}
            onSend={(text) => {
              followLatest.current = true;
              chat.send(text);
            }}
            onChooseDebt={(messageId, optionId) => {
              followLatest.current = true;
              chat.chooseDebt(messageId, optionId);
            }}
            onTogglePriority={() => setPriorityAdded((v) => !v)}
          />
        </div>
      </main>
      <UnifiedModal
        open={accountOpen}
        onClose={closeAccount}
        title="حساب کاربری"
        size="sm"
      >
        <EditableSection
          title="مشخصات حساب"
          fields={[
            {
              id: "name",
              label: "نام نمایشی",
              kind: "text",
              value: profile.name,
              required: true,
              maxLength: 80,
            },
          ]}
          guide={profileEditGuide}
          onSave={(fields) => {
            const nameField = fields.find(
              (field) => field.id === "name" && field.kind === "text",
            );
            if (!nameField || typeof nameField.value !== "string")
              throw new Error("Invalid display name");
            const name = nameField.value;
            const initials = name
              .split(/\s+/)
              .slice(0, 2)
              .map((word) => Array.from(word)[0])
              .join(".");
            setProfile((previous) => ({ ...previous, name, initials }));
          }}
        />
        <dl className="mt-5 space-y-3 rounded-2xl border border-[#e2e8f0] p-3.5 text-sm">
          <div className="flex flex-wrap justify-between gap-2">
            <dt>پلن فعلی</dt>
            <dd>
              <BidiText text={profile.plan} />
            </dd>
          </div>
          <div className="flex flex-wrap justify-between gap-2">
            <dt>
              <BidiText text={usageQuota.usageLabel} />
            </dt>
            <dd>
              <BidiText text={toPersianDigits(usageQuota.percent) + "٪"} />
            </dd>
          </div>
          <div className="flex flex-wrap justify-between gap-2">
            <dt>
              <BidiText text={usageQuota.remainingLabel} />
            </dt>
            <dd>
              <BidiText text={usageQuota.remainingValue} />
            </dd>
          </div>
          <div className="flex flex-wrap justify-between gap-2">
            <dt>
              <BidiText text={usageQuota.renewLabel} />
            </dt>
            <dd>
              <BidiText text={usageQuota.renewDate} />
            </dd>
          </div>
        </dl>
      </UnifiedModal>
    </div>
  );
}
