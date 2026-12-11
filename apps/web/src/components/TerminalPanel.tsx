import { FitAddon } from "@xterm/addon-fit";
import { Terminal } from "@xterm/xterm";
import { Plus, TerminalSquare, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { subscribePtyData, useBrowcodeStore } from "../stores/browcode-store.js";

function XtermInstance({ ptyId, active }: { ptyId: string; active: boolean }) {
  const transport = useBrowcodeStore((s) => s.transport);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const fitAddonRef = useRef<FitAddon | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || !transport) return;

    const term = new Terminal({
      cursorBlink: true,
      fontSize: 12.5,
      fontFamily:
        '"JetBrains Mono", "Fira Code", ui-monospace, SFMono-Regular, Menlo, monospace',
      theme: {
        background: "#090b10",
        foreground: "#e4e8f0",
        cursor: "#38bdf8",
        selectionBackground: "rgba(56, 189, 248, 0.25)",
      },
    });
    const fitAddon = new FitAddon();
    fitAddonRef.current = fitAddon;
    term.loadAddon(fitAddon);
    term.open(el);

    const syncSize = () => {
      try {
        fitAddon.fit();
        if (term.cols > 0 && term.rows > 0) {
          void transport.rpc
            .call("pty.resize", { ptyId, cols: term.cols, rows: term.rows })
            .catch(() => {});
        }
      } catch {
        // Ignore hidden resize timing issues
      }
    };

    const dataDisp = term.onData((data) => {
      void transport.rpc.call("pty.write", { ptyId, data }).catch(() => {});
    });

    const unsubPty = subscribePtyData(ptyId, (data) => {
      term.write(data);
    });

    const observer = new ResizeObserver(() => syncSize());
    observer.observe(el);
    requestAnimationFrame(syncSize);

    return () => {
      observer.disconnect();
      unsubPty();
      dataDisp.dispose();
      term.dispose();
    };
  }, [ptyId, transport]);

  useEffect(() => {
    if (active) {
      requestAnimationFrame(() => {
        try {
          fitAddonRef.current?.fit();
        } catch {
          // ignore
        }
      });
    }
  }, [active]);

  return (
    <div
      ref={containerRef}
      className={`h-full w-full px-2.5 py-1.5 ${active ? "block" : "hidden"}`}
    />
  );
}

export function TerminalPanel() {
  const ptys = useBrowcodeStore((s) => s.ptys);
  const activePtyId = useBrowcodeStore((s) => s.activePtyId);
  const spawnPty = useBrowcodeStore((s) => s.spawnPty);
  const closePty = useBrowcodeStore((s) => s.closePty);
  const setActivePty = useBrowcodeStore((s) => s.setActivePty);
  const toggleTerminal = useBrowcodeStore((s) => s.toggleTerminal);

  const spawnedInitialRef = useRef(false);
  useEffect(() => {
    if (!spawnedInitialRef.current && ptys.length === 0) {
      spawnedInitialRef.current = true;
      void spawnPty();
    }
  }, [ptys.length, spawnPty]);

  return (
    <div className="flex h-full flex-col border-t border-white/[0.06] bg-[#090b10]">
      <div className="flex h-8 shrink-0 select-none items-center justify-between border-b border-white/[0.06] bg-[#0d1017] px-2">
        <div className="tabs-scrollbar flex min-w-0 flex-1 items-center gap-1 overflow-x-auto overflow-y-hidden">
          {ptys.map((p) => {
            const active = p.ptyId === activePtyId;
            return (
              <div
                key={p.ptyId}
                onClick={() => setActivePty(p.ptyId)}
                className={`group flex shrink-0 cursor-pointer select-none items-center gap-1.5 rounded px-2 py-0.5 text-[11px] transition-colors ${
                  active
                    ? "bg-sky-500/12 text-slate-100"
                    : "text-slate-500 hover:bg-white/[0.04] hover:text-slate-300"
                }`}
              >
                <TerminalSquare
                  className={`h-3 w-3 ${active ? "text-emerald-400" : "text-slate-500"}`}
                />
                <span>{p.title}</span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    void closePty(p.ptyId);
                  }}
                  className="btn-tactile rounded p-0.5 text-slate-500 hover:bg-white/[0.1] hover:text-slate-100"
                >
                  <X className="h-2.5 w-2.5" />
                </button>
              </div>
            );
          })}
          <button
            type="button"
            title="New Terminal"
            onClick={() => void spawnPty()}
            className="btn-tactile shrink-0 rounded p-1 text-slate-500 hover:bg-white/[0.06] hover:text-slate-200"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>

        <button
          type="button"
          title="Hide Terminal"
          onClick={toggleTerminal}
          className="btn-tactile ml-2 shrink-0 rounded p-1 text-slate-500 hover:bg-white/[0.06] hover:text-slate-200"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="relative flex-1 overflow-hidden">
        {ptys.length === 0 ? (
          <div className="flex h-full select-none items-center justify-center text-xs text-slate-500">
            <button
              type="button"
              onClick={() => void spawnPty()}
              className="btn-tactile rounded-md border border-white/10 bg-[#121621] px-3 py-1.5 text-slate-300 hover:bg-[#191f2e]"
            >
              New Terminal
            </button>
          </div>
        ) : (
          ptys.map((p) => (
            <XtermInstance key={p.ptyId} ptyId={p.ptyId} active={p.ptyId === activePtyId} />
          ))
        )}
      </div>
    </div>
  );
}
