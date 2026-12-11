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
      <div>
        {creating && creating.parent === dirPath && (
          <div
            className="flex items-center gap-1.5 py-1 pr-2"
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
              className="w-full rounded border border-sky-500/60 bg-[#0b0e14] px-1.5 py-0.5 text-xs text-slate-100 outline-none"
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
                className={`group flex cursor-pointer items-center justify-between pr-2 py-1 text-xs transition-colors ${
                  isActive
                    ? "bg-sky-500/15 text-sky-200"
                    : "text-slate-300 hover:bg-[#1a202c]"
                }`}
              >
                <div className="flex min-w-0 flex-1 items-center gap-1.5">
                  {isDir ? (
                    <>
                      {isExpanded ? (
                        <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                      ) : (
                        <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                      )}
                      {isExpanded ? (
                        <FolderOpen className="h-3.5 w-3.5 shrink-0 text-sky-400" />
                      ) : (
                        <Folder className="h-3.5 w-3.5 shrink-0 text-sky-400" />
                      )}
                    </>
                  ) : (
                    <>
                      <span className="w-3.5 shrink-0" />
                      <File className="h-3.5 w-3.5 shrink-0 text-slate-400" />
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
                      className="w-full rounded border border-sky-500/60 bg-[#0b0e14] px-1 py-0.5 text-xs text-slate-100 outline-none"
                    />
                  ) : (
                    <span className="truncate">{entry.name}</span>
                  )}
                </div>

                <div
                  className="hidden shrink-0 items-center gap-1 group-hover:flex"
                  onClick={(e) => e.stopPropagation()}
                >
                  {isDir && (
                    <button
                      title="New File inside folder"
                      onClick={() => {
                        if (!isExpanded) void toggleDir(entry.path);
                        setCreating({ parent: entry.path, type: "file" });
                        setCreateName("");
                      }}
                      className="rounded p-0.5 text-slate-400 hover:bg-slate-700 hover:text-slate-100"
                    >
                      <FilePlus className="h-3 w-3" />
                    </button>
                  )}
                  <button
                    title="Rename"
                    onClick={() => {
                      setRenamingPath(entry.path);
                      setRenameValue(entry.name);
                    }}
                    className="rounded p-0.5 text-slate-400 hover:bg-slate-700 hover:text-slate-100"
                  >
                    <Pencil className="h-3 w-3" />
                  </button>
                  <button
                    title="Delete"
                    onClick={() => void handleDelete(entry)}
                    className="rounded p-0.5 text-slate-400 hover:bg-rose-900/60 hover:text-rose-300"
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
    <div className="flex h-full flex-col bg-[#10141c]">
      <div className="flex items-center justify-between border-b border-[#1e2430] px-3 py-2">
        <span className="truncate text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          {workspaceName}
        </span>
        <div className="flex items-center gap-1">
          <button
            title="New File"
            onClick={() => {
              setCreating({ parent: "", type: "file" });
              setCreateName("");
            }}
            className="rounded p-1 text-slate-400 hover:bg-[#1f2737] hover:text-slate-100"
          >
            <FilePlus className="h-3.5 w-3.5" />
          </button>
          <button
            title="New Folder"
            onClick={() => {
              setCreating({ parent: "", type: "dir" });
              setCreateName("");
            }}
            className="rounded p-1 text-slate-400 hover:bg-[#1f2737] hover:text-slate-100"
          >
            <FolderPlus className="h-3.5 w-3.5" />
          </button>
          <button
            title="Upload Files to Root"
            onClick={() => uploadInputRef.current?.click()}
            className="rounded p-1 text-slate-400 hover:bg-[#1f2737] hover:text-slate-100"
          >
            <Upload className="h-3.5 w-3.5" />
          </button>
          <button
            title="Refresh Explorer"
            onClick={() => void loadDir("")}
            className="rounded p-1 text-slate-400 hover:bg-[#1f2737] hover:text-slate-100"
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
        <div className="border-b border-rose-500/30 bg-rose-950/40 px-3 py-1.5 text-[11px] text-rose-300">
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
