import type { ReactNode, SVGProps } from "react";

export interface IconProps extends Omit<SVGProps<SVGSVGElement>, "children"> {
  /** Optional secondary dual-tone accent color (defaults to currentColor with soft opacity). */
  accentColor?: string;
}

interface IconFrameProps extends IconProps {
  viewBox?: string;
  children: ReactNode;
}

/**
 * Shared 24x24 pixel-grid SVG container for Browcode dual-tone icons.
 */
export function IconFrame({
  className = "h-4 w-4",
  viewBox = "0 0 24 24",
  children,
  accentColor: _accentColor,
  ...rest
}: IconFrameProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={viewBox}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`shrink-0 ${className}`.trim()}
      {...rest}
    >
      {children}
    </svg>
  );
}
