import { useNavigate } from "@tanstack/react-router";
import {
  Code2,
  Files,
  GitBranch,
  Loader2,
  MessageSquare,
  Search,
  TerminalSquare,
} from "lucide-react";
import { useEffect, useState } from "react";
import { AgentChatPanel } from "../components/AgentChatPanel.js";
import { EditorArea } from "../components/EditorArea.js";
import { FileExplorer } from "../components/FileExplorer.js";
import { GitPanel } from "../components/GitPanel.js";
import { QuickOpenModal } from "../components/QuickOpenModal.js";
import { SearchPanel } from "../components/SearchPanel.js";
import { TerminalPanel } from "../components/TerminalPanel.js";
import { TopBar } from "../components/TopBar.js";
import { useBrowcodeStore } from "../stores/browcode-store.js";

type MobilePane = "editor" | "files" | "terminal" | "chat";

export function IdePage() {
  const navigate = useNavigate();
  const connectionState = useBrowcodeStore((s) => s.connectionState);
  const leftPanel = useBrowcodeStore((s) => s.leftPanel);
  const showLeftPanel = useBrowcodeStore((s) => s.showLeftPanel);
  const showTerminal = useBrowcodeStore((s) => s.showTerminal);
  const showChat = useBrowcodeStore((s) => s.showChat);
  const gitCount = useBrowcodeStore((s) => s.gitStatus?.files.length ?? 0);

  const setLeftPanel = useBrowcodeStore((s) => s.setLeftPanel);
  const toggleTerminal = useBrowcodeStore((s) => s.toggleTerminal);
  const setQuickOpenVisible = useBrowcodeStore((s) => s.setQuickOpenVisible);
  const restoreSession = useBrowcodeStore((s) => s.restoreSession);

  const [restoring, setRestoring] = useState(connectionState.status !== "connected");
  const [mobilePane, setMobilePane] = useState<MobilePane>("editor");

  useEffect(() => {
    if (connectionState.status === "connected") {
      setRestoring(false);
      return;
    }
    let cancelled = false;
    void (async () => {
      const ok = await restoreSession();
      if (!cancelled) {
        setRestoring(false);
        if (!ok) {
          void navigate({ to: "/", replace: true });
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [connectionState.status, navigate, restoreSession]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === "p" && !e.shiftKey) {
        e.preventDefault();
        setQuickOpenVisible(true);
      } else if (mod && e.shiftKey && e.key.toLowerCase() === "f") {
        e.preventDefault();
        setLeftPanel("search");
      } else if (mod && e.key === "`") {
        e.preventDefault();
        toggleTerminal();
      } else if (mod && e.key.toLowerCase() === "s") {
        e.preventDefault();
        const activePath = useBrowcodeStore.getState().activeTabPath;
        if (activePath) void useBrowcodeStore.getState().saveTab(activePath);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [setLeftPanel, setQuickOpenVisible, toggleTerminal]);

  if (restoring) {
    return (
      <div className="flex h-full items-center justify-center bg-[#0b0e14] text-xs text-slate-400">
        <Loader2 className="mr-2 h-4 w-4 animate-spin text-sky-400" />
        Restoring encrypted Browcode session...
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col bg-[#0b0e14]">
      <TopBar />
      <QuickOpenModal />

      {/* Desktop Workbench */}
      <div className="hidden min-h-0 flex-1 lg:flex">
        {/* Activity Rail */}
        <aside className="flex w-11 shrink-0 flex-col items-center gap-1 border-r border-[#1e2430] bg-[#0e1219] py-2">
          <button
            type="button"
            title="Explorer"
            onClick={() => setLeftPanel("files")}
            className={`rounded-lg p-2 transition ${
              showLeftPanel && leftPanel === "files"
                ? "bg-sky-500/15 text-sky-300"
                : "text-slate-500 hover:bg-[#1a202c] hover:text-slate-200"
            }`}
          >
            <Files className="h-4 w-4" />
          </button>
          <button
            type="button"
            title="Search (Ctrl+Shift+F)"
            onClick={() => setLeftPanel("search")}
            className={`rounded-lg p-2 transition ${
              showLeftPanel && leftPanel === "search"
                ? "bg-sky-500/15 text-sky-300"
                : "text-slate-500 hover:bg-[#1a202c] hover:text-slate-200"
            }`}
          >
            <Search className="h-4 w-4" />
          </button>
          <button
            type="button"
            title="Source Control"
            onClick={() => setLeftPanel("git")}
            className={`relative rounded-lg p-2 transition ${
              showLeftPanel && leftPanel === "git"
                ? "bg-sky-500/15 text-sky-300"
                : "text-slate-500 hover:bg-[#1a202c] hover:text-slate-200"
            }`}
          >
            <GitBranch className="h-4 w-4" />
            {gitCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-sky-600 px-1 text-[9px] font-bold text-white">
                {gitCount}
              </span>
            )}
          </button>
        </aside>

        {/* Left Sidebar */}
        {showLeftPanel && (
          <aside className="w-64 shrink-0 border-r border-[#1e2430]">
            {leftPanel === "files" && <FileExplorer />}
            {leftPanel === "search" && <SearchPanel />}
            {leftPanel === "git" && <GitPanel />}
          </aside>
        )}

        {/* Center Editor + Terminal */}
        <main className="flex min-w-0 flex-1 flex-col">
          <div className="min-h-0 flex-1">
            <EditorArea />
          </div>
          {showTerminal && (
            <div className="h-56 shrink-0">
              <TerminalPanel />
            </div>
          )}
        </main>

        {/* Right Agentic Chat */}
        {showChat && (
          <aside className="w-96 shrink-0">
            <AgentChatPanel />
          </aside>
        )}
      </div>

      {/* Responsive Narrow / Mobile Layout */}
      <div className="flex min-h-0 flex-1 flex-col lg:hidden">
        <div className="min-h-0 flex-1">
          {mobilePane === "editor" && <EditorArea />}
          {mobilePane === "files" && <FileExplorer />}
          {mobilePane === "terminal" && <TerminalPanel />}
          {mobilePane === "chat" && <AgentChatPanel />}
        </div>
        <nav className="flex h-11 shrink-0 items-center justify-around border-t border-[#1e2430] bg-[#10141c]">
          {(
            [
              { id: "files", label: "Files", icon: Files },
              { id: "editor", label: "Editor", icon: Code2 },
              { id: "terminal", label: "Term", icon: TerminalSquare },
              { id: "chat", label: "Agent", icon: MessageSquare },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setMobilePane(item.id)}
                className={`flex flex-col items-center gap-0.5 px-3 py-1 text-[10px] ${
                  mobilePane === item.id ? "text-sky-400" : "text-slate-500"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
