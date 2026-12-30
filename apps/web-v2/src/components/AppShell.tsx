import { useEffect, useRef, useState } from "react";

import { ChatView } from "@/components/chat/ChatView";
import { Sidebar } from "@/components/layout/Sidebar";
import { TopBar } from "@/components/layout/TopBar";
import { topBarStats, weeklyActions } from "@/data/mock-data";
import { useChat } from "@/hooks/use-chat";
import { useIsMobile } from "@/hooks/use-mobile";

type Theme = "dark" | "light";

/** Top-level shell: owns shared state and the only main vertical scroll region. */
export function AppShell() {
  const [theme, setTheme] = useState<Theme>("dark");
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [priorityAdded, setPriorityAdded] = useState(false);
  const isMobile = useIsMobile();
  const chat = useChat();
  const mainRef = useRef<HTMLElement>(null);
  const followLatest = useRef(true);
  const savedScroll = useRef(new Map<string, number>());
  const restoreScroll = useRef<number | null>(null);

  // Updates scroll the shell, not a nested message list. Don't pull users
  // away from older messages when a reply arrives.
  useEffect(() => {
    const main = mainRef.current;
    if (!main) return;
    if (restoreScroll.current !== null) {
      main.scrollTop = restoreScroll.current;
      restoreScroll.current = null;
    } else if (chat.messages.length === 0) {
      main.scrollTop = 0;
    } else if (followLatest.current) {
      main.scrollTop = main.scrollHeight;
    }
  }, [chat.activeChatId, chat.messages, chat.isTyping]);

  const rememberScroll = () => {
    if (chat.activeChatId && mainRef.current) {
      savedScroll.current.set(chat.activeChatId, mainRef.current.scrollTop);
    }
  };

  const handleMainScroll = () => {
    const main = mainRef.current;
    if (main) {
      followLatest.current = main.scrollHeight - main.clientHeight - main.scrollTop <= 32;
    }
  };

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.classList.toggle("light", theme === "light");
  }, [theme]);

  const closeMobile = () => setMobileOpen(false);

  return (
    <div dir="rtl" data-app-shell className="h-dvh w-full flex overflow-clip">
      <div
        aria-hidden="true"
        className={`fixed inset-0 z-40 bg-black/60 min-[1025px]:hidden transition-opacity duration-300 motion-reduce:transition-none ${
          mobileOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        onClick={closeMobile}
      />
      <Sidebar
        rail={collapsed && !isMobile}
        mobileOpen={mobileOpen}
        activeChatId={chat.activeChatId}
        onToggle={() => (isMobile ? closeMobile() : setCollapsed((v) => !v))}
        onCloseMobile={closeMobile}
        onNewChat={() => {
          rememberScroll();
          restoreScroll.current = null;
          followLatest.current = true;
          chat.reset();
          setPriorityAdded(false);
        }}
        onOpenChat={(chatId) => {
          if (chat.activeChatId === chatId) return;
          rememberScroll();
          restoreScroll.current = savedScroll.current.get(chatId) ?? null;
          followLatest.current = restoreScroll.current === null;
          chat.openChat(chatId);
        }}
      />
      <main
        ref={mainRef}
        data-scroll-region="main"
        aria-label="محتوای اصلی"
        tabIndex={0}
        onScroll={handleMainScroll}
        className="flex min-h-0 min-w-0 flex-1 flex-col overflow-x-hidden overflow-y-auto overscroll-y-contain no-scrollbar"
      >
        <TopBar
          stats={topBarStats}
          weeklyDone={Math.min(weeklyActions.done + (priorityAdded ? 1 : 0), weeklyActions.total)}
          weeklyTotal={weeklyActions.total}
          theme={theme}
          onToggleTheme={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
          onOpenSidebar={() => setMobileOpen(true)}
        />
        <ChatView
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
      </main>
    </div>
  );
}
