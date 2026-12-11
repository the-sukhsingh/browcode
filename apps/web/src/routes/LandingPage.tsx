import { parsePairingFragment } from "@browcode/crypto";
import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { BrowcodeMark } from "../components/BrowcodeLogo.js";
import { ArrowRightIcon, LockIcon, TerminalIcon } from "../components/icons/index.js";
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
    <div className="flex h-full items-center justify-center overflow-y-auto bg-[#111317] p-4">
      <div className="w-full max-w-md rounded-xl border border-[#262b38] bg-[#171a21] p-6 shadow-[0_20px_56px_rgba(0,0,0,0.55)]">
        <div className="mb-6 flex select-none items-center justify-between">
          <div className="flex items-center gap-3">
            <BrowcodeMark size={38} />
            <div>
              <h1 className="text-sm font-semibold tracking-[-0.02em] text-[#eceef2]">
                Browcode
              </h1>
              <p className="text-[11.5px] text-[#9da5b4]">
                Encrypted browser IDE &amp; OpenCode bridge
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full border border-[#3fb950]/30 bg-[#1b3826]/60 px-2 py-0.5 text-[10px] font-medium text-[#7ee787]">
            <LockIcon className="h-2.5 w-2.5" accentColor="#3fb950" />
            E2EE
          </span>
        </div>

        {savedSession && (
          <div className="mb-5 flex select-none items-center justify-between rounded-lg border border-[#262b38] bg-[#1d212b] p-3">
            <div className="min-w-0">
              <div className="truncate text-xs font-medium text-[#eceef2]">
                Resume {savedSession.workspaceName}
              </div>
              <div className="font-mono text-[10.5px] text-[#677084]">
                {savedSession.roomId.slice(0, 12)}...
              </div>
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleResume()}
              className="btn-tactile flex shrink-0 items-center gap-1 rounded-md bg-[#e8834a] px-3 py-1.5 text-xs font-semibold text-[#111317] hover:bg-[#f0945f] disabled:opacity-40"
            >
              Resume
              <ArrowRightIcon className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        <form onSubmit={(e) => void handleConnect(e)} className="space-y-3.5">
          <div>
            <label className="mb-1.5 block select-none text-[11.5px] font-medium text-[#9da5b4]">
              Pairing URL or Code
            </label>
            <input
              value={pairingInput}
              onChange={(e) => setPairingInput(e.target.value)}
              placeholder="http://.../connect#room.secret or room.secret"
              className="w-full rounded-md border border-[#262b38] bg-[#111317] px-3 py-2 font-mono text-xs text-[#eceef2] outline-none placeholder:text-[#677084] focus:border-[#e8834a]"
            />
          </div>

          <div>
            <label className="mb-1.5 block select-none text-[11.5px] font-medium text-[#9da5b4]">
              Relay Server
            </label>
            <input
              value={relayUrl}
              onChange={(e) => setRelayUrl(e.target.value)}
              placeholder="ws://127.0.0.1:8787/ws"
              className="w-full rounded-md border border-[#262b38] bg-[#111317] px-3 py-2 font-mono text-xs text-[#eceef2] outline-none placeholder:text-[#677084] focus:border-[#e8834a]"
            />
          </div>

          {error && (
            <div className="rounded-md border border-[#f85149]/35 bg-[#3d2124] px-3 py-2 text-xs text-[#ffaba8]">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={busy || !pairingInput.trim()}
            className="btn-tactile flex w-full items-center justify-center gap-2 rounded-md bg-[#e8834a] px-4 py-2 text-xs font-semibold text-[#111317] hover:bg-[#f0945f] disabled:cursor-not-allowed disabled:opacity-35"
          >
            {busy ? "Establishing E2EE Channel..." : "Connect"}
            <ArrowRightIcon className="h-3.5 w-3.5" />
          </button>
        </form>

        <div className="mt-5 rounded-lg border border-[#262b38] bg-[#111317] p-3">
          <div className="mb-1.5 flex select-none items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#677084]">
            <TerminalIcon className="h-3 w-3 text-[#9da5b4]" accentColor="#e8834a" />
            Daemon Command
          </div>
          <pre className="overflow-x-auto font-mono text-[11px] text-[#eceef2]">
            npx browcode ./project --relay {relayUrl}
          </pre>
        </div>
      </div>
    </div>
  );
}
