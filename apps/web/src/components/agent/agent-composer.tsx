import type { AgentAdapterInfo, AgentContextAttachment, AgentMode, AgentModelInfo } from "@browcode/protocol";
import { ArrowUpIcon, CodeIcon, FileCodeIcon, ImageIcon, PaperclipIcon, PlusIcon, SquareIcon, XIcon } from "@phosphor-icons/react";
import { AiBrain01Icon, ArrowDown01Icon, BotIcon, FlashIcon, Shield01Icon } from "@hugeicons/core-free-icons";
import { ReasoningEffort } from "@/components/aicss/ReasoningEffort";
import { EFFORT_LABELS, type ReasoningEffortLevel } from "@/lib/effort";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";
import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentMedia,
  AttachmentTitle,
} from "@/components/ui/attachment";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupTextarea,
} from "@/components/ui/input-group";
import { IconSwap } from "@/components/agents/icon-swap";
import { Kbd } from "@/components/ui/kbd";
import { CheckBarIcon } from "../icons/bar-icons.js";
import { formatTokens } from "./agent-data";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

export interface SelectionContext {
  path: string;
  startLine: number;
  endLine: number;
  text: string;
}

type ModelRef = { providerId: string; modelId: string };

export function AgentComposer({
  disabled,
  isRunning,
  models,
  selectedModel,
  onSelectModel,
  mode,
  onModeChange,
  selectionContext,
  searchFiles,
  onSend,
  onStop,
  extras,
  agent,
  effort,
  onReloadModels,
}: {
  disabled?: boolean;
  isRunning: boolean;
  models: AgentModelInfo[];
  selectedModel: ModelRef | null;
  onSelectModel: (m: ModelRef) => void;
  mode: AgentMode;
  onModeChange: (m: AgentMode) => void;
  selectionContext: SelectionContext | null;
  searchFiles: (query: string) => Promise<string[]>;
  onSend: (text: string, attachments: AgentContextAttachment[]) => Promise<void> | void;
  onStop: () => void;
  /** Extra controls in the toolbar, before the send button (e.g. the context meter). */
  extras?: React.ReactNode;
  /** The agent picker. Locked once the chat has messages, since a chat keeps its agent. */
  agent?: AgentPickerProps;
  /** The reasoning effort control; left out when the selected model has no effort levels. */
  effort?: EffortPickerProps;
  /** Set when the agent picks models from a list; shows the picker even while the list is empty. */
  onReloadModels?: () => void;
}) {
  const [text, setText] = React.useState("");
  const [attachments, setAttachments] = React.useState<AgentContextAttachment[]>([]);
  const [mentions, setMentions] = React.useState<string[]>([]);
  const [mentionOpen, setMentionOpen] = React.useState(false);
  const [mentionIndex, setMentionIndex] = React.useState(0);
  const formRef = React.useRef<HTMLFormElement>(null);
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);
  const listRef = React.useRef<HTMLDivElement>(null);
  const imageInputRef = React.useRef<HTMLInputElement>(null);
  const searchSeq = React.useRef(0);

  React.useEffect(() => {
    listRef.current
      ?.querySelector<HTMLElement>(`[data-index="${mentionIndex}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [mentionIndex]);

  const agentName = agent?.adapters.find((a) => a.id === agent.activeId)?.displayName ?? "the agent";
  const canSend = !disabled && (text.trim().length > 0 || attachments.length > 0);

  const updateMentions = async (value: string) => {
    const match = /(?:^|\s)@([^\s]*)$/.exec(value);
    if (!match) {
      setMentionOpen(false);
      return;
    }
    const seq = ++searchSeq.current;
    try {
      const files = await searchFiles(match[1] ?? "");
      if (seq !== searchSeq.current) return;
      setMentions(files);
      setMentionIndex(0);
      setMentionOpen(files.length > 0);
    } catch {
      setMentionOpen(false);
    }
  };

  const applyMention = (filePath: string) => {
    setText((prev) => prev.replace(/(^|\s)@([^\s]*)$/, "$1"));
    setAttachments((prev) =>
      prev.some((a) => a.kind === "file" && a.path === filePath)
        ? prev
        : [...prev, { kind: "file", path: filePath }],
    );
    setMentionOpen(false);
  };

  const attachImages = async (files: FileList | null) => {
    if (!files) return;
    for (const file of Array.from(files)) {
      if (!file.type.startsWith("image/")) continue;
      const dataUrl = await readAsDataUrl(file);
      setAttachments((prev) => [
        ...prev,
        {
          kind: "image",
          filename: file.name || "pasted-image.png",
          mimeType: file.type,
          dataBase64: dataUrl.split(",")[1] ?? "",
        },
      ]);
    }
  };

  const attachSelection = () => {
    if (!selectionContext) return;
    setAttachments((prev) => [...prev, { kind: "selection", ...selectionContext }]);
  };

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSend) return;
    const toSend = attachments;
    const body = text.trim();
    setText("");
    setAttachments([]);
    setMentionOpen(false);
    await onSend(body, toSend);
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (mentionOpen && mentions.length > 0) {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        setMentionIndex((i) => (i + 1) % mentions.length);
        return;
      }
      if (event.key === "ArrowUp") {
        event.preventDefault();
        setMentionIndex((i) => (i - 1 + mentions.length) % mentions.length);
        return;
      }
      if (event.key === "Enter" || event.key === "Tab") {
        event.preventDefault();
        const pick = mentions[mentionIndex];
        if (pick) applyMention(pick);
        return;
      }
      if (event.key === "Escape") {
        event.preventDefault();
        setMentionOpen(false);
        return;
      }
    }
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      formRef.current?.requestSubmit();
    }
  };

  return (
    <form ref={formRef} onSubmit={submit} className="@container relative shrink-0 p-2">
      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        multiple
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => {
          void attachImages(e.target.files);
          e.target.value = "";
        }}
      />

      {mentionOpen && mentions.length > 0 && (
        <div
          ref={listRef}
          role="listbox"
          aria-label="Workspace files"
          className="absolute inset-x-2 bottom-full z-20 mb-1 max-h-52 overflow-y-auto overscroll-contain rounded-lg bg-popover p-1 text-popover-foreground shadow-[0_12px_32px_-8px_rgb(0_0_0/0.12)] dark:shadow-[0_12px_32px_-8px_rgb(0_0_0/0.7)] ring-1 ring-foreground/10"
        >
          <div className="px-2 py-1 text-xs text-muted-foreground">Attach file</div>
          {mentions.map((fp, i) => (
            <button
              key={fp}
              type="button"
              role="option"
              data-index={i}
              aria-selected={i === mentionIndex}
              onMouseEnter={() => setMentionIndex(i)}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => applyMention(fp)}
              className={cn(
                "flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left font-mono text-xs",
                i === mentionIndex ? "bg-accent text-accent-foreground" : "text-foreground",
              )}
            >
              <FileCodeIcon className="size-3.5 shrink-0 text-muted-foreground" />
              <span className="truncate">{fp}</span>
            </button>
          ))}
        </div>
      )}

      <InputGroup className="h-auto rounded-[24px] border-transparent bg-control ring-0 dark:bg-muted has-[[data-slot=input-group-control]:focus-visible]:[&:not(:has([popover]_[data-slot=input-group-control]:focus-visible))]:ring-0 shadow-[0_0_0_1px_rgb(0_0_0/0.04),0_1px_3px_rgb(0_0_0/0.04),0_4px_14px_-2px_rgb(0_0_0/0.06)] dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.06),0_1px_2px_rgb(0_0_0/0.5),0_10px_32px_-6px_rgb(0_0_0/0.6)] has-[[data-slot=input-group-control]:focus-visible]:shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_1px_3px_rgb(0_0_0/0.05),0_6px_20px_-2px_rgb(0_0_0/0.09)] dark:has-[[data-slot=input-group-control]:focus-visible]:shadow-[inset_0_1px_0_rgb(255_255_255/0.09),0_1px_2px_rgb(0_0_0/0.55),0_14px_40px_-6px_rgb(0_0_0/0.7)]">
        {attachments.length > 0 && (
          <InputGroupAddon align="block-start" className="flex-wrap gap-1.5">
            {attachments.map((att, idx) => (
              <Attachment key={idx} size="xs" className="min-w-0">
                <AttachmentMedia>
                  {att.kind === "image" ? (
                    <ImageIcon />
                  ) : att.kind === "selection" ? (
                    <CodeIcon />
                  ) : (
                    <FileCodeIcon />
                  )}
                </AttachmentMedia>
                <AttachmentContent>
                  <AttachmentTitle className="max-w-[12rem] font-mono text-xs">
                    {attachmentLabel(att)}
                  </AttachmentTitle>
                </AttachmentContent>
                <AttachmentActions>
                  <AttachmentAction
                    aria-label={`Remove ${attachmentLabel(att)}`}
                    onClick={() => setAttachments((prev) => prev.filter((_, i) => i !== idx))}
                  >
                    <XIcon />
                  </AttachmentAction>
                </AttachmentActions>
              </Attachment>
            ))}
          </InputGroupAddon>
        )}

        <InputGroupTextarea
          ref={textareaRef}
          rows={2}
          value={text}
          disabled={disabled}
          onChange={(e) => {
            setText(e.target.value);
            void updateMentions(e.target.value);
          }}
          onPaste={(e) => {
            if (e.clipboardData.files.length > 0) void attachImages(e.clipboardData.files);
          }}
          onKeyDown={onKeyDown}
          onBlur={() => setMentionOpen(false)}
          placeholder={isRunning ? "Queue a message for when the agent is done…" : `Ask ${agentName} to build, fix or explain…`}
          aria-label="Message"
          className="max-h-56 min-h-20 px-5 pt-4 text-[15px] leading-relaxed placeholder:text-muted-foreground/80"
        />

        <InputGroupAddon align="block-end" className="min-w-0 gap-2 px-3 pt-1 pb-3 @max-[30rem]:gap-1 @max-[30rem]:px-2 @max-[30rem]:pb-2">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <InputGroupButton
                  size="icon-sm"
                  variant="ghost"
                  className="size-10 rounded-full bg-muted @max-[30rem]:size-8 text-foreground hover:bg-surface-hover dark:bg-foreground/10 dark:hover:bg-foreground/15 [&_svg]:size-4.5"
                  aria-label="Add context"
                  disabled={disabled}
                />
              }
            >
              <PlusIcon />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" side="top" className="w-56">
              <DropdownMenuGroup>
                <DropdownMenuLabel>Add context</DropdownMenuLabel>
                <DropdownMenuItem
                  onClick={() => imageInputRef.current?.click()}
                >
                  <ImageIcon />
                  Image
                </DropdownMenuItem>
                <DropdownMenuItem
                  disabled={!selectionContext}
                  onClick={attachSelection}
                >
                  <CodeIcon />
                  <span className="min-w-0 truncate">
                    {selectionContext
                      ? `Selection ${shortPath(selectionContext.path)}:${selectionContext.startLine}-${selectionContext.endLine}`
                      : "Editor selection"}
                  </span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => {
                    const next = text && !/\s$/.test(text) ? `${text} @` : `${text}@`;
                    setText(next);
                    void updateMentions(next);
                    // Let the menu close and return focus first, then move it to the text box.
                    setTimeout(() => {
                      const el = textareaRef.current;
                      el?.focus();
                      el?.setSelectionRange(next.length, next.length);
                    }, 0);
                  }}
                >
                  <PaperclipIcon />
                  File
                  <Kbd className="ml-auto">@</Kbd>
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>

          {selectionContext && (
            <Tooltip>
              <TooltipTrigger
                render={
                  <InputGroupButton
                    size="xs"
                    variant="ghost"
                    className="max-w-[9rem] font-mono text-xs text-muted-foreground"
                    onClick={attachSelection}
                  />
                }
              >
                <CodeIcon />
                <span className="truncate">
                  {selectionContext.startLine}-{selectionContext.endLine}
                </span>
              </TooltipTrigger>
              <TooltipContent>
                Attach {selectionContext.path}:{selectionContext.startLine}-{selectionContext.endLine}
              </TooltipContent>
            </Tooltip>
          )}

          {agent && <AgentPicker {...agent} />}
          <ModePicker mode={mode} onChange={onModeChange} />
          {(models.length > 0 || onReloadModels) && (
            <ModelPicker models={models} selected={selectedModel} onSelect={onSelectModel} onReload={onReloadModels} />
          )}
          {effort && <EffortPicker {...effort} />}

          {extras}
          <SendButton isRunning={isRunning} canSend={canSend} onStop={onStop} />
        </InputGroupAddon>
      </InputGroup>
    </form>
  );
}

function SendButton({ isRunning, canSend, onStop }: { isRunning: boolean; canSend: boolean; onStop: () => void }) {
  // While the agent runs, typed text is queued; with an empty box the button stops the agent.
  const queueing = isRunning && canSend;
  const stopping = isRunning && !canSend;
  const label = stopping ? "Stop the agent" : queueing ? "Add to queue" : "Send message";
  return (
    <>
      {queueing && (
        <Tooltip>
          <TooltipTrigger
            render={
              <InputGroupButton
                type="button"
                size="icon-sm"
                variant="secondary"
                aria-label="Stop the agent"
                onClick={onStop}
                className="btn-tactile size-10 shrink-0 rounded-full @max-[30rem]:size-8"
              />
            }
          >
            <SquareIcon weight="fill" className="size-3" />
          </TooltipTrigger>
          <TooltipContent>Stop the agent</TooltipContent>
        </Tooltip>
      )}
      <Tooltip>
        <TooltipTrigger
          render={
            <InputGroupButton
              type={stopping ? "button" : "submit"}
              size="icon-sm"
              // Kumo (Cloudflare) buttons: the blue gradient "Deploy" style when there is something to send,
              // the white "Docs" style while the box is empty or the agent can be stopped.
              variant={!stopping && canSend ? "default" : "secondary"}
              // aria-disabled, not disabled: a natively disabled child makes the whole input group look disabled.
              aria-disabled={!isRunning && !canSend}
              aria-label={label}
              onClick={stopping ? onStop : undefined}
              className="btn-tactile size-10 shrink-0 rounded-full @max-[30rem]:size-8 aria-disabled:cursor-not-allowed aria-disabled:text-muted-foreground aria-disabled:hover:bg-card"
            />
          }
        >
          <IconSwap id={stopping ? "stop" : "send"}>
            {stopping ? <SquareIcon weight="fill" className="size-3" /> : <ArrowUpIcon weight="bold" className="size-4" />}
          </IconSwap>
        </TooltipTrigger>
        <TooltipContent>
          {label}
          {!stopping && <Kbd className="ml-2">↵</Kbd>}
        </TooltipContent>
      </Tooltip>
    </>
  );
}
/**
 * The toolbar's text buttons (agent, approvals, model, effort): as tall as the round add and send
 * buttons and fully rounded, so the hover fill reads as a pill in line with them.
 */
const TOOLBAR_PILL = "h-10 gap-1.5 rounded-full px-3 text-sm @max-[30rem]:h-8 @max-[30rem]:px-2";

interface EffortPickerProps {
  level: ReasoningEffortLevel;
  onChange: (level: ReasoningEffortLevel) => void;
  /** Shown in the slider's label, e.g. "Sonnet 4.6". */
  modelName?: string;
}

function EffortPicker({ level, onChange, modelName }: EffortPickerProps) {
  return (
    <>
      {/* From a 44rem composer the slider sits in the toolbar. Its track fills this 32px box; the label bump grows up out of it while dragging. */}
      <div className="relative hidden h-[32px] w-[224px] shrink-0 @min-[44rem]:block">
        <div className="absolute bottom-0 left-0">
          <ReasoningEffort value={level} onChange={(next) => onChange(next)} model={modelName} />
        </div>
      </div>
      <EffortPopover level={level} onChange={onChange} modelName={modelName} />
    </>
  );
}

function EffortPopover({ level, onChange, modelName }: EffortPickerProps) {
  return (
    <Popover>
      <PopoverTrigger
        render={
          <InputGroupButton
            size="xs"
            variant="ghost"
            aria-label={`Reasoning effort: ${EFFORT_LABELS[level]}`}
            className={cn(TOOLBAR_PILL, "text-muted-foreground hover:text-foreground @min-[44rem]:hidden")}
          />
        }
      >
        <HugeiconsIcon icon={AiBrain01Icon} size={14} strokeWidth={1.5} />
        <span className="@max-[30rem]:sr-only">{EFFORT_LABELS[level]}</span>
      </PopoverTrigger>
      <PopoverContent align="end" side="top" className="flex w-auto flex-col items-center gap-2 px-4 pt-3 pb-3.5">
        <span className="self-start text-xs font-medium text-muted-foreground">Reasoning effort</span>
        <ReasoningEffort value={level} onChange={(next) => onChange(next)} model={modelName} />
        <span className="max-w-56 self-start text-xs text-muted-foreground">
          Higher effort thinks longer and uses more tokens.
        </span>
      </PopoverContent>
    </Popover>
  );
}

interface AgentPickerProps {
  adapters: AgentAdapterInfo[];
  activeId: string;
  locked: boolean;
  onSelect: (adapterId: string) => void;
}

function AgentPicker({ adapters, activeId, locked, onSelect }: AgentPickerProps) {
  const name = adapters.find((a) => a.id === activeId)?.displayName ?? activeId;
  const icon = <HugeiconsIcon icon={BotIcon} size={14} strokeWidth={1.5} />;

  if (locked) {
    return (
      <Tooltip>
        <TooltipTrigger
          render={<span className={cn(TOOLBAR_PILL, "inline-flex items-center text-muted-foreground")} />}
        >
          {icon}
          <span className="@max-[30rem]:sr-only">{name}</span>
        </TooltipTrigger>
        <TooltipContent>This chat uses {name}. Start a new chat to use another agent.</TooltipContent>
      </Tooltip>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<InputGroupButton size="xs" variant="ghost" aria-label={`Agent: ${name}`} className={cn(TOOLBAR_PILL, "text-muted-foreground")} />}
      >
        {icon}
        <span className="@max-[30rem]:sr-only">{name}</span>
        <HugeiconsIcon icon={ArrowDown01Icon} size={12} strokeWidth={1.5} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" side="top" className="w-72">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Agent for this chat</DropdownMenuLabel>
          <DropdownMenuRadioGroup value={activeId} onValueChange={(v) => onSelect(String(v))}>
            {adapters.map((a) => (
              <DropdownMenuRadioItem key={a.id} value={a.id} disabled={!a.available} closeOnClick>
                <div className="flex min-w-0 flex-col gap-0.5">
                  <span className="flex items-center gap-2">
                    {a.displayName}
                    {a.termsUrl && (
                      <a
                        href={a.termsUrl}
                        target="_blank"
                        rel="noreferrer noopener"
                        onClick={(e) => e.stopPropagation()}
                        className="pointer-events-auto text-xs text-muted-foreground underline-offset-2 hover:underline"
                      >
                        Terms
                      </a>
                    )}
                  </span>
                  <span className="text-xs whitespace-normal text-muted-foreground">
                    {a.available ? (a.version ? `Ready, version ${a.version}` : "Ready") : (a.reason ?? "Unavailable")}
                  </span>
                </div>
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function ModePicker({ mode, onChange }: { mode: AgentMode; onChange: (m: AgentMode) => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <InputGroupButton
            size="xs"
            variant="ghost"
            aria-label={`Tool approvals: ${mode === "yolo" ? "auto-accept" : "ask"}`}
            className={cn(TOOLBAR_PILL, "ml-auto", mode === "yolo" && "text-warning-fg hover:text-warning-fg")}
          />
        }
      >
        <HugeiconsIcon icon={mode === "yolo" ? FlashIcon : Shield01Icon} size={14} strokeWidth={1.5} />
        <span className="@max-[30rem]:sr-only">{mode === "yolo" ? "Auto" : "Ask"}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" side="top" className="w-64">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Tool approvals</DropdownMenuLabel>
          <DropdownMenuRadioGroup value={mode} onValueChange={(v) => onChange(v as AgentMode)}>
            <DropdownMenuRadioItem value="ask" closeOnClick>
              <div className="flex flex-col">
                <span>Ask before tools</span>
                <span className="text-xs text-muted-foreground">Approve each edit and command</span>
              </div>
            </DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="yolo" closeOnClick>
              <div className="flex flex-col">
                <span>Auto-accept</span>
                <span className="text-xs text-muted-foreground">Run tools without asking</span>
              </div>
            </DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

const RECENT_MODELS_KEY = "browcode-recent-models";
const RECENT_MODELS_MAX = 4;

function readRecentModels(): string[] {
  try {
    const raw = JSON.parse(localStorage.getItem(RECENT_MODELS_KEY) ?? "[]") as unknown;
    return Array.isArray(raw) ? raw.filter((k): k is string => typeof k === "string") : [];
  } catch {
    return [];
  }
}

/** Keeps the current provider heading pinned to the top of the list while its models scroll. */
const STICKY_GROUP =
  "overflow-visible **:[[cmdk-group-heading]]:sticky **:[[cmdk-group-heading]]:top-0 **:[[cmdk-group-heading]]:z-10 **:[[cmdk-group-heading]]:bg-popover";

/** The selection mark: a dark rounded square with a white check, empty when not chosen. */
function ModelCheckbox({ checked }: { checked: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid size-4 shrink-0 place-items-center rounded-[5px] ring-1",
        checked ? "bg-foreground text-background ring-foreground" : "bg-control ring-line",
      )}
    >
      {checked && <CheckBarIcon className="size-3" strokeWidth={2} />}
    </span>
  );
}

/** A group heading; the first one also labels the context-window column. */
function groupHeading(title: string, withColumnLabel: boolean) {
  return (
    <span className="flex items-center justify-between gap-2">
      <span>{title}</span>
      {withColumnLabel && <span className="font-normal">Context</span>}
    </span>
  );
}

const modelKey = (m: { providerId: string; modelId: string }) => `${m.providerId}::${m.modelId}`;

function ModelPicker({
  models,
  selected,
  onSelect,
  onReload,
}: {
  models: AgentModelInfo[];
  selected: ModelRef | null;
  onSelect: (m: ModelRef) => void;
  onReload?: () => void;
}) {
  const [open, setOpen] = React.useState(false);
  const [search, setSearch] = React.useState("");
  const [recent, setRecent] = React.useState<string[]>(readRecentModels);

  const current = models.find(
    (m) => m.providerId === selected?.providerId && m.modelId === selected?.modelId,
  );
  const label = current ? modelName(current) : selected?.modelId ?? "Default model";
  const searchValue = (m: AgentModelInfo) => `${m.displayName} ${m.providerId} ${m.modelId}`;

  const byProvider = React.useMemo(() => {
    const groups = new Map<string, AgentModelInfo[]>();
    for (const m of models) {
      const list = groups.get(m.providerId) ?? [];
      list.push(m);
      groups.set(m.providerId, list);
    }
    return [...groups.entries()];
  }, [models]);

  const recentModels = recent
    .map((k) => models.find((m) => modelKey(m) === k))
    .filter((m): m is AgentModelInfo => m !== undefined);

  const choose = (m: AgentModelInfo) => {
    onSelect({ providerId: m.providerId, modelId: m.modelId });
    const next = [modelKey(m), ...recent.filter((k) => k !== modelKey(m))].slice(0, RECENT_MODELS_MAX);
    setRecent(next);
    try {
      localStorage.setItem(RECENT_MODELS_KEY, JSON.stringify(next));
    } catch {
      // Storage can be blocked; the choice still applies for this page load.
    }
    setOpen(false);
  };

  const row = (m: AgentModelInfo, valuePrefix = "") => {
    const isSel = m.providerId === selected?.providerId && m.modelId === selected?.modelId;
    return (
      <CommandItem
        key={`${valuePrefix}${modelKey(m)}`}
        value={valuePrefix + searchValue(m)}
        onSelect={() => choose(m)}
        // CommandItem appends its own check mark; this picker has the checkbox on the left, so hide it
        // and let the context size reach the right edge, under the "Context" heading.
        className="[&>svg:last-child]:hidden"
      >
        <ModelCheckbox checked={isSel} />
        <span className="min-w-0 flex-1 truncate">{modelName(m)}</span>
        <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
          {m.contextLimit ? formatTokens(m.contextLimit) : ""}
        </span>
      </CommandItem>
    );
  };

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setSearch("");
      }}
    >
      <PopoverTrigger
        render={
          <InputGroupButton
            size="xs"
            variant="ghost"
            aria-label={`Model: ${label}`}
            className={cn(TOOLBAR_PILL, "min-w-0 max-w-[14rem] shrink gap-1 text-muted-foreground hover:text-foreground")}
          />
        }
      >
        <span className="truncate">{label}</span>
        <HugeiconsIcon icon={ArrowDown01Icon} size={12} strokeWidth={1.75} className="shrink-0" />
      </PopoverTrigger>
      <PopoverContent align="end" side="top" className="w-80 p-0">
        {models.length === 0 ? (
          <div className="flex flex-col items-start gap-3 p-4 text-sm text-muted-foreground">
            <p>No models loaded. The agent may still be starting, or has no provider connected.</p>
            {onReload && (
              <button
                type="button"
                onClick={onReload}
                className="inline-flex h-8 items-center rounded-full bg-muted px-3 text-sm font-medium text-foreground outline-none hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-primary"
              >
                Load models again
              </button>
            )}
          </div>
        ) : (
          <Command loop defaultValue={current ? searchValue(current) : undefined}>
            <CommandInput autoFocus placeholder="Search models" value={search} onValueChange={setSearch} />
            <CommandList className="max-h-[min(20rem,60vh)]">
              <CommandEmpty>No models match “{search}”.</CommandEmpty>
              {!search && recentModels.length > 0 && (
                <CommandGroup heading={groupHeading("Recent", true)} className={STICKY_GROUP}>
                  {recentModels.map((m) => row(m, "recent "))}
                </CommandGroup>
              )}
              {byProvider.map(([providerId, list], i) => (
                <CommandGroup
                  className={STICKY_GROUP}
                  key={providerId}
                  heading={groupHeading(providerName(list[0]!), i === 0 && (search !== "" || recentModels.length === 0))}
                >
                  {list.map((m) => row(m))}
                </CommandGroup>
              ))}
            </CommandList>
</Command>
        )}
      </PopoverContent>
    </Popover>
  );
}
/** Adapter display names are "Provider / Model". */
function modelName(m: AgentModelInfo) {
  const i = m.displayName.indexOf(" / ");
  return i >= 0 ? m.displayName.slice(i + 3) : m.displayName;
}

function providerName(m: AgentModelInfo) {
  const i = m.displayName.indexOf(" / ");
  return i >= 0 ? m.displayName.slice(0, i) : m.providerId;
}

function shortPath(p: string) {
  const parts = p.split(/[\\/]/);
  return parts[parts.length - 1] ?? p;
}

function attachmentLabel(att: AgentContextAttachment) {
  switch (att.kind) {
    case "image":
      return att.filename;
    case "selection":
      return `${shortPath(att.path)}:${att.startLine}-${att.endLine}`;
    default:
      return shortPath(att.path);
  }
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}
