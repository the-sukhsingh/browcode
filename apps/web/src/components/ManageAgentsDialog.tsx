import type { AgentAdapterInfo, AgentAuthStatus } from "@browcode/protocol";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { getLoginBacklog, subscribePtyData, useBrowcodeStore } from "../stores/browcode-store.js";
import { XtermInstance } from "./TerminalPanel.js";

/** Install state, sign-in and API keys for every agent. Opened from the agent picker. */
export function ManageAgentsDialog() {
  const open = useBrowcodeStore((s) => s.manageAgentsOpen);
  const setOpen = useBrowcodeStore((s) => s.setManageAgentsOpen);
  const adapters = useBrowcodeStore((s) => s.adapters);
  const auth = useBrowcodeStore((s) => s.agentAuth);
  const error = useBrowcodeStore((s) => s.agentAuthError);
  const load = useBrowcodeStore((s) => s.loadAgentAuth);

  React.useEffect(() => {
    if (open) void load();
  }, [open, load]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-h-[85dvh] grid-rows-[auto_minmax(0,1fr)] sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Manage agents</DialogTitle>
          <DialogDescription>
            Agents run on the computer that runs the Browcode daemon. Sign-ins and API keys you set here are kept on
            that computer, not in this browser.
          </DialogDescription>
        </DialogHeader>
        <div className="-mx-1 flex min-h-0 flex-col gap-3 overflow-y-auto px-1 pb-1">
          {error && (
            <p role="alert" className="rounded-lg bg-warning/10 px-3 py-2 text-xs text-warning-fg">
              {error}
            </p>
          )}
          <ul className="flex flex-col gap-3">
            {adapters.map((a) => (
              <li key={a.id}>
                <AgentCard adapter={a} auth={auth[a.id]} loaded={!!auth[a.id] || !error} />
              </li>
            ))}
          </ul>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function statusOf(a: AgentAdapterInfo, auth: AgentAuthStatus | undefined): { label: string; tone: "ok" | "warn" | "off" } {
  if (a.available && auth?.login?.signedIn === false && !auth.apiKey.hasStored && auth.apiKey.source === "none") {
    return { label: "Sign-in needed", tone: "warn" };
  }
  if (a.available) return { label: a.version ? `Ready, ${a.version}` : "Ready", tone: "ok" };
  if (auth?.apiKey.required && auth.apiKey.source === "none") return { label: "Needs an API key", tone: "warn" };
  return { label: "Not ready", tone: "off" };
}

function AgentCard({
  adapter: a,
  auth,
  loaded,
}: {
  adapter: AgentAdapterInfo;
  auth: AgentAuthStatus | undefined;
  loaded: boolean;
}) {
  const save = useBrowcodeStore((s) => s.saveAgentApiKey);
  const remove = useBrowcodeStore((s) => s.removeAgentApiKey);
  const startLogin = useBrowcodeStore((s) => s.startAgentLogin);
  const cancelLogin = useBrowcodeStore((s) => s.cancelAgentLogin);
  const signOut = useBrowcodeStore((s) => s.signOutAgent);
  const loginState = useBrowcodeStore((s) => s.agentLogins[a.id]);
  const [editing, setEditing] = React.useState(false);
  const [value, setValue] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const inputId = React.useId();

  const key = auth?.apiKey;
  const login = auth?.login;
  const status = statusOf(a, auth);
  const showForm = editing || (key?.supported === true && key.source === "none");
  const signingIn = loginState?.state === "running";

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

      {login && (
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
            <span>
              {login.signedIn === true
                ? `Signed in${login.account ? ` as ${login.account}` : ""}`
                : login.signedIn === false
                  ? "Not signed in on this computer"
                  : "Sign-in state unknown"}
            </span>
            {login.canSignOut && !signingIn && (
              <Button size="sm" variant="ghost" disabled={busy} onClick={() => void run(() => signOut(a.id))}>
                Sign out
              </Button>
            )}
          </div>
          {!signingIn && (
            <div className="flex flex-wrap gap-1.5">
              {login.methods.map((m) => (
                <Button
                  key={m.id}
                  size="sm"
                  variant={login.signedIn === true ? "outline" : "default"}
                  title={m.description}
                  disabled={busy}
                  onClick={() => void run(() => startLogin(a.id, m.id))}
                >
                  {login.signedIn === true ? "Switch to" : "Sign in with"} {m.label}
                </Button>
              ))}
            </div>
          )}
          {loginState && (
            <LoginPanel
              ptyId={loginState.ptyId}
              state={loginState.state}
              hint={login.methods.find((m) => m.description)?.description}
              onClose={() => void cancelLogin(a.id)}
            />
          )}
        </div>
      )}

      {key?.supported && (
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
                {login ? "Or use an API key" : `${a.displayName} API key`}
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
      )}

      {!key?.supported && !login && loaded && (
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

/* eslint-disable-next-line no-control-regex */
const ANSI = /\u001b\[[0-9;?]*[ -/]*[@-~]|\u001b\][^\u0007\u001b]*(?:\u0007|\u001b\\)/g;

/** Web links in what the sign-in program printed, newest first. */
function findLinks(output: string): string[] {
  const text = output.replace(ANSI, "").replace(/\r/g, "");
  const found = text.match(/https?:\/\/[^\s"'<>]+/g) ?? [];
  const links = found.map((l) => l.replace(/[.,;:)\]]+$/, ""));
  return [...new Set(links.reverse())];
}

/**
 * The agent's own sign-in program, running on the daemon's computer. It prints a link; the user opens
 * it in this browser, signs in, and types any code it gives back into the terminal.
 */
function LoginPanel({
  ptyId,
  state,
  hint,
  onClose,
}: {
  ptyId: string;
  state: "running" | "done" | "failed";
  hint?: string;
  onClose: () => void;
}) {
  const [links, setLinks] = React.useState<string[]>(() => findLinks(getLoginBacklog(ptyId)));
  const [copied, setCopied] = React.useState(false);
  const initial = React.useMemo(() => getLoginBacklog(ptyId), [ptyId]);

  React.useEffect(
    () =>
      subscribePtyData(ptyId, () => {
        const next = findLinks(getLoginBacklog(ptyId));
        setLinks((prev) => (prev.length === next.length && prev[0] === next[0] ? prev : next));
      }),
    [ptyId],
  );

  const link = links[0];

  return (
    <div className="flex flex-col gap-2 rounded-lg bg-sunken p-2.5 ring-1 ring-line">
      <p className="text-xs text-muted-foreground" aria-live="polite">
        {state === "running"
          ? "Waiting for you to finish signing in. Open the link below and follow the steps."
          : state === "done"
            ? "Signed in. The agent restarted with your account."
            : "Sign-in did not finish. Try again."}
      </p>

      {state === "running" && link && (
        <div className="flex flex-wrap items-center gap-1.5">
          <a
            href={link}
            target="_blank"
            rel="noreferrer noopener"
            className="inline-flex h-6.5 items-center rounded-md bg-primary px-2 text-xs font-medium text-white"
          >
            Open sign-in link
          </a>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              void navigator.clipboard?.writeText(link).then(() => {
                setCopied(true);
                setTimeout(() => setCopied(false), 1500);
              });
            }}
          >
            {copied ? "Copied" : "Copy link"}
          </Button>
        </div>
      )}

      <div className="h-56 overflow-hidden rounded-md ring-1 ring-line">
        <XtermInstance ptyId={ptyId} active backlog={initial} />
      </div>

      {state === "running" && hint && <p className="text-xs text-muted-foreground">{hint}</p>}

      <div className="flex justify-end">
        <Button size="sm" variant={state === "running" ? "outline" : "secondary"} onClick={onClose}>
          {state === "running" ? "Cancel" : "Close"}
        </Button>
      </div>
    </div>
  );
}
