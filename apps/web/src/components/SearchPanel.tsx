import type { FsGrepMatch } from "@browcode/protocol";
import { useMemo, useState } from "react";
import { FileTypeBadge } from "../lib/file-icons.js";
import { baseName } from "../lib/language.js";
import { useBrowcodeStore } from "../stores/browcode-store.js";
import { CaseSensitiveIcon, RegexIcon, SearchIcon } from "./icons/index.js";

export function SearchPanel() {
  const transport = useBrowcodeStore((s) => s.transport);
  const openFile = useBrowcodeStore((s) => s.openFile);

  const [query, setQuery] = useState("");
  const [includeGlob, setIncludeGlob] = useState("");
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [regex, setRegex] = useState(false);
  const [matches, setMatches] = useState<FsGrepMatch[]>([]);
  const [truncated, setTruncated] = useState(false);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runSearch = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!transport || !query.trim()) return;
    setSearching(true);
    setError(null);
    try {
      const res = await transport.rpc.call("fs.grep", {
        query: query.trim(),
        caseSensitive,
        regex,
        includeGlob: includeGlob.trim() || undefined,
        maxResults: 250,
      });
      setMatches(res.matches);
      setTruncated(res.truncated);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setSearching(false);
    }
  };

  const grouped = useMemo(() => {
    const map = new Map<string, FsGrepMatch[]>();
    for (const m of matches) {
      const list = map.get(m.path) ?? [];
      list.push(m);
      map.set(m.path, list);
    }
    return Array.from(map.entries());
  }, [matches]);

  return (
    <div className="flex h-full flex-col bg-[#171a21]">
      <div className="flex h-9 shrink-0 select-none items-center border-b border-[#262b38] px-3 text-[11px] font-semibold uppercase tracking-wider text-[#9da5b4]">
        Search
      </div>

      <form
        onSubmit={(e) => void runSearch(e)}
        className="space-y-1.5 border-b border-[#262b38] p-2.5"
      >
        <div className="flex items-center gap-1 rounded-md border border-[#262b38] bg-[#111317] px-2 py-1 focus-within:border-[#e8834a]">
          <SearchIcon className="h-3.5 w-3.5 shrink-0 text-[#677084]" accentColor="#e8834a" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search workspace..."
            className="w-full bg-transparent text-xs text-[#eceef2] outline-none placeholder:text-[#677084]"
          />
          <button
            type="button"
            title="Match Case"
            onClick={() => setCaseSensitive((v) => !v)}
            className={`btn-tactile rounded p-0.5 ${
              caseSensitive
                ? "bg-[#e8834a]/20 text-[#eceef2]"
                : "text-[#677084] hover:text-[#eceef2]"
            }`}
          >
            <CaseSensitiveIcon
              className="h-3.5 w-3.5"
              accentColor={caseSensitive ? "#e8834a" : undefined}
            />
          </button>
          <button
            type="button"
            title="Use Regular Expression"
            onClick={() => setRegex((v) => !v)}
            className={`btn-tactile rounded p-0.5 ${
              regex ? "bg-[#e8834a]/20 text-[#eceef2]" : "text-[#677084] hover:text-[#eceef2]"
            }`}
          >
            <RegexIcon
              className="h-3.5 w-3.5"
              accentColor={regex ? "#e8834a" : undefined}
            />
          </button>
        </div>

        <input
          value={includeGlob}
          onChange={(e) => setIncludeGlob(e.target.value)}
          placeholder="Include glob (e.g. *.ts)"
          className="w-full rounded-md border border-[#262b38] bg-[#111317] px-2 py-1 text-[11px] text-[#eceef2] outline-none placeholder:text-[#677084] focus:border-[#e8834a]"
        />
      </form>

      {error && (
        <div className="border-b border-[#f85149]/30 bg-[#3d2124] px-3 py-1.5 text-[11px] text-[#ffaba8]">
          {error}
        </div>
      )}

      <div className="flex-1 overflow-y-auto py-1">
        {searching && (
          <div className="select-none px-3 py-2 text-xs text-[#677084]">Searching...</div>
        )}
        {!searching && matches.length === 0 && query.trim() && (
          <div className="select-none px-3 py-2 text-xs text-[#677084]">No results found.</div>
        )}
        {truncated && (
          <div className="select-none px-3 py-1 text-[11px] text-[#d29922]">
            Showing first {matches.length} matches.
          </div>
        )}
        {grouped.map(([filePath, items]) => (
          <div key={filePath} className="mb-1">
            <div className="flex select-none items-center justify-between px-3 py-1 text-[11px] font-medium text-[#eceef2]">
              <span className="flex min-w-0 items-center gap-1.5">
                <FileTypeBadge fileName={baseName(filePath)} />
                <span className="truncate">{filePath}</span>
              </span>
              <span className="ml-2 rounded bg-[#232834] px-1.5 font-mono text-[10px] tabular-nums text-[#9da5b4]">
                {items.length}
              </span>
            </div>
            {items.map((m, idx) => (
              <button
                key={`${filePath}:${m.line}:${m.column}:${idx}`}
                type="button"
                onClick={() => void openFile(filePath, { line: m.line, column: m.column })}
                className="flex w-full select-none items-baseline gap-2 px-4 py-0.5 text-left text-[11px] text-[#9da5b4] hover:bg-[#1d212b] hover:text-[#eceef2]"
              >
                <span className="shrink-0 font-mono text-[10px] tabular-nums text-[#e8834a]">
                  {m.line}
                </span>
                <span className="truncate font-mono">{m.lineText.trim()}</span>
              </button>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
