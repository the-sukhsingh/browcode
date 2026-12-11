import type { AgentMessage, AgentPermissionRequest } from "@browcode/protocol";
import { AlertTriangleIcon, BotIcon, ShieldAlertIcon } from "lucide-react";
import { AgentComposer } from "@/components/agent/agent-composer";
import { AgentHeader } from "@/components/agent/agent-header";
import { MessageText, ReasoningLine, ToolLine } from "@/components/agent/message-parts";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Bubble, BubbleContent } from "@/components/ui/bubble";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { Kbd } from "@/components/ui/kbd";
import { Message, MessageContent } from "@/components/ui/message";
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "@/components/ui/message-scroller";
import { Trace, TraceIcon, TraceLine, TraceTitle } from "@/components/ui/trace";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LoaderCircleIcon } from "lucide-react";
import { useBrowcodeStore } from "../stores/browcode-store.js";

const ADAPTER_ID = "opencode";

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

  const adapter = adapters.find((a) => a.id === ADAPTER_ID);
  const activeSession = sessions.find((s) => s.id === activeSessionId) ?? null;
  const messages = activeSessionId ? (messagesBySession[activeSessionId] ?? []) : [];
  const isRunning = activeSession?.status === "running";
  const sessionPermissions = pendingPermissions.filter(
    (p) => !activeSessionId || p.sessionId === activeSessionId,
  );
  const lastAssistantId = [...messages].reverse().find((m) => m.role === "assistant")?.id;
  const handleOpenFile = (fp: string, line?: number) => void openFile(fp, { line });

  return (
    <TooltipProvider delay={400}>
      <div className="flex h-full min-h-0 flex-col border-l bg-sidebar text-sidebar-foreground">
        <AgentHeader
          adapters={adapters}
          activeAdapterId={ADAPTER_ID}
          isRunning={isRunning}
          sessions={sessions}
          activeSession={activeSession}
          onSelectSession={(id) => void selectAgentSession(id)}
          onNewSession={() => void createAgentSession("New Chat")}
          onDeleteSession={(id) => void deleteAgentSession(id)}
        />

        {(adapter && !adapter.available) || agentError ? (
          <div className="flex shrink-0 flex-col gap-2 border-b p-2">
            {adapter && !adapter.available && (
              <Alert className="border-[#d29922]/40 bg-[#d29922]/10 text-[#e3b341]">
                <AlertTriangleIcon />
                <AlertTitle>OpenCode is unavailable</AlertTitle>
                <AlertDescription className="font-mono text-[11px] text-[#e3b341]/85">
                  {adapter.reason ?? "opencode not in PATH"}
                </AlertDescription>
              </Alert>
            )}
            {agentError && (
              <Alert variant="destructive">
                <AlertTriangleIcon />
                <AlertTitle>Agent error</AlertTitle>
                <AlertDescription className="text-[12px] wrap-break-word whitespace-pre-wrap">
                  {agentError}
                </AlertDescription>
              </Alert>
            )}
          </div>
        ) : null}

        <MessageScrollerProvider>
          <MessageScroller className="min-h-0 flex-1">
            <MessageScrollerViewport>
              <MessageScrollerContent className="gap-5 px-3 py-4">
                {messages.length === 0 && sessionPermissions.length === 0 && (
                  <MessageScrollerItem className="my-auto">
                    <Empty className="border-none p-4">
                      <EmptyHeader>
                        <EmptyMedia variant="icon">
                          <BotIcon />
                        </EmptyMedia>
                        <EmptyTitle className="text-[14px]">Ask OpenCode</EmptyTitle>
                        <EmptyDescription className="text-[12px]">
                          Type <Kbd>@</Kbd> to attach files, select lines in the editor to
                          add them as context, or paste a screenshot.
                        </EmptyDescription>
                      </EmptyHeader>
                    </Empty>
                  </MessageScrollerItem>
                )}

                {messages.map((msg) => (
                  <MessageScrollerItem
                    key={msg.id}
                    messageId={msg.id}
                    scrollAnchor={msg.role === "user"}
                  >
                    <ChatMessage
                      message={msg}
                      streaming={isRunning && msg.id === lastAssistantId}
                      onOpenFile={handleOpenFile}
                    />
                  </MessageScrollerItem>
                ))}

                {sessionPermissions.map((perm) => (
                  <MessageScrollerItem key={perm.permissionId}>
                    <PermissionPrompt
                      permission={perm}
                      onRespond={(d) => void respondPermission(perm.permissionId, d)}
                    />
                  </MessageScrollerItem>
                ))}

                {isRunning && lastAssistantId === undefined && (
                  <MessageScrollerItem>
                    <Trace>
                      <TraceLine status="running">
                        <TraceIcon>
                          <LoaderCircleIcon className="animate-spin" />
                        </TraceIcon>
                        <TraceTitle>Working</TraceTitle>
                      </TraceLine>
                    </Trace>
                  </MessageScrollerItem>
                )}
              </MessageScrollerContent>
            </MessageScrollerViewport>
            <MessageScrollerButton />
          </MessageScroller>
        </MessageScrollerProvider>

        <AgentComposer
          disabled={!transport}
          isRunning={isRunning}
          models={models}
          selectedModel={selectedModel}
          onSelectModel={setSelectedModel}
          mode={agentMode}
          onModeChange={(m) => void setAgentMode(m)}
          selectionContext={selectionContext}
          searchFiles={async (query) => {
            if (!transport) return [];
            const res = await transport.rpc.call("fs.searchFiles", { query, limit: 8 });
            return res.files;
          }}
          onSend={(text, attachments) => sendAgentPrompt(text, attachments)}
          onStop={() => void abortAgentPrompt()}
        />
      </div>
    </TooltipProvider>
  );
}

function ChatMessage({
  message,
  streaming,
  onOpenFile,
}: {
  message: AgentMessage;
  streaming: boolean;
  onOpenFile: (filePath: string, line?: number) => void;
}) {
  if (message.role === "user") {
    const text = message.parts
      .filter((p) => p.partType === "text")
      .map((p) => p.text)
      .join("\n");
    return (
      <Message align="end">
        <MessageContent>
          <Bubble align="end" variant="secondary" className="max-w-[88%]">
            <BubbleContent className="text-[13px] whitespace-pre-wrap">{text}</BubbleContent>
          </Bubble>
        </MessageContent>
      </Message>
    );
  }

  // Group consecutive reasoning/tool parts into one Trace so steps read as a timeline.
  const blocks: Array<
    | { kind: "text"; key: string; text: string }
    | { kind: "trace"; key: string; parts: AgentMessage["parts"] }
  > = [];
  message.parts.forEach((part, idx) => {
    if (part.partType === "text") {
      if (part.text.trim()) blocks.push({ kind: "text", key: part.partId || `t${idx}`, text: part.text });
      return;
    }
    const last = blocks[blocks.length - 1];
    if (last?.kind === "trace") last.parts.push(part);
    else blocks.push({ kind: "trace", key: `tr${idx}`, parts: [part] });
  });
  const lastPart = message.parts[message.parts.length - 1];

  return (
    <Message>
      <MessageContent className="gap-3">
        {blocks.map((block) =>
          block.kind === "text" ? (
            <MessageText key={block.key} text={block.text} onOpenFile={onOpenFile} />
          ) : (
            <Trace key={block.key} className="gap-1.5 text-[12.5px]">
              {block.parts.map((part, i) =>
                part.partType === "reasoning" ? (
                  <ReasoningLine
                    key={part.partId || i}
                    text={part.text}
                    running={streaming && part === lastPart}
                  />
                ) : part.partType === "tool" ? (
                  <ToolLine key={part.callId || i} part={part} onOpenFile={onOpenFile} />
                ) : null,
              )}
            </Trace>
          ),
        )}
        {streaming && lastPart?.partType === "text" && (
          <span className="h-3.5 w-1.5 animate-pulse rounded-sm bg-primary/70" aria-hidden="true" />
        )}
      </MessageContent>
    </Message>
  );
}

function PermissionPrompt({
  permission,
  onRespond,
}: {
  permission: AgentPermissionRequest;
  onRespond: (decision: "once" | "always" | "reject") => void;
}) {
  const pattern = Array.isArray(permission.pattern)
    ? permission.pattern.join(", ")
    : permission.pattern;
  return (
    <Item variant="outline" size="sm" className="flex-wrap border-[#d29922]/40 bg-[#d29922]/8">
      <ItemMedia variant="icon" className="text-[#e3b341]">
        <ShieldAlertIcon />
      </ItemMedia>
      <ItemContent className="min-w-0">
        <ItemTitle className="text-[13px]">{permission.title}</ItemTitle>
        {pattern && (
          <ItemDescription className="font-mono text-[11px] break-all">{pattern}</ItemDescription>
        )}
      </ItemContent>
      <ItemActions className="w-full justify-end">
        <Button size="sm" variant="ghost" onClick={() => onRespond("reject")}>
          Deny
        </Button>
        <Button size="sm" variant="outline" onClick={() => onRespond("always")}>
          Always allow
        </Button>
        <Button size="sm" onClick={() => onRespond("once")}>
          Allow once
        </Button>
      </ItemActions>
    </Item>
  );
}
