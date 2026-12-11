interface FileBadgeSpec {
  label: string;
  colorClass: string;
}

const EXT_BADGES: Record<string, FileBadgeSpec> = {
  ts: { label: "TS", colorClass: "text-[#58a6ff]" },
  mts: { label: "TS", colorClass: "text-[#58a6ff]" },
  cts: { label: "TS", colorClass: "text-[#58a6ff]" },
  tsx: { label: "TX", colorClass: "text-[#79c0ff]" },
  js: { label: "JS", colorClass: "text-[#e3b341]" },
  mjs: { label: "JS", colorClass: "text-[#e3b341]" },
  cjs: { label: "JS", colorClass: "text-[#e3b341]" },
  jsx: { label: "JX", colorClass: "text-[#e3b341]" },
  json: { label: "{}", colorClass: "text-[#d29922]" },
  jsonc: { label: "{}", colorClass: "text-[#d29922]" },
  css: { label: "#", colorClass: "text-[#d2a8ff]" },
  scss: { label: "#", colorClass: "text-[#ff7b72]" },
  html: { label: "<>", colorClass: "text-[#e8834a]" },
  svg: { label: "SV", colorClass: "text-[#3fb950]" },
  md: { label: "MD", colorClass: "text-[#a5d6ff]" },
  mdx: { label: "MX", colorClass: "text-[#a5d6ff]" },
  py: { label: "PY", colorClass: "text-[#56d364]" },
  rs: { label: "RS", colorClass: "text-[#e8834a]" },
  go: { label: "GO", colorClass: "text-[#76e3ea]" },
  yaml: { label: "YM", colorClass: "text-[#ff7b72]" },
  yml: { label: "YM", colorClass: "text-[#ff7b72]" },
  toml: { label: "TM", colorClass: "text-[#9da5b4]" },
  sh: { label: "$_", colorClass: "text-[#3fb950]" },
  bash: { label: "$_", colorClass: "text-[#3fb950]" },
  ps1: { label: "PS", colorClass: "text-[#58a6ff]" },
  sql: { label: "DB", colorClass: "text-[#d2a8ff]" },
  lock: { label: "LK", colorClass: "text-[#677084]" },
};

/** Return a crisp 2-char monospace semantic badge and tint for a filename. */
export function FileTypeBadge({ fileName }: { fileName: string }) {
  const lower = fileName.toLowerCase();
  let spec: FileBadgeSpec | undefined;

  if (lower === "dockerfile" || lower.startsWith("dockerfile.")) {
    spec = { label: "DK", colorClass: "text-[#58a6ff]" };
  } else if (lower.startsWith(".env")) {
    spec = { label: "EV", colorClass: "text-[#3fb950]" };
  } else if (lower === "package.json") {
    spec = { label: "PK", colorClass: "text-[#ff7b72]" };
  } else if (lower.startsWith("tsconfig")) {
    spec = { label: "TC", colorClass: "text-[#79c0ff]" };
  } else if (lower.includes(".")) {
    const ext = lower.split(".").pop() ?? "";
    spec = EXT_BADGES[ext];
  }

  const resolved = spec ?? { label: "--", colorClass: "text-[#677084]" };

  return (
    <span
      aria-hidden="true"
      className={`inline-flex w-4 shrink-0 select-none items-center justify-center font-mono text-[9.5px] font-bold tracking-tighter ${resolved.colorClass}`}
    >
      {resolved.label}
    </span>
  );
}
