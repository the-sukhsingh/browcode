import { IconFrame, type IconProps } from "./icon-base.js";

export function AgentBotIcon(props: IconProps) {
  return (
    <IconFrame {...props}>
      <rect
        x={4}
        y={6}
        width={16}
        height={13}
        rx={3.5}
        fill="currentColor"
        fillOpacity={0.14}
        stroke="currentColor"
        strokeWidth={1.65}
      />
      <path
        d="M12 6V3.5M9.5 3.5H14.5"
        stroke="currentColor"
        strokeOpacity={0.6}
        strokeWidth={1.6}
      />
      <rect
        x={7.2}
        y={9.8}
        width={9.6}
        height={4.4}
        rx={1.5}
        fill={props.accentColor ?? "currentColor"}
        fillOpacity={0.28}
        stroke={props.accentColor ?? "currentColor"}
        strokeWidth={1.4}
      />
      <path
        d="M9.5 16.5H14.5"
        stroke="currentColor"
        strokeOpacity={0.55}
        strokeWidth={1.5}
      />
    </IconFrame>
  );
}

export function BoltIcon(props: IconProps) {
  return (
    <IconFrame {...props}>
      <path
        d="M13.2 3L5.5 13.2H11.5L10.6 21L18.5 10.8H12.5L13.2 3Z"
        fill={props.accentColor ?? "currentColor"}
        fillOpacity={0.24}
        stroke={props.accentColor ?? "currentColor"}
        strokeWidth={1.65}
      />
    </IconFrame>
  );
}

export function LockIcon(props: IconProps) {
  return (
    <IconFrame {...props}>
      <path
        d="M8 10.5V7.5C8 5.3 9.8 3.5 12 3.5C14.2 3.5 16 5.3 16 7.5V10.5"
        stroke="currentColor"
        strokeOpacity={0.65}
        strokeWidth={1.7}
      />
      <rect
        x={5}
        y={10.5}
        width={14}
        height={10}
        rx={2.5}
        fill={props.accentColor ?? "currentColor"}
        fillOpacity={0.2}
        stroke="currentColor"
        strokeWidth={1.65}
      />
      <circle
        cx={12}
        cy={15.5}
        r={1.35}
        fill={props.accentColor ?? "currentColor"}
      />
    </IconFrame>
  );
}

export function ShieldAlertIcon(props: IconProps) {
  return (
    <IconFrame {...props}>
      <path
        d="M12 3L4.5 6.2V11.8C4.5 16.4 7.7 19.9 12 21.2C16.3 19.9 19.5 16.4 19.5 11.8V6.2L12 3Z"
        fill={props.accentColor ?? "currentColor"}
        fillOpacity={0.2}
        stroke="currentColor"
        strokeWidth={1.65}
      />
      <path
        d="M12 8.2V13"
        stroke={props.accentColor ?? "currentColor"}
        strokeWidth={1.9}
      />
      <circle
        cx={12}
        cy={16.2}
        r={1.1}
        fill={props.accentColor ?? "currentColor"}
      />
    </IconFrame>
  );
}

export function WrenchIcon(props: IconProps) {
  return (
    <IconFrame {...props}>
      <path
        d="M14.7 4.2A4.8 4.8 0 0 0 9.6 10.6L4.6 15.6C3.9 16.3 3.9 17.5 4.6 18.2L5.8 19.4C6.5 20.1 7.7 20.1 8.4 19.4L13.4 14.4A4.8 4.8 0 0 0 19.8 9.3L16.8 11.4L13.8 10.2L12.6 7.2L14.7 4.2Z"
        fill="currentColor"
        fillOpacity={0.18}
        stroke="currentColor"
        strokeWidth={1.65}
      />
      <circle
        cx={6.7}
        cy={17.3}
        r={1}
        fill={props.accentColor ?? "currentColor"}
      />
    </IconFrame>
  );
}

export function ImageAddIcon(props: IconProps) {
  return (
    <IconFrame {...props}>
      <rect
        x={3.5}
        y={4.5}
        width={17}
        height={15}
        rx={2.5}
        fill="currentColor"
        fillOpacity={0.12}
        stroke="currentColor"
        strokeWidth={1.65}
      />
      <path
        d="M4.5 16.5L9.2 12L12.6 15.2L15.4 12.6L19.5 16.5"
        fill="currentColor"
        fillOpacity={0.22}
        stroke="currentColor"
        strokeWidth={1.55}
      />
      <circle
        cx={8.5}
        cy={9}
        r={1.4}
        fill={props.accentColor ?? "currentColor"}
      />
    </IconFrame>
  );
}

export function SendIcon(props: IconProps) {
  return (
    <IconFrame {...props}>
      <path
        d="M4 11.5L20 4.5L14.8 20L11.2 13.5L4 11.5Z"
        fill={props.accentColor ?? "currentColor"}
        fillOpacity={0.24}
        stroke="currentColor"
        strokeWidth={1.65}
      />
      <path
        d="M11.2 13.5L19.5 4.8"
        stroke="currentColor"
        strokeOpacity={0.65}
        strokeWidth={1.4}
      />
    </IconFrame>
  );
}

export function ChatIcon(props: IconProps) {
  return (
    <IconFrame {...props}>
      <path
        d="M5 4.5H19C20.1 4.5 21 5.4 21 6.5V15C21 16.1 20.1 17 19 17H9.5L4.5 20.2V6.5C4.5 5.4 5.4 4.5 6.5 4.5Z"
        fill="currentColor"
        fillOpacity={0.14}
        stroke="currentColor"
        strokeWidth={1.65}
      />
      <path
        d="M8.5 9.5H15.5M8.5 12.8H13"
        stroke={props.accentColor ?? "currentColor"}
        strokeOpacity={props.accentColor ? 1 : 0.72}
        strokeWidth={1.6}
      />
    </IconFrame>
  );
}

export function SpinnerIcon({ className = "h-4 w-4", ...props }: IconProps) {
  return (
    <IconFrame className={`animate-spin ${className}`.trim()} {...props}>
      <circle
        cx={12}
        cy={12}
        r={8.2}
        stroke="currentColor"
        strokeOpacity={0.2}
        strokeWidth={2}
      />
      <path
        d="M12 3.8A8.2 8.2 0 0 1 20.2 12"
        stroke={props.accentColor ?? "currentColor"}
        strokeWidth={2.2}
      />
    </IconFrame>
  );
}
