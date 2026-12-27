import { useEffect, useState } from "react";

import { ChatView } from "@/components/chat/ChatView";
import { Sidebar } from "@/components/layout/Sidebar";
import { TopBar } from "@/components/layout/TopBar";
import { topBarStats, weeklyActions } from "@/data/mock-data";
import { useChat } from "@/hooks/use-chat";
import { useIsMobile } from "@/hooks/use-mobile";

type Theme = "dark" | "light";

/** Top-level shell: owns the state shared between sidebar, top bar and chat. */
export function AppShell() {
  const [theme, setTheme] = useState<Theme>("dark");
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [priorityAdded, setPriorityAdded] = useState(false);
  const isMobile = useIsMobile();
  const chat = useChat();

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.classList.toggle("light", theme === "light");
  }, [theme]);

  const closeMobile = () => setMobileOpen(false);

  return (
    <div dir="rtl" className="h-dvh flex overflow-hidden">
      <div
        aria-hidden="true"
        className={`fixed inset-0 z-30 bg-black/60 md:hidden transition-opacity duration-300 motion-reduce:transition-none ${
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
          chat.reset();
          setPriorityAdded(false);
          closeMobile();
        }}
        onOpenChat={(chatId) => {
          chat.openChat(chatId);
          closeMobile();
        }}
      />
      <div className="flex-1 min-w-0 flex flex-col">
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
          onSend={chat.send}
          onChooseDebt={chat.chooseDebt}
          onTogglePriority={() => setPriorityAdded((v) => !v)}
        />
      </div>
    </div>
  );
}
