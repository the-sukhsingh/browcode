import { IconFrame, type IconProps } from "./icon-base.js";

export function FolderIcon(props: IconProps) {
  return (
    <IconFrame {...props}>
      <path
        d="M3 6.5C3 5.4 3.9 4.5 5 4.5H9.2L11.2 6.8H19C20.1 6.8 21 7.7 21 8.8V10H3V6.5Z"
        fill={props.accentColor ?? "currentColor"}
        fillOpacity={0.32}
      />
      <path
        d="M3 6.5C3 5.4 3.9 4.5 5 4.5H9.2L11.2 6.8H19C20.1 6.8 21 7.7 21 8.8V17.5C21 18.6 20.1 19.5 19 19.5H5C3.9 19.5 3 18.6 3 17.5V6.5Z"
        fill="currentColor"
        fillOpacity={0.14}
        stroke="currentColor"
        strokeWidth={1.65}
      />
      <path
        d="M3 9.8H21"
        stroke={props.accentColor ?? "currentColor"}
        strokeOpacity={0.45}
        strokeWidth={1.3}
      />
    </IconFrame>
  );
}

export function FolderOpenIcon(props: IconProps) {
  return (
    <IconFrame {...props}>
      <path
        d="M3 6.5C3 5.4 3.9 4.5 5 4.5H9.2L11.2 6.8H18.5C19.6 6.8 20.5 7.7 20.5 8.8V10.5H5.8L3 18.5V6.5Z"
        fill="currentColor"
        fillOpacity={0.14}
        stroke="currentColor"
        strokeOpacity={0.75}
        strokeWidth={1.6}
      />
      <path
        d="M5.6 10.5H21.2C21.8 10.5 22.2 11.1 22 11.7L19.9 18.3C19.7 19 19 19.5 18.2 19.5H3.8C3.2 19.5 2.8 18.9 3 18.3L5.6 10.5Z"
        fill={props.accentColor ?? "currentColor"}
        fillOpacity={0.28}
        stroke="currentColor"
        strokeWidth={1.65}
      />
    </IconFrame>
  );
}

export function FolderAddIcon(props: IconProps) {
  return (
    <IconFrame {...props}>
      <path
        d="M3 6.5C3 5.4 3.9 4.5 5 4.5H9.2L11.2 6.8H19C20.1 6.8 21 7.7 21 8.8V17.5C21 18.6 20.1 19.5 19 19.5H5C3.9 19.5 3 18.6 3 17.5V6.5Z"
        fill="currentColor"
        fillOpacity={0.14}
        stroke="currentColor"
        strokeWidth={1.65}
      />
      <path
        d="M12 10.5V16M9.2 13.2H14.8"
        stroke={props.accentColor ?? "currentColor"}
        strokeWidth={1.8}
      />
    </IconFrame>
  );
}

export function WorkspaceIcon(props: IconProps) {
  return (
    <IconFrame {...props}>
      <rect
        x={3}
        y={4}
        width={18}
        height={16}
        rx={2.5}
        fill="currentColor"
        fillOpacity={0.12}
        stroke="currentColor"
        strokeWidth={1.65}
      />
      <path
        d="M3 8.5H21"
        stroke="currentColor"
        strokeOpacity={0.45}
        strokeWidth={1.4}
      />
      <rect
        x={5.8}
        y={11}
        width={5}
        height={6.2}
        rx={1}
        fill={props.accentColor ?? "currentColor"}
        fillOpacity={0.35}
        stroke={props.accentColor ?? "currentColor"}
        strokeWidth={1.4}
      />
      <path
        d="M13.5 12.2H18.2M13.5 15.6H16.8"
        stroke="currentColor"
        strokeWidth={1.6}
      />
    </IconFrame>
  );
}

export function FilesIcon(props: IconProps) {
  return (
    <IconFrame {...props}>
      <path
        d="M8.5 3H15L19 7V15.5C19 16.3 18.3 17 17.5 17H8.5C7.7 17 7 16.3 7 15.5V4.5C7 3.7 7.7 3 8.5 3Z"
        fill="currentColor"
        fillOpacity={0.14}
        stroke="currentColor"
        strokeWidth={1.6}
      />
      <path
        d="M15 3V7H19"
        stroke={props.accentColor ?? "currentColor"}
        strokeOpacity={props.accentColor ? 1 : 0.6}
        strokeWidth={1.5}
      />
      <path
        d="M4.5 7.5V19C4.5 19.8 5.2 20.5 6 20.5H15"
        stroke={props.accentColor ?? "currentColor"}
        strokeOpacity={props.accentColor ? 0.85 : 0.5}
        strokeWidth={1.65}
      />
    </IconFrame>
  );
}

export function FileIcon(props: IconProps) {
  return (
    <IconFrame {...props}>
      <path
        d="M6 3.5H13.5L18.5 8.5V19C18.5 19.8 17.8 20.5 17 20.5H6C5.2 20.5 4.5 19.8 4.5 19V5C4.5 4.2 5.2 3.5 6 3.5Z"
        fill="currentColor"
        fillOpacity={0.14}
        stroke="currentColor"
        strokeWidth={1.65}
      />
      <path
        d="M13.5 3.5V8.5H18.5L13.5 3.5Z"
        fill={props.accentColor ?? "currentColor"}
        fillOpacity={0.32}
        stroke="currentColor"
        strokeWidth={1.5}
      />
    </IconFrame>
  );
}

export function FileAddIcon(props: IconProps) {
  return (
    <IconFrame {...props}>
      <path
        d="M6 3.5H13.5L18.5 8.5V19C18.5 19.8 17.8 20.5 17 20.5H6C5.2 20.5 4.5 19.8 4.5 19V5C4.5 4.2 5.2 3.5 6 3.5Z"
        fill="currentColor"
        fillOpacity={0.14}
        stroke="currentColor"
        strokeWidth={1.65}
      />
      <path
        d="M13.5 3.5V8.5H18.5"
        stroke="currentColor"
        strokeOpacity={0.5}
        strokeWidth={1.5}
      />
      <path
        d="M11.5 12V17M9 14.5H14"
        stroke={props.accentColor ?? "currentColor"}
        strokeWidth={1.8}
      />
    </IconFrame>
  );
}

export function FileCodeIcon(props: IconProps) {
  return (
    <IconFrame {...props}>
      <path
        d="M6 3.5H13.5L18.5 8.5V19C18.5 19.8 17.8 20.5 17 20.5H6C5.2 20.5 4.5 19.8 4.5 19V5C4.5 4.2 5.2 3.5 6 3.5Z"
        fill="currentColor"
        fillOpacity={0.14}
        stroke="currentColor"
        strokeWidth={1.65}
      />
      <path
        d="M13.5 3.5V8.5H18.5"
        stroke="currentColor"
        strokeOpacity={0.5}
        strokeWidth={1.5}
      />
      <path
        d="M9.8 12.2L7.8 14.5L9.8 16.8M13.2 12.2L15.2 14.5L13.2 16.8"
        stroke={props.accentColor ?? "currentColor"}
        strokeWidth={1.7}
      />
    </IconFrame>
  );
}

export function CodeIcon(props: IconProps) {
  return (
    <IconFrame {...props}>
      <rect
        x={3}
        y={4.5}
        width={18}
        height={15}
        rx={2.5}
        fill="currentColor"
        fillOpacity={0.1}
        stroke="currentColor"
        strokeOpacity={0.35}
        strokeWidth={1.4}
      />
      <path
        d="M9 9.2L6 12L9 14.8M15 9.2L18 12L15 14.8"
        stroke="currentColor"
        strokeWidth={1.75}
      />
      <path
        d="M13.2 8.2L10.8 15.8"
        stroke={props.accentColor ?? "currentColor"}
        strokeOpacity={props.accentColor ? 1 : 0.65}
        strokeWidth={1.7}
      />
    </IconFrame>
  );
}

export function UploadIcon(props: IconProps) {
  return (
    <IconFrame {...props}>
      <path
        d="M4.5 15V17.8C4.5 19 5.5 20 6.7 20H17.3C18.5 20 19.5 19 19.5 17.8V15H4.5Z"
        fill="currentColor"
        fillOpacity={0.16}
      />
      <path
        d="M4.5 15V17.8C4.5 19 5.5 20 6.7 20H17.3C18.5 20 19.5 19 19.5 17.8V15"
        stroke="currentColor"
        strokeOpacity={0.65}
        strokeWidth={1.65}
      />
      <path
        d="M12 15V5M7.8 9L12 4.8L16.2 9"
        stroke={props.accentColor ?? "currentColor"}
        strokeWidth={1.8}
      />
    </IconFrame>
  );
}

export function EditIcon(props: IconProps) {
  return (
    <IconFrame {...props}>
      <path
        d="M4 20H8.2L18.8 9.4C19.6 8.6 19.6 7.4 18.8 6.6L17.4 5.2C16.6 4.4 15.4 4.4 14.6 5.2L4 15.8V20Z"
        fill="currentColor"
        fillOpacity={0.16}
        stroke="currentColor"
        strokeWidth={1.65}
      />
      <path
        d="M12.8 7L17 11.2"
        stroke={props.accentColor ?? "currentColor"}
        strokeWidth={1.65}
      />
    </IconFrame>
  );
}

export function TrashIcon(props: IconProps) {
  return (
    <IconFrame {...props}>
      <path
        d="M6.5 7.5H17.5L16.6 18.8C16.5 19.8 15.7 20.5 14.7 20.5H9.3C8.3 20.5 7.5 19.8 7.4 18.8L6.5 7.5Z"
        fill="currentColor"
        fillOpacity={0.16}
        stroke="currentColor"
        strokeWidth={1.65}
      />
      <path
        d="M4.5 7.5H19.5M9.5 7.5V5C9.5 4.2 10.2 3.5 11 3.5H13C13.8 3.5 14.5 4.2 14.5 5V7.5"
        stroke="currentColor"
        strokeWidth={1.65}
      />
      <path
        d="M10.2 11.2V16.5M13.8 11.2V16.5"
        stroke={props.accentColor ?? "currentColor"}
        strokeOpacity={props.accentColor ? 1 : 0.55}
        strokeWidth={1.55}
      />
    </IconFrame>
  );
}

export function SaveIcon(props: IconProps) {
  return (
    <IconFrame {...props}>
      <path
        d="M5 4H16.5L20 7.5V19C20 19.8 19.3 20.5 18.5 20.5H5.5C4.7 20.5 4 19.8 4 19V5C4 4.4 4.4 4 5 4Z"
        fill="currentColor"
        fillOpacity={0.16}
        stroke="currentColor"
        strokeWidth={1.65}
      />
      <path
        d="M8 4V9H15V4"
        fill="currentColor"
        fillOpacity={0.28}
        stroke="currentColor"
        strokeWidth={1.5}
      />
      <rect
        x={7.5}
        y={13}
        width={9}
        height={7.5}
        rx={1}
        fill={props.accentColor ?? "currentColor"}
        fillOpacity={0.22}
        stroke="currentColor"
        strokeWidth={1.5}
      />
    </IconFrame>
  );
}

export function SearchIcon(props: IconProps) {
  return (
    <IconFrame {...props}>
      <circle
        cx={10.5}
        cy={10.5}
        r={6.5}
        fill="currentColor"
        fillOpacity={0.14}
        stroke="currentColor"
        strokeWidth={1.7}
      />
      <path
        d="M15.4 15.4L20 20"
        stroke={props.accentColor ?? "currentColor"}
        strokeWidth={2}
      />
    </IconFrame>
  );
}

export function CaseSensitiveIcon(props: IconProps) {
  return (
    <IconFrame {...props}>
      <rect
        x={2.5}
        y={5}
        width={19}
        height={14}
        rx={3}
        fill="currentColor"
        fillOpacity={0.12}
      />
      <path
        d="M4.8 16.5L8.2 7.5L11.6 16.5M5.8 13.8H10.6"
        stroke="currentColor"
        strokeWidth={1.7}
      />
      <path
        d="M14.5 13C14.5 11.4 15.7 10.5 17 10.5C18.4 10.5 19.4 11.4 19.4 12.8V16.5M19.4 14.3C19.4 15.6 18.2 16.6 16.8 16.6C15.5 16.6 14.5 15.8 14.5 14.7C14.5 13.7 15.4 13.1 16.9 13.1H19.4"
        stroke={props.accentColor ?? "currentColor"}
        strokeOpacity={props.accentColor ? 1 : 0.72}
        strokeWidth={1.6}
      />
    </IconFrame>
  );
}

export function RegexIcon(props: IconProps) {
  return (
    <IconFrame {...props}>
      <rect
        x={2.5}
        y={5}
        width={19}
        height={14}
        rx={3}
        fill="currentColor"
        fillOpacity={0.12}
      />
      <circle
        cx={7.2}
        cy={15.6}
        r={1.9}
        fill={props.accentColor ?? "currentColor"}
        fillOpacity={0.4}
        stroke="currentColor"
        strokeWidth={1.5}
      />
      <path
        d="M15.5 6.5V15.5M11.6 8.8L19.4 13.2M19.4 8.8L11.6 13.2"
        stroke={props.accentColor ?? "currentColor"}
        strokeWidth={1.7}
      />
    </IconFrame>
  );
}

export function GitBranchIcon(props: IconProps) {
  return (
    <IconFrame {...props}>
      <path
        d="M7 8.5V15.5M17 8.5C17 12.5 13.5 13 7 13"
        stroke="currentColor"
        strokeOpacity={0.65}
        strokeWidth={1.75}
      />
      <circle
        cx={7}
        cy={6.2}
        r={2.5}
        fill={props.accentColor ?? "currentColor"}
        fillOpacity={0.28}
        stroke="currentColor"
        strokeWidth={1.7}
      />
      <circle
        cx={17}
        cy={6.2}
        r={2.5}
        fill={props.accentColor ?? "currentColor"}
        fillOpacity={0.28}
        stroke={props.accentColor ?? "currentColor"}
        strokeWidth={1.7}
      />
      <circle
        cx={7}
        cy={17.8}
        r={2.5}
        fill="currentColor"
        fillOpacity={0.2}
        stroke="currentColor"
        strokeWidth={1.7}
      />
    </IconFrame>
  );
}

export function GitDiffIcon(props: IconProps) {
  return (
    <IconFrame {...props}>
      <rect
        x={3.5}
        y={4}
        width={17}
        height={16}
        rx={2.5}
        fill="currentColor"
        fillOpacity={0.12}
        stroke="currentColor"
        strokeWidth={1.6}
      />
      <path
        d="M12 4.5V19.5"
        stroke="currentColor"
        strokeOpacity={0.45}
        strokeWidth={1.4}
      />
      <path
        d="M6.5 12H9.5M8 10.5V13.5"
        stroke={props.accentColor ?? "currentColor"}
        strokeWidth={1.65}
      />
      <path
        d="M14.5 12H17.5"
        stroke="currentColor"
        strokeWidth={1.65}
      />
    </IconFrame>
  );
}

export function TerminalIcon(props: IconProps) {
  return (
    <IconFrame {...props}>
      <rect
        x={3}
        y={4}
        width={18}
        height={16}
        rx={2.8}
        fill="currentColor"
        fillOpacity={0.14}
        stroke="currentColor"
        strokeWidth={1.65}
      />
      <path
        d="M3.5 8H20.5"
        stroke="currentColor"
        strokeOpacity={0.35}
        strokeWidth={1.3}
      />
      <path
        d="M7.2 11.4L10.4 14L7.2 16.6"
        stroke={props.accentColor ?? "currentColor"}
        strokeWidth={1.8}
      />
      <path
        d="M12.2 16.6H16.8"
        stroke="currentColor"
        strokeWidth={1.8}
      />
    </IconFrame>
  );
}
