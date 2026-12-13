import type { AgentAdapterInfo, AgentAuthStatus } from "@browcode/protocol";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useBrowcodeStore } from "../stores/browcode-store.js";

/** Install state, sign-in and API keys for every agent. Opened from the agent picker. */
export function ManageAgentsDialog() {
  const open = useBrowcodeStore((s) => s.manageAgentsOpen);
  const setOpen = useBrowcodeStore((s) => s.setManageAgentsOpen);
  const adapters = useBrowcodeStore((s) => s.adapters);
  const auth = useBrowcodeStore((s) => s.agentAuth);
  const load = useBrowcodeStore((s) => s.loadAgentAuth);

  React.useEffect(() => {
    if (open) void load().catch(() => {});
  }, [open, load]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-h-[85dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Manage agents</DialogTitle>
          <DialogDescription>
            Agents run on your computer. API keys you save here stay on your computer, in your Browcode folder.
          </DialogDescription>
        </DialogHeader>
        <ul className="flex flex-col gap-3">
          {adapters.map((a) => (
            <li key={a.id}>
              <AgentCard adapter={a} auth={auth[a.id]} />
            </li>
          ))}
        </ul>
      </DialogContent>
    </Dialog>
  );
}

function statusOf(a: AgentAdapterInfo, auth: AgentAuthStatus | undefined): { label: string; tone: "ok" | "warn" | "off" } {
  if (a.available) return { label: a.version ? `Ready, ${a.version}` : "Ready", tone: "ok" };
  if (auth?.apiKey.required && auth.apiKey.source === "none") return { label: "Needs an API key", tone: "warn" };
  return { label: "Not ready", tone: "off" };
}

function AgentCard({ adapter: a, auth }: { adapter: AgentAdapterInfo; auth: AgentAuthStatus | undefined }) {
  const save = useBrowcodeStore((s) => s.saveAgentApiKey);
  const remove = useBrowcodeStore((s) => s.removeAgentApiKey);
  const [editing, setEditing] = React.useState(false);
  const [value, setValue] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const inputId = React.useId();

  const key = auth?.apiKey;
  const status = statusOf(a, auth);
  const showForm = editing || (key?.supported === true && key.source === "none");

  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await action();
      setValue("");
      setEditing(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-3 rounded-xl bg-card p-3.5 ring-1 ring-line">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="font-medium text-foreground">{a.displayName}</div>
          {!a.available && a.reason && <p className="mt-0.5 text-xs text-muted-foreground">{a.reason}</p>}
        </div>
        <span
          className={cn(
            "shrink-0 rounded-full px-2 py-0.5 text-xs font-medium",
            status.tone === "ok" && "bg-success/10 text-success-fg",
            status.tone === "warn" && "bg-warning/10 text-warning-fg",
            status.tone === "off" && "bg-muted text-muted-foreground",
          )}
        >
          {status.label}
        </span>
      </div>

      {key?.supported ? (
        <div className="flex flex-col gap-2">
          {key.source !== "none" && !editing && (
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
              <span>
                {key.source === "stored"
                  ? "Using your saved key"
                  : `Using ${key.envVars.join(" or ")} from the environment`}
                {key.last4 && <span className="font-mono"> ending {key.last4}</span>}
                {key.source === "env" && ". A saved key replaces it."}
              </span>
              <span className="flex gap-1">
                <Button size="sm" variant="outline" disabled={busy} onClick={() => setEditing(true)}>
                  {key.hasStored ? "Replace key" : "Add key"}
                </Button>
                {key.hasStored && (
                  <Button size="sm" variant="ghost" disabled={busy} onClick={() => void run(() => remove(a.id))}>
                    Remove
                  </Button>
                )}
              </span>
            </div>
          )}

          {showForm && (
            <form
              className="flex flex-col gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                if (value.trim()) void run(() => save(a.id, value.trim()));
              }}
            >
              <label htmlFor={inputId} className="text-xs font-medium text-muted-foreground">
                {a.displayName} API key
              </label>
              <div className="flex gap-2">
                <Input
                  id={inputId}
                  type="password"
                  name={`${a.id}-api-key`}
                  autoComplete="new-password"
                  autoCorrect="off"
                  autoCapitalize="off"
                  spellCheck={false}
                  placeholder={key.envVars[0] ? `Paste the key for ${key.envVars[0]}` : "Paste your API key"}
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  className="font-mono"
                />
                <Button type="submit" variant="default" disabled={busy || value.trim().length < 8}>
                  {busy ? "Saving…" : "Save"}
                </Button>
                {editing && key.source !== "none" && (
                  <Button
                    type="button"
                    variant="ghost"
                    disabled={busy}
                    onClick={() => {
                      setEditing(false);
                      setValue("");
                      setError(null);
                    }}
                  >
                    Cancel
                  </Button>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                Saving restarts {a.displayName}. It reads the key when it starts.
              </p>
            </form>
          )}
        </div>
      ) : (
        <p className="text-xs text-muted-foreground">
          {auth?.signInHint ?? `${a.displayName} manages its own sign-in.`}
        </p>
      )}

      {error && (
        <p role="alert" className="text-xs text-destructive">
          {error}
        </p>
      )}

      {a.termsUrl && (
        <a
          href={a.termsUrl}
          target="_blank"
          rel="noreferrer noopener"
          className="self-start text-xs text-muted-foreground underline-offset-2 hover:underline"
        >
          Terms
        </a>
      )}
    </div>
  );
}
