import { parsePairingFragment } from "@browcode/crypto";
import { useNavigate } from "@tanstack/react-router";
import { ArrowRight, Lock, Terminal } from "lucide-react";
import { useState } from "react";
import { getDefaultRelayUrl, loadReconnectSession } from "../lib/session-storage.js";
import { useBrowcodeStore } from "../stores/browcode-store.js";

export function LandingPage() {
  const navigate = useNavigate();
  const connect = useBrowcodeStore((s) => s.connect);
  const restoreSession = useBrowcodeStore((s) => s.restoreSession);

  const [pairingInput, setPairingInput] = useState("");
  const [relayUrl, setRelayUrl] = useState(() => getDefaultRelayUrl());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const savedSession = loadReconnectSession();

  const handleConnect = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    try {
      const trimmed = pairingInput.trim();
      const fragmentPart = trimmed.includes("#") ? trimmed.split("#")[1] ?? "" : trimmed;
      const parsed = parsePairingFragment(fragmentPart);

      setBusy(true);
      await connect({
        relayUrl: relayUrl.trim(),
        roomId: parsed.roomId,
        secret: parsed.secret,
        mode: "pair",
      });
      void navigate({ to: "/ide" });
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  };

  const handleResume = async () => {
    setBusy(true);
    setError(null);
    const ok = await restoreSession();
    setBusy(false);
    if (ok) {
      void navigate({ to: "/ide" });
    } else {
      setError("Saved session expired or daemon is offline. Please pair again.");
    }
  };

  return (
    <div className="flex h-full items-center justify-center overflow-y-auto bg-[#09090b] p-4">
      <div className="w-full max-w-md rounded-2xl border border-white/[0.08] bg-[#0e0e12] p-6 shadow-2xl">
        <div className="mb-6 flex select-none items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.06] font-mono text-sm font-semibold text-zinc-100">
              B
            </span>
            <div>
              <h1 className="text-sm font-semibold tracking-tight text-zinc-100">
                Browcode
              </h1>
              <p className="text-[11.5px] text-zinc-500">
                Encrypted remote IDE & OpenCode bridge
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
            <Lock className="h-2.5 w-2.5" />
            E2EE
          </span>
        </div>

        {savedSession && (
          <div className="mb-5 flex select-none items-center justify-between rounded-xl border border-white/[0.08] bg-white/[0.03] p-3">
            <div className="min-w-0">
              <div className="truncate text-xs font-medium text-zinc-200">
                Resume {savedSession.workspaceName}
              </div>
              <div className="font-mono text-[10.5px] text-zinc-500">
                {savedSession.roomId.slice(0, 12)}...
              </div>
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleResume()}
              className="btn-tactile flex shrink-0 items-center gap-1 rounded-lg bg-zinc-100 px-3 py-1.5 text-xs font-medium text-zinc-950 hover:bg-white disabled:opacity-40"
            >
              Resume
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        <form onSubmit={(e) => void handleConnect(e)} className="space-y-3.5">
          <div>
            <label className="mb-1.5 block select-none text-[11.5px] font-medium text-zinc-400">
              Pairing URL or Code
            </label>
            <input
              value={pairingInput}
              onChange={(e) => setPairingInput(e.target.value)}
              placeholder="http://.../connect#room.secret or room.secret"
              className="w-full rounded-lg border border-white/[0.08] bg-[#09090b] px-3 py-2 font-mono text-xs text-zinc-100 outline-none placeholder:text-zinc-600 focus:border-white/25"
            />
          </div>

          <div>
            <label className="mb-1.5 block select-none text-[11.5px] font-medium text-zinc-400">
              Relay Server
            </label>
            <input
              value={relayUrl}
              onChange={(e) => setRelayUrl(e.target.value)}
              placeholder="ws://127.0.0.1:8787/ws"
              className="w-full rounded-lg border border-white/[0.08] bg-[#09090b] px-3 py-2 font-mono text-xs text-zinc-100 outline-none placeholder:text-zinc-600 focus:border-white/25"
            />
          </div>

          {error && (
            <div className="rounded-lg border border-rose-500/25 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={busy || !pairingInput.trim()}
            className="btn-tactile flex w-full items-center justify-center gap-2 rounded-lg bg-zinc-100 px-4 py-2 text-xs font-medium text-zinc-950 hover:bg-white disabled:cursor-not-allowed disabled:opacity-35"
          >
            {busy ? "Establishing E2EE Channel..." : "Connect"}
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </form>

        <div className="mt-5 rounded-xl border border-white/[0.06] bg-[#09090b] p-3">
          <div className="mb-1.5 flex select-none items-center gap-1.5 text-[10px] font-medium uppercase tracking-wider text-zinc-500">
            <Terminal className="h-3 w-3" />
            Daemon Command
          </div>
          <pre className="overflow-x-auto font-mono text-[11px] text-zinc-300">
            npx browcode ./project --relay {relayUrl}
          </pre>
        </div>
      </div>
    </div>
  );
}
