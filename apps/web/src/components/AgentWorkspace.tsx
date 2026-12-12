import * as React from "react";
import { cn } from "@/lib/utils";
import { AgentChatPanel } from "./AgentChatPanel.js";
import { SessionSidebar } from "./agent/session-sidebar.js";

/**
 * Agent mode: only the conversation. A fixed chat list on the left (a drawer on
 * narrow screens) and the chat at full width. No editor, files or terminal.
 */
export function AgentWorkspace() {
  const [drawerOpen, setDrawerOpen] = React.useState(false);

  React.useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  return (
    <div className="relative flex min-h-0 flex-1" data-file-links="off">
      {/* Wide screens: a fixed column. */}
      <aside className="hidden w-64 shrink-0 border-r border-border lg:block">
        <SessionSidebar />
      </aside>

      {/* Narrow screens: a drawer over the chat. */}
      <div
        className={cn("fixed inset-0 z-40 lg:hidden", drawerOpen ? "pointer-events-auto" : "pointer-events-none")}
        aria-hidden={!drawerOpen}
      >
        <div
          className={cn("absolute inset-0 bg-black/40", drawerOpen ? "opacity-100" : "opacity-0")}
          style={{ transition: "opacity 200ms var(--ease-out-snappy)" }}
          onClick={() => setDrawerOpen(false)}
        />
        <aside
          className="absolute inset-y-0 left-0 w-72 max-w-[85%] border-r border-border shadow-xl"
          style={{
            transform: drawerOpen ? "translateX(0)" : "translateX(-100%)",
            transition: "transform 240ms var(--ease-out-snappy)",
          }}
        >
          <SessionSidebar onNavigate={() => setDrawerOpen(false)} />
        </aside>
      </div>

      <main className="min-w-0 flex-1">
        <AgentChatPanel layout="full" onOpenChats={() => setDrawerOpen(true)} />
      </main>
    </div>
  );
}
