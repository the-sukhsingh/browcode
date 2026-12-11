import { useNavigate } from "@tanstack/react-router";
import {
  FolderKanban,
  GitBranch,
  LogOut,
  MessageSquare,
  PanelLeft,
  Search,
  TerminalSquare,
  Wifi,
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

  const badge =
    connectionState.status === "connected"
      ? connectionState.mode === "webrtc"
        ? { label: "P2P WebRTC", cls: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30" }
        : { label: "Relayed WSS", cls: "bg-sky-500/15 text-sky-300 border-sky-500/30" }
      : { label: connectionState.status, cls: "bg-amber-500/15 text-amber-300 border-amber-500/30" };

  return (
    <header className="relative flex h-10 shrink-0 items-center justify-between border-b border-[#1e2430] bg-[#10141c] px-3">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-5 w-5 items-center justify-center rounded bg-sky-500/20 font-mono text-xs font-bold text-sky-400">
            B
          </span>
          <span className="text-xs font-semibold tracking-wide text-slate-200">
            Browcode
          </span>
        </div>

        <div className="h-4 w-px bg-[#222a38]" />

        <button
          type="button"
          onClick={() => void openWorkspacePicker()}
          className={`flex items-center gap-1.5 rounded px-2 py-0.5 text-xs text-slate-300 ${
            sessionInfo?.workspace.allowWorkspaceSwitch
              ? "hover:bg-[#1b2230]"
              : "cursor-default"
          }`}
          title={sessionInfo?.workspace.rootPath}
        >
          <FolderKanban className="h-3.5 w-3.5 text-sky-400" />
          <span className="max-w-[160px] truncate font-medium">
            {sessionInfo?.workspace.name ?? "Connecting..."}
          </span>
        </button>

        {gitStatus?.isRepo && gitStatus.branch && (
          <div className="hidden items-center gap-1 rounded bg-[#161c28] px-2 py-0.5 text-[11px] text-slate-300 sm:flex">
            <GitBranch className="h-3 w-3 text-sky-400" />
            <span className="font-mono">{gitStatus.branch}</span>
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={() => setQuickOpenVisible(true)}
        className="hidden items-center gap-2 rounded-md border border-[#242c3d] bg-[#0b0e14] px-3 py-1 text-xs text-slate-400 hover:border-slate-600 hover:text-slate-200 md:flex"
      >
        <Search className="h-3.5 w-3.5" />
        <span>Quick Open</span>
        <kbd className="rounded bg-[#1a202c] px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
          Ctrl+P
        </kbd>
      </button>

      <div className="flex items-center gap-1.5">
        <span
          className={`hidden items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium sm:inline-flex ${badge.cls}`}
        >
          <Wifi className="h-3 w-3" />
          {badge.label}
        </span>

        <button
          type="button"
          title="Toggle Sidebar"
          onClick={toggleLeftPanel}
          className={`rounded p-1.5 ${
            showLeftPanel ? "bg-[#1c2433] text-sky-300" : "text-slate-400 hover:bg-[#19202e]"
          }`}
        >
          <PanelLeft className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          title="Toggle Terminal"
          onClick={toggleTerminal}
          className={`rounded p-1.5 ${
            showTerminal ? "bg-[#1c2433] text-sky-300" : "text-slate-400 hover:bg-[#19202e]"
          }`}
        >
          <TerminalSquare className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          title="Toggle Agent Chat"
          onClick={toggleChat}
          className={`rounded p-1.5 ${
            showChat ? "bg-[#1c2433] text-sky-300" : "text-slate-400 hover:bg-[#19202e]"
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
          className="ml-1 rounded p-1.5 text-slate-400 hover:bg-rose-950/60 hover:text-rose-300"
        >
          <LogOut className="h-3.5 w-3.5" />
        </button>
      </div>

      {wsPickerOpen && (
        <div className="absolute left-28 top-10 z-40 w-72 rounded-lg border border-[#2a3345] bg-[#141923] p-1.5 shadow-xl">
          <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Switch Workspace Folder
          </div>
          <div className="max-h-60 overflow-y-auto">
            {dirs.map((d) => (
              <button
                key={d.path}
                type="button"
                onClick={() => void switchWorkspace(d.path)}
                className="flex w-full items-center justify-between rounded px-2 py-1.5 text-left text-xs text-slate-200 hover:bg-sky-500/20"
              >
                <span className="truncate">{d.name}</span>
                {d.isGitRepo && (
                  <span className="rounded bg-[#1e2636] px-1 text-[10px] text-sky-400">git</span>
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
