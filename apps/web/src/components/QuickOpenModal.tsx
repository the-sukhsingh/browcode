import { FileCode2, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { useBrowcodeStore } from "../stores/browcode-store.js";

export function QuickOpenModal() {
  const visible = useBrowcodeStore((s) => s.quickOpenVisible);
  const transport = useBrowcodeStore((s) => s.transport);
  const setQuickOpenVisible = useBrowcodeStore((s) => s.setQuickOpenVisible);
  const openFile = useBrowcodeStore((s) => s.openFile);

  const [query, setQuery] = useState("");
  const [files, setFiles] = useState<string[]>([]);
  const [selectedIdx, setSelectedIdx] = useState(0);

  useEffect(() => {
    if (!visible || !transport) return;
    let cancelled = false;
    void transport.rpc
      .call("fs.searchFiles", { query, limit: 40 })
      .then((res) => {
        if (!cancelled) {
          setFiles(res.files);
          setSelectedIdx(0);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [visible, query, transport]);

  if (!visible) return null;

  const choose = (filePath: string) => {
    setQuickOpenVisible(false);
    setQuery("");
    void openFile(filePath);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/55 pt-20"
      onClick={() => setQuickOpenVisible(false)}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-xl border border-white/10 bg-[#111115] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 border-b border-white/[0.06] px-3.5 py-2.5">
          <Search className="h-4 w-4 text-zinc-500" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") setQuickOpenVisible(false);
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setSelectedIdx((i) => Math.min(files.length - 1, i + 1));
              }
              if (e.key === "ArrowUp") {
                e.preventDefault();
                setSelectedIdx((i) => Math.max(0, i - 1));
              }
              if (e.key === "Enter" && files[selectedIdx]) {
                choose(files[selectedIdx]!);
              }
            }}
            placeholder="Open file by name..."
            className="w-full bg-transparent text-sm text-zinc-100 outline-none placeholder:text-zinc-600"
          />
          <kbd className="select-none rounded border border-white/[0.08] bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] text-zinc-500">
            ESC
          </kbd>
        </div>

        <div className="max-h-80 select-none overflow-y-auto p-1">
          {files.length === 0 ? (
            <div className="px-3 py-3 text-xs text-zinc-500">No matching files.</div>
          ) : (
            files.map((filePath, idx) => (
              <button
                key={filePath}
                type="button"
                onClick={() => choose(filePath)}
                className={`flex w-full items-center gap-2.5 rounded-md px-2.5 py-1.5 text-left font-mono text-xs ${
                  idx === selectedIdx
                    ? "bg-white/[0.09] text-zinc-100"
                    : "text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-200"
                }`}
              >
                <FileCode2 className="h-3.5 w-3.5 shrink-0 text-zinc-500" />
                <span className="truncate">{filePath}</span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
