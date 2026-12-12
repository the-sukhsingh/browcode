import { useId, type ReactNode } from "react";

/** Logo candidates for Browcode. Each one is a 32-unit square mark that scales cleanly down to 16px. */

function useSafeId() {
  return `lg${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
}

function Svg({ size, children }: { size: number; children: ReactNode }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width={size} height={size} fill="none" aria-hidden="true" className="shrink-0">
      {children}
    </svg>
  );
}

/** A rounded tile with a vertical gradient and a hairline highlight around the edge. */
function Tile({ from, to, rim = 0.16, children, size }: { from: string; to: string; rim?: number; children: ReactNode; size: number }) {
  const id = useSafeId();
  return (
    <Svg size={size}>
      <defs>
        <linearGradient id={id} x1="16" y1="0" x2="16" y2="32" gradientUnits="userSpaceOnUse">
          <stop stopColor={from} />
          <stop offset="1" stopColor={to} />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="9" fill={`url(#${id})`} />
      <rect x="0.5" y="0.5" width="31" height="31" rx="8.5" stroke="#fff" strokeOpacity={rim} />
      {children}
    </Svg>
  );
}

/** 1. Prompt: a chevron and a blinking-cursor bar on graphite. The agent as a command line. */
function PromptMark({ size }: { size: number }) {
  return (
    <Tile from="#1d2129" to="#0d0f13" rim={0.12} size={size}>
      <g strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="m10.25 10.5 6 5.5-6 5.5" stroke="#fff" />
        <path d="M18.75 22h4.5" stroke="#5b8cff" />
      </g>
    </Tile>
  );
}

/** 2. Monogram: a solid geometric B with two counters, on a blue to indigo tile. */
function MonogramMark({ size }: { size: number }) {
  return (
    <Tile from="#5b8cff" to="#3d44e8" size={size}>
      <path
        fill="#fff"
        fillRule="evenodd"
        d="M10 6h6.5a4.5 4.5 0 0 1 0 9 5.5 5.5 0 0 1 0 11H10Zm3.5 3.2v2.6h2.9a1.3 1.3 0 0 0 0-2.6Zm0 8.6v5.4h3.2a2.7 2.7 0 0 0 0-5.4Z"
      />
    </Tile>
  );
}

/** 3. Window: a browser window holding a prompt, on a light tile. The most literal reading of the name. */
function WindowMark({ size }: { size: number }) {
  return (
    <Svg size={size}>
      <rect x="0.5" y="0.5" width="31" height="31" rx="8.5" fill="#fff" stroke="#e1e4ea" />
      <g stroke="#2f5bff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="7" y="8" width="18" height="16" rx="4" />
        <path d="M7 13.25h18" />
        <path d="m11.75 17.5 2.25 1.75-2.25 1.75M16.5 21h3.25" strokeWidth="1.8" />
      </g>
    </Svg>
  );
}

/** 4. Spark: a four-point star, the sign for an AI agent, on violet. */
function SparkMark({ size }: { size: number }) {
  return (
    <Tile from="#8b6cff" to="#4b3fe0" size={size}>
      <path
        fill="#fff"
        d="M15 6.5c.7 5.6 3.4 8.3 9 9-5.6.7-8.3 3.4-9 9-.7-5.6-3.4-8.3-9-9 5.6-.7 8.3-3.4 9-9Z"
      />
      <path fill="#fff" fillOpacity="0.75" d="M24.5 5c.25 1.9 1.1 2.75 3 3-1.9.25-2.75 1.1-3 3-.25-1.9-1.1-2.75-3-3 1.9-.25 2.75-1.1 3-3Z" />
    </Tile>
  );
}

/** 5. Layers: two offset rounded squares and a chevron. No tile, so it sits on any background. */
function LayersMark({ size }: { size: number }) {
  const id = useSafeId();
  return (
    <Svg size={size}>
      <defs>
        <linearGradient id={id} x1="16" y1="8" x2="16" y2="30" gradientUnits="userSpaceOnUse">
          <stop stopColor="#5b8cff" />
          <stop offset="1" stopColor="#2f5bff" />
        </linearGradient>
      </defs>
      <rect x="3.5" y="3.5" width="18" height="18" rx="6" stroke="#5b8cff" strokeOpacity="0.55" strokeWidth="2" />
      <rect x="10" y="10" width="19" height="19" rx="6.5" fill={`url(#${id})`} />
      <path d="m16.5 16.5 3.75 3.5-3.75 3.5" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export interface LogoOption {
  id: number;
  name: string;
  idea: string;
  Mark: (props: { size: number }) => ReactNode;
}

export const LOGO_OPTIONS: LogoOption[] = [
  { id: 1, name: "Prompt", idea: "A chevron and cursor on graphite. The agent as a command line. Dark, calm, developer-first.", Mark: PromptMark },
  { id: 2, name: "Monogram", idea: "A solid geometric B on a blue to indigo tile. The most direct and easiest to recognize.", Mark: MonogramMark },
  { id: 3, name: "Window", idea: "A browser window holding a prompt, on a light tile. The most literal reading of the name.", Mark: WindowMark },
  { id: 4, name: "Spark", idea: "A four-point spark on violet. Says AI agent at a glance, and is the most distinct from other dev tools.", Mark: SparkMark },
  { id: 5, name: "Layers", idea: "Two offset squares and a chevron, with no tile. Reads as browser plus code and sits on any background.", Mark: LayersMark },
];
