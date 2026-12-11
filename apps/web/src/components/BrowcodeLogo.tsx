interface BrowcodeMarkProps {
  size?: number;
  framed?: boolean;
  className?: string;
}

/**
 * Geometric Browcode monogram:
 * - Alabaster `#eceef2` browser spine and upper canopy
 * - Signal Copper `#e8834a` lower code core separated by crisp negative space
 */
export function BrowcodeMark({
  size = 24,
  framed = true,
  className = "",
}: BrowcodeMarkProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={framed ? "0 0 32 32" : "5.3 5 22 22"}
      width={size}
      height={size}
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${className}`.trim()}
    >
      {framed && (
        <>
          <rect
            x="1"
            y="1"
            width="30"
            height="30"
            rx="8"
            fill="#181c24"
            stroke="#2d3444"
            strokeWidth="1.2"
          />
          <path
            d="M 8.5 1.8 H 23.5"
            stroke="#eceef2"
            strokeOpacity="0.14"
            strokeWidth="0.8"
            strokeLinecap="round"
          />
        </>
      )}
      <path
        d="M 8.2 8 Q 8.2 6.4 9.8 6.4 H 17.8 A 4.6 4.6 0 0 1 22.06 12.72 L 19.28 11.6 A 1.6 1.6 0 0 0 17.8 9.4 H 11.4 V 25.6 H 9.8 Q 8.2 25.6 8.2 24 Z"
        fill="#eceef2"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M 13 14.4 H 18.8 A 5.6 5.6 0 0 1 18.8 25.6 H 13 V 22.6 H 18.8 A 2.6 2.6 0 0 0 18.8 17.4 H 13 Z"
        fill="#e8834a"
      />
    </svg>
  );
}
