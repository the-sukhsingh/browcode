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

  const statusDot =
    part.status === "completed"
      ? "bg-emerald-400"
      : part.status === "error"
        ? "bg-rose-400"
        : "bg-sky-400 animate-pulse";

  return (
    <div className="my-1.5 overflow-hidden rounded-md border border-white/[0.06] bg-[#111115] text-xs">
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="flex w-full select-none items-center justify-between px-2.5 py-1.5 text-left transition-colors hover:bg-white/[0.04]"
      >
        <div className="flex min-w-0 items-center gap-1.5">
          {expanded ? (
            <ChevronDown className="h-3.5 w-3.5 shrink-0 text-zinc-500" />
          ) : (
            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-zinc-500" />
          )}
          <Wrench className="h-3 w-3 shrink-0 text-zinc-500" />
          <span className="truncate font-mono text-[11px] text-zinc-200">
            {part.toolName}
          </span>
        </div>
        <span className="ml-2 flex shrink-0 items-center gap-1.5 text-[10px] text-zinc-500">
          <span className={`h-1.5 w-1.5 rounded-full ${statusDot}`} />
          {part.status}
        </span>
      </button>

      {part.filePaths && part.filePaths.length > 0 && (
        <div className="flex select-none flex-wrap gap-1 border-t border-white/[0.05] px-2.5 py-1">
          {part.filePaths.map((fp) => (
            <button
              key={fp}
              type="button"
              onClick={() => onOpenFile(fp)}
              className="btn-tactile flex items-center gap-1 rounded bg-white/[0.05] px-1.5 py-0.5 font-mono text-[10px] text-zinc-300 hover:bg-white/[0.1] hover:text-white"
            >
              <FileCode2 className="h-3 w-3 text-zinc-400" />
              {fp}
            </button>
          ))}
        </div>
      )}

      {expanded && (
        <div className="space-y-2 border-t border-white/[0.05] p-2.5 font-mono text-[11px]">
          {part.input !== undefined && (
            <div>
              <div className="mb-0.5 select-none text-[10px] uppercase tracking-wider text-zinc-500">
                Input
              </div>
              <pre className="max-h-36 overflow-auto rounded border border-white/[0.05] bg-[#09090b] p-2 text-zinc-300">
                {JSON.stringify(part.input, null, 2)}
              </pre>
            </div>
          )}
          {part.output && (
            <div>
              <div className="mb-0.5 select-none text-[10px] uppercase tracking-wider text-zinc-500">
                Output
              </div>
              <pre className="max-h-44 overflow-auto whitespace-pre-wrap rounded border border-white/[0.05] bg-[#09090b] p-2 text-zinc-300">
                {part.output}
              </pre>
            </div>
          )}
          {part.error && (
            <div>
              <div className="mb-0.5 select-none text-[10px] uppercase tracking-wider text-rose-400">
                Error
              </div>
              <pre className="max-h-36 overflow-auto whitespace-pre-wrap rounded border border-rose-500/20 bg-rose-500/10 p-2 text-rose-300">
                {part.error}
              </pre>
            </div>
          )}
          {part.diffs && part.diffs.length > 0 && (
            <div className="space-y-1">
              <div className="select-none text-[10px] uppercase tracking-wider text-zinc-400">
                Diff
              </div>
              {part.diffs.map((d, i) => (
                <div
                  key={`${d.path}:${i}`}
                  className="rounded border border-white/[0.05] bg-[#09090b] p-2"
                >
                  <button
                    type="button"
                    onClick={() => onOpenFile(d.path)}
                    className="mb-1 select-none text-[10px] text-sky-400 hover:underline"
                  >
                    {d.path}
                  </button>
                  {d.patch ? (
                    <pre className="max-h-40 overflow-auto whitespace-pre-wrap text-[11px] text-zinc-300">
                      {d.patch}
                    </pre>
                  ) : (
                    <div className="grid gap-1 text-[11px]">
                      {d.before !== undefined && (
                        <pre className="max-h-24 overflow-auto bg-rose-500/10 p-1 text-rose-300">
                          - {d.before.slice(0, 600)}
                        </pre>
                      )}
                      {d.after !== undefined && (
                        <pre className="max-h-24 overflow-auto bg-emerald-500/10 p-1 text-emerald-300">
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
    <div className="space-y-1.5 text-[12.5px] leading-relaxed text-zinc-200">
      {segments.map((seg, idx) => {
        if (seg.startsWith("```") && seg.endsWith("```")) {
          const firstNewline = seg.indexOf("\n");
          const lang = firstNewline > 3 ? seg.slice(3, firstNewline).trim() : "";
          const code =
            firstNewline >= 0 ? seg.slice(firstNewline + 1, -3) : seg.slice(3, -3);
          return (
            <div
              key={idx}
              className="overflow-hidden rounded-md border border-white/[0.06] bg-[#09090b]"
            >
              {lang && (
                <div className="select-none border-b border-white/[0.05] px-2.5 py-1 font-mono text-[10px] text-zinc-500">
                  {lang}
                </div>
              )}
              <pre className="overflow-x-auto p-2.5 font-mono text-[11.5px] text-zinc-200">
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
        className="inline rounded bg-white/[0.07] px-1 font-mono text-[11px] text-sky-300 hover:bg-sky-500/20 hover:underline"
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
    setPrompt((prev) =>
      prev.replace(/(?:^|\s)@([^\s]*)$/, (full) => (full.startsWith(" ") ? " " : "")),
    );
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
    <div className="flex h-full flex-col border-l border-white/[0.06] bg-[#0d0d10]">
      {/* Header */}
      <div className="flex h-9 shrink-0 select-none items-center justify-between border-b border-white/[0.06] px-3">
        <div className="flex items-center gap-1.5">
          <Bot className="h-3.5 w-3.5 text-zinc-400" />
          <span className="text-[11px] font-medium tracking-wide text-zinc-300">
            OpenCode
          </span>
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
            className={`btn-tactile flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] font-medium tracking-wide ${
              agentMode === "yolo"
                ? "border-amber-500/30 bg-amber-500/15 text-amber-300"
                : "border-white/[0.08] bg-white/[0.04] text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <Zap className="h-2.5 w-2.5" />
            {agentMode === "yolo" ? "YOLO" : "Ask"}
          </button>
          <button
            type="button"
            title="New Session"
            onClick={() => void createAgentSession("New Chat")}
            className="btn-tactile rounded p-1 text-zinc-500 hover:bg-white/[0.06] hover:text-zinc-200"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
          {activeSessionId && (
            <button
              type="button"
              title="Delete Session"
              onClick={() => void deleteAgentSession(activeSessionId)}
              className="btn-tactile rounded p-1 text-zinc-500 hover:bg-rose-500/15 hover:text-rose-300"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Session & Model Bar */}
      <div className="grid shrink-0 select-none grid-cols-2 gap-1.5 border-b border-white/[0.06] px-2.5 py-1.5">
        <select
          value={activeSessionId ?? ""}
          onChange={(e) => e.target.value && void selectAgentSession(e.target.value)}
          className="truncate rounded-md border border-white/[0.08] bg-[#09090b] px-2 py-1 text-[11px] text-zinc-300 outline-none focus:border-white/25"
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
          className="truncate rounded-md border border-white/[0.08] bg-[#09090b] px-2 py-1 text-[11px] text-zinc-300 outline-none focus:border-white/25"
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
        <div className="select-none border-b border-amber-500/20 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-200">
          OpenCode CLI not detected on remote host:{" "}
          <span className="font-mono">{openCodeAdapter.reason ?? "opencode not in PATH"}</span>
        </div>
      )}

      {agentError && (
        <div className="border-b border-rose-500/20 bg-rose-500/10 px-3 py-1.5 text-[11px] text-rose-300">
          {agentError}
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 space-y-2.5 overflow-y-auto px-3 py-3">
        {messages.length === 0 && (
          <div className="select-none rounded-lg border border-dashed border-white/[0.08] p-4 text-center text-xs leading-relaxed text-zinc-500">
            Ask OpenCode to explore, edit, or run commands. Type{" "}
            <span className="font-mono text-zinc-300">@</span> to reference files.
          </div>
        )}

        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`rounded-lg p-2.5 ${
              msg.role === "user"
                ? "ml-5 border border-white/[0.08] bg-[#16161b]"
                : "border border-white/[0.05] bg-[#101014]"
            }`}
          >
            <div className="mb-1 select-none text-[10px] font-medium uppercase tracking-wider text-zinc-500">
              {msg.role === "user" ? "You" : "OpenCode"}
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
                    className="my-1 rounded border border-white/[0.05] bg-[#09090b] px-2 py-1 text-[11px] text-zinc-400"
                  >
                    <summary className="cursor-pointer select-none text-[10px] uppercase tracking-wider text-zinc-500">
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
            className="select-none rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs"
          >
            <div className="mb-1.5 flex items-center gap-1.5 font-medium text-amber-200">
              <ShieldAlert className="h-3.5 w-3.5" />
              <span>Approval needed: {perm.title}</span>
            </div>
            {perm.pattern && (
              <div className="mb-2 select-text rounded border border-white/[0.06] bg-[#09090b] px-2 py-1 font-mono text-[11px] text-zinc-300">
                {Array.isArray(perm.pattern) ? perm.pattern.join(", ") : perm.pattern}
              </div>
            )}
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => void respondPermission(perm.permissionId, "once")}
                className="btn-tactile flex items-center gap-1 rounded bg-zinc-100 px-2.5 py-1 text-[11px] font-medium text-zinc-950 hover:bg-white"
              >
                <Check className="h-3 w-3" />
                Allow Once
              </button>
              <button
                type="button"
                onClick={() => void respondPermission(perm.permissionId, "always")}
                className="btn-tactile rounded border border-white/10 bg-white/[0.06] px-2.5 py-1 text-[11px] font-medium text-zinc-200 hover:bg-white/[0.1]"
              >
                Always
              </button>
              <button
                type="button"
                onClick={() => void respondPermission(perm.permissionId, "reject")}
                className="btn-tactile rounded bg-rose-500/20 px-2.5 py-1 text-[11px] font-medium text-rose-200 hover:bg-rose-500/30"
              >
                Reject
              </button>
            </div>
          </div>
        ))}

        {isRunning && (
          <div className="flex select-none items-center gap-1.5 text-[11px] text-zinc-400">
            <Loader2 className="h-3 w-3 animate-spin" />
            <span>Working...</span>
          </div>
        )}
        <div ref={feedEndRef} />
      </div>

      {/* Composer */}
      <div className="relative shrink-0 border-t border-white/[0.06] p-2.5">
        {mentionQuery !== null && mentionSuggestions.length > 0 && (
          <div className="absolute bottom-full left-2.5 right-2.5 mb-1 max-h-44 select-none overflow-y-auto rounded-lg border border-white/10 bg-[#141418] p-1 shadow-2xl">
            {mentionSuggestions.map((filePath) => (
              <button
                key={filePath}
                type="button"
                onClick={() => applyMention(filePath)}
                className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-left font-mono text-[11px] text-zinc-300 hover:bg-white/[0.07] hover:text-white"
              >
                <FileCode2 className="h-3.5 w-3.5 shrink-0 text-zinc-500" />
                <span className="truncate">{filePath}</span>
              </button>
            ))}
          </div>
        )}

        {(attachments.length > 0 || selectionContext) && (
          <div className="mb-2 flex select-none flex-wrap gap-1">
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
                className="btn-tactile flex items-center gap-1 rounded border border-white/10 bg-white/[0.05] px-1.5 py-0.5 text-[10px] text-zinc-300 hover:bg-white/[0.1]"
              >
                <Code2 className="h-3 w-3" />
                + {selectionContext.path}:{selectionContext.startLine}-
                {selectionContext.endLine}
              </button>
            )}
            {attachments.map((att, idx) => (
              <span
                key={idx}
                className="flex items-center gap-1 rounded bg-white/[0.08] px-1.5 py-0.5 font-mono text-[10px] text-zinc-200"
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
                  className="text-zinc-400 hover:text-white"
                >
                  <X className="h-2.5 w-2.5" />
                </button>
              </span>
            ))}
          </div>
        )}

        <div className="rounded-lg border border-white/[0.08] bg-[#09090b] p-2 focus-within:border-white/25">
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
            placeholder="Ask OpenCode... (@ for files, paste images)"
            className="w-full resize-none bg-transparent text-xs text-zinc-100 outline-none placeholder:text-zinc-600"
          />

          <div className="mt-1 flex select-none items-center justify-between">
            <button
              type="button"
              title="Attach Image"
              onClick={() => imageInputRef.current?.click()}
              className="btn-tactile rounded p-1 text-zinc-500 hover:bg-white/[0.06] hover:text-zinc-200"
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

            {isRunning ? (
              <button
                type="button"
                onClick={() => void abortAgentPrompt()}
                className="btn-tactile flex items-center gap-1 rounded-md bg-rose-500/80 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-rose-500"
              >
                <Square className="h-3 w-3" />
                Stop
              </button>
            ) : (
              <button
                type="button"
                disabled={!prompt.trim() && attachments.length === 0}
                onClick={() => void handleSend()}
                className="btn-tactile flex items-center gap-1 rounded-md bg-zinc-100 px-2.5 py-1 text-[11px] font-medium text-zinc-950 hover:bg-white disabled:cursor-not-allowed disabled:opacity-35"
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
