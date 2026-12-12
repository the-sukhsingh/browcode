import type { AgentSessionSummary } from "@browcode/protocol";
import { BubbleChatAddIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { SidebarIcon } from "../icons/bar-icons.js";

/** The strip above a full-width chat: the chat's name and its context meter. */
export function ChatTitleBar({
  session,
  onOpenChats,
  onNewChat,
  trailing,
}: {
  session: AgentSessionSummary | null;
  /** Opens the chat list on screens too narrow to show it beside the chat. */
  onOpenChats?: () => void;
  onNewChat: () => void;
  trailing?: React.ReactNode;
}) {
  return (
    <div className="flex h-11 min-w-0 shrink-0 items-center gap-1 border-b border-border px-2">
      {onOpenChats && (
        <Tooltip>
          <TooltipTrigger
            render={<Button variant="ghost" size="icon-sm" className="lg:hidden" aria-label="Show chats" onClick={onOpenChats} />}
          >
            <SidebarIcon className="size-4" />
          </TooltipTrigger>
          <TooltipContent>Show chats</TooltipContent>
        </Tooltip>
      )}
      <h1 className="min-w-0 flex-1 truncate px-1.5 text-sm font-medium">{session?.title ?? "New chat"}</h1>
      <div className="flex shrink-0 items-center">
        {trailing}
        <Tooltip>
          <TooltipTrigger
            render={<Button variant="ghost" size="icon-sm" className="lg:hidden" aria-label="New chat" onClick={onNewChat} />}
          >
            <HugeiconsIcon icon={BubbleChatAddIcon} size={16} strokeWidth={1.5} />
          </TooltipTrigger>
          <TooltipContent>New chat</TooltipContent>
        </Tooltip>
      </div>
    </div>
  );
}
