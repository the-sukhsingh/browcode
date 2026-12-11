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
    <div className="flex h-full items-center justify-center overflow-y-auto bg-[#0b0e14] p-4">
      <div className="w-full max-w-lg rounded-2xl border border-[#1e2430] bg-[#10141c] p-6 shadow-2xl">
        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500/20 font-mono text-base font-bold text-sky-400">
              B
            </span>
            <div>
              <h1 className="text-base font-semibold text-slate-100">Browcode</h1>
              <p className="text-xs text-slate-400">
                End-to-end encrypted browser IDE & OpenCode bridge
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] text-emerald-300">
            <Lock className="h-3 w-3" />
            X25519 + AES-GCM
          </span>
        </div>

        {savedSession && (
          <div className="mb-5 flex items-center justify-between rounded-xl border border-sky-500/30 bg-sky-950/20 p-3">
            <div>
              <div className="text-xs font-medium text-sky-200">
                Resume {savedSession.workspaceName}
              </div>
              <div className="font-mono text-[11px] text-slate-400">
                Room {savedSession.roomId.slice(0, 10)}...
              </div>
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleResume()}
              className="flex items-center gap-1 rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-sky-500 disabled:opacity-50"
            >
              Resume
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        <form onSubmit={(e) => void handleConnect(e)} className="space-y-3.5">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-300">
              Pairing URL or Code
            </label>
            <input
              value={pairingInput}
              onChange={(e) => setPairingInput(e.target.value)}
              placeholder="Paste http://.../connect#room.secret or room.secret"
              className="w-full rounded-lg border border-[#262f40] bg-[#0b0e14] px-3 py-2 font-mono text-xs text-slate-100 outline-none placeholder:text-slate-600 focus:border-sky-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-300">
              Signaling & Relay URL
            </label>
            <input
              value={relayUrl}
              onChange={(e) => setRelayUrl(e.target.value)}
              placeholder="ws://127.0.0.1:8787/ws"
              className="w-full rounded-lg border border-[#262f40] bg-[#0b0e14] px-3 py-2 font-mono text-xs text-slate-100 outline-none placeholder:text-slate-600 focus:border-sky-500"
            />
          </div>

          {error && (
            <div className="rounded-lg border border-rose-500/40 bg-rose-950/40 px-3 py-2 text-xs text-rose-300">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={busy || !pairingInput.trim()}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-sky-500 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {busy ? "Establishing E2EE Channel..." : "Connect to Machine"}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <div className="mt-5 rounded-xl border border-[#1e2430] bg-[#0b0e14] p-3">
          <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            <Terminal className="h-3.5 w-3.5 text-sky-400" />
            Start Daemon on Target Machine / VM
          </div>
          <pre className="overflow-x-auto font-mono text-[11px] text-slate-300">
            npx browcode ./your-project --relay {relayUrl}
          </pre>
        </div>
      </div>
    </div>
  );
}
