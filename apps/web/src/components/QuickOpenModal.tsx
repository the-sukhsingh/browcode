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
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 pt-20 backdrop-blur-[1px]"
      onClick={() => setQuickOpenVisible(false)}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-xl border border-[#2a3345] bg-[#121722] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2 border-b border-[#1f2634] px-3.5 py-2.5">
          <Search className="h-4 w-4 text-slate-400" />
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
            placeholder="Type a file name to open..."
            className="w-full bg-transparent text-sm text-slate-100 outline-none placeholder:text-slate-500"
          />
        </div>

        <div className="max-h-80 overflow-y-auto py-1">
          {files.length === 0 ? (
            <div className="px-4 py-3 text-xs text-slate-500">No matching files.</div>
          ) : (
            files.map((filePath, idx) => (
              <button
                key={filePath}
                type="button"
                onClick={() => choose(filePath)}
                className={`flex w-full items-center gap-2.5 px-3.5 py-1.5 text-left font-mono text-xs ${
                  idx === selectedIdx
                    ? "bg-sky-500/20 text-sky-200"
                    : "text-slate-300 hover:bg-[#1a2232]"
                }`}
              >
                <FileCode2 className="h-3.5 w-3.5 shrink-0 text-sky-400" />
                <span className="truncate">{filePath}</span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
