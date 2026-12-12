import type { AgentAdapterInfo, AgentMode } from "@browcode/protocol";
import { DaemonServiceError } from "../fs-service.js";
import type { AgentAdapter, NormalizedAgentEvent } from "./types.js";

/**
 * Coordinates one or more pluggable AgentAdapters for the active workspace.
 */
export class AgentHost {
  private readonly adapters = new Map<string, AgentAdapter>();
  private readonly started = new Set<string>();
  private readonly listeners = new Set<(event: NormalizedAgentEvent) => void>();
  private workspaceRoot = "";

  constructor(adapters: AgentAdapter[]) {
    for (const adapter of adapters) {
      this.adapters.set(adapter.id, adapter);
      adapter.onEvent((ev) => {
        for (const l of this.listeners) l(ev);
      });
    }
  }

  onEvent(listener: (event: NormalizedAgentEvent) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  async init(workspaceRoot: string): Promise<void> {
    this.workspaceRoot = workspaceRoot;
    this.started.clear();
  }

  async switchWorkspace(workspaceRoot: string): Promise<void> {
    await this.stopAll();
    this.workspaceRoot = workspaceRoot;
  }

  async stopAll(): Promise<void> {
    for (const id of this.started) {
      const adapter = this.adapters.get(id);
      if (adapter) {
        await adapter.stop().catch(() => {});
      }
    }
    this.started.clear();
  }

  async listAdapters(): Promise<{ adapters: AgentAdapterInfo[]; mode: AgentMode }> {
    const infos: AgentAdapterInfo[] = [];
    let primaryMode: AgentMode = "ask";

    for (const adapter of this.adapters.values()) {
      const health = await adapter.healthCheck();
      if (adapter.id === "opencode") {
        primaryMode = adapter.getMode();
      }
      infos.push({
        id: adapter.id,
        displayName: adapter.displayName,
        available: health.available,
        version: health.version,
        reason: health.reason,
        termsUrl: adapter.termsUrl,
        capabilities: adapter.capabilities,
      });
    }

    return { adapters: infos, mode: primaryMode };
  }

  async getReadyAdapter(adapterId = "opencode"): Promise<AgentAdapter> {
    const adapter = this.adapters.get(adapterId);
    if (!adapter) {
      throw new DaemonServiceError("ENOENT", `Unknown agent adapter: ${adapterId}`);
    }
    if (!this.started.has(adapterId)) {
      const health = await adapter.healthCheck();
      if (!health.available) {
        throw new DaemonServiceError(
          "AGENT_UNAVAILABLE",
          health.reason || `${adapter.displayName} is not available`,
        );
      }
      await adapter.start(this.workspaceRoot);
      this.started.add(adapterId);
    }
    return adapter;
  }

  /** Ask/auto-approve applies to every agent, so switching chats keeps the same mode. */
  setModeAll(mode: AgentMode): void {
    for (const adapter of this.adapters.values()) adapter.setMode(mode);
  }

  getAdapterSync(adapterId = "opencode"): AgentAdapter {
    const adapter = this.adapters.get(adapterId);
    if (!adapter) {
      throw new DaemonServiceError("ENOENT", `Unknown agent adapter: ${adapterId}`);
    }
    return adapter;
  }
}
