import { parsePairingFragment } from "@browcode/crypto";
import { useNavigate } from "@tanstack/react-router";
import { Loader2, ShieldAlert } from "lucide-react";
import { useEffect, useState } from "react";
import { getDefaultRelayUrl } from "../lib/session-storage.js";
import { useBrowcodeStore } from "../stores/browcode-store.js";

export function ConnectPage() {
  const navigate = useNavigate();
  const connect = useBrowcodeStore((s) => s.connect);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const hash = window.location.hash;
    // Immediately scrub secret from browser URL bar / history
    window.history.replaceState(null, "", window.location.pathname + window.location.search);

    if (!hash || hash.length < 4) {
      setError("Missing pairing fragment in URL.");
      return;
    }

    let cancelled = false;
    void (async () => {
      try {
        const parsed = parsePairingFragment(hash);
        const searchRelay = new URLSearchParams(window.location.search).get("relay");
        const relayUrl = searchRelay?.trim() || getDefaultRelayUrl();

        await connect({
          relayUrl,
          roomId: parsed.roomId,
          secret: parsed.secret,
          mode: "pair",
        });

        if (!cancelled) {
          void navigate({ to: "/ide", replace: true });
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : String(err));
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [connect, navigate]);

  return (
    <div className="flex h-full items-center justify-center bg-[#0b0e14] p-4">
      <div className="w-full max-w-md rounded-2xl border border-[#1e2430] bg-[#10141c] p-6 text-center shadow-2xl">
        {error ? (
          <div className="space-y-3">
            <ShieldAlert className="mx-auto h-8 w-8 text-rose-400" />
            <h2 className="text-sm font-semibold text-slate-100">Pairing Failed</h2>
            <p className="text-xs text-rose-300">{error}</p>
            <button
              type="button"
              onClick={() => void navigate({ to: "/" })}
              className="rounded-lg bg-sky-600 px-4 py-1.5 text-xs font-medium text-white hover:bg-sky-500"
            >
              Back to Connect
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <Loader2 className="mx-auto h-8 w-8 animate-spin text-sky-400" />
            <h2 className="text-sm font-semibold text-slate-100">
              Establishing E2EE Session...
            </h2>
            <p className="text-xs text-slate-400">
              Verifying X25519 channel binding & negotiating WebRTC DataChannel
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
