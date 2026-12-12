import type { CSSProperties, ReactNode } from "react";

/**
 * The Block logo: a b cut out of one solid block, sharp corners, no colour. The icon is a
 * self-contained 32-unit mark, so it works as a favicon. The wordmark typeface is still open,
 * so the review page sets the name in each candidate below.
 */

export type Ground = "light" | "dark";

/** Colours of the logo, as tokens. The edge keeps the black tile visible on a dark background. */
export const BLOCK_TOKENS = {
  "--block-ink": "#0a0a0a",
  "--block-paper": "#ffffff",
  "--block-edge": "#2c2c30",
} as CSSProperties;

const BLOCK_B = "M7 4h6v9h12v15H7Zm5.5 13.5v6h7v-6Z";

export function BlockIcon({ size }: { size: number }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width={size} height={size} fill="none" aria-hidden="true" className="shrink-0">
      <rect x="0.5" y="0.5" width="31" height="31" rx="3.5" fill="var(--block-ink)" stroke="var(--block-edge)" />
      <g transform="translate(16 16) scale(0.74) translate(-16 -16)">
        <path fillRule="evenodd" d={BLOCK_B} fill="var(--block-paper)" />
      </g>
    </svg>
  );
}

export interface WordmarkFace {
  id: number;
  name: string;
  /** CSS font-family value. */
  family: string;
  weight: number;
  /** Where the face comes from, for the licence. */
  source: "Google Fonts" | "Fontshare";
  /** Why it suits the block, in one line. */
  why: string;
}

/** The current face, kept for comparison. */
export const CURRENT_FACE: WordmarkFace = {
  id: 0,
  name: "Antonio",
  family: "'Antonio', sans-serif",
  weight: 700,
  source: "Google Fonts",
  why: "The current face. Condensed, so the name reads narrow and tall beside a square mark.",
};

export const WORDMARK_FACES: WordmarkFace[] = [
  {
    id: 1,
    name: "Clash Grotesk",
    family: "'Clash Grotesk', sans-serif",
    weight: 600,
    source: "Fontshare",
    why: "A sharp grotesk with flat terminals. The closest match to the block's straight cuts.",
  },
  {
    id: 2,
    name: "Technor",
    family: "'Technor', sans-serif",
    weight: 700,
    source: "Fontshare",
    why: "Squared bowls and corners. The letters repeat the shape of the mark.",
  },
  {
    id: 3,
    name: "Satoshi",
    family: "'Satoshi', sans-serif",
    weight: 700,
    source: "Fontshare",
    why: "A quiet geometric sans. The name steps back and the mark carries the logo.",
  },
  {
    id: 4,
    name: "Supreme",
    family: "'Supreme', sans-serif",
    weight: 700,
    source: "Fontshare",
    why: "A geometric sans with tight joins. Heavier at 700, so it holds its own next to the solid mark.",
  },
  {
    id: 5,
    name: "Michroma",
    family: "'Michroma', sans-serif",
    weight: 400,
    source: "Google Fonts",
    why: "Wide and technical. The name sits low and long beside the square mark.",
  },
];

export function Wordmark({ face, size, ground }: { face: WordmarkFace; size: number; ground: Ground }) {
  return (
    <span
      style={{
        fontFamily: face.family,
        fontWeight: face.weight,
        fontSize: size,
        lineHeight: 1,
        color: ground === "light" ? "var(--block-ink)" : "var(--block-paper)",
      }}
    >
      browcode
    </span>
  );
}
