import { z } from "zod";

export const AgentCapabilitiesSchema = z.object({
  structuredEvents: z.boolean(),
  streamingDeltas: z.boolean(),
  toolApprovals: z.boolean(),
  diffPreview: z.boolean(),
  modelSelection: z.boolean(),
  imageAttachments: z.boolean(),
  ptyFallback: z.boolean(),
  /** Restore a chat to an earlier message (with its file changes). Absent means supported. */
  checkpoints: z.boolean().optional(),
});
export type AgentCapabilities = z.infer<typeof AgentCapabilitiesSchema>;

export const AgentAdapterInfoSchema = z.object({
  id: z.string(),
  displayName: z.string(),
  available: z.boolean(),
  version: z.string().optional(),
  reason: z.string().optional(),
  /** The vendor's terms of service for this agent. */
  termsUrl: z.string().optional(),
  capabilities: AgentCapabilitiesSchema,
});
export type AgentAdapterInfo = z.infer<typeof AgentAdapterInfoSchema>;

export const AgentModelInfoSchema = z.object({
  /** The agent that offers this model. */
  adapterId: z.string().optional(),
  providerId: z.string(),
  modelId: z.string(),
  displayName: z.string(),
  /** Context window size in tokens, when the provider reports it. */
  contextLimit: z.number().optional(),
  /** Reasoning effort levels the model offers, as the agent names them (e.g. low, medium, high, max). */
  efforts: z.array(z.string()).optional(),
});
export type AgentModelInfo = z.infer<typeof AgentModelInfoSchema>;

export const AgentSessionSummarySchema = z.object({
  id: z.string(),
  adapterId: z.string(),
  title: z.string(),
  createdAt: z.number(),
  updatedAt: z.number(),
  status: z.enum(["idle", "running", "waiting_permission", "error"]),
  /** Set when the session was rolled back to before this message (checkpoint restore). */
  revertMessageId: z.string().optional(),
});
export type AgentSessionSummary = z.infer<typeof AgentSessionSummarySchema>;

export const AgentToolDiffSchema = z.object({
  path: z.string(),
  before: z.string().optional(),
  after: z.string().optional(),
  patch: z.string().optional(),
});
export type AgentToolDiff = z.infer<typeof AgentToolDiffSchema>;

export const AgentToolCallPartSchema = z.object({
  partType: z.literal("tool"),
  callId: z.string(),
  toolName: z.string(),
  status: z.enum(["pending", "running", "completed", "error"]),
  input: z.unknown().optional(),
  output: z.string().optional(),
  error: z.string().optional(),
  diffs: z.array(AgentToolDiffSchema).optional(),
  filePaths: z.array(z.string()).optional(),
  /** Human-readable title the agent gave this call, e.g. "Read package.json". */
  title: z.string().optional(),
  /** Exit code for shell commands, when known. */
  exitCode: z.number().optional(),
  /** Steps run by a subagent spawned from this call. */
  subtasks: z
    .array(
      z.object({
        tool: z.string(),
        title: z.string().optional(),
        status: z.enum(["pending", "running", "completed", "error"]),
      }),
    )
    .optional(),
});
export type AgentToolCallPart = z.infer<typeof AgentToolCallPartSchema>;

export const AgentTextPartSchema = z.object({
  partType: z.literal("text"),
  partId: z.string(),
  text: z.string(),
});

export const AgentReasoningPartSchema = z.object({
  partType: z.literal("reasoning"),
  partId: z.string(),
  text: z.string(),
});

export const AgentMessagePartSchema = z.discriminatedUnion("partType", [
  AgentTextPartSchema,
  AgentReasoningPartSchema,
  AgentToolCallPartSchema,
]);
export type AgentMessagePart = z.infer<typeof AgentMessagePartSchema>;

export const AgentTokenUsageSchema = z.object({
  input: z.number(),
  output: z.number(),
  reasoning: z.number(),
  cacheRead: z.number(),
  cacheWrite: z.number(),
  cost: z.number().optional(),
});
export type AgentTokenUsage = z.infer<typeof AgentTokenUsageSchema>;

export const AgentMessageSchema = z.object({
  id: z.string(),
  sessionId: z.string(),
  role: z.enum(["user", "assistant", "system"]),
  createdAt: z.number(),
  parts: z.array(AgentMessagePartSchema),
  usage: AgentTokenUsageSchema.optional(),
  providerId: z.string().optional(),
  modelId: z.string().optional(),
});
export type AgentMessage = z.infer<typeof AgentMessageSchema>;

export const AgentContextAttachmentSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("file"),
    path: z.string(),
  }),
  z.object({
    kind: z.literal("folder"),
    path: z.string(),
  }),
  z.object({
    kind: z.literal("selection"),
    path: z.string(),
    startLine: z.number().int().positive(),
    endLine: z.number().int().positive(),
    text: z.string(),
  }),
  z.object({
    kind: z.literal("image"),
    filename: z.string(),
    mimeType: z.string(),
    dataBase64: z.string(),
  }),
]);
export type AgentContextAttachment = z.infer<typeof AgentContextAttachmentSchema>;

export const AgentPromptSendParamsSchema = z.object({
  adapterId: z.string().default("opencode"),
  sessionId: z.string(),
  text: z.string(),
  model: z
    .object({
      providerId: z.string(),
      modelId: z.string(),
    })
    .optional(),
  /** One of the selected model's efforts. Agents that do not support it ignore it. */
  effort: z.string().optional(),
  attachments: z.array(AgentContextAttachmentSchema).default([]),
});
export type AgentPromptSendParams = z.infer<typeof AgentPromptSendParamsSchema>;

export const AgentPermissionRequestSchema = z.object({
  sessionId: z.string(),
  permissionId: z.string(),
  adapterId: z.string(),
  title: z.string(),
  toolName: z.string().optional(),
  pattern: z.union([z.string(), z.array(z.string())]).optional(),
  metadata: z.record(z.unknown()).optional(),
});
export type AgentPermissionRequest = z.infer<typeof AgentPermissionRequestSchema>;

export const AgentPermissionRespondParamsSchema = z.object({
  adapterId: z.string().default("opencode"),
  sessionId: z.string(),
  permissionId: z.string(),
  decision: z.enum(["once", "always", "reject"]),
});

export const AgentModeSchema = z.enum(["ask", "yolo"]);
export type AgentMode = z.infer<typeof AgentModeSchema>;

export const AgentSetModeParamsSchema = z.object({
  adapterId: z.string().default("opencode"),
  mode: AgentModeSchema,
});

export const AgentSessionIdParamsSchema = z.object({
  adapterId: z.string().default("opencode"),
  sessionId: z.string(),
});

export const AgentSessionCreateParamsSchema = z.object({
  adapterId: z.string().default("opencode"),
  title: z.string().optional(),
});

export const AgentMessageDeltaEventSchema = z.object({
  adapterId: z.string(),
  sessionId: z.string(),
  messageId: z.string(),
  role: z.enum(["user", "assistant", "system"]).default("assistant"),
  partId: z.string(),
  partType: z.enum(["text", "reasoning"]),
  delta: z.string(),
  fullText: z.string().optional(),
});

export const AgentMessageUpdatedEventSchema = z.object({
  adapterId: z.string(),
  sessionId: z.string(),
  messageId: z.string(),
  role: z.enum(["user", "assistant", "system"]),
  createdAt: z.number(),
  usage: AgentTokenUsageSchema.optional(),
  providerId: z.string().optional(),
  modelId: z.string().optional(),
});

export const AgentSessionRenameParamsSchema = z.object({
  adapterId: z.string().default("opencode"),
  sessionId: z.string(),
  title: z.string().trim().min(1).max(200),
});

export const AgentSessionRevertParamsSchema = z.object({
  adapterId: z.string().default("opencode"),
  sessionId: z.string(),
  messageId: z.string(),
});

export const AgentToolUpdatedEventSchema = z.object({
  adapterId: z.string(),
  sessionId: z.string(),
  messageId: z.string(),
  part: AgentToolCallPartSchema,
});

export const AgentStatusEventSchema = z.object({
  adapterId: z.string(),
  sessionId: z.string(),
  status: z.enum(["idle", "running", "waiting_permission", "error"]),
  error: z.string().optional(),
});
