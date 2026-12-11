import type { AgentMessagePart, AgentToolCallPart } from "@browcode/protocol";
import { ArrowUpRightIcon, RobotIcon as BotIcon, CheckIcon, WarningCircleIcon as CircleAlertIcon, CheckCircleIcon as CircleCheckIcon, CircleDashedIcon, RadioButtonIcon as CircleDotIcon, CircleIcon, XCircleIcon as CircleXIcon, FileCodeIcon, PencilSimpleLineIcon as FilePenIcon, FlaskIcon as FlaskConicalIcon, MagnifyingGlassIcon as FolderSearchIcon, GlobeIcon, StackIcon as LayersIcon, CircleNotchIcon as LoaderCircleIcon, PathIcon as RouteIcon, MagnifyingGlassIcon as SearchIcon, TerminalWindowIcon as TerminalIcon, WrenchIcon, XIcon } from "@phosphor-icons/react";
import * as React from "react";
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from "@/components/ui/code-block";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceDescription,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "@/components/ui/trace";
import { useHighlightedCode } from "@/hooks/use-highlighted-code";
import {
  extractUrls,
  hostOf,
  isEditTool,
  isExploreTool,
  parseStack,
  parseTestRun,
  parseTodos,
  relativize,
  type Todo,
} from "./agent-data";

/** Workspace root, so absolute tool paths can be shown relative to it. */
export const WorkspaceRootContext = React.createContext<string | undefined>(undefined);

function useRel() {
  const root = React.useContext(WorkspaceRootContext);
  return (p: string) => relativize(p, root);
}

export type OpenFile = (filePath: string, line?: number) => void;
type Status = "running" | "error" | undefined;

function StatusIcon({ status }: { status: Status }) {
  if (status === "running") return <LoaderCircleIcon className="animate-spin" />;
  return status === "error" ? <CircleAlertIcon /> : <CircleCheckIcon />;
}

function toolStatus(part: AgentToolCallPart): Status {
  if (part.status === "error") return "error";
  if (part.status === "running" || part.status === "pending") return "running";
  if (part.exitCode !== undefined && part.exitCode !== 0) return "error";
  return undefined;
}

function str(input: unknown, ...keys: string[]): string | undefined {
  if (!input || typeof input !== "object") return undefined;
  const rec = input as Record<string, unknown>;
  for (const k of keys) {
    const v = rec[k];
    if (typeof v === "string" && v.trim()) return v;
  }
  return undefined;
}

/* ================================================================== */
/* Text + inline citations                                             */
/* ================================================================== */

export function MessageText({ text, onOpenFile }: { text: string; onOpenFile: OpenFile }) {
  const segments = text.split(/(```[\s\S]*?```)/g);
  return (
    <div className="flex min-w-0 flex-col gap-2 text-[13px] leading-relaxed">
      {segments.map((seg, idx) => {
        if (seg.startsWith("```") && seg.endsWith("```") && seg.length >= 6) {
          const nl = seg.indexOf("\n");
          const lang = nl > 3 ? seg.slice(3, nl).trim() : "";
          const code = nl >= 0 ? seg.slice(nl + 1, -3) : seg.slice(3, -3);
          return <HighlightedCode key={idx} code={code} language={lang} />;
        }
        const clean = seg.replace(/^\s*\n|\n\s*$/g, "");
        if (!clean.trim()) return null;
        return (
          <p key={idx} className="whitespace-pre-wrap wrap-break-word">
            {renderInline(clean, onOpenFile)}
          </p>
        );
      })}
    </div>
  );
}

function HighlightedCode({ code, language }: { code: string; language: string }) {
  const lines = useHighlightedCode(code, language || "text");
  return (
    <CodeBlock size="sm">
      {language ? (
        <CodeBlockHeader>
          <CodeBlockTitle className="font-mono text-[11px] font-normal text-muted-foreground">{language}</CodeBlockTitle>
          <CodeBlockActions>
            <CodeBlockCopyButton value={code} />
          </CodeBlockActions>
        </CodeBlockHeader>
      ) : (
        <CodeBlockActions>
          <CodeBlockCopyButton value={code} />
        </CodeBlockActions>
      )}
      <CodeBlockContent className="max-h-80">
        {lines.map((line, i) => (
          <CodeBlockLine key={i}>{line}</CodeBlockLine>
        ))}
      </CodeBlockContent>
    </CodeBlock>
  );
}

const INLINE_RE =
  /(\[[^\]\n]+\]\(https?:\/\/[^\s)]+\)|https?:\/\/[^\s)>\]]+|`[^`\n]+`|(?:[\w.-]+\/)+[\w.-]+\.[A-Za-z0-9]+(?::\d+)?)/g;

function renderInline(text: string, onOpenFile: OpenFile) {
  const out: React.ReactNode[] = [];
  let last = 0;
  let citation = 0;
  for (const match of text.matchAll(INLINE_RE)) {
    const idx = match.index ?? 0;
    if (idx > last) out.push(text.slice(last, idx));
    const token = match[0];
    const md = /^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/.exec(token);
    if (md) {
      citation += 1;
      out.push(<InlineCitation key={idx} url={md[2]!} label={md[1]!} index={citation} />);
    } else if (/^https?:\/\//.test(token)) {
      citation += 1;
      out.push(<InlineCitation key={idx} url={token} index={citation} />);
    } else {
      const clean = token.replace(/^`|`$/g, "");
      const pm = /^((?:[\w.-]+\/)*[\w.-]+\.[A-Za-z0-9]+)(?::(\d+))?$/.exec(clean);
      if (pm && (clean.includes("/") || token.startsWith("`"))) {
        const filePath = pm[1]!;
        const line = pm[2] ? Number(pm[2]) : undefined;
        out.push(
          <button
            key={idx}
            type="button"
            onClick={() => onOpenFile(filePath, line)}
            className="rounded-sm bg-secondary px-1 font-mono text-[12px] text-info-fg underline-offset-2 hover:underline focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            {clean}
          </button>,
        );
      } else if (token.startsWith("`")) {
        out.push(
          <code key={idx} className="rounded-sm bg-secondary px-1 font-mono text-[12px]">
            {clean}
          </code>,
        );
      } else {
        out.push(token);
      }
    }
    last = idx + token.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

/** Inline Citation: a source in the sentence that opens on hover. */
function InlineCitation({ url, label, index }: { url: string; label?: string; index: number }) {
  const host = hostOf(url);
  return (
    <HoverCard>
      <HoverCardTrigger
        delay={150}
        closeDelay={100}
        href={url}
        target="_blank"
        rel="noreferrer"
        className="rounded-sm text-foreground underline decoration-muted-foreground/40 underline-offset-3 hover:decoration-foreground focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
      >
        {label ?? host}
        <sup className="ml-0.5 text-[10px] text-muted-foreground tabular-nums">{index}</sup>
      </HoverCardTrigger>
      <HoverCardContent className="flex w-72 flex-col gap-1 text-[12px]">
        <span className="flex items-center gap-1.5 font-medium">
          <GlobeIcon className="size-3.5 text-muted-foreground" />
          {host}
        </span>
        <span className="break-all text-muted-foreground">{url}</span>
      </HoverCardContent>
    </HoverCard>
  );
}

/* ================================================================== */
/* Reasoning                                                           */
/* ================================================================== */

export function ReasoningLine({ text, running }: { text: string; running: boolean }) {
  const [open, setOpen] = React.useState<boolean>();
  const line = (
    <TraceLine status={running ? "running" : undefined}>
      <TraceIcon>{running ? <LoaderCircleIcon className="animate-spin" /> : <CircleCheckIcon />}</TraceIcon>
      <TraceTitle>{running ? "Thinking" : "Thought"}</TraceTitle>
    </TraceLine>
  );
  if (!text.trim()) return line;
  return (
    <TraceCollapsible open={open ?? running} onOpenChange={setOpen}>
      <TraceCollapsibleTrigger>{line}</TraceCollapsibleTrigger>
      <TraceCollapsibleContent className="text-[12px] whitespace-pre-wrap">{text}</TraceCollapsibleContent>
    </TraceCollapsible>
  );
}

/* ================================================================== */
/* Chain of Thought: a summary that expands into the steps             */
/* ================================================================== */

export function ChainOfThought({
  parts,
  streaming,
  answering,
  onOpenFile,
}: {
  parts: AgentMessagePart[];
  streaming: boolean;
  answering: boolean;
  onOpenFile: OpenFile;
}) {
  const [open, setOpen] = React.useState<boolean>();
  const tools = parts.filter((p): p is AgentToolCallPart => p.partType === "tool");
  const failed = tools.filter((t) => toolStatus(t) === "error").length;
  const running = streaming && !answering;
  const status: Status = running ? "running" : failed > 0 ? "error" : undefined;
  const steps = groupSteps(parts);

  return (
    <TraceCollapsible open={open ?? running} onOpenChange={setOpen}>
      <TraceCollapsibleTrigger>
        <TraceLine status={status}>
          <TraceIcon>
            <StatusIcon status={status} />
          </TraceIcon>
          <TraceTitle>
            {running
              ? "Working"
              : `Worked through ${steps.length} step${steps.length === 1 ? "" : "s"}${failed > 0 ? `, ${failed} failed` : ""}`}
          </TraceTitle>
        </TraceLine>
      </TraceCollapsibleTrigger>
      <TraceCollapsibleContent keepMounted className="border-l-0 pl-0 ml-0">
        <StepList parts={parts} streaming={streaming} onOpenFile={onOpenFile} />
      </TraceCollapsibleContent>
    </TraceCollapsible>
  );
}

/** The step rows of a turn, with runs of read/search tools folded into one Task. */
export function StepList({
  parts,
  streaming,
  onOpenFile,
}: {
  parts: AgentMessagePart[];
  streaming: boolean;
  onOpenFile: OpenFile;
}) {
  const steps = groupSteps(parts);
  const lastPart = parts[parts.length - 1];
  return (
    <Trace className="gap-1.5 text-[12.5px]">
      {steps.map((step) => {
        if (step.kind === "task") {
          return <TaskRow key={step.key} parts={step.parts} onOpenFile={onOpenFile} />;
        }
        const part = step.part;
        if (part.partType === "reasoning") {
          return (
            <ReasoningLine key={step.key} text={part.text} running={streaming && part === lastPart} />
          );
        }
        if (part.partType === "tool") {
          return <ToolRow key={step.key} part={part} onOpenFile={onOpenFile} />;
        }
        return null;
      })}
    </Trace>
  );
}

type Step =
  | { kind: "single"; key: string; part: AgentMessagePart }
  | { kind: "task"; key: string; parts: AgentToolCallPart[] };

function groupSteps(parts: AgentMessagePart[]): Step[] {
  const steps: Step[] = [];
  parts.forEach((part, i) => {
    if (part.partType === "text") return;
    const key = part.partType === "tool" ? part.callId || `s${i}` : part.partId || `s${i}`;
    if (part.partType === "tool" && isExploreTool(part.toolName)) {
      const prev = steps[steps.length - 1];
      if (prev?.kind === "task") {
        prev.parts.push(part);
        return;
      }
      if (prev?.kind === "single" && prev.part.partType === "tool" && isExploreTool(prev.part.toolName)) {
        steps[steps.length - 1] = { kind: "task", key: prev.key, parts: [prev.part, part] };
        return;
      }
    }
    steps.push({ kind: "single", key, part });
  });
  return steps;
}

/* ================================================================== */
/* Task: several exploration steps as one line                         */
/* ================================================================== */

function TaskRow({ parts, onOpenFile }: { parts: AgentToolCallPart[]; onOpenFile: OpenFile }) {
  const rel = useRel();
  const [open, setOpen] = React.useState<boolean>();
  const running = parts.some((p) => toolStatus(p) === "running");
  const failed = parts.some((p) => toolStatus(p) === "error");
  const status: Status = running ? "running" : failed ? "error" : undefined;
  const reads = parts.filter((p) => /read|view/.test(p.toolName)).length;
  const searches = parts.length - reads;
  const summary = [
    reads > 0 && `read ${reads} file${reads === 1 ? "" : "s"}`,
    searches > 0 && `ran ${searches} search${searches === 1 ? "" : "es"}`,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <TraceCollapsible open={open ?? running} onOpenChange={setOpen}>
      <TraceCollapsibleTrigger>
        <TraceLine status={status}>
          <TraceIcon>{running ? <LoaderCircleIcon className="animate-spin" /> : <FolderSearchIcon />}</TraceIcon>
          <TraceTitle>{running ? "Exploring the codebase" : `Explored: ${summary}`}</TraceTitle>
        </TraceLine>
      </TraceCollapsibleTrigger>
      <TraceCollapsibleContent keepMounted>
        <Trace className="gap-1.5">
          {parts.map((p) => {
            const target = str(p.input, "filePath", "path", "pattern", "query");
            const st = toolStatus(p);
            const line = (
              <TraceLine status={st === "running" ? "running" : st === "error" ? "error" : undefined}>
                <TraceIcon>{/read|view/.test(p.toolName) ? <FileCodeIcon /> : <SearchIcon />}</TraceIcon>
                <TraceTitle className="font-mono text-[11.5px]">{rel(p.title ?? target ?? p.toolName)}</TraceTitle>
              </TraceLine>
            );
            const file = p.filePaths?.[0];
            return file ? (
              <button key={p.callId} type="button" onClick={() => onOpenFile(file)}>
                {line}
              </button>
            ) : (
              <React.Fragment key={p.callId}>{line}</React.Fragment>
            );
          })}
        </Trace>
      </TraceCollapsibleContent>
    </TraceCollapsible>
  );
}

/* ================================================================== */
/* Tool dispatcher                                                     */
/* ================================================================== */

export function ToolRow({ part, onOpenFile }: { part: AgentToolCallPart; onOpenFile: OpenFile }) {
  const name = part.toolName.toLowerCase();
  if (name === "todowrite" || name === "todoread") return <PlanRow part={part} />;
  if (name === "task") return <SubagentRow part={part} />;
  if (name === "webfetch" || name === "websearch") return <WebRow part={part} />;
  if (name === "bash" || name === "shell") {
    const text = `${part.output ?? ""}\n${part.error ?? ""}`;
    if (part.status !== "running" && parseTestRun(text)) return <TestResultsRow part={part} />;
    if (part.status === "error" && parseStack(part.error ?? "")) {
      return <StackTraceRow title={str(part.input, "command") ?? "command"} stack={part.error!} onOpenFile={onOpenFile} />;
    }
    return <TerminalRow part={part} />;
  }
  if (part.status === "error" && parseStack(part.error ?? "")) {
    return <StackTraceRow title={part.toolName} stack={part.error!} onOpenFile={onOpenFile} />;
  }
  return <GenericToolRow part={part} onOpenFile={onOpenFile} />;
}

/* ---------------- Terminal ---------------- */

function TerminalRow({ part }: { part: AgentToolCallPart }) {
  const command = str(part.input, "command") ?? part.title ?? "command";
  const status = toolStatus(part);
  const output = part.status === "error" ? part.error ?? "" : part.output ?? "";
  const [open, setOpen] = React.useState<boolean>();
  const title =
    status === "running"
      ? "Running"
      : part.status === "error"
        ? "Failed to run"
        : part.exitCode && part.exitCode !== 0
          ? `Exited ${part.exitCode}:`
          : "Ran";

  const line = (
    <TraceLine status={status}>
      <TraceIcon>{status === "running" ? <LoaderCircleIcon className="animate-spin" /> : <TerminalIcon />}</TraceIcon>
      <TraceTitle className="shrink-0">{title}</TraceTitle>
      <TraceDescription className="min-w-0 shrink truncate font-mono text-[11.5px] text-foreground/80">
        {command}
      </TraceDescription>
    </TraceLine>
  );
  if (!output.trim()) return line;
  return (
    <TraceCollapsible open={open ?? (status === "running" || status === "error")} onOpenChange={setOpen}>
      <TraceCollapsibleTrigger>{line}</TraceCollapsibleTrigger>
      <TraceCollapsibleContent>
        <CodeBlock size="sm" variant={status === "error" ? "destructive" : "default"}>
          <CodeBlockHeader>
            <CodeBlockTitle className="font-mono">
              <TerminalIcon />$ {command}
            </CodeBlockTitle>
            <CodeBlockActions>
              <CodeBlockCopyButton value={output} />
            </CodeBlockActions>
          </CodeBlockHeader>
          <CodeBlockContent wrap className="max-h-64 text-[11.5px]">
            {output}
          </CodeBlockContent>
        </CodeBlock>
      </TraceCollapsibleContent>
    </TraceCollapsible>
  );
}

/* ---------------- Test Results ---------------- */

function TestResultsRow({ part }: { part: AgentToolCallPart }) {
  const run = parseTestRun(`${part.output ?? ""}\n${part.error ?? ""}`)!;
  const command = str(part.input, "command") ?? "tests";
  const failed = run.failed > 0;
  const counts = [
    `${run.total} test${run.total === 1 ? "" : "s"}`,
    run.failed > 0 && `${run.failed} failed`,
    run.skipped > 0 && `${run.skipped} skipped`,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <TraceCollapsible defaultOpen={failed}>
      <TraceCollapsibleTrigger>
        <TraceLine status={failed ? "error" : undefined}>
          <TraceIcon>
            <FlaskConicalIcon />
          </TraceIcon>
          <TraceTitle>Ran {counts}</TraceTitle>
        </TraceLine>
      </TraceCollapsibleTrigger>
      <TraceCollapsibleContent keepMounted className="flex flex-col gap-2">
        <span className="font-mono text-[11px]">$ {command}</span>
        <Trace className="gap-1.5">
          {run.suites.map((suite) => (
            <TraceCollapsible key={suite.name} defaultOpen={suite.failures.length > 0}>
              <TraceCollapsibleTrigger>
                <TraceLine status={suite.failed ? "error" : undefined}>
                  <TraceIcon>{suite.failed ? <XIcon /> : <CheckIcon />}</TraceIcon>
                  <TraceTitle className="font-mono text-[11.5px]">{suite.name}</TraceTitle>
                  {suite.count !== undefined && <TraceDescription>{suite.count} tests</TraceDescription>}
                </TraceLine>
              </TraceCollapsibleTrigger>
              <TraceCollapsibleContent keepMounted>
                <Trace className="gap-1">
                  {suite.failures.length === 0 && (
                    <TraceLine>
                      <TraceIcon>
                        <CircleCheckIcon />
                      </TraceIcon>
                      <TraceTitle>All passed</TraceTitle>
                    </TraceLine>
                  )}
                  {suite.failures.map((f) => (
                    <TraceLine key={f} status="error">
                      <TraceIcon>
                        <XIcon />
                      </TraceIcon>
                      <TraceTitle>{f}</TraceTitle>
                    </TraceLine>
                  ))}
                </Trace>
              </TraceCollapsibleContent>
            </TraceCollapsible>
          ))}
          {run.skipped > 0 && (
            <TraceLine status="pending">
              <TraceIcon>
                <CircleDashedIcon />
              </TraceIcon>
              <TraceTitle>{run.skipped} skipped</TraceTitle>
            </TraceLine>
          )}
        </Trace>
      </TraceCollapsibleContent>
    </TraceCollapsible>
  );
}

/* ---------------- Stack Trace ---------------- */

function StackTraceRow({ title, stack, onOpenFile }: { title: string; stack: string; onOpenFile: OpenFile }) {
  const parsed = parseStack(stack)!;
  const app = parsed.frames.filter((f) => !f.internal);
  const internal = parsed.frames.filter((f) => f.internal);
  return (
    <TraceCollapsible defaultOpen>
      <TraceCollapsibleTrigger>
        <TraceLine status="error">
          <TraceIcon>
            <CircleXIcon />
          </TraceIcon>
          <TraceTitle>
            Failed <span className="font-mono text-[11.5px]">{title}</span>
          </TraceTitle>
        </TraceLine>
      </TraceCollapsibleTrigger>
      <TraceCollapsibleContent className="flex flex-col gap-2">
        <p className="font-mono text-[11.5px] break-words text-destructive">{parsed.message}</p>
        <Trace className="gap-1">
          {app.map((f, i) => {
            const line = (
              <TraceLine>
                <TraceIcon>
                  <FileCodeIcon />
                </TraceIcon>
                <TraceTitle className="font-mono text-[11.5px]">
                  {f.name ? `${f.name} ` : ""}
                  <span className="text-muted-foreground">
                    {f.file}:{f.line}
                  </span>
                </TraceTitle>
              </TraceLine>
            );
            return f.file && !/^([a-z]:)?[\\/]/i.test(f.file) ? (
              <button key={i} type="button" onClick={() => onOpenFile(f.file!, f.line)}>
                {line}
              </button>
            ) : (
              <React.Fragment key={i}>{line}</React.Fragment>
            );
          })}
          {internal.length > 0 && (
            <TraceCollapsible>
              <TraceCollapsibleTrigger>
                <TraceLine>
                  <TraceIcon>
                    <LayersIcon />
                  </TraceIcon>
                  <TraceTitle>{internal.length} framework frames</TraceTitle>
                </TraceLine>
              </TraceCollapsibleTrigger>
              <TraceCollapsibleContent>
                <ol className="flex flex-col gap-1 overflow-x-auto rounded-md bg-muted p-2.5 font-mono text-[11px]">
                  {internal.map((f, i) => (
                    <li key={i} className="whitespace-nowrap">
                      {f.raw}
                    </li>
                  ))}
                </ol>
              </TraceCollapsibleContent>
            </TraceCollapsible>
          )}
        </Trace>
      </TraceCollapsibleContent>
    </TraceCollapsible>
  );
}

/* ---------------- Plan (todowrite) ---------------- */

export function TodoLine({ todo, live }: { todo: Todo; live: boolean }) {
  const cancelled = todo.status === "cancelled";
  return (
    <TraceLine
      status={todo.status === "pending" ? "pending" : live && todo.status === "in_progress" ? "running" : undefined}
    >
      <TraceIcon>
        {todo.status === "completed" ? (
          <CircleCheckIcon className="text-success" />
        ) : todo.status === "in_progress" ? (
          <CircleDotIcon className="text-primary" />
        ) : cancelled ? (
          <CircleXIcon />
        ) : (
          <CircleIcon />
        )}
      </TraceIcon>
      <TraceTitle className={cancelled || todo.status === "completed" ? "line-through decoration-muted-foreground/50" : undefined}>
        {todo.content}
      </TraceTitle>
    </TraceLine>
  );
}

function PlanRow({ part }: { part: AgentToolCallPart }) {
  const todos = parseTodos(part);
  if (!todos || todos.length === 0) return <GenericToolRow part={part} onOpenFile={() => {}} />;
  const done = todos.filter((t) => t.status === "completed").length;
  const running = part.status === "running" || part.status === "pending";
  return (
    <TraceCollapsible defaultOpen={false}>
      <TraceCollapsibleTrigger>
        <TraceLine status={running ? "running" : undefined}>
          <TraceIcon>
            <RouteIcon />
          </TraceIcon>
          <TraceTitle>Updated the plan</TraceTitle>
          <TraceDescription>
            {done} of {todos.length} done
          </TraceDescription>
        </TraceLine>
      </TraceCollapsibleTrigger>
      <TraceCollapsibleContent>
        <Trace className="gap-1.5">
          {todos.map((t) => (
            <TodoLine key={t.id || t.content} todo={t} live={false} />
          ))}
        </Trace>
      </TraceCollapsibleContent>
    </TraceCollapsible>
  );
}

/* ---------------- Subagent (task) ---------------- */

function SubagentRow({ part }: { part: AgentToolCallPart }) {
  const status = toolStatus(part);
  const agent = str(part.input, "subagent_type") ?? "general";
  const description = str(part.input, "description") ?? part.title ?? "subtask";
  const prompt = str(part.input, "prompt");
  const steps = part.subtasks ?? [];
  const [open, setOpen] = React.useState<boolean>();

  return (
    <TraceCollapsible open={open ?? status === "running"} onOpenChange={setOpen}>
      <TraceCollapsibleTrigger>
        <TraceLine status={status}>
          <TraceIcon>{status === "running" ? <LoaderCircleIcon className="animate-spin" /> : <BotIcon />}</TraceIcon>
          <TraceTitle className="shrink-0">
            {status === "running" ? "Running" : status === "error" ? "Failed" : "Ran"} {agent} agent
          </TraceTitle>
          <TraceDescription className="min-w-0 shrink truncate">{description}</TraceDescription>
        </TraceLine>
      </TraceCollapsibleTrigger>
      <TraceCollapsibleContent keepMounted className="flex flex-col gap-2.5">
        {prompt && <p className="line-clamp-3 text-[12px] italic">{prompt}</p>}
        {steps.length > 0 && (
          <Trace className="gap-1">
            {steps.map((s, i) => (
              <TraceLine
                key={i}
                status={s.status === "running" ? "running" : s.status === "error" ? "error" : s.status === "pending" ? "pending" : undefined}
              >
                <TraceIcon>
                  {s.status === "running" ? <LoaderCircleIcon className="animate-spin" /> : s.status === "error" ? <CircleAlertIcon /> : <CircleCheckIcon />}
                </TraceIcon>
                <TraceTitle className="font-mono text-[11.5px]">{s.title ?? s.tool}</TraceTitle>
              </TraceLine>
            ))}
          </Trace>
        )}
        {part.output && (
          <p className="text-[12px] whitespace-pre-wrap text-foreground/90">{part.output.replace(/<\/?task_result>/g, "").trim()}</p>
        )}
        {part.error && <p className="font-mono text-[11.5px] text-destructive">{part.error}</p>}
      </TraceCollapsibleContent>
    </TraceCollapsible>
  );
}

/* ---------------- Web fetch / search ---------------- */

function WebRow({ part }: { part: AgentToolCallPart }) {
  const status = toolStatus(part);
  const url = str(part.input, "url");
  const query = str(part.input, "query");
  const links = url ? [url] : extractUrls(part.output ?? "").slice(0, 8);
  const verb = status === "running" ? (url ? "Fetching" : "Searching") : status === "error" ? "Failed to fetch" : url ? "Fetched" : "Searched the web for";
  return (
    <TraceCollapsible>
      <TraceCollapsibleTrigger>
        <TraceLine status={status}>
          <TraceIcon>{status === "running" ? <LoaderCircleIcon className="animate-spin" /> : <GlobeIcon />}</TraceIcon>
          <TraceTitle className="shrink-0">{verb}</TraceTitle>
          <TraceDescription className="min-w-0 shrink truncate">{url ? hostOf(url) : query}</TraceDescription>
        </TraceLine>
      </TraceCollapsibleTrigger>
      <TraceCollapsibleContent>
        <Trace className="gap-1">
          {links.map((l) => (
            <a key={l} href={l} target="_blank" rel="noreferrer">
              <TraceLine>
                <TraceTitle>
                  {hostOf(l)}
                  <span className="text-muted-foreground/70"> {new URL(l).pathname}</span>
                  <span className="sr-only"> (opens in a new tab)</span>
                </TraceTitle>
                <TraceIcon>
                  <ArrowUpRightIcon />
                </TraceIcon>
              </TraceLine>
            </a>
          ))}
          {part.error && <p className="font-mono text-[11.5px] text-destructive">{part.error}</p>}
        </Trace>
      </TraceCollapsibleContent>
    </TraceCollapsible>
  );
}

/* ---------------- Sources ---------------- */

export function Sources({ urls }: { urls: string[] }) {
  if (urls.length === 0) return null;
  return (
    <Trace className="text-[12.5px]">
      <TraceCollapsible>
        <TraceCollapsibleTrigger>
          <TraceLine>
            <TraceIcon>
              <GlobeIcon />
            </TraceIcon>
            <TraceTitle>
              Used {urls.length} source{urls.length === 1 ? "" : "s"}
            </TraceTitle>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent>
          <Trace className="gap-1">
            {urls.map((u) => (
              <a key={u} href={u} target="_blank" rel="noreferrer">
                <TraceLine>
                  <TraceTitle>
                    {hostOf(u)}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </TraceTitle>
                  <TraceIcon>
                    <ArrowUpRightIcon />
                  </TraceIcon>
                </TraceLine>
              </a>
            ))}
          </Trace>
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  );
}

/* ---------------- Generic tool (edits, MCP, everything else) ---------------- */

const statusVerb: Record<AgentToolCallPart["status"], string> = {
  pending: "Waiting",
  running: "Running",
  completed: "Ran",
  error: "Failed",
};

function GenericToolRow({ part, onOpenFile }: { part: AgentToolCallPart; onOpenFile: OpenFile }) {
  const [open, setOpen] = React.useState(part.status === "error");
  const status = toolStatus(part);
  const rel = useRel();
  const edit = isEditTool(part.toolName);
  const rawSubject =
    part.title ?? str(part.input, "filePath", "path", "pattern", "query", "url", "description") ?? part.filePaths?.[0];
  const subject = rawSubject ? rel(rawSubject) : undefined;
  const verb = edit ? (status === "running" ? "Editing" : status === "error" ? "Failed to edit" : "Edited") : statusVerb[part.status];
  const hasDetails = part.input !== undefined || !!part.output || !!part.error || (part.diffs?.length ?? 0) > 0;

  const line = (
    <TraceLine status={status}>
      <TraceIcon>
        {status === "running" ? <LoaderCircleIcon className="animate-spin" /> : status === "error" ? <CircleXIcon /> : edit ? <FilePenIcon /> : <WrenchIcon />}
      </TraceIcon>
      <TraceTitle className="shrink-0">
        {verb}
        {!edit && <span className="font-mono text-[12px]"> {part.toolName}</span>}
      </TraceTitle>
      {subject && <TraceDescription className="min-w-0 shrink truncate font-mono text-[11px]">{subject}</TraceDescription>}
      {edit && part.diffs && <DiffStat diffs={part.diffs} />}
    </TraceLine>
  );

  if (!hasDetails) return line;
  return (
    <TraceCollapsible open={open} onOpenChange={setOpen}>
      <TraceCollapsibleTrigger>{line}</TraceCollapsibleTrigger>
      <TraceCollapsibleContent className="flex flex-col gap-2 text-[12px]">
        {part.diffs?.map((d, i) => <DiffBlock key={`${d.path}:${i}`} diff={d} onOpenFile={onOpenFile} />)}
        {!part.diffs && part.input !== undefined && <ToolBlock title="Input" value={JSON.stringify(part.input, null, 2)} />}
        {part.output && !edit && <ToolBlock title="Output" value={part.output} />}
        {part.error && <ToolBlock title="Error" value={part.error} destructive />}
      </TraceCollapsibleContent>
    </TraceCollapsible>
  );
}

function DiffStat({ diffs }: { diffs: NonNullable<AgentToolCallPart["diffs"]> }) {
  let add = 0;
  let del = 0;
  for (const d of diffs) {
    if (d.patch) {
      for (const l of d.patch.split("\n")) {
        if (l.startsWith("+") && !l.startsWith("+++")) add++;
        else if (l.startsWith("-") && !l.startsWith("---")) del++;
      }
    }
  }
  if (add + del === 0) return null;
  return (
    <span className="shrink-0 font-mono text-[11px] tabular-nums">
      <span className="text-success">+{add}</span> <span className="text-destructive">-{del}</span>
    </span>
  );
}

function ToolBlock({ title, value, destructive }: { title: string; value: string; destructive?: boolean }) {
  return (
    <CodeBlock size="sm" variant={destructive ? "destructive" : "default"}>
      <CodeBlockHeader>
        <CodeBlockTitle>{title}</CodeBlockTitle>
        <CodeBlockActions>
          <CodeBlockCopyButton value={value} />
        </CodeBlockActions>
      </CodeBlockHeader>
      <CodeBlockContent wrap className="max-h-48 text-[11.5px]">
        {value}
      </CodeBlockContent>
    </CodeBlock>
  );
}

function DiffBlock({ diff, onOpenFile }: { diff: NonNullable<AgentToolCallPart["diffs"]>[number]; onOpenFile: OpenFile }) {
  const rel = useRel();
  const lines: Array<{ text: string; variant: "default" | "added" | "removed" }> = [];
  if (diff.patch) {
    for (const l of diff.patch.split("\n")) {
      if (l.startsWith("+++") || l.startsWith("---") || l.startsWith("Index:") || l.startsWith("====")) continue;
      if (l.startsWith("+")) lines.push({ text: l.slice(1), variant: "added" });
      else if (l.startsWith("-")) lines.push({ text: l.slice(1), variant: "removed" });
      else lines.push({ text: l.startsWith(" ") ? l.slice(1) : l, variant: "default" });
    }
  } else {
    if (diff.before !== undefined) for (const l of diff.before.slice(0, 2000).split("\n")) lines.push({ text: l, variant: "removed" });
    if (diff.after !== undefined) for (const l of diff.after.slice(0, 2000).split("\n")) lines.push({ text: l, variant: "added" });
  }
  return (
    <CodeBlock size="sm">
      <CodeBlockHeader>
        <CodeBlockTitle>
          <button type="button" onClick={() => onOpenFile(diff.path)} className="font-mono text-info underline-offset-2 hover:underline">
            {rel(diff.path)}
          </button>
        </CodeBlockTitle>
      </CodeBlockHeader>
      <CodeBlockContent className="max-h-56 text-[11.5px]">
        {lines.map((l, i) => (
          <CodeBlockLine
            key={i}
            variant={l.variant}
            className={l.variant === "added" ? "bg-success/12 after:text-success" : undefined}
          >
            {l.text}
          </CodeBlockLine>
        ))}
      </CodeBlockContent>
    </CodeBlock>
  );
}
