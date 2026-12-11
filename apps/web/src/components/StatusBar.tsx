import { detectMonacoLanguage } from "../lib/language.js";
import { useBrowcodeStore } from "../stores/browcode-store.js";
import {
  AgentBotIcon,
  BoltIcon,
  GitBranchIcon,
  LockIcon,
} from "./icons/index.js";

export function StatusBar() {
  const connectionState = useBrowcodeStore((s) => s.connectionState);
  const sessionInfo = useBrowcodeStore((s) => s.sessionInfo);
  const gitStatus = useBrowcodeStore((s) => s.gitStatus);
  const tabs = useBrowcodeStore((s) => s.tabs);
  const activeTabPath = useBrowcodeStore((s) => s.activeTabPath);
  const agentSessions = useBrowcodeStore((s) => s.agentSessions);
  const activeAgentSessionId = useBrowcodeStore((s) => s.activeAgentSessionId);
  const agentMode = useBrowcodeStore((s) => s.agentMode);
  const setLeftPanel = useBrowcodeStore((s) => s.setLeftPanel);

  const activeTab = tabs.find((t) => t.path === activeTabPath) ?? null;
  const activeSession = agentSessions.find((s) => s.id === activeAgentSessionId) ?? null;
  const lineCount = activeTab ? activeTab.content.split(/\r?\n/).length : 0;
  const language = activeTab ? detectMonacoLanguage(activeTab.path) : null;

  const isWebRtc =
    connectionState.status === "connected" && connectionState.mode === "webrtc";
  const isConnected = connectionState.status === "connected";

  return (
    <footer className="flex h-6 shrink-0 select-none items-center justify-between border-t border-[#262b38] bg-[#171a21] px-2.5 text-[11px] tabular-nums text-[#9da5b4]">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1.5">
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              isConnected
                ? isWebRtc
                  ? "bg-[#3fb950]"
                  : "bg-[#58a6ff]"
                : "bg-[#d29922] animate-pulse"
            }`}
          />
          <span className="font-medium text-[#eceef2]">
            {isConnected ? (isWebRtc ? "WebRTC P2P" : "WS Relay") : connectionState.status}
          </span>
        </div>

        <span className="hidden items-center gap-1 text-[#7ee787] sm:inline-flex">
          <LockIcon className="h-2.5 w-2.5" accentColor="#3fb950" />
          E2EE
        </span>

        {gitStatus?.isRepo && gitStatus.branch && (
          <button
            type="button"
            onClick={() => setLeftPanel("git")}
            className="btn-tactile flex items-center gap-1 rounded px-1 py-0.5 text-[#9da5b4] hover:bg-[#232834] hover:text-[#eceef2]"
          >
            <GitBranchIcon className="h-3 w-3 text-[#9da5b4]" accentColor="#e8834a" />
            <span className="font-mono">{gitStatus.branch}</span>
            {gitStatus.files.length > 0 && (
              <span className="font-mono text-[#d29922]">*{gitStatus.files.length}</span>
            )}
          </button>
        )}
      </div>

      <div className="flex items-center gap-3">
        {activeTab && (
          <div className="hidden items-center gap-2.5 font-mono text-[10.5px] text-[#9da5b4] md:flex">
            <span>{lineCount} lines</span>
            <span className="uppercase text-[#eceef2]">{language}</span>
            <span>UTF-8</span>
          </div>
        )}

        <div className="flex items-center gap-1.5">
          <AgentBotIcon
            className={`h-3 w-3 ${
              activeSession?.status === "running"
                ? "animate-pulse text-[#eceef2]"
                : "text-[#677084]"
            }`}
            accentColor={activeSession?.status === "running" ? "#e8834a" : "#9da5b4"}
          />
          <span
            className={
              activeSession?.status === "running" ? "text-[#e8834a]" : "text-[#9da5b4]"
            }
          >
            {activeSession?.status === "running" ? "OpenCode working" : "OpenCode ready"}
          </span>
          {agentMode === "yolo" && (
            <span className="inline-flex items-center gap-0.5 rounded bg-[#d29922]/20 px-1 text-[9.5px] font-semibold text-[#e3b341]">
              <BoltIcon className="h-2.5 w-2.5" accentColor="#e3b341" />
              YOLO
            </span>
          )}
        </div>

        {sessionInfo && (
          <span className="hidden font-mono text-[10px] text-[#677084] lg:inline">
            {sessionInfo.workspace.hostname}
          </span>
        )}
      </div>
    </footer>
  );
}
