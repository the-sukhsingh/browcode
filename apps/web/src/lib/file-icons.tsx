import type { ReactNode } from "react";

type FileGlyphKind =
  | "ts"
  | "js"
  | "json"
  | "style"
  | "markup"
  | "markdown"
  | "shell"
  | "data"
  | "docker"
  | "lock"
  | "code"
  | "generic";

interface FileIconSpec {
  kind: FileGlyphKind;
  color: string;
}

const EXT_SPECS: Record<string, FileIconSpec> = {
  ts: { kind: "ts", color: "#58a6ff" },
  mts: { kind: "ts", color: "#58a6ff" },
  cts: { kind: "ts", color: "#58a6ff" },
  tsx: { kind: "ts", color: "#79c0ff" },
  js: { kind: "js", color: "#e3b341" },
  mjs: { kind: "js", color: "#e3b341" },
  cjs: { kind: "js", color: "#e3b341" },
  jsx: { kind: "js", color: "#f0b849" },
  json: { kind: "json", color: "#d29922" },
  jsonc: { kind: "json", color: "#d29922" },
  css: { kind: "style", color: "#d2a8ff" },
  scss: { kind: "style", color: "#ff7b72" },
  html: { kind: "markup", color: "#e8834a" },
  xml: { kind: "markup", color: "#e8834a" },
  svg: { kind: "markup", color: "#3fb950" },
  md: { kind: "markdown", color: "#a5d6ff" },
  mdx: { kind: "markdown", color: "#79c0ff" },
  py: { kind: "code", color: "#56d364" },
  rs: { kind: "code", color: "#e8834a" },
  go: { kind: "code", color: "#76e3ea" },
  yaml: { kind: "data", color: "#ff7b72" },
  yml: { kind: "data", color: "#ff7b72" },
  toml: { kind: "data", color: "#9da5b4" },
  sql: { kind: "data", color: "#d2a8ff" },
  sh: { kind: "shell", color: "#3fb950" },
  bash: { kind: "shell", color: "#3fb950" },
  ps1: { kind: "shell", color: "#58a6ff" },
  lock: { kind: "lock", color: "#677084" },
};

function renderGlyph(kind: FileGlyphKind, color: string): ReactNode {
  switch (kind) {
    case "ts":
      return (
        <>
          <path d="M5.2 8.2H8.4M6.8 8.2V12" stroke={color} strokeWidth={1.25} />
          <path
            d="M11 8.4C10 8.1 9.3 8.6 9.3 9.3C9.3 10.1 11.2 10 11.2 10.9C11.2 11.6 10.3 12 9.2 11.7"
            stroke="#eceef2"
            strokeWidth={1.15}
          />
        </>
      );
    case "js":
      return (
        <>
          <path
            d="M7.6 8.2V11.1C7.6 11.7 7.1 12 6.4 11.8"
            stroke={color}
            strokeWidth={1.25}
          />
          <path
            d="M11 8.4C10 8.1 9.3 8.6 9.3 9.3C9.3 10.1 11.2 10 11.2 10.9C11.2 11.6 10.3 12 9.2 11.7"
            stroke="#eceef2"
            strokeWidth={1.15}
          />
        </>
      );
    case "json":
      return (
        <>
          <path
            d="M6.8 7.8C6.1 7.8 5.9 8.2 5.9 8.8V9.4C5.9 9.8 5.5 10 5.2 10C5.5 10 5.9 10.2 5.9 10.6V11.2C5.9 11.8 6.1 12.2 6.8 12.2"
            stroke={color}
            strokeWidth={1.2}
          />
          <path
            d="M9.4 7.8C10.1 7.8 10.3 8.2 10.3 8.8V9.4C10.3 9.8 10.7 10 11 10C10.7 10 10.3 10.2 10.3 10.6V11.2C10.3 11.8 10.1 12.2 9.4 12.2"
            stroke="#eceef2"
            strokeOpacity={0.85}
            strokeWidth={1.2}
          />
        </>
      );
    case "style":
      return (
        <>
          <path d="M5.6 9.1H10.6M5.2 11.1H10.2" stroke={color} strokeWidth={1.15} />
          <path d="M7 7.7L6.2 12.3M9.4 7.7L8.6 12.3" stroke="#eceef2" strokeWidth={1.15} />
        </>
      );
    case "markup":
      return (
        <>
          <path d="M6.9 8.3L5.1 10L6.9 11.7" stroke={color} strokeWidth={1.25} />
          <path d="M9.3 8.3L11.1 10L9.3 11.7" stroke="#eceef2" strokeWidth={1.25} />
        </>
      );
    case "markdown":
      return (
        <>
          <path
            d="M5.2 11.8V8.3L6.8 10.1L8.4 8.3V11.8"
            stroke="#eceef2"
            strokeWidth={1.15}
          />
          <path d="M10.4 8.2V11.8M9.3 10.7L10.4 11.8L11.5 10.7" stroke={color} strokeWidth={1.15} />
        </>
      );
    case "shell":
      return (
        <>
          <path d="M5.3 8.4L7.2 10L5.3 11.6" stroke={color} strokeWidth={1.25} />
          <path d="M8.1 11.6H10.9" stroke="#eceef2" strokeWidth={1.25} />
        </>
      );
    case "data":
      return (
        <>
          <path d="M5.4 8.3H10.6" stroke={color} strokeWidth={1.25} />
          <path d="M5.4 10.2H9.2M5.4 12H10.4" stroke="#eceef2" strokeOpacity={0.8} strokeWidth={1.15} />
        </>
      );
    case "docker":
      return (
        <>
          <rect x={5.4} y={9.8} width={2.1} height={1.9} rx={0.4} fill={color} />
          <rect x={8.2} y={9.8} width={2.1} height={1.9} rx={0.4} fill="#eceef2" fillOpacity={0.85} />
          <rect x={6.8} y={7.5} width={2.1} height={1.9} rx={0.4} fill={color} fillOpacity={0.8} />
        </>
      );
    case "lock":
      return (
        <>
          <path d="M6.8 9.2V8.3C6.8 7.6 7.3 7.1 8 7.1C8.7 7.1 9.2 7.6 9.2 8.3V9.2" stroke="#eceef2" strokeWidth={1.15} />
          <rect x={5.8} y={9.2} width={4.4} height={3.1} rx={0.8} fill={color} fillOpacity={0.45} stroke={color} strokeWidth={1.1} />
        </>
      );
    case "code":
      return (
        <>
          <circle cx={6.7} cy={10} r={1.15} fill={color} />
          <path d="M9.1 8.6L10.8 10L9.1 11.4" stroke="#eceef2" strokeWidth={1.2} />
        </>
      );
    default:
      return (
        <>
          <path d="M5.4 8.7H10.6" stroke={color} strokeWidth={1.15} />
          <path d="M5.4 11H9" stroke="#eceef2" strokeOpacity={0.55} strokeWidth={1.15} />
        </>
      );
  }
}

/** Return a crisp 16x16 dual-tone SVG file icon for a filename. */
export function FileTypeBadge({ fileName }: { fileName: string }) {
  const lower = fileName.toLowerCase();
  let spec: FileIconSpec | undefined;

  if (lower === "dockerfile" || lower.startsWith("dockerfile.")) {
    spec = { kind: "docker", color: "#58a6ff" };
  } else if (lower.startsWith(".env")) {
    spec = { kind: "lock", color: "#3fb950" };
  } else if (lower === "package.json") {
    spec = { kind: "json", color: "#ff7b72" };
  } else if (lower.startsWith("tsconfig")) {
    spec = { kind: "json", color: "#79c0ff" };
  } else if (lower.includes(".")) {
    const ext = lower.split(".").pop() ?? "";
    spec = EXT_SPECS[ext];
  }

  const resolved = spec ?? { kind: "generic" as const, color: "#7d879b" };

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 16 16"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="h-4 w-4 shrink-0"
    >
      <path
        d="M3.2 2H9.6L13 5.4V13.3C13 13.8 12.6 14.2 12.1 14.2H4.1C3.6 14.2 3.2 13.8 3.2 13.3V2Z"
        fill={resolved.color}
        fillOpacity={0.14}
        stroke={resolved.color}
        strokeOpacity={0.78}
        strokeWidth={1.1}
      />
      <path
        d="M9.6 2V5.4H13L9.6 2Z"
        fill={resolved.color}
        fillOpacity={0.36}
        stroke={resolved.color}
        strokeOpacity={0.78}
        strokeWidth={1}
      />
      {renderGlyph(resolved.kind, resolved.color)}
    </svg>
  );
}
