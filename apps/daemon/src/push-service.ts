import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import type { PushPayload, PushSubscriptionJson } from "@browcode/protocol";
import webpush from "web-push";
import { browcodeDataDir } from "./agent/acp-session-store.js";
import type { NormalizedAgentEvent } from "./agent/types.js";
import { DaemonServiceError } from "./fs-service.js";

/** Push services the daemon will contact. A subscription from anywhere else is refused. */
const PUSH_HOST_SUFFIXES = [
  "fcm.googleapis.com",
  "push.services.mozilla.com",
  "push.apple.com",
  "notify.windows.com",
];

/** A tab counts as in view for this long after its last "focused" report. */
const PRESENCE_TTL_MS = 45_000;

interface PushFile {
  vapid: { publicKey: string; privateKey: string };
  subscriptions: PushSubscriptionJson[];
}

export interface PushServiceOptions {
  /** Used as the VAPID contact. Must be an https URL or a mailto address. */
  subject: string;
  workspaceName: () => string;
  file?: string;
  /** Replaceable in tests. */
  send?: (sub: PushSubscriptionJson, payload: string) => Promise<void>;
}

/**
 * Web Push for agent events. Browsers register a subscription over the encrypted RPC channel;
 * the daemon sends straight to the browser vendor's push service, so the relay never sees
 * subscriptions or notifications. Keys and subscriptions live in ~/.browcode/push.json (mode 0600).
 */
export class PushService {
  private state: PushFile | null = null;
  private writing: Promise<void> = Promise.resolve();
  private readonly lastStatus = new Map<string, string>();
  private readonly presence = new Map<string, number>();
  private readonly file: string;

  constructor(private readonly opts: PushServiceOptions) {
    this.file = opts.file ?? path.join(browcodeDataDir(), "push.json");
  }

  async getPublicKey(): Promise<string> {
    return (await this.load()).vapid.publicKey;
  }

  async subscribe(sub: PushSubscriptionJson): Promise<void> {
    assertAllowedEndpoint(sub.endpoint);
    const state = await this.load();
    state.subscriptions = [...state.subscriptions.filter((s) => s.endpoint !== sub.endpoint), sub];
    await this.save();
  }

  async unsubscribe(endpoint: string): Promise<void> {
    const state = await this.load();
    const next = state.subscriptions.filter((s) => s.endpoint !== endpoint);
    this.presence.delete(endpoint);
    if (next.length === state.subscriptions.length) return;
    state.subscriptions = next;
    await this.save();
  }

  setPresence(endpoint: string, focused: boolean): void {
    if (focused) this.presence.set(endpoint, Date.now());
    else this.presence.delete(endpoint);
  }

  async sendTest(endpoint: string): Promise<void> {
    const state = await this.load();
    const sub = state.subscriptions.find((s) => s.endpoint === endpoint);
    if (!sub) throw new DaemonServiceError("ENOENT", "This browser is not subscribed to notifications.");
    const ok = await this.deliver(sub, {
      kind: "test",
      title: "Browcode",
      body: "Notifications are on.",
    });
    if (!ok) throw new DaemonServiceError("PUSH_FAILED", "The push service rejected the notification.");
  }

  /** Turns agent events into pushes: input needed, turn finished, turn failed. */
  handleAgentEvent(ev: NormalizedAgentEvent): void {
    if (ev.topic === "agent.permission.requested") {
      const { adapterId, sessionId } = ev.payload;
      void this.notifyAll({
        kind: "input",
        title: "Agent needs your approval",
        body: `Waiting for permission in ${this.opts.workspaceName()}.`,
        adapterId,
        sessionId,
      });
      return;
    }
    if (ev.topic === "agent.question.requested") {
      const { adapterId, sessionId } = ev.payload;
      void this.notifyAll({
        kind: "input",
        title: "Agent has a question",
        body: `Waiting for your answer in ${this.opts.workspaceName()}.`,
        adapterId,
        sessionId,
      });
      return;
    }
    if (ev.topic === "agent.status") {
      const { adapterId, sessionId, status } = ev.payload;
      const key = `${adapterId}:${sessionId}`;
      const previous = this.lastStatus.get(key);
      this.lastStatus.set(key, status);
      const wasWorking = previous === "running" || previous === "waiting_permission";
      if (status === "idle" && wasWorking) {
        void this.notifyAll({
          kind: "done",
          title: "Agent finished",
          body: `The response is ready in ${this.opts.workspaceName()}.`,
          adapterId,
          sessionId,
        });
      } else if (status === "error" && previous !== "error") {
        void this.notifyAll({
          kind: "error",
          title: "Agent stopped with an error",
          body: `Something went wrong in ${this.opts.workspaceName()}.`,
          adapterId,
          sessionId,
        });
      }
    }
  }

  private async notifyAll(payload: PushPayload): Promise<void> {
    try {
      const state = await this.load();
      const now = Date.now();
      const targets = state.subscriptions.filter((s) => {
        const seen = this.presence.get(s.endpoint);
        return seen === undefined || now - seen > PRESENCE_TTL_MS;
      });
      await Promise.all(targets.map((s) => this.deliver(s, payload)));
    } catch {
      // A failed notification must never disturb the agent.
    }
  }

  /** Returns false when the push failed. A subscription the service reports gone is deleted. */
  private async deliver(sub: PushSubscriptionJson, payload: PushPayload): Promise<boolean> {
    const body = JSON.stringify(payload);
    try {
      if (this.opts.send) await this.opts.send(sub, body);
      else {
        const state = await this.load();
        await webpush.sendNotification(sub as webpush.PushSubscription, body, {
          TTL: 3600,
          urgency: payload.kind === "input" ? "high" : "normal",
          vapidDetails: {
            subject: this.opts.subject,
            publicKey: state.vapid.publicKey,
            privateKey: state.vapid.privateKey,
          },
        });
      }
      return true;
    } catch (err) {
      const code = (err as { statusCode?: number }).statusCode;
      if (code === 404 || code === 410) await this.unsubscribe(sub.endpoint).catch(() => {});
      return false;
    }
  }

  private async load(): Promise<PushFile> {
    if (this.state) return this.state;
    let loaded: PushFile | null = null;
    try {
      const raw = JSON.parse(await readFile(this.file, "utf8")) as Partial<PushFile>;
      if (raw.vapid?.publicKey && raw.vapid.privateKey) {
        loaded = {
          vapid: { publicKey: raw.vapid.publicKey, privateKey: raw.vapid.privateKey },
          subscriptions: Array.isArray(raw.subscriptions) ? raw.subscriptions : [],
        };
      }
    } catch {
      // No file yet, or unreadable: start fresh.
    }
    if (!loaded) {
      loaded = { vapid: webpush.generateVAPIDKeys(), subscriptions: [] };
      this.state = loaded;
      await this.save();
    }
    this.state = loaded;
    return loaded;
  }

  /** Writes to a temporary file and renames it, so a crash never leaves a half-written file. */
  private save(): Promise<void> {
    const snapshot = JSON.stringify(this.state, null, 2);
    this.writing = this.writing
      .catch(() => {})
      .then(async () => {
        await mkdir(path.dirname(this.file), { recursive: true });
        const tmp = `${this.file}.${process.pid}.tmp`;
        try {
          await writeFile(tmp, snapshot, { encoding: "utf8", mode: 0o600 });
          await rename(tmp, this.file);
        } catch (err) {
          await rm(tmp, { force: true }).catch(() => {});
          throw err;
        }
      });
    return this.writing;
  }
}

export function assertAllowedEndpoint(endpoint: string): void {
  let url: URL;
  try {
    url = new URL(endpoint);
  } catch {
    throw new DaemonServiceError("EINVAL", "Invalid push endpoint.");
  }
  const host = url.hostname.toLowerCase();
  const allowed =
    url.protocol === "https:" &&
    PUSH_HOST_SUFFIXES.some((suffix) => host === suffix || host.endsWith(`.${suffix}`));
  if (!allowed) throw new DaemonServiceError("EINVAL", "This push service is not supported.");
}

/** VAPID needs an https URL or mailto contact; fall back when the web URL is local http. */
export function vapidSubject(webUrl: string): string {
  return webUrl.startsWith("https://") ? webUrl : "https://app.browcode.sukhjitsingh.tech";
}
