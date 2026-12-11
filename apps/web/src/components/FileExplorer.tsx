import type { FileEntry } from "@browcode/protocol";
import { useRef, useState } from "react";
import { FileTypeBadge } from "../lib/file-icons.js";
import { useBrowcodeStore } from "../stores/browcode-store.js";
import {
  ChevronDownIcon,
  ChevronRightIcon,
  EditIcon,
  FileAddIcon,
  FileIcon,
  FolderAddIcon,
  FolderIcon,
  FolderOpenIcon,
  RefreshIcon,
  TrashIcon,
  UploadIcon,
} from "./icons/index.js";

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
            className="pointer-events-none absolute bottom-0 top-0 w-px bg-[#262b38]"
            style={{ left: `${depth * 14 + 6}px` }}
          />
        )}

        {creating && creating.parent === dirPath && (
          <div
            className="flex select-none items-center gap-1.5 py-1 pr-2"
            style={{ paddingLeft: `${depth * 14 + 10}px` }}
          >
            {creating.type === "dir" ? (
              <FolderIcon className="h-3.5 w-3.5 shrink-0 text-[#9da5b4]" accentColor="#e8834a" />
            ) : (
              <FileIcon className="h-3.5 w-3.5 shrink-0 text-[#9da5b4]" accentColor="#e8834a" />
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
              className="w-full rounded border border-[#e8834a] bg-[#111317] px-1.5 py-0.5 text-xs text-[#eceef2] outline-none"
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
                className={`group flex h-7 cursor-pointer select-none items-center justify-between pr-2 text-[12.5px] transition-colors ${
                  isActive
                    ? "bg-[#232834] text-[#eceef2] font-medium"
                    : "text-[#9da5b4] hover:bg-[#1d212b] hover:text-[#eceef2]"
                }`}
              >
                <div className="flex min-w-0 flex-1 items-center gap-1.5">
                  {isDir ? (
                    <>
                      {isExpanded ? (
                        <ChevronDownIcon className="h-3.5 w-3.5 shrink-0 text-[#677084]" />
                      ) : (
                        <ChevronRightIcon className="h-3.5 w-3.5 shrink-0 text-[#677084]" />
                      )}
                      {isExpanded ? (
                        <FolderOpenIcon
                          className="h-3.5 w-3.5 shrink-0 text-[#eceef2]"
                          accentColor="#e8834a"
                        />
                      ) : (
                        <FolderIcon
                          className="h-3.5 w-3.5 shrink-0 text-[#9da5b4]"
                          accentColor="#e8834a"
                        />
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
                      className="w-full select-text rounded border border-[#e8834a] bg-[#111317] px-1 py-0.5 text-xs text-[#eceef2] outline-none"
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
                      className="btn-tactile rounded p-1 text-[#677084] hover:bg-[#2a3040] hover:text-[#eceef2]"
                    >
                      <FileAddIcon className="h-3 w-3" accentColor="#e8834a" />
                    </button>
                  )}
                  <button
                    type="button"
                    title="Rename"
                    onClick={() => {
                      setRenamingPath(entry.path);
                      setRenameValue(entry.name);
                    }}
                    className="btn-tactile rounded p-1 text-[#677084] hover:bg-[#2a3040] hover:text-[#eceef2]"
                  >
                    <EditIcon className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    title="Delete"
                    onClick={() => void handleDelete(entry)}
                    className="btn-tactile rounded p-1 text-[#677084] hover:bg-[#3d2124] hover:text-[#f85149]"
                  >
                    <TrashIcon className="h-3 w-3" />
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
    <div className="flex h-full select-none flex-col bg-[#171a21]">
      <div className="flex h-9 shrink-0 items-center justify-between border-b border-[#262b38] px-3">
        <span className="truncate text-[11px] font-semibold uppercase tracking-wider text-[#9da5b4]">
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
            className="btn-tactile rounded p-1 text-[#677084] hover:bg-[#232834] hover:text-[#eceef2]"
          >
            <FileAddIcon className="h-3.5 w-3.5" accentColor="#e8834a" />
          </button>
          <button
            type="button"
            title="New Folder"
            onClick={() => {
              setCreating({ parent: "", type: "dir" });
              setCreateName("");
            }}
            className="btn-tactile rounded p-1 text-[#677084] hover:bg-[#232834] hover:text-[#eceef2]"
          >
            <FolderAddIcon className="h-3.5 w-3.5" accentColor="#e8834a" />
          </button>
          <button
            type="button"
            title="Upload Files"
            onClick={() => uploadInputRef.current?.click()}
            className="btn-tactile rounded p-1 text-[#677084] hover:bg-[#232834] hover:text-[#eceef2]"
          >
            <UploadIcon className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            title="Refresh"
            onClick={() => void loadDir("")}
            className="btn-tactile rounded p-1 text-[#677084] hover:bg-[#232834] hover:text-[#eceef2]"
          >
            <RefreshIcon className="h-3.5 w-3.5" />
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
        <div className="border-b border-[#f85149]/30 bg-[#3d2124] px-3 py-1.5 text-[11px] text-[#ffaba8]">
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
