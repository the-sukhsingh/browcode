import type { AgentToolCallPart } from "@browcode/protocol";
import {
  CircleCheckIcon,
  CircleXIcon,
  FileCodeIcon,
  FilePenIcon,
  LoaderCircleIcon,
  SearchIcon,
  TerminalIcon,
  WrenchIcon,
} from "lucide-react";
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
import {
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceDescription,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "@/components/ui/trace";
import { useHighlightedCode } from "@/hooks/use-highlighted-code";

type OpenFile = (filePath: string, line?: number) => void;

/* ------------------------------------------------------------------ */
/* Text                                                                */
/* ------------------------------------------------------------------ */

export function MessageText({ text, onOpenFile }: { text: string; onOpenFile: OpenFile }) {
  const segments = text.split(/(```[\s\S]*?```)/g);
  return (
    <div className="flex min-w-0 flex-col gap-2 text-[13px] leading-relaxed">
      {segments.map((seg, idx) => {
        if (seg.startsWith("```") && seg.endsWith("```") && seg.length >= 6) {
          const firstNewline = seg.indexOf("\n");
          const lang = firstNewline > 3 ? seg.slice(3, firstNewline).trim() : "";
          const code = firstNewline >= 0 ? seg.slice(firstNewline + 1, -3) : seg.slice(3, -3);
          return <HighlightedCode key={idx} code={code} language={lang} />;
        }
        if (!seg.trim()) return null;
        return (
          <p key={idx} className="whitespace-pre-wrap wrap-break-word">
            {renderInlinePaths(seg.replace(/^\s*\n|\n\s*$/g, ""), onOpenFile)}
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
      {language && (
        <CodeBlockHeader>
          <CodeBlockTitle className="font-mono">{language}</CodeBlockTitle>
          <CodeBlockActions>
            <CodeBlockCopyButton value={code} />
          </CodeBlockActions>
        </CodeBlockHeader>
      )}
      {!language && (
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

function renderInlinePaths(text: string, onOpenFile: OpenFile) {
  const regex = /(`[^`\n]+`|(?:[\w.-]+\/)+[\w.-]+\.[A-Za-z0-9]+(?::\d+)?)/g;
  const out: React.ReactNode[] = [];
  let lastIdx = 0;
  for (const match of text.matchAll(regex)) {
    const idx = match.index ?? 0;
    if (idx > lastIdx) out.push(text.slice(lastIdx, idx));
    const token = match[0];
    const clean = token.replace(/^`|`$/g, "");
    const pathMatch = /^((?:[\w.-]+\/)*[\w.-]+\.[A-Za-z0-9]+)(?::(\d+))?$/.exec(clean);
    if (pathMatch) {
      const filePath = pathMatch[1]!;
      const line = pathMatch[2] ? Number(pathMatch[2]) : undefined;
      out.push(
        <button
          key={idx}
          type="button"
          onClick={() => onOpenFile(filePath, line)}
          className="rounded bg-secondary px-1 font-mono text-[12px] text-[#58a6ff] underline-offset-2 hover:underline focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          {clean}
        </button>,
      );
    } else if (token.startsWith("`")) {
      out.push(
        <code key={idx} className="rounded bg-secondary px-1 font-mono text-[12px]">
          {clean}
        </code>,
      );
    } else {
      out.push(token);
    }
    lastIdx = idx + token.length;
  }
  if (lastIdx < text.length) out.push(text.slice(lastIdx));
  return out;
}

/* ------------------------------------------------------------------ */
/* Reasoning                                                           */
/* ------------------------------------------------------------------ */

export function ReasoningLine({ text, running }: { text: string; running: boolean }) {
  const [open, setOpen] = React.useState<boolean>();

  const line = (
    <TraceLine status={running ? "running" : undefined}>
      <TraceIcon>
        {running ? <LoaderCircleIcon className="animate-spin" /> : <CircleCheckIcon />}
      </TraceIcon>
      <TraceTitle>{running ? "Thinking" : "Thought"}</TraceTitle>
    </TraceLine>
  );

  if (!text.trim()) return line;

  return (
    <TraceCollapsible open={open ?? running} onOpenChange={setOpen}>
      <TraceCollapsibleTrigger>{line}</TraceCollapsibleTrigger>
      <TraceCollapsibleContent className="text-[12px] whitespace-pre-wrap">
        {text}
      </TraceCollapsibleContent>
    </TraceCollapsible>
  );
}

/* ------------------------------------------------------------------ */
/* Tool calls                                                          */
/* ------------------------------------------------------------------ */

function toolIcon(name: string) {
  const n = name.toLowerCase();
  if (/(bash|shell|exec|command|run)/.test(n)) return <TerminalIcon />;
  if (/(edit|write|patch|create)/.test(n)) return <FilePenIcon />;
  if (/(read|view|cat)/.test(n)) return <FileCodeIcon />;
  if (/(grep|glob|search|find|list)/.test(n)) return <SearchIcon />;
  return <WrenchIcon />;
}

/** A short human summary of the tool input, e.g. the command or file it targets. */
function toolSubject(part: AgentToolCallPart): string | undefined {
  const input = part.input;
  if (input && typeof input === "object") {
    const rec = input as Record<string, unknown>;
    for (const key of ["command", "filePath", "path", "pattern", "query", "url", "description"]) {
      const v = rec[key];
      if (typeof v === "string" && v.trim()) return v.length > 80 ? `${v.slice(0, 77)}…` : v;
    }
  }
  return part.filePaths?.[0];
}

const statusVerb: Record<AgentToolCallPart["status"], string> = {
  pending: "Waiting",
  running: "Running",
  completed: "Ran",
  error: "Failed",
};

export function ToolLine({ part, onOpenFile }: { part: AgentToolCallPart; onOpenFile: OpenFile }) {
  const [open, setOpen] = React.useState(part.status === "error");
  const failed = part.status === "error";
  const active = part.status === "running" || part.status === "pending";
  const subject = toolSubject(part);
  const hasDetails =
    part.input !== undefined ||
    !!part.output ||
    !!part.error ||
    (part.diffs?.length ?? 0) > 0 ||
    (part.filePaths?.length ?? 0) > 0;

  const line = (
    <TraceLine status={failed ? "error" : active ? "running" : undefined}>
      <TraceIcon>
        {active ? <LoaderCircleIcon className="animate-spin" /> : failed ? <CircleXIcon /> : toolIcon(part.toolName)}
      </TraceIcon>
      <TraceTitle className="shrink-0">
        {statusVerb[part.status]} <span className="font-mono text-[12px]">{part.toolName}</span>
      </TraceTitle>
      {subject && <TraceDescription className="min-w-0 shrink truncate font-mono text-[11px]">{subject}</TraceDescription>}
    </TraceLine>
  );

  if (!hasDetails) return line;

  return (
    <TraceCollapsible open={open} onOpenChange={setOpen}>
      <TraceCollapsibleTrigger>{line}</TraceCollapsibleTrigger>
      <TraceCollapsibleContent className="flex flex-col gap-2 text-[12px]">
        {part.filePaths && part.filePaths.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {part.filePaths.map((fp) => (
              <button
                key={fp}
                type="button"
                onClick={() => onOpenFile(fp)}
                className="flex items-center gap-1 rounded-md border bg-secondary px-1.5 py-0.5 font-mono text-[11px] text-[#58a6ff] hover:border-input focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                <FileCodeIcon className="size-3" />
                {fp}
              </button>
            ))}
          </div>
        )}
        {part.input !== undefined && (
          <ToolBlock title="Input" value={JSON.stringify(part.input, null, 2)} />
        )}
        {part.output && <ToolBlock title="Output" value={part.output} />}
        {part.error && <ToolBlock title="Error" value={part.error} destructive />}
        {part.diffs?.map((d, i) => (
          <DiffBlock key={`${d.path}:${i}`} diff={d} onOpenFile={onOpenFile} />
        ))}
      </TraceCollapsibleContent>
    </TraceCollapsible>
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
      <CodeBlockContent wrap className="max-h-48">
        {value}
      </CodeBlockContent>
    </CodeBlock>
  );
}

function DiffBlock({
  diff,
  onOpenFile,
}: {
  diff: NonNullable<AgentToolCallPart["diffs"]>[number];
  onOpenFile: OpenFile;
}) {
  const lines: Array<{ text: string; variant: "default" | "added" | "removed" }> = [];
  if (diff.patch) {
    for (const l of diff.patch.split("\n")) {
      if (l.startsWith("+++") || l.startsWith("---")) continue;
      if (l.startsWith("+")) lines.push({ text: l.slice(1), variant: "added" });
      else if (l.startsWith("-")) lines.push({ text: l.slice(1), variant: "removed" });
      else lines.push({ text: l.startsWith(" ") ? l.slice(1) : l, variant: "default" });
    }
  } else {
    for (const l of (diff.before ?? "").slice(0, 2000).split("\n")) {
      if (diff.before !== undefined) lines.push({ text: l, variant: "removed" });
    }
    for (const l of (diff.after ?? "").slice(0, 2000).split("\n")) {
      if (diff.after !== undefined) lines.push({ text: l, variant: "added" });
    }
  }

  return (
    <CodeBlock size="sm">
      <CodeBlockHeader>
        <CodeBlockTitle>
          <button
            type="button"
            onClick={() => onOpenFile(diff.path)}
            className="font-mono text-[#58a6ff] underline-offset-2 hover:underline"
          >
            {diff.path}
          </button>
        </CodeBlockTitle>
      </CodeBlockHeader>
      <CodeBlockContent className="max-h-56">
        {lines.map((l, i) => (
          <CodeBlockLine
            key={i}
            variant={l.variant}
            className={l.variant === "added" ? "bg-[#3fb950]/12 after:text-[#3fb950]" : undefined}
          >
            {l.text}
          </CodeBlockLine>
        ))}
      </CodeBlockContent>
    </CodeBlock>
  );
}
