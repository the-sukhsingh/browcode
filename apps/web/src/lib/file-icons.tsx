interface FileBadgeSpec {
  label: string;
  colorClass: string;
}

const EXT_BADGES: Record<string, FileBadgeSpec> = {
  ts: { label: "TS", colorClass: "text-sky-400" },
  mts: { label: "TS", colorClass: "text-sky-400" },
  cts: { label: "TS", colorClass: "text-sky-400" },
  tsx: { label: "TX", colorClass: "text-cyan-300" },
  js: { label: "JS", colorClass: "text-amber-300" },
  mjs: { label: "JS", colorClass: "text-amber-300" },
  cjs: { label: "JS", colorClass: "text-amber-300" },
  jsx: { label: "JX", colorClass: "text-amber-400" },
  json: { label: "{}", colorClass: "text-yellow-300/90" },
  jsonc: { label: "{}", colorClass: "text-yellow-300/90" },
  css: { label: "#", colorClass: "text-violet-400" },
  scss: { label: "#", colorClass: "text-pink-400" },
  html: { label: "<>", colorClass: "text-orange-400" },
  svg: { label: "SV", colorClass: "text-emerald-400" },
  md: { label: "MD", colorClass: "text-indigo-300" },
  mdx: { label: "MX", colorClass: "text-indigo-300" },
  py: { label: "PY", colorClass: "text-emerald-300" },
  rs: { label: "RS", colorClass: "text-orange-400" },
  go: { label: "GO", colorClass: "text-cyan-400" },
  yaml: { label: "YM", colorClass: "text-rose-300" },
  yml: { label: "YM", colorClass: "text-rose-300" },
  toml: { label: "TM", colorClass: "text-zinc-300" },
  sh: { label: "$_", colorClass: "text-emerald-400" },
  bash: { label: "$_", colorClass: "text-emerald-400" },
  ps1: { label: "PS", colorClass: "text-sky-300" },
  sql: { label: "DB", colorClass: "text-violet-300" },
  lock: { label: "LK", colorClass: "text-zinc-500" },
};

/** Return a crisp 2-char monospace semantic badge and tint for a filename. */
export function FileTypeBadge({ fileName }: { fileName: string }) {
  const lower = fileName.toLowerCase();
  let spec: FileBadgeSpec | undefined;

  if (lower === "dockerfile" || lower.startsWith("dockerfile.")) {
    spec = { label: "DK", colorClass: "text-sky-400" };
  } else if (lower.startsWith(".env")) {
    spec = { label: "EV", colorClass: "text-emerald-400" };
  } else if (lower === "package.json") {
    spec = { label: "PK", colorClass: "text-rose-300" };
  } else if (lower.startsWith("tsconfig")) {
    spec = { label: "TC", colorClass: "text-sky-300" };
  } else if (lower.includes(".")) {
    const ext = lower.split(".").pop() ?? "";
    spec = EXT_BADGES[ext];
  }

  const resolved = spec ?? { label: "··", colorClass: "text-slate-500" };

  return (
    <span
      aria-hidden="true"
      className={`inline-flex w-4 shrink-0 select-none items-center justify-center font-mono text-[9.5px] font-bold tracking-tighter ${resolved.colorClass}`}
    >
      {resolved.label}
    </span>
  );
}
