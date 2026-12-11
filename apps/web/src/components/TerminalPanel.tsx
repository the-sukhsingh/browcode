import { FitAddon } from "@xterm/addon-fit";
import { Terminal } from "@xterm/xterm";
import { useEffect, useRef } from "react";
import { subscribePtyData, useBrowcodeStore } from "../stores/browcode-store.js";
import { CloseIcon, PlusIcon, TerminalIcon } from "./icons/index.js";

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
        background: "#111317",
        foreground: "#eceef2",
        cursor: "#e8834a",
        selectionBackground: "rgba(232, 131, 74, 0.25)",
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
    <div className="flex h-full flex-col border-t border-[#262b38] bg-[#111317]">
      <div className="flex h-8 shrink-0 select-none items-center justify-between border-b border-[#262b38] bg-[#171a21] px-2">
        <div className="tabs-scrollbar flex min-w-0 flex-1 items-center gap-1 overflow-x-auto overflow-y-hidden">
          {ptys.map((p) => {
            const active = p.ptyId === activePtyId;
            return (
              <div
                key={p.ptyId}
                onClick={() => setActivePty(p.ptyId)}
                className={`group flex shrink-0 cursor-pointer select-none items-center gap-1.5 rounded px-2 py-0.5 text-[11px] transition-colors ${
                  active
                    ? "bg-[#232834] text-[#eceef2]"
                    : "text-[#9da5b4] hover:bg-[#1d212b] hover:text-[#eceef2]"
                }`}
              >
                <TerminalIcon
                  className={`h-3 w-3 ${active ? "text-[#eceef2]" : "text-[#677084]"}`}
                  accentColor={active ? "#e8834a" : undefined}
                />
                <span>{p.title}</span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    void closePty(p.ptyId);
                  }}
                  className="btn-tactile rounded p-0.5 text-[#677084] hover:bg-[#2f3545] hover:text-[#eceef2]"
                >
                  <CloseIcon className="h-2.5 w-2.5" />
                </button>
              </div>
            );
          })}
          <button
            type="button"
            title="New Terminal"
            onClick={() => void spawnPty()}
            className="btn-tactile shrink-0 rounded p-1 text-[#677084] hover:bg-[#232834] hover:text-[#eceef2]"
          >
            <PlusIcon className="h-3.5 w-3.5" />
          </button>
        </div>

        <button
          type="button"
          title="Hide Terminal"
          onClick={toggleTerminal}
          className="btn-tactile ml-2 shrink-0 rounded p-1 text-[#677084] hover:bg-[#232834] hover:text-[#eceef2]"
        >
          <CloseIcon className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="relative flex-1 overflow-hidden">
        {ptys.length === 0 ? (
          <div className="flex h-full select-none items-center justify-center text-xs text-[#677084]">
            <button
              type="button"
              onClick={() => void spawnPty()}
              className="btn-tactile rounded-md border border-[#2d3343] bg-[#1d212b] px-3 py-1.5 text-[#eceef2] hover:bg-[#232834]"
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
