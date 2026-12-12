import type { ReactNode } from "react";

/**
 * Logo candidates for Browcode. Each is a flat 32-unit mark: solid colors, no gradients,
 * no highlights, one idea. They stay legible at 16px.
 */

const INK = "#111318";
const BLUE = "#2f5bff";

function Svg({ size, children }: { size: number; children: ReactNode }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width={size} height={size} fill="none" aria-hidden="true" className="shrink-0">
      {children}
    </svg>
  );
}

// The thin edge keeps the dark tile visible on a dark background.
const InkTile = () => <rect x="0.5" y="0.5" width="31" height="31" rx="8.5" fill={INK} stroke="#2a2e37" />;
const WhiteTile = () => <rect x="0.5" y="0.5" width="31" height="31" rx="8.5" fill="#fff" stroke="#dfe2e8" />;

/** 1. Cursor: a terminal block cursor with a lowercase b in it. */
function CursorMark({ size }: { size: number }) {
  return (
    <Svg size={size}>
      <rect x="7.5" y="2.5" width="17" height="27" rx="3" fill={BLUE} />
      <g stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12.2 8.5v15" />
        <circle cx="16.2" cy="19" r="4.3" />
      </g>
    </Svg>
  );
}

/** 2. bc: the b and the c of Browcode, joined where the two bowls meet. */
function InitialsMark({ size }: { size: number }) {
  return (
    <Svg size={size}>
      <InkTile />
      <g stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M7.9 7.5V24" />
        <circle cx="12.3" cy="19.6" r="4.4" />
        <path d="M24.2 16.5A4.4 4.4 0 1 0 24.2 22.7" />
      </g>
    </Svg>
  );
}

/** 3. Brackets: square brackets around a dot. Code, with the cursor in it. */
function BracketsMark({ size }: { size: number }) {
  return (
    <Svg size={size}>
      <WhiteTile />
      <g stroke={INK} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 8H8.5v16H12" />
        <path d="M20 8h3.5v16H20" />
      </g>
      <circle cx="16" cy="16" r="2.3" fill={BLUE} />
    </Svg>
  );
}

// A lowercase b in a 5 by 7 terminal bitmap font. X is a filled cell.
const PIXEL_B = ["X....", "X....", "XXXX.", "X...X", "X...X", "X...X", "XXXX."];

/** 4. Pixel b: the bitmap b, with a blue cell where the cursor waits. */
function PixelMark({ size }: { size: number }) {
  const cell = 3;
  const pitch = 3.4;
  const x0 = 7.8;
  const y0 = 4.4;
  const cells: ReactNode[] = [];
  PIXEL_B.forEach((row, r) => {
    [...row].forEach((c, col) => {
      if (c !== "X") return;
      cells.push(<rect key={`${r}-${col}`} x={x0 + col * pitch} y={y0 + r * pitch} width={cell} height={cell} rx="0.5" fill="#fff" />);
    });
  });
  return (
    <Svg size={size}>
      <InkTile />
      {cells}
      <rect x={x0 + 4 * pitch} y={y0 + 6 * pitch} width={cell} height={cell} rx="0.5" fill="#5b8cff" />
    </Svg>
  );
}

/** 5. Full stop: a heavy lowercase b with a blue period. */
function PeriodMark({ size }: { size: number }) {
  return (
    <Svg size={size}>
      <WhiteTile />
      <g transform="translate(-2.3 0.5)">
        <g stroke={INK} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M11.5 6.5v19" />
          <circle cx="16.2" cy="19.2" r="5.2" />
        </g>
        <rect x="23.6" y="22.6" width="3.4" height="3.4" rx="0.8" fill={BLUE} />
      </g>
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
  { id: 1, name: "Cursor", idea: "A terminal block cursor with a lowercase b in it. Flat blue.", Mark: CursorMark },
  { id: 2, name: "bc", idea: "The b and the c of Browcode, joined where the two bowls meet. White on near-black.", Mark: InitialsMark },
  { id: 3, name: "Brackets", idea: "Square brackets around a dot: code, with the cursor in it. Ink on white.", Mark: BracketsMark },
  { id: 4, name: "Pixel b", idea: "A lowercase b in a 5 by 7 terminal bitmap font, with a blue cell where the cursor waits.", Mark: PixelMark },
  { id: 5, name: "Full stop", idea: "A heavy lowercase b with a blue period. Ink on white.", Mark: PeriodMark },
];
