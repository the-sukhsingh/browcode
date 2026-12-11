import { CaretRightIcon as ChevronRightIcon, ArrowElbowDownRightIcon as CornerDownRightIcon, FileIcon, FlagIcon, FolderIcon, GitDiffIcon as GitCompareIcon, ListChecksIcon, ListBulletsIcon as ListTodoIcon, ArrowCounterClockwiseIcon as RotateCcwIcon, ArrowUUpLeftIcon as Undo2Icon } from "@phosphor-icons/react";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";
import { Marker, MarkerContent, MarkerIcon } from "@/components/ui/marker";
import { Progress } from "@/components/ui/progress";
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
import { cn } from "@/lib/utils";
import {
  buildFileTree,
  type ChangedFile,
  type ContextUsage,
  type FileNode,
  formatTokens,
  type Todo,
} from "./agent-data";
import { TodoLine } from "./message-parts";

/* ================================================================== */
/* Context: how much of the context window is used                     */
/* ================================================================== */

export function ContextIndicator({ usage }: { usage: ContextUsage | null }) {
  if (!usage) return null;
  const percent = usage.limit ? Math.min(100, Math.round((usage.used / usage.limit) * 100)) : null;
  const tone = percent === null ? "" : percent >= 85 ? "text-destructive" : percent >= 65 ? "text-warning-fg" : "";
  const rows = [
    { label: "Input", value: usage.input },
    { label: "Output", value: usage.output },
    { label: "Reasoning", value: usage.reasoning },
    { label: "Cache", value: usage.cached },
  ].filter((r) => r.value > 0);

  return (
    <HoverCard>
      <HoverCardTrigger
        delay={10}
        closeDelay={100}
        render={
          <Button
            variant="ghost"
            size="sm"
            className={cn("h-7 gap-1.5 px-1.5 text-[11px] text-muted-foreground tabular-nums", tone)}
            aria-label="Context window usage"
          />
        }
      >
        <ContextRing percent={percent ?? 0} />
        {percent !== null ? `${percent}%` : formatTokens(usage.used)}
      </HoverCardTrigger>
      <HoverCardContent align="end" className="flex w-64 flex-col gap-3 text-[12px]">
        <div className="flex items-center justify-between gap-3">
          <span className="font-medium">Context</span>
          <span className="text-muted-foreground tabular-nums">
            {formatTokens(usage.used)}
            {usage.limit ? ` / ${formatTokens(usage.limit)}` : " tokens"}
          </span>
        </div>
        {percent !== null && <Progress value={percent} aria-label="Context used" />}
        <div className="flex flex-col gap-1">
          {rows.map((row) => (
            <div key={row.label} className="flex justify-between gap-3">
              <span className="text-muted-foreground">{row.label}</span>
              <span className="tabular-nums">{formatTokens(row.value)}</span>
            </div>
          ))}
          {usage.cost > 0 && (
            <div className="mt-1 flex justify-between gap-3 border-t pt-2">
              <span className="text-muted-foreground">Session cost</span>
              <span className="tabular-nums">${usage.cost.toFixed(usage.cost < 1 ? 3 : 2)}</span>
            </div>
          )}
        </div>
        {usage.modelName && <span className="text-[11px] text-muted-foreground">{usage.modelName}</span>}
      </HoverCardContent>
    </HoverCard>
  );
}

function ContextRing({ percent }: { percent: number }) {
  const r = 5.5;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 14 14" className="size-3.5 -rotate-90" aria-hidden="true">
      <circle cx="7" cy="7" r={r} fill="none" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2" />
      <circle
        cx="7"
        cy="7"
        r={r}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - percent / 100)}
      />
    </svg>
  );
}

/* ================================================================== */
/* Queue: the agent's todo list, split into left and done              */
/* ================================================================== */

export function TodoQueue({ todos, live }: { todos: Todo[]; live: boolean }) {
  const pending = todos.filter((t) => t.status !== "completed" && t.status !== "cancelled");
  const done = todos.filter((t) => t.status === "completed" || t.status === "cancelled");
  if (todos.length === 0) return null;
  return (
    <Trace className="gap-1.5 text-[12.5px]">
      {pending.length > 0 && (
        <TraceCollapsible defaultOpen>
          <TraceCollapsibleTrigger>
            <TraceLine>
              <TraceIcon>
                <ListTodoIcon />
              </TraceIcon>
              <TraceTitle>{pending.length} to do</TraceTitle>
            </TraceLine>
          </TraceCollapsibleTrigger>
          <TraceCollapsibleContent className="max-h-40 overflow-y-auto overscroll-contain">
            <Trace className="gap-1.5">
              {pending.map((t) => (
                <TodoLine key={t.id || t.content} todo={t} live={live} />
              ))}
            </Trace>
          </TraceCollapsibleContent>
        </TraceCollapsible>
      )}
      {done.length > 0 && (
        <TraceCollapsible defaultOpen={pending.length === 0}>
          <TraceCollapsibleTrigger>
            <TraceLine>
              <TraceIcon>
                <ListChecksIcon />
              </TraceIcon>
              <TraceTitle>{done.length} completed</TraceTitle>
            </TraceLine>
          </TraceCollapsibleTrigger>
          <TraceCollapsibleContent className="max-h-32 overflow-y-auto overscroll-contain">
            <Trace className="gap-1.5">
              {done.map((t) => (
                <TodoLine key={t.id || t.content} todo={t} live={false} />
              ))}
            </Trace>
          </TraceCollapsibleContent>
        </TraceCollapsible>
      )}
    </Trace>
  );
}

/* ================================================================== */
/* File Tree: the files the agent changed                              */
/* ================================================================== */

export function ChangesTree({
  files,
  root,
  onOpenFile,
}: {
  files: ChangedFile[];
  root?: string;
  onOpenFile: (path: string) => void;
}) {
  const tree = React.useMemo(() => buildFileTree(files, root), [files, root]);
  if (files.length === 0) return null;
  const add = files.reduce((n, f) => n + f.additions, 0);
  const del = files.reduce((n, f) => n + f.deletions, 0);
  return (
    <Trace className="text-[12.5px]">
      <TraceCollapsible>
        <TraceCollapsibleTrigger>
          <TraceLine>
            <TraceIcon>
              <GitCompareIcon />
            </TraceIcon>
            <TraceTitle>
              Changed {files.length} file{files.length === 1 ? "" : "s"}
            </TraceTitle>
            {add + del > 0 && (
              <TraceDescription className="font-mono text-[11px]">
                <span className="text-success">+{add}</span> <span className="text-destructive">-{del}</span>
              </TraceDescription>
            )}
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent className="ml-0 max-h-52 overflow-y-auto overscroll-contain border-l-0 pl-0">
          <div className="flex flex-col">
            {tree.map((node) => (
              <FileTreeNode key={node.path} node={node} onOpenFile={onOpenFile} />
            ))}
          </div>
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  );
}

function FileTreeNode({ node, onOpenFile }: { node: FileNode; onOpenFile: (path: string) => void }) {
  if (node.type === "folder") {
    return (
      <Collapsible defaultOpen>
        <CollapsibleTrigger
          render={
            <Button
              variant="ghost"
              size="xs"
              className="w-full justify-start font-normal text-muted-foreground aria-expanded:bg-transparent aria-expanded:hover:bg-muted"
            />
          }
        >
          <ChevronRightIcon className="transition-transform group-data-panel-open/button:rotate-90" />
          <FolderIcon />
          <span className="truncate">{node.name}</span>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <div className="ml-3.5 flex flex-col border-l pl-1">
            {node.children.map((child) => (
              <FileTreeNode key={child.path} node={child} onOpenFile={onOpenFile} />
            ))}
          </div>
        </CollapsibleContent>
      </Collapsible>
    );
  }
  return (
    <Button
      variant="ghost"
      size="xs"
      className="w-full justify-start font-normal"
      onClick={() => onOpenFile(node.path)}
    >
      <FileIcon className="text-muted-foreground" />
      <span className="min-w-0 truncate">{node.name}</span>
      <span className="ml-auto shrink-0 font-mono text-[10.5px] tabular-nums">
        {node.file.additions > 0 && <span className="text-success">+{node.file.additions}</span>}{" "}
        {node.file.deletions > 0 && <span className="text-destructive">-{node.file.deletions}</span>}
      </span>
    </Button>
  );
}

/* ================================================================== */
/* Checkpoint: a point in the conversation you can return to           */
/* ================================================================== */

export function CheckpointMarker({
  label,
  onRestore,
  disabled,
}: {
  label: string;
  onRestore?: () => void;
  disabled?: boolean;
}) {
  return (
    <Marker variant="separator" className="text-[11px]">
      <MarkerContent className="inline-flex items-center gap-2">
        <MarkerIcon>
          <FlagIcon className="size-3" />
        </MarkerIcon>
        {label}
        {onRestore && (
          <Button
            size="xs"
            variant="outline"
            className="h-5 gap-1 px-1.5 text-[11px]"
            disabled={disabled}
            aria-label={`Restore to checkpoint: ${label}`}
            onClick={onRestore}
          >
            <RotateCcwIcon className="size-3" />
            Restore
          </Button>
        )}
      </MarkerContent>
    </Marker>
  );
}

export function RestoredMarker({ hidden, onUndo }: { hidden: number; onUndo: () => void }) {
  return (
    <Marker variant="separator" className="text-[11px]">
      <MarkerContent className="inline-flex items-center gap-2 text-warning-fg">
        Restored to checkpoint, {hidden} message{hidden === 1 ? "" : "s"} hidden
        <Button size="xs" variant="outline" className="h-5 gap-1 px-1.5 text-[11px]" onClick={onUndo}>
          <Undo2Icon className="size-3" />
          Undo
        </Button>
      </MarkerContent>
    </Marker>
  );
}

/* ================================================================== */
/* Suggestion: a short prompt you can send in one click                */
/* ================================================================== */

export function Suggestions({
  suggestions,
  onPick,
  disabled,
}: {
  suggestions: string[];
  onPick: (text: string) => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex w-full max-w-72 flex-col gap-1">
      {suggestions.map((s) => (
        <Button
          key={s}
          variant="ghost"
          size="sm"
          className="h-auto w-full justify-start gap-2 rounded-lg px-2.5 py-1.5 text-left text-[12.5px] font-normal whitespace-normal text-muted-foreground hover:text-foreground"
          disabled={disabled}
          onClick={() => onPick(s)}
        >
          <CornerDownRightIcon className="size-3.5 shrink-0 opacity-60" />
          {s}
        </Button>
      ))}
    </div>
  );
}
