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
    <div className="flex h-full select-none items-center justify-center bg-[#09090b] p-4">
      <div className="w-full max-w-sm rounded-2xl border border-white/[0.08] bg-[#0e0e12] p-6 text-center shadow-2xl">
        {error ? (
          <div className="space-y-3">
            <ShieldAlert className="mx-auto h-7 w-7 text-rose-400" />
            <h2 className="text-sm font-medium text-zinc-100">Pairing Failed</h2>
            <p className="select-text text-xs text-rose-300">{error}</p>
            <button
              type="button"
              onClick={() => void navigate({ to: "/" })}
              className="btn-tactile rounded-lg bg-zinc-100 px-4 py-1.5 text-xs font-medium text-zinc-950 hover:bg-white"
            >
              Back to Connect
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <Loader2 className="mx-auto h-7 w-7 animate-spin text-zinc-300" />
            <h2 className="text-sm font-medium text-zinc-100">
              Connecting...
            </h2>
            <p className="text-xs text-zinc-500">
              Verifying X25519 keys & opening encrypted channel
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
