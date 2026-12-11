import type { FsGrepMatch } from "@browcode/protocol";
import { CaseSensitive, Regex, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { useBrowcodeStore } from "../stores/browcode-store.js";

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
    <div className="flex h-full flex-col bg-[#0d0d10]">
      <div className="flex h-9 shrink-0 select-none items-center border-b border-white/[0.06] px-3 text-[11px] font-medium tracking-wide text-zinc-400">
        Search
      </div>

      <form
        onSubmit={(e) => void runSearch(e)}
        className="space-y-1.5 border-b border-white/[0.06] p-2.5"
      >
        <div className="flex items-center gap-1 rounded-md border border-white/[0.08] bg-[#09090b] px-2 py-1 focus-within:border-white/25">
          <Search className="h-3.5 w-3.5 shrink-0 text-zinc-500" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search workspace..."
            className="w-full bg-transparent text-xs text-zinc-100 outline-none placeholder:text-zinc-600"
          />
          <button
            type="button"
            title="Match Case"
            onClick={() => setCaseSensitive((v) => !v)}
            className={`btn-tactile rounded p-0.5 ${
              caseSensitive
                ? "bg-white/15 text-zinc-100"
                : "text-zinc-500 hover:text-zinc-300"
            }`}
          >
            <CaseSensitive className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            title="Use Regular Expression"
            onClick={() => setRegex((v) => !v)}
            className={`btn-tactile rounded p-0.5 ${
              regex ? "bg-white/15 text-zinc-100" : "text-zinc-500 hover:text-zinc-300"
            }`}
          >
            <Regex className="h-3.5 w-3.5" />
          </button>
        </div>

        <input
          value={includeGlob}
          onChange={(e) => setIncludeGlob(e.target.value)}
          placeholder="Include glob (e.g. *.ts)"
          className="w-full rounded-md border border-white/[0.08] bg-[#09090b] px-2 py-1 text-[11px] text-zinc-200 outline-none placeholder:text-zinc-600 focus:border-white/25"
        />
      </form>

      {error && (
        <div className="border-b border-rose-500/20 bg-rose-500/10 px-3 py-1.5 text-[11px] text-rose-300">
          {error}
        </div>
      )}

      <div className="flex-1 overflow-y-auto py-1">
        {searching && (
          <div className="select-none px-3 py-2 text-xs text-zinc-500">Searching...</div>
        )}
        {!searching && matches.length === 0 && query.trim() && (
          <div className="select-none px-3 py-2 text-xs text-zinc-500">No results found.</div>
        )}
        {truncated && (
          <div className="select-none px-3 py-1 text-[11px] text-amber-400">
            Showing first {matches.length} matches.
          </div>
        )}
        {grouped.map(([filePath, items]) => (
          <div key={filePath} className="mb-1">
            <div className="flex select-none items-center justify-between px-3 py-1 text-[11px] font-medium text-zinc-300">
              <span className="truncate">{filePath}</span>
              <span className="ml-2 rounded bg-white/[0.06] px-1.5 text-[10px] text-zinc-400">
                {items.length}
              </span>
            </div>
            {items.map((m, idx) => (
              <button
                key={`${filePath}:${m.line}:${m.column}:${idx}`}
                type="button"
                onClick={() => void openFile(filePath, { line: m.line, column: m.column })}
                className="flex w-full select-none items-baseline gap-2 px-4 py-0.5 text-left text-[11px] text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-100"
              >
                <span className="shrink-0 font-mono text-[10px] text-zinc-600">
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
