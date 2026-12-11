import { Search } from "lucide-react";
import { useEffect, useState } from "react";
import { FileTypeBadge } from "../lib/file-icons.js";
import { baseName } from "../lib/language.js";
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
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 pt-20 backdrop-blur-[2px]"
      onClick={() => setQuickOpenVisible(false)}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-xl border border-white/10 bg-[#0f1219] shadow-[0_20px_70px_rgba(0,0,0,0.75)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 border-b border-white/[0.06] px-3.5 py-2.5">
          <Search className="h-4 w-4 text-sky-400" />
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
            className="w-full bg-transparent text-sm text-slate-100 outline-none placeholder:text-slate-600"
          />
          <kbd className="select-none rounded border border-white/[0.08] bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] text-slate-500">
            ESC
          </kbd>
        </div>

        <div className="max-h-80 select-none overflow-y-auto p-1">
          {files.length === 0 ? (
            <div className="px-3 py-3 text-xs text-slate-500">No matching files.</div>
          ) : (
            files.map((filePath, idx) => {
              const name = baseName(filePath);
              const dir = filePath.includes("/")
                ? filePath.slice(0, filePath.lastIndexOf("/"))
                : "";
              return (
                <button
                  key={filePath}
                  type="button"
                  onClick={() => choose(filePath)}
                  className={`flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-left text-xs ${
                    idx === selectedIdx
                      ? "bg-sky-500/15 text-slate-100"
                      : "text-slate-300 hover:bg-white/[0.04]"
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <FileTypeBadge fileName={name} />
                    <span className="truncate font-medium">{name}</span>
                  </div>
                  {dir && (
                    <span className="truncate font-mono text-[10.5px] text-slate-500">
                      {dir}
                    </span>
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
