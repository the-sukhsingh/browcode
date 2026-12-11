import type { FileEntry } from "@browcode/protocol";
import {
  ChevronDown,
  ChevronRight,
  File,
  FilePlus,
  Folder,
  FolderOpen,
  FolderPlus,
  Pencil,
  RefreshCw,
  Trash2,
  Upload,
} from "lucide-react";
import { useRef, useState } from "react";
import { FileTypeBadge } from "../lib/file-icons.js";
import { useBrowcodeStore } from "../stores/browcode-store.js";

export function FileExplorer() {
  const transport = useBrowcodeStore((s) => s.transport);
  const workspaceName = useBrowcodeStore((s) => s.sessionInfo?.workspace.name ?? "Workspace");
  const dirEntries = useBrowcodeStore((s) => s.dirEntries);
  const expandedDirs = useBrowcodeStore((s) => s.expandedDirs);
  const activeTabPath = useBrowcodeStore((s) => s.activeTabPath);
  const loadDir = useBrowcodeStore((s) => s.loadDir);
  const toggleDir = useBrowcodeStore((s) => s.toggleDir);
  const openFile = useBrowcodeStore((s) => s.openFile);

  const [creating, setCreating] = useState<{ parent: string; type: "file" | "dir" } | null>(null);
  const [createName, setCreateName] = useState("");
  const [renamingPath, setRenamingPath] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const uploadInputRef = useRef<HTMLInputElement | null>(null);

  const handleCreateSubmit = async () => {
    if (!transport || !creating || !createName.trim()) {
      setCreating(null);
      return;
    }
    const targetPath = creating.parent
      ? `${creating.parent}/${createName.trim()}`
      : createName.trim();
    try {
      setError(null);
      await transport.rpc.call("fs.create", { path: targetPath, type: creating.type });
      await loadDir(creating.parent);
      if (creating.type === "file") {
        await openFile(targetPath);
      }
      setCreating(null);
      setCreateName("");
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  };

  const handleRenameSubmit = async (entry: FileEntry) => {
    if (!transport || !renameValue.trim() || renameValue.trim() === entry.name) {
      setRenamingPath(null);
      return;
    }
    const parent = entry.path.includes("/")
      ? entry.path.slice(0, entry.path.lastIndexOf("/"))
      : "";
    const toPath = parent ? `${parent}/${renameValue.trim()}` : renameValue.trim();
    try {
      setError(null);
      await transport.rpc.call("fs.rename", { fromPath: entry.path, toPath });
      await loadDir(parent);
      setRenamingPath(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  };

  const handleDelete = async (entry: FileEntry) => {
    if (!transport) return;
    const parent = entry.path.includes("/")
      ? entry.path.slice(0, entry.path.lastIndexOf("/"))
      : "";
    try {
      setError(null);
      await transport.rpc.call("fs.delete", {
        path: entry.path,
        recursive: entry.type === "dir",
      });
      await loadDir(parent);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  };

  const handleUploadFiles = async (files: FileList | null) => {
    if (!transport || !files || files.length === 0) return;
    try {
      setError(null);
      for (const file of Array.from(files)) {
        const buf = await file.arrayBuffer();
        const base64 = arrayBufferToBase64(buf);
        await transport.rpc.call("fs.writeFile", {
          path: file.name,
          content: base64,
          encoding: "base64",
        });
      }
      await loadDir("");
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  };

  const renderEntries = (dirPath: string, depth: number) => {
    const entries = dirEntries[dirPath] ?? [];
    return (
      <div className={depth > 0 ? "relative" : undefined}>
        {depth > 0 && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 top-0 w-px bg-white/[0.06]"
            style={{ left: `${depth * 14 + 6}px` }}
          />
        )}

        {creating && creating.parent === dirPath && (
          <div
            className="flex select-none items-center gap-1.5 py-1 pr-2"
            style={{ paddingLeft: `${depth * 14 + 10}px` }}
          >
            {creating.type === "dir" ? (
              <Folder className="h-3.5 w-3.5 shrink-0 text-sky-400" />
            ) : (
              <File className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            )}
            <input
              autoFocus
              value={createName}
              onChange={(e) => setCreateName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") void handleCreateSubmit();
                if (e.key === "Escape") setCreating(null);
              }}
              onBlur={() => setCreating(null)}
              placeholder={creating.type === "dir" ? "folder-name" : "file.ts"}
              className="w-full rounded border border-sky-400/50 bg-[#090b10] px-1.5 py-0.5 text-xs text-slate-100 outline-none"
            />
          </div>
        )}

        {entries.map((entry) => {
          const isDir = entry.type === "dir";
          const isExpanded = Boolean(expandedDirs[entry.path]);
          const isActive = activeTabPath === entry.path;

          return (
            <div key={entry.path}>
              <div
                onClick={() => {
                  if (renamingPath === entry.path) return;
                  if (isDir) {
                    void toggleDir(entry.path);
                  } else {
                    void openFile(entry.path);
                  }
                }}
                style={{ paddingLeft: `${depth * 14 + 8}px` }}
                className={`group relative flex h-7 cursor-pointer select-none items-center justify-between pr-2 text-[12.5px] transition-colors ${
                  isActive
                    ? "bg-sky-500/10 text-slate-100 font-medium"
                    : "text-slate-400 hover:bg-white/[0.04] hover:text-slate-200"
                }`}
              >
                {isActive && (
                  <span className="absolute bottom-1 left-0 top-1 w-0.5 rounded-r bg-sky-400" />
                )}
                <div className="flex min-w-0 flex-1 items-center gap-1.5">
                  {isDir ? (
                    <>
                      {isExpanded ? (
                        <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                      ) : (
                        <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-600" />
                      )}
                      {isExpanded ? (
                        <FolderOpen className="h-3.5 w-3.5 shrink-0 text-sky-400/90" />
                      ) : (
                        <Folder className="h-3.5 w-3.5 shrink-0 text-sky-400/70" />
                      )}
                    </>
                  ) : (
                    <>
                      <span className="w-3 shrink-0" />
                      <FileTypeBadge fileName={entry.name} />
                    </>
                  )}

                  {renamingPath === entry.path ? (
                    <input
                      autoFocus
                      value={renameValue}
                      onClick={(e) => e.stopPropagation()}
                      onChange={(e) => setRenameValue(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") void handleRenameSubmit(entry);
                        if (e.key === "Escape") setRenamingPath(null);
                      }}
                      onBlur={() => setRenamingPath(null)}
                      className="w-full select-text rounded border border-sky-400/50 bg-[#090b10] px-1 py-0.5 text-xs text-slate-100 outline-none"
                    />
                  ) : (
                    <span className="truncate select-none">{entry.name}</span>
                  )}
                </div>

                <div
                  className="hidden shrink-0 items-center gap-0.5 group-hover:flex"
                  onClick={(e) => e.stopPropagation()}
                >
                  {isDir && (
                    <button
                      type="button"
                      title="New File"
                      onClick={() => {
                        if (!isExpanded) void toggleDir(entry.path);
                        setCreating({ parent: entry.path, type: "file" });
                        setCreateName("");
                      }}
                      className="btn-tactile rounded p-1 text-slate-500 hover:bg-white/[0.08] hover:text-slate-200"
                    >
                      <FilePlus className="h-3 w-3" />
                    </button>
                  )}
                  <button
                    type="button"
                    title="Rename"
                    onClick={() => {
                      setRenamingPath(entry.path);
                      setRenameValue(entry.name);
                    }}
                    className="btn-tactile rounded p-1 text-slate-500 hover:bg-white/[0.08] hover:text-slate-200"
                  >
                    <Pencil className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    title="Delete"
                    onClick={() => void handleDelete(entry)}
                    className="btn-tactile rounded p-1 text-slate-500 hover:bg-rose-500/15 hover:text-rose-300"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>

              {isDir && isExpanded && renderEntries(entry.path, depth + 1)}
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="flex h-full select-none flex-col bg-[#0d1017]">
      <div className="flex h-9 shrink-0 items-center justify-between border-b border-white/[0.06] px-3">
        <span className="truncate text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          {workspaceName}
        </span>
        <div className="flex items-center gap-0.5">
          <button
            type="button"
            title="New File"
            onClick={() => {
              setCreating({ parent: "", type: "file" });
              setCreateName("");
            }}
            className="btn-tactile rounded p-1 text-slate-500 hover:bg-white/[0.06] hover:text-slate-200"
          >
            <FilePlus className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            title="New Folder"
            onClick={() => {
              setCreating({ parent: "", type: "dir" });
              setCreateName("");
            }}
            className="btn-tactile rounded p-1 text-slate-500 hover:bg-white/[0.06] hover:text-slate-200"
          >
            <FolderPlus className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            title="Upload Files"
            onClick={() => uploadInputRef.current?.click()}
            className="btn-tactile rounded p-1 text-slate-500 hover:bg-white/[0.06] hover:text-slate-200"
          >
            <Upload className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            title="Refresh"
            onClick={() => void loadDir("")}
            className="btn-tactile rounded p-1 text-slate-500 hover:bg-white/[0.06] hover:text-slate-200"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </button>
          <input
            ref={uploadInputRef}
            type="file"
            multiple
            className="hidden"
            onChange={(e) => {
              void handleUploadFiles(e.target.files);
              e.target.value = "";
            }}
          />
        </div>
      </div>

      {error && (
        <div className="border-b border-rose-500/20 bg-rose-500/10 px-3 py-1.5 text-[11px] text-rose-300">
          {error}
        </div>
      )}

      <div className="flex-1 overflow-y-auto py-1">{renderEntries("", 0)}</div>
    </div>
  );
}

function arrayBufferToBase64(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}
