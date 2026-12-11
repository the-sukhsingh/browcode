import { Bot, GitBranch, Lock, Zap } from "lucide-react";
import { detectMonacoLanguage } from "../lib/language.js";
import { useBrowcodeStore } from "../stores/browcode-store.js";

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
    <footer className="flex h-6 shrink-0 select-none items-center justify-between border-t border-white/[0.06] bg-[#0b0e15] px-2.5 text-[11px] text-slate-400">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1.5">
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              isConnected
                ? isWebRtc
                  ? "bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.7)]"
                  : "bg-sky-400 shadow-[0_0_6px_rgba(56,189,248,0.7)]"
                : "bg-amber-400 animate-pulse"
            }`}
          />
          <span className="font-medium text-slate-300">
            {isConnected ? (isWebRtc ? "WebRTC P2P" : "WS Relay") : connectionState.status}
          </span>
        </div>

        <span className="hidden items-center gap-1 text-emerald-400/80 sm:inline-flex">
          <Lock className="h-2.5 w-2.5" />
          E2EE
        </span>

        {gitStatus?.isRepo && gitStatus.branch && (
          <button
            type="button"
            onClick={() => setLeftPanel("git")}
            className="btn-tactile flex items-center gap-1 rounded px-1 py-0.5 text-slate-400 hover:bg-white/[0.06] hover:text-slate-200"
          >
            <GitBranch className="h-3 w-3 text-sky-400/80" />
            <span className="font-mono">{gitStatus.branch}</span>
            {gitStatus.files.length > 0 && (
              <span className="text-amber-300/90">*{gitStatus.files.length}</span>
            )}
          </button>
        )}
      </div>

      <div className="flex items-center gap-3">
        {activeTab && (
          <div className="hidden items-center gap-2.5 font-mono text-[10.5px] text-slate-400 md:flex">
            <span>{lineCount} lines</span>
            <span className="uppercase text-sky-300/80">{language}</span>
            <span>UTF-8</span>
          </div>
        )}

        <div className="flex items-center gap-1.5">
          <Bot
            className={`h-3 w-3 ${
              activeSession?.status === "running"
                ? "animate-pulse text-indigo-400"
                : "text-slate-500"
            }`}
          />
          <span
            className={
              activeSession?.status === "running"
                ? "text-indigo-300"
                : "text-slate-400"
            }
          >
            {activeSession?.status === "running" ? "OpenCode working" : "OpenCode ready"}
          </span>
          {agentMode === "yolo" && (
            <span className="inline-flex items-center gap-0.5 rounded bg-amber-500/15 px-1 text-[9.5px] font-semibold text-amber-300">
              <Zap className="h-2.5 w-2.5" />
              YOLO
            </span>
          )}
        </div>

        {sessionInfo && (
          <span className="hidden font-mono text-[10px] text-slate-500 lg:inline">
            {sessionInfo.workspace.hostname}
          </span>
        )}
      </div>
    </footer>
  );
}
