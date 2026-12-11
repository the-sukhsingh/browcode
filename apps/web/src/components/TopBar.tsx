import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useBrowcodeStore } from "../stores/browcode-store.js";
import { BrowcodeMark } from "./BrowcodeLogo.js";
import {
  ChatIcon,
  GitBranchIcon,
  LogOutIcon,
  PanelLeftIcon,
  SearchIcon,
  TerminalIcon,
  WorkspaceIcon,
} from "./icons/index.js";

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
        ? { label: "P2P", dot: "bg-[#3fb950]" }
        : { label: "Relay", dot: "bg-[#58a6ff]" }
      : { label: connectionState.status, dot: "bg-[#d29922]" };

  return (
    <header className="relative flex h-9 shrink-0 select-none items-center justify-between border-b border-[#262b38] bg-[#171a21] px-3">
      <div className="flex items-center gap-2.5">
        <div className="flex items-center gap-2">
          <BrowcodeMark size={22} />
          <span className="text-xs font-semibold tracking-tight text-[#eceef2]">
            Browcode
          </span>
        </div>

        <span className="text-[#3a4254]">/</span>

        <button
          type="button"
          onClick={() => void openWorkspacePicker()}
          className={`flex items-center gap-1.5 rounded px-1.5 py-0.5 text-xs text-[#eceef2] ${
            sessionInfo?.workspace.allowWorkspaceSwitch
              ? "btn-tactile hover:bg-[#232834]"
              : "cursor-default"
          }`}
          title={sessionInfo?.workspace.rootPath}
        >
          <WorkspaceIcon className="h-3.5 w-3.5 text-[#9da5b4]" accentColor="#e8834a" />
          <span className="max-w-[160px] truncate font-medium">
            {sessionInfo?.workspace.name ?? "Connecting..."}
          </span>
        </button>

        {gitStatus?.isRepo && gitStatus.branch && (
          <div className="hidden items-center gap-1 rounded border border-[#262b38] bg-[#111317] px-1.5 py-0.5 text-[11px] text-[#9da5b4] sm:flex">
            <GitBranchIcon className="h-3 w-3 text-[#9da5b4]" accentColor="#e8834a" />
            <span className="font-mono">{gitStatus.branch}</span>
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={() => setQuickOpenVisible(true)}
        className="btn-tactile hidden w-64 items-center justify-between rounded-md border border-[#262b38] bg-[#111317] px-2.5 py-1 text-[11px] text-[#677084] hover:border-[#3a4254] hover:text-[#9da5b4] md:flex"
      >
        <span className="flex items-center gap-2">
          <SearchIcon className="h-3 w-3 text-[#677084]" accentColor="#9da5b4" />
          <span>Search files...</span>
        </span>
        <kbd className="rounded border border-[#262b38] bg-[#171a21] px-1.5 font-mono text-[10px] text-[#9da5b4]">
          Ctrl+P
        </kbd>
      </button>

      <div className="flex items-center gap-1">
        <span
          title={`Transport: ${connDot.label}`}
          className="mr-1 hidden items-center gap-1.5 rounded-full border border-[#262b38] bg-[#111317] px-2 py-0.5 text-[10px] font-medium text-[#9da5b4] sm:inline-flex"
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
              ? "bg-[#232834] text-[#eceef2]"
              : "text-[#677084] hover:bg-[#1d212b] hover:text-[#9da5b4]"
          }`}
        >
          <PanelLeftIcon
            className="h-3.5 w-3.5"
            accentColor={showLeftPanel ? "#e8834a" : undefined}
          />
        </button>
        <button
          type="button"
          title="Toggle Terminal"
          onClick={toggleTerminal}
          className={`btn-tactile rounded p-1.5 ${
            showTerminal
              ? "bg-[#232834] text-[#eceef2]"
              : "text-[#677084] hover:bg-[#1d212b] hover:text-[#9da5b4]"
          }`}
        >
          <TerminalIcon
            className="h-3.5 w-3.5"
            accentColor={showTerminal ? "#e8834a" : undefined}
          />
        </button>
        <button
          type="button"
          title="Toggle Agent Chat"
          onClick={toggleChat}
          className={`btn-tactile rounded p-1.5 ${
            showChat
              ? "bg-[#232834] text-[#eceef2]"
              : "text-[#677084] hover:bg-[#1d212b] hover:text-[#9da5b4]"
          }`}
        >
          <ChatIcon
            className="h-3.5 w-3.5"
            accentColor={showChat ? "#e8834a" : undefined}
          />
        </button>

        <button
          type="button"
          title="Disconnect"
          onClick={() => {
            disconnect();
            void navigate({ to: "/" });
          }}
          className="btn-tactile ml-1 rounded p-1.5 text-[#677084] hover:bg-[#3d2124] hover:text-[#f85149]"
        >
          <LogOutIcon className="h-3.5 w-3.5" />
        </button>
      </div>

      {wsPickerOpen && (
        <div className="absolute left-24 top-10 z-40 w-72 rounded-lg border border-[#2d3343] bg-[#171a21] p-1 shadow-[0_16px_40px_rgba(0,0,0,0.6)]">
          <div className="px-2 py-1 text-[10px] font-medium uppercase tracking-wider text-[#677084]">
            Switch Workspace
          </div>
          <div className="max-h-60 overflow-y-auto">
            {dirs.map((d) => (
              <button
                key={d.path}
                type="button"
                onClick={() => void switchWorkspace(d.path)}
                className="flex w-full items-center justify-between rounded px-2 py-1.5 text-left text-xs text-[#eceef2] hover:bg-[#232834]"
              >
                <span className="truncate">{d.name}</span>
                {d.isGitRepo && (
                  <span className="rounded border border-[#262b38] bg-[#111317] px-1 text-[10px] text-[#e8834a]">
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
