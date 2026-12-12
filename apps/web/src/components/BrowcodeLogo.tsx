interface BrowcodeMarkProps {
  size?: number;
  /** On the black tile (the app icon). Off draws just the cut b in the current text colour. */
  framed?: boolean;
  className?: string;
}

/** A lowercase b cut out of one solid block: a stem and a bowl with a square counter. */
const BLOCK_B = "M7 4h6v9h12v15H7Zm5.5 13.5v6h7v-6Z";

/**
 * The Browcode mark. Framed, the cut b sits on a black tile with a faint edge, so it stays
 * visible on a dark background. Colours come from the `--brand-*` tokens in `index.css`.
 */
export function BrowcodeMark({ size = 24, framed = true, className = "" }: BrowcodeMarkProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={framed ? "0 0 32 32" : "6 3 20 26"}
      width={framed ? size : (size * 20) / 26}
      height={size}
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${className}`.trim()}
    >
      {framed ? (
        <>
          <rect x="0.5" y="0.5" width="31" height="31" rx="3.5" fill="var(--brand-ink)" stroke="var(--brand-edge)" />
          <g transform="translate(16 16) scale(0.74) translate(-16 -16)">
            <path fillRule="evenodd" d={BLOCK_B} fill="var(--brand-paper)" />
          </g>
        </>
      ) : (
        <path fillRule="evenodd" d={BLOCK_B} fill="currentColor" />
      )}
    </svg>
  );
}

/** The name, set in Clash Grotesk 600 and lowercase to match the mark's lowercase b. */
export function BrowcodeWordmark({ className = "" }: { className?: string }) {
  return <span className={`font-wordmark font-semibold leading-none ${className}`.trim()}>browcode</span>;
}
