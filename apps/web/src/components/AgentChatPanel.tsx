import type {
  AgentContextAttachment,
  AgentToolCallPart,
} from "@browcode/protocol";
import {
  Bot,
  Check,
  ChevronDown,
  ChevronRight,
  Code2,
  FileCode2,
  ImagePlus,
  Loader2,
  Plus,
  Send,
  ShieldAlert,
  Square,
  Trash2,
  Wrench,
  X,
  Zap,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useBrowcodeStore } from "../stores/browcode-store.js";

function ToolCallCard({
  part,
  onOpenFile,
}: {
  part: AgentToolCallPart;
  onOpenFile: (filePath: string) => void;
}) {
  const [expanded, setExpanded] = useState(part.status === "error");

  const statusColor =
    part.status === "completed"
      ? "text-emerald-400"
      : part.status === "error"
        ? "text-rose-400"
        : "text-sky-400";

  return (
    <div className="my-1.5 rounded-md border border-[#222a38] bg-[#121722] text-xs">
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="flex w-full items-center justify-between px-2.5 py-1.5 text-left hover:bg-[#181f2e]"
      >
        <div className="flex min-w-0 items-center gap-1.5">
          {expanded ? (
            <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-500" />
          ) : (
            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-500" />
          )}
          <Wrench className="h-3.5 w-3.5 shrink-0 text-slate-400" />
          <span className="truncate font-mono text-[11px] font-medium text-slate-200">
            {part.toolName}
          </span>
        </div>
        <span className={`ml-2 shrink-0 text-[10px] uppercase tracking-wide ${statusColor}`}>
          {part.status}
        </span>
      </button>

      {part.filePaths && part.filePaths.length > 0 && (
        <div className="flex flex-wrap gap-1 border-t border-[#1d2432] px-2.5 py-1">
          {part.filePaths.map((fp) => (
            <button
              key={fp}
              type="button"
              onClick={() => onOpenFile(fp)}
              className="flex items-center gap-1 rounded bg-[#1a2232] px-1.5 py-0.5 font-mono text-[10px] text-sky-300 hover:bg-sky-500/20"
            >
              <FileCode2 className="h-3 w-3" />
              {fp}
            </button>
          ))}
        </div>
      )}

      {expanded && (
        <div className="space-y-1.5 border-t border-[#1d2432] p-2.5 font-mono text-[11px]">
          {part.input !== undefined && (
            <div>
              <div className="mb-0.5 text-[10px] uppercase text-slate-500">Input</div>
              <pre className="max-h-36 overflow-auto rounded bg-[#0b0e14] p-2 text-slate-300">
                {JSON.stringify(part.input, null, 2)}
              </pre>
            </div>
          )}
          {part.output && (
            <div>
              <div className="mb-0.5 text-[10px] uppercase text-slate-500">Output</div>
              <pre className="max-h-44 overflow-auto whitespace-pre-wrap rounded bg-[#0b0e14] p-2 text-slate-300">
                {part.output}
              </pre>
            </div>
          )}
          {part.error && (
            <div>
              <div className="mb-0.5 text-[10px] uppercase text-rose-400">Error</div>
              <pre className="max-h-36 overflow-auto whitespace-pre-wrap rounded bg-rose-950/30 p-2 text-rose-300">
                {part.error}
              </pre>
            </div>
          )}
          {part.diffs && part.diffs.length > 0 && (
            <div className="space-y-1">
              <div className="text-[10px] uppercase text-amber-400">Diff</div>
              {part.diffs.map((d, i) => (
                <div key={`${d.path}:${i}`} className="rounded bg-[#0b0e14] p-2">
                  <button
                    type="button"
                    onClick={() => onOpenFile(d.path)}
                    className="mb-1 text-[10px] text-sky-400 hover:underline"
                  >
                    {d.path}
                  </button>
                  {d.patch ? (
                    <pre className="max-h-40 overflow-auto whitespace-pre-wrap text-[11px] text-slate-300">
                      {d.patch}
                    </pre>
                  ) : (
                    <div className="grid gap-1 text-[11px]">
                      {d.before !== undefined && (
                        <pre className="max-h-24 overflow-auto bg-rose-950/20 p-1 text-rose-300">
                          - {d.before.slice(0, 600)}
                        </pre>
                      )}
                      {d.after !== undefined && (
                        <pre className="max-h-24 overflow-auto bg-emerald-950/20 p-1 text-emerald-300">
                          + {d.after.slice(0, 600)}
                        </pre>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function RichMessageText({
  text,
  onOpenFile,
}: {
  text: string;
  onOpenFile: (filePath: string, line?: number) => void;
}) {
  const segments = text.split(/(```[\s\S]*?```)/g);
  return (
    <div className="space-y-1.5 text-xs leading-relaxed text-slate-200">
      {segments.map((seg, idx) => {
        if (seg.startsWith("```") && seg.endsWith("```")) {
          const firstNewline = seg.indexOf("\n");
          const lang = firstNewline > 3 ? seg.slice(3, firstNewline).trim() : "";
          const code =
            firstNewline >= 0 ? seg.slice(firstNewline + 1, -3) : seg.slice(3, -3);
          return (
            <div
              key={idx}
              className="overflow-hidden rounded-md border border-[#222a38] bg-[#090c11]"
            >
              {lang && (
                <div className="border-b border-[#1c2330] px-2.5 py-1 font-mono text-[10px] text-slate-500">
                  {lang}
                </div>
              )}
              <pre className="overflow-x-auto p-2.5 font-mono text-[11px] text-slate-200">
                <code>{code}</code>
              </pre>
            </div>
          );
        }
        return (
          <p key={idx} className="whitespace-pre-wrap break-words">
            {renderInlinePaths(seg, onOpenFile)}
          </p>
        );
      })}
    </div>
  );
}

function renderInlinePaths(
  text: string,
  onOpenFile: (filePath: string, line?: number) => void,
) {
  const regex = /(`[^`\n]+`|(?:[\w.-]+\/)+[\w.-]+\.[A-Za-z0-9]+(?::\d+)?)/g;
  const parts: Array<string | { raw: string; filePath: string; line?: number }> = [];
  let lastIdx = 0;
  for (const match of text.matchAll(regex)) {
    const idx = match.index ?? 0;
    if (idx > lastIdx) parts.push(text.slice(lastIdx, idx));
    const token = match[0];
    const clean = token.replace(/^`|`$/g, "");
    const pathMatch = /^((?:[\w.-]+\/)*[\w.-]+\.[A-Za-z0-9]+)(?::(\d+))?$/.exec(clean);
    if (pathMatch && (clean.includes("/") || clean.includes("."))) {
      parts.push({
        raw: token,
        filePath: pathMatch[1]!,
        line: pathMatch[2] ? Number(pathMatch[2]) : undefined,
      });
    } else {
      parts.push(token);
    }
    lastIdx = idx + token.length;
  }
  if (lastIdx < text.length) parts.push(text.slice(lastIdx));

  return parts.map((p, i) => {
    if (typeof p === "string") return <span key={i}>{p}</span>;
    return (
      <button
        key={i}
        type="button"
        onClick={() => onOpenFile(p.filePath, p.line)}
        className="inline rounded bg-[#182132] px-1 font-mono text-[11px] text-sky-300 hover:bg-sky-500/25 hover:underline"
      >
        {p.raw.replace(/^`|`$/g, "")}
      </button>
    );
  });
}

export function AgentChatPanel() {
  const transport = useBrowcodeStore((s) => s.transport);
  const adapters = useBrowcodeStore((s) => s.adapters);
  const agentMode = useBrowcodeStore((s) => s.agentMode);
  const models = useBrowcodeStore((s) => s.models);
  const selectedModel = useBrowcodeStore((s) => s.selectedModel);
  const sessions = useBrowcodeStore((s) => s.agentSessions);
  const activeSessionId = useBrowcodeStore((s) => s.activeAgentSessionId);
  const messagesBySession = useBrowcodeStore((s) => s.messagesBySession);
  const pendingPermissions = useBrowcodeStore((s) => s.pendingPermissions);
  const agentError = useBrowcodeStore((s) => s.agentError);
  const selectionContext = useBrowcodeStore((s) => s.selectionContext);

  const openFile = useBrowcodeStore((s) => s.openFile);
  const createAgentSession = useBrowcodeStore((s) => s.createAgentSession);
  const selectAgentSession = useBrowcodeStore((s) => s.selectAgentSession);
  const deleteAgentSession = useBrowcodeStore((s) => s.deleteAgentSession);
  const sendAgentPrompt = useBrowcodeStore((s) => s.sendAgentPrompt);
  const abortAgentPrompt = useBrowcodeStore((s) => s.abortAgentPrompt);
  const respondPermission = useBrowcodeStore((s) => s.respondPermission);
  const setAgentMode = useBrowcodeStore((s) => s.setAgentMode);
  const setSelectedModel = useBrowcodeStore((s) => s.setSelectedModel);

  const [prompt, setPrompt] = useState("");
  const [attachments, setAttachments] = useState<AgentContextAttachment[]>([]);
  const [mentionSuggestions, setMentionSuggestions] = useState<string[]>([]);
  const [mentionQuery, setMentionQuery] = useState<string | null>(null);
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const feedEndRef = useRef<HTMLDivElement | null>(null);

  const openCodeAdapter = adapters.find((a) => a.id === "opencode");
  const activeSession = sessions.find((s) => s.id === activeSessionId) ?? null;
  const messages = activeSessionId ? messagesBySession[activeSessionId] ?? [] : [];
  const isRunning = activeSession?.status === "running";

  useEffect(() => {
    feedEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, pendingPermissions.length]);

  const handlePromptChange = async (value: string) => {
    setPrompt(value);
    const match = /(?:^|\s)@([^\s]*)$/.exec(value);
    if (!match || !transport) {
      setMentionQuery(null);
      setMentionSuggestions([]);
      return;
    }
    const q = match[1] ?? "";
    setMentionQuery(q);
    try {
      const res = await transport.rpc.call("fs.searchFiles", { query: q, limit: 8 });
      setMentionSuggestions(res.files);
    } catch {
      setMentionSuggestions([]);
    }
  };

  const applyMention = (filePath: string) => {
    setPrompt((prev) => prev.replace(/(?:^|\s)@([^\s]*)$/, (full) => (full.startsWith(" ") ? " " : "")));
    setAttachments((prev) =>
      prev.some((a) => a.kind === "file" && a.path === filePath)
        ? prev
        : [...prev, { kind: "file", path: filePath }],
    );
    setMentionQuery(null);
    setMentionSuggestions([]);
  };

  const attachImages = async (files: FileList | null) => {
    if (!files) return;
    for (const file of Array.from(files)) {
      if (!file.type.startsWith("image/")) continue;
      const dataUrl = await readAsDataUrl(file);
      const base64 = dataUrl.split(",")[1] ?? "";
      setAttachments((prev) => [
        ...prev,
        {
          kind: "image",
          filename: file.name || "pasted-image.png",
          mimeType: file.type,
          dataBase64: base64,
        },
      ]);
    }
  };

  const handleSend = async () => {
    if (!prompt.trim() && attachments.length === 0) return;
    const text = prompt.trim();
    const toSend = attachments;
    setPrompt("");
    setAttachments([]);
    setMentionQuery(null);
    setMentionSuggestions([]);
    await sendAgentPrompt(text, toSend);
  };

  return (
    <div className="flex h-full flex-col border-l border-[#1e2430] bg-[#10141c]">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#1e2430] px-3 py-2">
        <div className="flex items-center gap-1.5">
          <Bot className="h-4 w-4 text-sky-400" />
          <span className="text-xs font-semibold text-slate-200">OpenCode Agent</span>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            title={
              agentMode === "yolo"
                ? "Auto-Accept (YOLO) enabled — click to require approvals"
                : "Ask Before Tools — click to enable Auto-Accept (YOLO)"
            }
            onClick={() => void setAgentMode(agentMode === "yolo" ? "ask" : "yolo")}
            className={`flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide transition ${
              agentMode === "yolo"
                ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                : "bg-[#19202e] text-slate-400 border border-[#283142] hover:text-slate-200"
            }`}
          >
            <Zap className="h-3 w-3" />
            {agentMode === "yolo" ? "YOLO" : "Ask"}
          </button>
          <button
            type="button"
            title="New Session"
            onClick={() => void createAgentSession("New Chat")}
            className="rounded p-1 text-slate-400 hover:bg-[#1f2737] hover:text-slate-100"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
          {activeSessionId && (
            <button
              type="button"
              title="Delete Current Session"
              onClick={() => void deleteAgentSession(activeSessionId)}
              className="rounded p-1 text-slate-400 hover:bg-rose-950/60 hover:text-rose-300"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Session & Model Bar */}
      <div className="grid grid-cols-2 gap-1.5 border-b border-[#1e2430] px-2.5 py-1.5">
        <select
          value={activeSessionId ?? ""}
          onChange={(e) => e.target.value && void selectAgentSession(e.target.value)}
          className="truncate rounded border border-[#252d3d] bg-[#0b0e14] px-2 py-1 text-[11px] text-slate-200 outline-none"
        >
          {sessions.length === 0 && <option value="">No sessions</option>}
          {sessions.map((s) => (
            <option key={s.id} value={s.id}>
              {s.title}
            </option>
          ))}
        </select>

        <select
          value={
            selectedModel ? `${selectedModel.providerId}::${selectedModel.modelId}` : ""
          }
          onChange={(e) => {
            const [providerId, modelId] = e.target.value.split("::");
            if (providerId && modelId) setSelectedModel({ providerId, modelId });
          }}
          className="truncate rounded border border-[#252d3d] bg-[#0b0e14] px-2 py-1 text-[11px] text-slate-200 outline-none"
        >
          {models.length === 0 && <option value="">Default model</option>}
          {models.map((m) => (
            <option
              key={`${m.providerId}::${m.modelId}`}
              value={`${m.providerId}::${m.modelId}`}
            >
              {m.displayName}
            </option>
          ))}
        </select>
      </div>

      {openCodeAdapter && !openCodeAdapter.available && (
        <div className="border-b border-amber-500/30 bg-amber-950/30 px-3 py-2 text-[11px] text-amber-200">
          OpenCode CLI was not detected on the remote machine:{" "}
          <span className="font-mono">{openCodeAdapter.reason ?? "opencode not in PATH"}</span>
        </div>
      )}

      {agentError && (
        <div className="border-b border-rose-500/30 bg-rose-950/40 px-3 py-1.5 text-[11px] text-rose-300">
          {agentError}
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 space-y-3 overflow-y-auto px-3 py-3">
        {messages.length === 0 && (
          <div className="rounded-lg border border-dashed border-[#242c3c] p-4 text-center text-xs text-slate-500">
            Ask OpenCode to inspect, refactor, debug, or run commands in your remote workspace.
            Use <span className="font-mono text-sky-400">@</span> to attach files.
          </div>
        )}

        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`rounded-lg p-2.5 ${
              msg.role === "user"
                ? "ml-4 border border-sky-500/20 bg-sky-950/20"
                : "border border-[#1e2430] bg-[#141923]"
            }`}
          >
            <div className="mb-1 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              <span>{msg.role === "user" ? "You" : "OpenCode"}</span>
            </div>

            {msg.parts.map((part, idx) => {
              if (part.partType === "text") {
                return (
                  <RichMessageText
                    key={part.partId || idx}
                    text={part.text}
                    onOpenFile={(fp, line) => void openFile(fp, { line })}
                  />
                );
              }
              if (part.partType === "reasoning") {
                return (
                  <details
                    key={part.partId || idx}
                    className="my-1 rounded border border-[#222938] bg-[#0d1118] px-2 py-1 text-[11px] text-slate-400"
                  >
                    <summary className="cursor-pointer select-none text-[10px] uppercase tracking-wider text-slate-500">
                      Reasoning
                    </summary>
                    <p className="mt-1 whitespace-pre-wrap">{part.text}</p>
                  </details>
                );
              }
              return (
                <ToolCallCard
                  key={part.callId || idx}
                  part={part}
                  onOpenFile={(fp) => void openFile(fp)}
                />
              );
            })}
          </div>
        ))}

        {/* Permission Prompts */}
        {pendingPermissions.map((perm) => (
          <div
            key={perm.permissionId}
            className="rounded-lg border border-amber-500/40 bg-amber-950/25 p-3 text-xs"
          >
            <div className="mb-1.5 flex items-center gap-1.5 font-semibold text-amber-300">
              <ShieldAlert className="h-4 w-4" />
              <span>Permission Required: {perm.title}</span>
            </div>
            {perm.pattern && (
              <div className="mb-2 rounded bg-[#0b0e14] px-2 py-1 font-mono text-[11px] text-slate-300">
                {Array.isArray(perm.pattern) ? perm.pattern.join(", ") : perm.pattern}
              </div>
            )}
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => void respondPermission(perm.permissionId, "once")}
                className="flex items-center gap-1 rounded bg-sky-600 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-sky-500"
              >
                <Check className="h-3 w-3" />
                Allow Once
              </button>
              <button
                type="button"
                onClick={() => void respondPermission(perm.permissionId, "always")}
                className="rounded bg-[#1e293b] px-2.5 py-1 text-[11px] font-medium text-slate-200 hover:bg-[#293548]"
              >
                Always Allow
              </button>
              <button
                type="button"
                onClick={() => void respondPermission(perm.permissionId, "reject")}
                className="rounded bg-rose-900/60 px-2.5 py-1 text-[11px] font-medium text-rose-200 hover:bg-rose-800/70"
              >
                Reject
              </button>
            </div>
          </div>
        ))}

        {isRunning && (
          <div className="flex items-center gap-1.5 text-xs text-sky-400">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            <span>OpenCode is working...</span>
          </div>
        )}
        <div ref={feedEndRef} />
      </div>

      {/* Composer */}
      <div className="relative border-t border-[#1e2430] p-2.5">
        {mentionQuery !== null && mentionSuggestions.length > 0 && (
          <div className="absolute bottom-full left-2.5 right-2.5 mb-1 max-h-44 overflow-y-auto rounded-md border border-[#2a3344] bg-[#141923] shadow-xl">
            {mentionSuggestions.map((filePath) => (
              <button
                key={filePath}
                type="button"
                onClick={() => applyMention(filePath)}
                className="flex w-full items-center gap-2 px-2.5 py-1.5 text-left font-mono text-[11px] text-slate-200 hover:bg-sky-500/20"
              >
                <FileCode2 className="h-3.5 w-3.5 shrink-0 text-sky-400" />
                <span className="truncate">{filePath}</span>
              </button>
            ))}
          </div>
        )}

        {/* Attachment Pills */}
        {(attachments.length > 0 || selectionContext) && (
          <div className="mb-2 flex flex-wrap gap-1">
            {selectionContext && (
              <button
                type="button"
                onClick={() =>
                  setAttachments((prev) => [
                    ...prev,
                    {
                      kind: "selection",
                      path: selectionContext.path,
                      startLine: selectionContext.startLine,
                      endLine: selectionContext.endLine,
                      text: selectionContext.text,
                    },
                  ])
                }
                className="flex items-center gap-1 rounded border border-sky-500/30 bg-sky-500/10 px-1.5 py-0.5 text-[10px] text-sky-300 hover:bg-sky-500/20"
              >
                <Code2 className="h-3 w-3" />
                + Selection ({selectionContext.path}:{selectionContext.startLine}-
                {selectionContext.endLine})
              </button>
            )}
            {attachments.map((att, idx) => (
              <span
                key={idx}
                className="flex items-center gap-1 rounded bg-[#1b2230] px-1.5 py-0.5 font-mono text-[10px] text-slate-200"
              >
                {att.kind === "image"
                  ? att.filename
                  : att.kind === "selection"
                    ? `${att.path}:${att.startLine}-${att.endLine}`
                    : att.path}
                <button
                  type="button"
                  onClick={() =>
                    setAttachments((prev) => prev.filter((_, i) => i !== idx))
                  }
                  className="text-slate-400 hover:text-white"
                >
                  <X className="h-2.5 w-2.5" />
                </button>
              </span>
            ))}
          </div>
        )}

        <div className="rounded-lg border border-[#262f40] bg-[#0b0e14] p-2 focus-within:border-sky-500/70">
          <textarea
            rows={3}
            value={prompt}
            onChange={(e) => void handlePromptChange(e.target.value)}
            onPaste={(e) => {
              if (e.clipboardData.files.length > 0) {
                void attachImages(e.clipboardData.files);
              }
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void handleSend();
              }
            }}
            placeholder="Ask OpenCode... (@ to mention files, paste images)"
            className="w-full resize-none bg-transparent text-xs text-slate-100 outline-none placeholder:text-slate-600"
          />

          <div className="mt-1 flex items-center justify-between">
            <div className="flex items-center gap-1">
              <button
                type="button"
                title="Attach Image"
                onClick={() => imageInputRef.current?.click()}
                className="rounded p-1 text-slate-400 hover:bg-[#1a2230] hover:text-slate-200"
              >
                <ImagePlus className="h-3.5 w-3.5" />
              </button>
              <input
                ref={imageInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => {
                  void attachImages(e.target.files);
                  e.target.value = "";
                }}
              />
            </div>

            {isRunning ? (
              <button
                type="button"
                onClick={() => void abortAgentPrompt()}
                className="flex items-center gap-1 rounded bg-rose-600 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-rose-500"
              >
                <Square className="h-3 w-3" />
                Stop
              </button>
            ) : (
              <button
                type="button"
                disabled={!prompt.trim() && attachments.length === 0}
                onClick={() => void handleSend()}
                className="flex items-center gap-1 rounded bg-sky-600 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-sky-500 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Send className="h-3 w-3" />
                Send
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}
