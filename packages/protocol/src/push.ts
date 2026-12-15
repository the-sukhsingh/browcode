import { z } from "zod";

/** A browser's Web Push subscription, as returned by `PushSubscription.toJSON()`. */
export const PushSubscriptionSchema = z.object({
  endpoint: z.string().url().max(2048),
  expirationTime: z.number().nullable().optional(),
  keys: z.object({
    p256dh: z.string().min(1).max(512),
    auth: z.string().min(1).max(512),
  }),
});
export type PushSubscriptionJson = z.infer<typeof PushSubscriptionSchema>;

export const PushPublicKeyResultSchema = z.object({
  /** The daemon's VAPID public key, base64url, passed to `pushManager.subscribe`. */
  publicKey: z.string(),
});

export const PushSubscribeParamsSchema = z.object({ subscription: PushSubscriptionSchema });

export const PushEndpointParamsSchema = z.object({ endpoint: z.string().url().max(2048) });

/** Sent by the browser while its tab is in view, so the daemon skips pushes the user would see anyway. */
export const PushPresenceParamsSchema = z.object({
  endpoint: z.string().url().max(2048),
  focused: z.boolean(),
});

/** The JSON a push carries to the service worker. It never holds code or message text. */
export const PushPayloadSchema = z.object({
  kind: z.enum(["input", "done", "error", "test"]),
  title: z.string(),
  body: z.string(),
  adapterId: z.string().optional(),
  sessionId: z.string().optional(),
});
export type PushPayload = z.infer<typeof PushPayloadSchema>;
