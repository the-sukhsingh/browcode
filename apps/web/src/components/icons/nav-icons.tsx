import { IconFrame, type IconProps } from "./icon-base.js";

export function ChevronRightIcon(props: IconProps) {
  return (
    <IconFrame {...props}>
      <path
        d="M9.5 6.5L15 12L9.5 17.5"
        fill="currentColor"
        fillOpacity={0.14}
        stroke="currentColor"
        strokeWidth={1.8}
      />
      <path
        d="M6.5 9L9.5 12L6.5 15"
        stroke={props.accentColor ?? "currentColor"}
        strokeOpacity={props.accentColor ? 0.9 : 0.35}
        strokeWidth={1.5}
      />
    </IconFrame>
  );
}

export function ChevronDownIcon(props: IconProps) {
  return (
    <IconFrame {...props}>
      <path
        d="M6.5 9.5L12 15L17.5 9.5"
        fill="currentColor"
        fillOpacity={0.14}
        stroke="currentColor"
        strokeWidth={1.8}
      />
      <path
        d="M9 6.5L12 9.5L15 6.5"
        stroke={props.accentColor ?? "currentColor"}
        strokeOpacity={props.accentColor ? 0.9 : 0.35}
        strokeWidth={1.5}
      />
    </IconFrame>
  );
}

export function ArrowRightIcon(props: IconProps) {
  return (
    <IconFrame {...props}>
      <path
        d="M4.5 12H18.5"
        stroke="currentColor"
        strokeOpacity={0.55}
        strokeWidth={1.75}
      />
      <path
        d="M13 6.5L19 12L13 17.5V6.5Z"
        fill={props.accentColor ?? "currentColor"}
        fillOpacity={0.22}
        stroke="currentColor"
        strokeWidth={1.75}
      />
    </IconFrame>
  );
}

export function PlusIcon(props: IconProps) {
  return (
    <IconFrame {...props}>
      <circle
        cx={12}
        cy={12}
        r={8.5}
        fill="currentColor"
        fillOpacity={0.1}
        stroke="currentColor"
        strokeOpacity={0.28}
        strokeWidth={1.3}
      />
      <path
        d="M12 8V16M8 12H16"
        stroke={props.accentColor ?? "currentColor"}
        strokeWidth={1.8}
      />
    </IconFrame>
  );
}

export function MinusIcon(props: IconProps) {
  return (
    <IconFrame {...props}>
      <circle
        cx={12}
        cy={12}
        r={8.5}
        fill="currentColor"
        fillOpacity={0.1}
        stroke="currentColor"
        strokeOpacity={0.28}
        strokeWidth={1.3}
      />
      <path
        d="M8 12H16"
        stroke={props.accentColor ?? "currentColor"}
        strokeWidth={1.8}
      />
    </IconFrame>
  );
}

export function CheckIcon(props: IconProps) {
  return (
    <IconFrame {...props}>
      <circle
        cx={12}
        cy={12}
        r={8.5}
        fill={props.accentColor ?? "currentColor"}
        fillOpacity={0.16}
        stroke="currentColor"
        strokeOpacity={0.32}
        strokeWidth={1.3}
      />
      <path
        d="M8 12.4L10.8 15.2L16.4 9.2"
        stroke={props.accentColor ?? "currentColor"}
        strokeWidth={1.9}
      />
    </IconFrame>
  );
}

export function CloseIcon(props: IconProps) {
  return (
    <IconFrame {...props}>
      <path
        d="M7 7L17 17"
        stroke="currentColor"
        strokeOpacity={0.5}
        strokeWidth={1.8}
      />
      <path
        d="M17 7L7 17"
        stroke="currentColor"
        strokeWidth={1.8}
      />
    </IconFrame>
  );
}

export function StopIcon(props: IconProps) {
  return (
    <IconFrame {...props}>
      <rect
        x={4.5}
        y={4.5}
        width={15}
        height={15}
        rx={4}
        fill="currentColor"
        fillOpacity={0.16}
        stroke="currentColor"
        strokeOpacity={0.45}
        strokeWidth={1.5}
      />
      <rect
        x={8.5}
        y={8.5}
        width={7}
        height={7}
        rx={1.5}
        fill={props.accentColor ?? "currentColor"}
      />
    </IconFrame>
  );
}

export function UndoIcon(props: IconProps) {
  return (
    <IconFrame {...props}>
      <path
        d="M9.5 19H14.5C17.5 19 19.5 17 19.5 14C19.5 11 17.5 9 14.5 9H6"
        stroke="currentColor"
        strokeOpacity={0.55}
        strokeWidth={1.7}
      />
      <path
        d="M9.5 5L5 9L9.5 13V5Z"
        fill={props.accentColor ?? "currentColor"}
        fillOpacity={0.22}
        stroke="currentColor"
        strokeWidth={1.7}
      />
    </IconFrame>
  );
}

export function RefreshIcon(props: IconProps) {
  return (
    <IconFrame {...props}>
      <circle
        cx={12}
        cy={12}
        r={6.5}
        fill="currentColor"
        fillOpacity={0.08}
      />
      <path
        d="M19.2 10.2A7.5 7.5 0 0 0 6.5 7.2L5 8.8M4.8 13.8A7.5 7.5 0 0 0 17.5 16.8L19 15.2"
        stroke="currentColor"
        strokeOpacity={0.75}
        strokeWidth={1.65}
      />
      <path
        d="M19.5 5.5V10.5H14.5"
        stroke={props.accentColor ?? "currentColor"}
        strokeWidth={1.75}
      />
      <path
        d="M4.5 18.5V13.5H9.5"
        stroke="currentColor"
        strokeWidth={1.75}
      />
    </IconFrame>
  );
}

export function PanelLeftIcon(props: IconProps) {
  return (
    <IconFrame {...props}>
      <rect
        x={3}
        y={4}
        width={18}
        height={16}
        rx={2.5}
        fill="currentColor"
        fillOpacity={0.08}
        stroke="currentColor"
        strokeWidth={1.65}
      />
      <path
        d="M5.5 4H9.5V20H5.5C4.1 20 3 18.9 3 17.5V6.5C3 5.1 4.1 4 5.5 4Z"
        fill={props.accentColor ?? "currentColor"}
        fillOpacity={0.28}
        stroke="currentColor"
        strokeWidth={1.65}
      />
    </IconFrame>
  );
}

export function LogOutIcon(props: IconProps) {
  return (
    <IconFrame {...props}>
      <path
        d="M10 4.5H6C4.9 4.5 4 5.4 4 6.5V17.5C4 18.6 4.9 19.5 6 19.5H10"
        fill="currentColor"
        fillOpacity={0.12}
        stroke="currentColor"
        strokeOpacity={0.65}
        strokeWidth={1.65}
      />
      <path
        d="M10.5 12H20M16 8L20 12L16 16"
        stroke={props.accentColor ?? "currentColor"}
        strokeWidth={1.75}
      />
    </IconFrame>
  );
}
