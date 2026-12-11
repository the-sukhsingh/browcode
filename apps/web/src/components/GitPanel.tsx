import { useState } from "react";
import { useBrowcodeStore } from "../stores/browcode-store.js";
import {
  CheckIcon,
  GitBranchIcon,
  MinusIcon,
  PlusIcon,
  RefreshIcon,
  UndoIcon,
} from "./icons/index.js";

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
    <div className="flex h-full select-none flex-col bg-[#171a21]">
      <div className="flex h-9 shrink-0 items-center justify-between border-b border-[#262b38] px-3">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#9da5b4]">
          <GitBranchIcon className="h-3.5 w-3.5 text-[#9da5b4]" accentColor="#e8834a" />
          <span className="truncate">{gitStatus?.branch ?? "Source Control"}</span>
        </div>
        <button
          type="button"
          title="Refresh Git Status"
          onClick={() => void refreshGitStatus()}
          className="btn-tactile rounded p-1 text-[#677084] hover:bg-[#232834] hover:text-[#eceef2]"
        >
          <RefreshIcon className="h-3.5 w-3.5" />
        </button>
      </div>

      {!gitStatus?.isRepo ? (
        <div className="p-3 text-xs text-[#677084]">
          Active workspace is not a Git repository.
        </div>
      ) : (
        <>
          <form
            onSubmit={(e) => void handleCommit(e)}
            className="space-y-2 border-b border-[#262b38] p-2.5"
          >
            <textarea
              rows={2}
              value={commitMessage}
              onChange={(e) => setCommitMessage(e.target.value)}
              placeholder="Commit message..."
              className="w-full resize-none rounded-md border border-[#262b38] bg-[#111317] px-2.5 py-1.5 text-xs text-[#eceef2] outline-none placeholder:text-[#677084] focus:border-[#e8834a]"
            />
            <button
              type="submit"
              disabled={busy || stagedFiles.length === 0 || !commitMessage.trim()}
              className="btn-tactile flex w-full items-center justify-center gap-1.5 rounded-md bg-[#e8834a] px-2.5 py-1.5 text-xs font-semibold text-[#111317] tabular-nums hover:bg-[#f0945f] disabled:cursor-not-allowed disabled:opacity-35"
            >
              <CheckIcon className="h-3.5 w-3.5" />
              Commit ({stagedFiles.length})
            </button>
          </form>

          {error && (
            <div className="border-b border-[#f85149]/30 bg-[#3d2124] px-3 py-1.5 text-[11px] text-[#ffaba8]">
              {error}
            </div>
          )}

          <div className="flex-1 overflow-y-auto py-1">
            {stagedFiles.length > 0 && (
              <div className="mb-2">
                <div className="flex items-center justify-between px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#3fb950]">
                  <span className="tabular-nums">Staged ({stagedFiles.length})</span>
                  <button
                    type="button"
                    onClick={() =>
                      transport &&
                      void runGitAction(() =>
                        transport.rpc
                          .call("git.unstage", { paths: stagedFiles.map((f) => f.path) })
                          .then(() => undefined),
                      )
                    }
                    className="rounded px-1.5 py-0.5 text-[10px] text-[#9da5b4] hover:bg-[#232834] hover:text-[#eceef2]"
                  >
                    Unstage all
                  </button>
                </div>
                {stagedFiles.map((file) => (
                  <div
                    key={`staged:${file.path}`}
                    onClick={() => void openGitDiff(file.path, true)}
                    className="group flex h-7 cursor-pointer items-center justify-between px-3 text-xs text-[#eceef2] hover:bg-[#1d212b]"
                  >
                    <span className="truncate font-mono text-[11.5px]">{file.path}</span>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-semibold uppercase text-[#3fb950]">
                        {file.staged?.[0]}
                      </span>
                      <button
                        type="button"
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
                        className="hidden rounded p-0.5 text-[#9da5b4] hover:bg-[#2a3040] hover:text-[#eceef2] group-hover:block"
                      >
                        <MinusIcon className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div>
              <div className="flex items-center justify-between px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#9da5b4]">
                <span className="tabular-nums">Changes ({unstagedFiles.length})</span>
                {unstagedFiles.length > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      transport &&
                      void runGitAction(() =>
                        transport.rpc
                          .call("git.stage", { paths: unstagedFiles.map((f) => f.path) })
                          .then(() => undefined),
                      )
                    }
                    className="rounded px-1.5 py-0.5 text-[10px] text-[#9da5b4] hover:bg-[#232834] hover:text-[#eceef2]"
                  >
                    Stage all
                  </button>
                )}
              </div>
              {unstagedFiles.length === 0 && (
                <div className="px-3 py-2 text-xs text-[#677084]">Working tree clean.</div>
              )}
              {unstagedFiles.map((file) => (
                <div
                  key={`unstaged:${file.path}`}
                  onClick={() => void openGitDiff(file.path, false)}
                  className="group flex h-7 cursor-pointer items-center justify-between px-3 text-xs text-[#eceef2] hover:bg-[#1d212b]"
                >
                  <span className="truncate font-mono text-[11.5px]">{file.path}</span>
                  <div className="flex items-center gap-1">
                    <span className="text-[10px] font-semibold uppercase text-[#d29922]">
                      {file.unstaged === "untracked" ? "U" : file.unstaged?.[0]}
                    </span>
                    {file.unstaged !== "untracked" && (
                      <button
                        type="button"
                        title="Discard"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (!transport) return;
                          void runGitAction(() =>
                            transport.rpc
                              .call("git.discard", { paths: [file.path] })
                              .then(() => undefined),
                          );
                        }}
                        className="hidden rounded p-0.5 text-[#9da5b4] hover:bg-[#3d2124] hover:text-[#f85149] group-hover:block"
                      >
                        <UndoIcon className="h-3 w-3" />
                      </button>
                    )}
                    <button
                      type="button"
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
                      className="hidden rounded p-0.5 text-[#9da5b4] hover:bg-[#2a3040] hover:text-[#eceef2] group-hover:block"
                    >
                      <PlusIcon className="h-3 w-3" />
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
