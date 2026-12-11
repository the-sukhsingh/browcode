import type {
  AgentContextAttachment,
  AgentToolCallPart,
} from "@browcode/protocol";
import { useEffect, useRef, useState } from "react";
import { useBrowcodeStore } from "../stores/browcode-store.js";
import {
  AgentBotIcon,
  BoltIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  CloseIcon,
  CodeIcon,
  FileCodeIcon,
  ImageAddIcon,
  PlusIcon,
  SendIcon,
  ShieldAlertIcon,
  SpinnerIcon,
  StopIcon,
  TrashIcon,
  WrenchIcon,
} from "./icons/index.js";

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
      ? "bg-[#3fb950]"
      : part.status === "error"
        ? "bg-[#f85149]"
        : "bg-[#e8834a] animate-pulse";

  return (
    <div className="my-1.5 overflow-hidden rounded-md border border-[#262b38] bg-[#14171f] text-xs">
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="flex w-full select-none items-center justify-between px-2.5 py-1.5 text-left transition-colors hover:bg-[#1d212b]"
      >
        <div className="flex min-w-0 items-center gap-1.5">
          {expanded ? (
            <ChevronDownIcon className="h-3.5 w-3.5 shrink-0 text-[#677084]" />
          ) : (
            <ChevronRightIcon className="h-3.5 w-3.5 shrink-0 text-[#677084]" />
          )}
          <WrenchIcon className="h-3 w-3 shrink-0 text-[#9da5b4]" accentColor="#e8834a" />
          <span className="truncate font-mono text-[11px] font-medium text-[#eceef2]">
            {part.toolName}
          </span>
        </div>
        <span className="ml-2 flex shrink-0 items-center gap-1.5 text-[10px] text-[#9da5b4]">
          <span className={`h-1.5 w-1.5 rounded-full ${statusDot}`} />
          {part.status}
        </span>
      </button>

      {part.filePaths && part.filePaths.length > 0 && (
        <div className="flex select-none flex-wrap gap-1 border-t border-[#262b38] px-2.5 py-1">
          {part.filePaths.map((fp) => (
            <button
              key={fp}
              type="button"
              onClick={() => onOpenFile(fp)}
              className="btn-tactile flex items-center gap-1 rounded border border-[#262b38] bg-[#111317] px-1.5 py-0.5 font-mono text-[10px] text-[#58a6ff] hover:border-[#3a4254]"
            >
              <FileCodeIcon className="h-3 w-3" accentColor="#58a6ff" />
              {fp}
            </button>
          ))}
        </div>
      )}

      {expanded && (
        <div className="space-y-2 border-t border-[#262b38] p-2.5 font-mono text-[11px]">
          {part.input !== undefined && (
            <div>
              <div className="mb-0.5 select-none text-[10px] uppercase tracking-wider text-[#677084]">
                Input
              </div>
              <pre className="max-h-36 overflow-auto rounded border border-[#262b38] bg-[#111317] p-2 text-[#eceef2]">
                {JSON.stringify(part.input, null, 2)}
              </pre>
            </div>
          )}
          {part.output && (
            <div>
              <div className="mb-0.5 select-none text-[10px] uppercase tracking-wider text-[#677084]">
                Output
              </div>
              <pre className="max-h-44 overflow-auto whitespace-pre-wrap rounded border border-[#262b38] bg-[#111317] p-2 text-[#eceef2]">
                {part.output}
              </pre>
            </div>
          )}
          {part.error && (
            <div>
              <div className="mb-0.5 select-none text-[10px] uppercase tracking-wider text-[#f85149]">
                Error
              </div>
              <pre className="max-h-36 overflow-auto whitespace-pre-wrap rounded border border-[#f85149]/30 bg-[#3d2124] p-2 text-[#ffaba8]">
                {part.error}
              </pre>
            </div>
          )}
          {part.diffs && part.diffs.length > 0 && (
            <div className="space-y-1">
              <div className="select-none text-[10px] uppercase tracking-wider text-[#9da5b4]">
                Diff
              </div>
              {part.diffs.map((d, i) => (
                <div
                  key={`${d.path}:${i}`}
                  className="rounded border border-[#262b38] bg-[#111317] p-2"
                >
                  <button
                    type="button"
                    onClick={() => onOpenFile(d.path)}
                    className="mb-1 select-none text-[10px] text-[#58a6ff] hover:underline"
                  >
                    {d.path}
                  </button>
                  {d.patch ? (
                    <pre className="max-h-40 overflow-auto whitespace-pre-wrap text-[11px] text-[#eceef2]">
                      {d.patch}
                    </pre>
                  ) : (
                    <div className="grid gap-1 text-[11px]">
                      {d.before !== undefined && (
                        <pre className="max-h-24 overflow-auto bg-[#3d2124]/60 p-1 text-[#ffaba8]">
                          - {d.before.slice(0, 600)}
                        </pre>
                      )}
                      {d.after !== undefined && (
                        <pre className="max-h-24 overflow-auto bg-[#1b3826]/60 p-1 text-[#7ee787]">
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
    <div className="space-y-1.5 text-[12.5px] leading-relaxed text-[#eceef2]">
      {segments.map((seg, idx) => {
        if (seg.startsWith("```") && seg.endsWith("```")) {
          const firstNewline = seg.indexOf("\n");
          const lang = firstNewline > 3 ? seg.slice(3, firstNewline).trim() : "";
          const code =
            firstNewline >= 0 ? seg.slice(firstNewline + 1, -3) : seg.slice(3, -3);
          return (
            <div
              key={idx}
              className="overflow-hidden rounded-md border border-[#262b38] bg-[#111317]"
            >
              {lang && (
                <div className="select-none border-b border-[#262b38] px-2.5 py-1 font-mono text-[10px] text-[#9da5b4]">
                  {lang}
                </div>
              )}
              <pre className="overflow-x-auto p-2.5 font-mono text-[11.5px] text-[#eceef2]">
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
        className="inline rounded bg-[#232834] px-1 font-mono text-[11px] text-[#58a6ff] hover:underline"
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
    const text = prompt.trim();
    if (!text && attachments.length === 0) return;
    const toSend = attachments;
    setPrompt("");
    setAttachments([]);
    setMentionQuery(null);
    setMentionSuggestions([]);
    await sendAgentPrompt(text, toSend);
  };

  return (
    <div className="flex h-full flex-col border-l border-[#262b38] bg-[#171a21]">
      {/* Header */}
      <div className="flex h-9 shrink-0 select-none items-center justify-between border-b border-[#262b38] px-3">
        <div className="flex items-center gap-2">
          <AgentBotIcon className="h-3.5 w-3.5 text-[#eceef2]" accentColor="#e8834a" />
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#eceef2]">
            OpenCode
          </span>
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              isRunning ? "animate-pulse bg-[#e8834a]" : "bg-[#3fb950]"
            }`}
          />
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
            className={`btn-tactile flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] font-semibold tracking-wide ${
              agentMode === "yolo"
                ? "border-[#d29922]/50 bg-[#d29922]/15 text-[#e3b341]"
                : "border-[#262b38] bg-[#111317] text-[#9da5b4] hover:text-[#eceef2]"
            }`}
          >
            <BoltIcon
              className="h-2.5 w-2.5"
              accentColor={agentMode === "yolo" ? "#e3b341" : undefined}
            />
            {agentMode === "yolo" ? "YOLO" : "Ask"}
          </button>
          <button
            type="button"
            title="New Session"
            onClick={() => void createAgentSession("New Chat")}
            className="btn-tactile rounded p-1 text-[#9da5b4] hover:bg-[#232834] hover:text-[#eceef2]"
          >
            <PlusIcon className="h-3.5 w-3.5" />
          </button>
          {activeSessionId && (
            <button
              type="button"
              title="Delete Session"
              onClick={() => void deleteAgentSession(activeSessionId)}
              className="btn-tactile rounded p-1 text-[#9da5b4] hover:bg-[#3d2124] hover:text-[#f85149]"
            >
              <TrashIcon className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Session & Model Bar */}
      <div className="grid shrink-0 select-none grid-cols-2 gap-1.5 border-b border-[#262b38] px-2.5 py-1.5">
        <select
          value={activeSessionId ?? ""}
          onChange={(e) => e.target.value && void selectAgentSession(e.target.value)}
          className="truncate rounded-md border border-[#262b38] bg-[#111317] px-2 py-1 text-[11px] text-[#eceef2] outline-none focus:border-[#e8834a]"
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
          className="truncate rounded-md border border-[#262b38] bg-[#111317] px-2 py-1 text-[11px] text-[#eceef2] outline-none focus:border-[#e8834a]"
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
        <div className="select-none border-b border-[#d29922]/30 bg-[#2d2412] px-3 py-2 text-[11px] text-[#e3b341]">
          OpenCode CLI not found on remote machine:{" "}
          <span className="font-mono">{openCodeAdapter.reason ?? "opencode not in PATH"}</span>
        </div>
      )}

      {agentError && (
        <div className="border-b border-[#f85149]/30 bg-[#3d2124] px-3 py-1.5 text-[11px] text-[#ffaba8]">
          {agentError}
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 space-y-2.5 overflow-y-auto px-3 py-3">
        {messages.length === 0 && (
          <div className="select-none rounded-lg border border-[#262b38] bg-[#111317] p-3.5 text-xs leading-relaxed text-[#9da5b4]">
            Start an OpenCode session. Type{" "}
            <kbd className="rounded border border-[#2d3343] bg-[#171a21] px-1 font-mono text-[10.5px] text-[#eceef2]">
              @
            </kbd>{" "}
            to attach workspace files, select lines in the editor to attach code context, or
            paste screenshots directly.
          </div>
        )}

        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`rounded-lg border p-2.5 ${
              msg.role === "user"
                ? "ml-4 border-[#3a302b] bg-[#211c1a]"
                : "border-[#262b38] bg-[#1d212b]"
            }`}
          >
            <div className="mb-1 select-none text-[10px] font-semibold uppercase tracking-wider text-[#9da5b4]">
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
                    className="my-1 rounded border border-[#262b38] bg-[#111317] px-2 py-1 text-[11px] text-[#9da5b4]"
                  >
                    <summary className="cursor-pointer select-none text-[10px] uppercase tracking-wider text-[#677084]">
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
            className="select-none rounded-lg border border-[#d29922]/45 bg-[#262014] p-3 text-xs"
          >
            <div className="mb-1.5 flex items-center gap-1.5 font-medium text-[#e3b341]">
              <ShieldAlertIcon className="h-3.5 w-3.5" accentColor="#e3b341" />
              <span>Approval required: {perm.title}</span>
            </div>
            {perm.pattern && (
              <div className="mb-2 select-text rounded border border-[#262b38] bg-[#111317] px-2 py-1 font-mono text-[11px] text-[#eceef2]">
                {Array.isArray(perm.pattern) ? perm.pattern.join(", ") : perm.pattern}
              </div>
            )}
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => void respondPermission(perm.permissionId, "once")}
                className="btn-tactile flex items-center gap-1 rounded bg-[#e8834a] px-2.5 py-1 text-[11px] font-semibold text-[#111317] hover:bg-[#f0945f]"
              >
                <CheckIcon className="h-3 w-3" />
                Allow Once
              </button>
              <button
                type="button"
                onClick={() => void respondPermission(perm.permissionId, "always")}
                className="btn-tactile rounded border border-[#2d3343] bg-[#1d212b] px-2.5 py-1 text-[11px] font-medium text-[#eceef2] hover:bg-[#232834]"
              >
                Always
              </button>
              <button
                type="button"
                onClick={() => void respondPermission(perm.permissionId, "reject")}
                className="btn-tactile rounded bg-[#3d2124] px-2.5 py-1 text-[11px] font-medium text-[#ffaba8] hover:bg-[#4f292d]"
              >
                Reject
              </button>
            </div>
          </div>
        ))}

        {isRunning && (
          <div className="flex select-none items-center gap-1.5 text-[11px] text-[#e8834a]">
            <SpinnerIcon className="h-3 w-3 text-[#9da5b4]" accentColor="#e8834a" />
            <span>Running...</span>
          </div>
        )}
        <div ref={feedEndRef} />
      </div>

      {/* Composer */}
      <div className="relative shrink-0 border-t border-[#262b38] p-2.5">
        {mentionQuery !== null && mentionSuggestions.length > 0 && (
          <div className="absolute bottom-full left-2.5 right-2.5 mb-1 max-h-44 select-none overflow-y-auto rounded-lg border border-[#2d3343] bg-[#171a21] p-1 shadow-[0_16px_40px_rgba(0,0,0,0.65)]">
            {mentionSuggestions.map((filePath) => (
              <button
                key={filePath}
                type="button"
                onClick={() => applyMention(filePath)}
                className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-left font-mono text-[11px] text-[#eceef2] hover:bg-[#232834]"
              >
                <FileCodeIcon className="h-3.5 w-3.5 shrink-0 text-[#9da5b4]" accentColor="#e8834a" />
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
                className="btn-tactile flex items-center gap-1 rounded border border-[#2d3343] bg-[#1d212b] px-1.5 py-0.5 text-[10px] text-[#eceef2] hover:border-[#e8834a]"
              >
                <CodeIcon className="h-3 w-3 text-[#9da5b4]" accentColor="#e8834a" />
                + {selectionContext.path}:{selectionContext.startLine}-
                {selectionContext.endLine}
              </button>
            )}
            {attachments.map((att, idx) => (
              <span
                key={idx}
                className="flex items-center gap-1 rounded border border-[#2d3343] bg-[#1d212b] px-1.5 py-0.5 font-mono text-[10px] text-[#eceef2]"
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
                  className="text-[#677084] hover:text-[#eceef2]"
                >
                  <CloseIcon className="h-2.5 w-2.5" />
                </button>
              </span>
            ))}
          </div>
        )}

        <div className="rounded-lg border border-[#262b38] bg-[#111317] p-2.5 transition-colors duration-150 focus-within:border-[#e8834a]">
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
            placeholder="Message OpenCode... (@ for files, paste images)"
            className="w-full resize-none bg-transparent text-xs text-[#eceef2] outline-none placeholder:text-[#677084]"
          />

          <div className="mt-1.5 flex select-none items-center justify-between">
            <button
              type="button"
              title="Attach Image"
              onClick={() => imageInputRef.current?.click()}
              className="btn-tactile rounded p-1 text-[#677084] hover:bg-[#232834] hover:text-[#eceef2]"
            >
              <ImageAddIcon className="h-3.5 w-3.5" accentColor="#e8834a" />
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
                className="btn-tactile flex items-center gap-1 rounded-md bg-[#f85149] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#ff6a63]"
              >
                <StopIcon className="h-3 w-3" />
                Stop
              </button>
            ) : (
              <button
                type="button"
                disabled={!prompt.trim() && attachments.length === 0}
                onClick={() => void handleSend()}
                className="btn-tactile flex items-center gap-1 rounded-md bg-[#e8834a] px-2.5 py-1 text-[11px] font-semibold text-[#111317] hover:bg-[#f0945f] disabled:cursor-not-allowed disabled:opacity-35"
              >
                <SendIcon className="h-3 w-3" />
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
