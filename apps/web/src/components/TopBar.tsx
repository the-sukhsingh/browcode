import { useNavigate } from "@tanstack/react-router";
import {
  FolderKanban,
  GitBranch,
  LogOut,
  MessageSquare,
  PanelLeft,
  Search,
  TerminalSquare,
} from "lucide-react";
import { useState } from "react";
import { useBrowcodeStore } from "../stores/browcode-store.js";

export function TopBar() {
  const navigate = useNavigate();
  const transport = useBrowcodeStore((s) => s.transport);
  const sessionInfo = useBrowcodeStore((s) => s.sessionInfo);
  const connectionState = useBrowcodeStore((s) => s.connectionState);
  const gitStatus = useBrowcodeStore((s) => s.gitStatus);
  const showLeftPanel = useBrowcodeStore((s) => s.showLeftPanel);
  const showTerminal = useBrowcodeStore((s) => s.showTerminal);
  const showChat = useBrowcodeStore((s) => s.showChat);
  const toggleLeftPanel = useBrowcodeStore((s) => s.toggleLeftPanel);
  const toggleTerminal = useBrowcodeStore((s) => s.toggleTerminal);
  const toggleChat = useBrowcodeStore((s) => s.toggleChat);
  const setQuickOpenVisible = useBrowcodeStore((s) => s.setQuickOpenVisible);
  const disconnect = useBrowcodeStore((s) => s.disconnect);

  const [wsPickerOpen, setWsPickerOpen] = useState(false);
  const [dirs, setDirs] = useState<Array<{ name: string; path: string; isGitRepo: boolean }>>([]);

  const openWorkspacePicker = async () => {
    if (!transport || !sessionInfo?.workspace.allowWorkspaceSwitch) return;
    setWsPickerOpen((v) => !v);
    const res = await transport.rpc.call("session.workspaces.list", {});
    setDirs(res.entries);
  };

  const switchWorkspace = async (targetPath: string) => {
    if (!transport) return;
    await transport.rpc.call("session.workspaces.switch", { path: targetPath });
    setWsPickerOpen(false);
  };

  const connDot =
    connectionState.status === "connected"
      ? connectionState.mode === "webrtc"
        ? { label: "P2P", dot: "bg-emerald-400" }
        : { label: "Relay", dot: "bg-sky-400" }
      : { label: connectionState.status, dot: "bg-amber-400" };

  return (
    <header className="relative flex h-9 shrink-0 select-none items-center justify-between border-b border-white/[0.06] bg-[#0d0d10] px-3">
      <div className="flex items-center gap-2.5">
        <div className="flex items-center gap-1.5">
          <span className="inline-flex h-5 w-5 items-center justify-center rounded border border-white/10 bg-white/[0.06] font-mono text-[11px] font-semibold text-zinc-100">
            B
          </span>
          <span className="text-xs font-medium text-zinc-200">Browcode</span>
        </div>

        <span className="text-zinc-700">/</span>

        <button
          type="button"
          onClick={() => void openWorkspacePicker()}
          className={`flex items-center gap-1.5 rounded px-1.5 py-0.5 text-xs text-zinc-300 ${
            sessionInfo?.workspace.allowWorkspaceSwitch
              ? "btn-tactile hover:bg-white/[0.05]"
              : "cursor-default"
          }`}
          title={sessionInfo?.workspace.rootPath}
        >
          <FolderKanban className="h-3.5 w-3.5 text-zinc-500" />
          <span className="max-w-[160px] truncate font-medium">
            {sessionInfo?.workspace.name ?? "Connecting..."}
          </span>
        </button>

        {gitStatus?.isRepo && gitStatus.branch && (
          <div className="hidden items-center gap-1 rounded bg-white/[0.04] px-1.5 py-0.5 text-[11px] text-zinc-400 sm:flex">
            <GitBranch className="h-3 w-3 text-zinc-500" />
            <span className="font-mono">{gitStatus.branch}</span>
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={() => setQuickOpenVisible(true)}
        className="btn-tactile hidden items-center gap-2 rounded-md border border-white/[0.07] bg-[#09090b] px-3 py-1 text-[11px] text-zinc-500 hover:border-white/15 hover:text-zinc-300 md:flex"
      >
        <Search className="h-3 w-3" />
        <span>Search files...</span>
        <kbd className="rounded bg-white/[0.05] px-1 font-mono text-[10px] text-zinc-500">
          Ctrl+P
        </kbd>
      </button>

      <div className="flex items-center gap-1">
        <span
          title={`Transport: ${connDot.label}`}
          className="mr-1 hidden items-center gap-1.5 rounded-full border border-white/[0.07] bg-white/[0.03] px-2 py-0.5 text-[10px] font-medium text-zinc-400 sm:inline-flex"
        >
          <span className={`h-1.5 w-1.5 rounded-full ${connDot.dot}`} />
          {connDot.label}
        </span>

        <button
          type="button"
          title="Toggle Sidebar"
          onClick={toggleLeftPanel}
          className={`btn-tactile rounded p-1.5 ${
            showLeftPanel
              ? "bg-white/[0.08] text-zinc-100"
              : "text-zinc-500 hover:bg-white/[0.05] hover:text-zinc-300"
          }`}
        >
          <PanelLeft className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          title="Toggle Terminal"
          onClick={toggleTerminal}
          className={`btn-tactile rounded p-1.5 ${
            showTerminal
              ? "bg-white/[0.08] text-zinc-100"
              : "text-zinc-500 hover:bg-white/[0.05] hover:text-zinc-300"
          }`}
        >
          <TerminalSquare className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          title="Toggle Agent Chat"
          onClick={toggleChat}
          className={`btn-tactile rounded p-1.5 ${
            showChat
              ? "bg-white/[0.08] text-zinc-100"
              : "text-zinc-500 hover:bg-white/[0.05] hover:text-zinc-300"
          }`}
        >
          <MessageSquare className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          title="Disconnect"
          onClick={() => {
            disconnect();
            void navigate({ to: "/" });
          }}
          className="btn-tactile ml-1 rounded p-1.5 text-zinc-500 hover:bg-rose-500/15 hover:text-rose-300"
        >
          <LogOut className="h-3.5 w-3.5" />
        </button>
      </div>

      {wsPickerOpen && (
        <div className="absolute left-24 top-10 z-40 w-72 rounded-lg border border-white/10 bg-[#121216] p-1 shadow-2xl">
          <div className="px-2 py-1 text-[10px] font-medium uppercase tracking-wider text-zinc-500">
            Switch Workspace
          </div>
          <div className="max-h-60 overflow-y-auto">
            {dirs.map((d) => (
              <button
                key={d.path}
                type="button"
                onClick={() => void switchWorkspace(d.path)}
                className="flex w-full items-center justify-between rounded px-2 py-1.5 text-left text-xs text-zinc-300 hover:bg-white/[0.07] hover:text-white"
              >
                <span className="truncate">{d.name}</span>
                {d.isGitRepo && (
                  <span className="rounded bg-white/[0.06] px-1 text-[10px] text-zinc-400">
                    git
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
