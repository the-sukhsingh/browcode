import {
  Check,
  GitBranch,
  Minus,
  Plus,
  RefreshCw,
  Undo2,
} from "lucide-react";
import { useState } from "react";
import { useBrowcodeStore } from "../stores/browcode-store.js";

export function GitPanel() {
  const transport = useBrowcodeStore((s) => s.transport);
  const gitStatus = useBrowcodeStore((s) => s.gitStatus);
  const refreshGitStatus = useBrowcodeStore((s) => s.refreshGitStatus);
  const openGitDiff = useBrowcodeStore((s) => s.openGitDiff);

  const [commitMessage, setCommitMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const stagedFiles = (gitStatus?.files ?? []).filter((f) => Boolean(f.staged));
  const unstagedFiles = (gitStatus?.files ?? []).filter((f) => Boolean(f.unstaged));

  const runGitAction = async (fn: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await fn();
      await refreshGitStatus();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  };

  const handleCommit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!transport || !commitMessage.trim()) return;
    await runGitAction(async () => {
      await transport.rpc.call("git.commit", { message: commitMessage.trim() });
      setCommitMessage("");
    });
  };

  return (
    <div className="flex h-full flex-col bg-[#10141c]">
      <div className="flex items-center justify-between border-b border-[#1e2430] px-3 py-2">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          <GitBranch className="h-3.5 w-3.5 text-sky-400" />
          <span>{gitStatus?.branch ?? "Source Control"}</span>
        </div>
        <button
          title="Refresh Git Status"
          onClick={() => void refreshGitStatus()}
          className="rounded p-1 text-slate-400 hover:bg-[#1f2737] hover:text-slate-100"
        >
          <RefreshCw className="h-3.5 w-3.5" />
        </button>
      </div>

      {!gitStatus?.isRepo ? (
        <div className="p-3 text-xs text-slate-500">
          Active workspace is not a Git repository.
        </div>
      ) : (
        <>
          <form onSubmit={(e) => void handleCommit(e)} className="border-b border-[#1e2430] p-2.5 space-y-2">
            <textarea
              rows={2}
              value={commitMessage}
              onChange={(e) => setCommitMessage(e.target.value)}
              placeholder="Commit message..."
              className="w-full resize-none rounded border border-[#252d3d] bg-[#0b0e14] px-2 py-1.5 text-xs text-slate-100 outline-none placeholder:text-slate-600 focus:border-sky-500/70"
            />
            <button
              type="submit"
              disabled={busy || stagedFiles.length === 0 || !commitMessage.trim()}
              className="flex w-full items-center justify-center gap-1.5 rounded bg-sky-600 px-2.5 py-1.5 text-xs font-medium text-white transition hover:bg-sky-500 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Check className="h-3.5 w-3.5" />
              Commit ({stagedFiles.length} staged)
            </button>
          </form>

          {error && (
            <div className="border-b border-rose-500/30 bg-rose-950/40 px-3 py-1.5 text-[11px] text-rose-300">
              {error}
            </div>
          )}

          <div className="flex-1 overflow-y-auto py-1">
            {stagedFiles.length > 0 && (
              <div className="mb-2">
                <div className="flex items-center justify-between px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-emerald-400">
                  <span>Staged Changes ({stagedFiles.length})</span>
                  <button
                    onClick={() =>
                      transport &&
                      void runGitAction(() =>
                        transport.rpc
                          .call("git.unstage", { paths: stagedFiles.map((f) => f.path) })
                          .then(() => undefined),
                      )
                    }
                    className="rounded px-1 text-[10px] text-slate-400 hover:bg-[#1f2737] hover:text-slate-100"
                  >
                    Unstage all
                  </button>
                </div>
                {stagedFiles.map((file) => (
                  <div
                    key={`staged:${file.path}`}
                    onClick={() => void openGitDiff(file.path, true)}
                    className="group flex cursor-pointer items-center justify-between px-3 py-1 text-xs text-slate-300 hover:bg-[#1a202c]"
                  >
                    <span className="truncate font-mono text-[11px]">{file.path}</span>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] uppercase text-emerald-400">
                        {file.staged?.[0]}
                      </span>
                      <button
                        title="Unstage"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (!transport) return;
                          void runGitAction(() =>
                            transport.rpc
                              .call("git.unstage", { paths: [file.path] })
                              .then(() => undefined),
                          );
                        }}
                        className="hidden rounded p-0.5 text-slate-400 hover:bg-slate-700 hover:text-slate-100 group-hover:block"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div>
              <div className="flex items-center justify-between px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-amber-400">
                <span>Changes ({unstagedFiles.length})</span>
                {unstagedFiles.length > 0 && (
                  <button
                    onClick={() =>
                      transport &&
                      void runGitAction(() =>
                        transport.rpc
                          .call("git.stage", { paths: unstagedFiles.map((f) => f.path) })
                          .then(() => undefined),
                      )
                    }
                    className="rounded px-1 text-[10px] text-slate-400 hover:bg-[#1f2737] hover:text-slate-100"
                  >
                    Stage all
                  </button>
                )}
              </div>
              {unstagedFiles.length === 0 && (
                <div className="px-3 py-2 text-xs text-slate-500">Working tree clean.</div>
              )}
              {unstagedFiles.map((file) => (
                <div
                  key={`unstaged:${file.path}`}
                  onClick={() => void openGitDiff(file.path, false)}
                  className="group flex cursor-pointer items-center justify-between px-3 py-1 text-xs text-slate-300 hover:bg-[#1a202c]"
                >
                  <span className="truncate font-mono text-[11px]">{file.path}</span>
                  <div className="flex items-center gap-1">
                    <span className="text-[10px] uppercase text-amber-400">
                      {file.unstaged === "untracked" ? "U" : file.unstaged?.[0]}
                    </span>
                    {file.unstaged !== "untracked" && (
                      <button
                        title="Discard Changes"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (!transport) return;
                          void runGitAction(() =>
                            transport.rpc
                              .call("git.discard", { paths: [file.path] })
                              .then(() => undefined),
                          );
                        }}
                        className="hidden rounded p-0.5 text-slate-400 hover:bg-rose-900/60 hover:text-rose-200 group-hover:block"
                      >
                        <Undo2 className="h-3 w-3" />
                      </button>
                    )}
                    <button
                      title="Stage"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (!transport) return;
                        void runGitAction(() =>
                          transport.rpc
                            .call("git.stage", { paths: [file.path] })
                            .then(() => undefined),
                        );
                      }}
                      className="hidden rounded p-0.5 text-slate-400 hover:bg-slate-700 hover:text-slate-100 group-hover:block"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
