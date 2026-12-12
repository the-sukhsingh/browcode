import { useId } from "react";

interface BrowcodeMarkProps {
  size?: number;
  /** On a blue rounded tile (the app icon). Off draws just the glyph in the current text color. */
  framed?: boolean;
  className?: string;
}

/**
 * The Browcode mark: a lowercase "b" in one even line. The bowl is a rounded
 * square, which reads as a browser window; the stem is the cursor of code.
 * Framed, it sits on the brand blue.
 */
export function BrowcodeMark({ size = 24, framed = true, className = "" }: BrowcodeMarkProps) {
  const gradientId = `bc-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const glyph = (
    <>
      <path d="M11 7v18.5" />
      <rect x="11" y="12.5" width="11.5" height="13" rx="4.5" />
    </>
  );

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={framed ? "0 0 32 32" : "5.7 5.2 22 22"}
      width={size}
      height={size}
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${className}`.trim()}
    >
      {framed ? (
        <>
          <defs>
            <linearGradient id={gradientId} x1="16" y1="0" x2="16" y2="32" gradientUnits="userSpaceOnUse">
              <stop stopColor="#4f80ff" />
              <stop offset="1" stopColor="#1f4de0" />
            </linearGradient>
          </defs>
          <rect width="32" height="32" rx="9" fill={`url(#${gradientId})`} />
          <rect x="0.5" y="0.5" width="31" height="31" rx="8.5" stroke="#fff" strokeOpacity="0.16" />
          <g stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
            {glyph}
          </g>
        </>
      ) : (
        <g stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
          {glyph}
        </g>
      )}
    </svg>
  );
}
