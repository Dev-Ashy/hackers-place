import React from "react";

export type IconName =
  | "shield"
  | "globe"
  | "terminal"
  | "flag"
  | "lock"
  | "star"
  | "chevron"
  | "chevronRight"
  | "sun"
  | "moon"
  | "browser"
  | "start"
  | "folder"
  | "settings"
  | "user"
  | "arrow"
  | "play"
  | "cpu"
  | "check"
  | "x"
  | "spark"
  | "copy"
  | "search"
  | "bell"
  | "python"
  | "vscode"
  | "burp"
  | "tools"
  | "notepad"
  | "gauge"
  | "download"
  | "menu"
  | "plus"
  | "refresh"
  | "logout"
  | "eye"
  | "edit"
  | "trash"
  | "scan";

interface IconProps {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
}

const PATHS: Record<IconName, React.ReactNode> = {
  shield: (
    <path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6l7-3z" />
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" />
    </>
  ),
  terminal: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M7 9l3 3-3 3M12 15h5" />
    </>
  ),
  flag: (
    <path d="M5 21V4m0 1h13l-2.5 4L18 13H5" />
  ),
  lock: (
    <>
      <rect x="5" y="11" width="14" height="9" rx="2" />
      <path d="M8 11V8a4 4 0 118 0v3" />
    </>
  ),
  star: (
    <path d="M12 3l2.7 5.5 6 .9-4.3 4.2 1 6-5.4-2.8L6.6 19.6l1-6L3.3 9.4l6-.9L12 3z" />
  ),
  chevron: (
    <path d="M6 9l6 6 6-6" />
  ),
  chevronRight: (
    <path d="M9 6l6 6-6 6" />
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="4.5" />
      <path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M19.1 4.9l-1.8 1.8M6.7 17.3l-1.8 1.8" />
    </>
  ),
  moon: (
    <path d="M20.5 13.5A8 8 0 1110.5 3.5a6.5 6.5 0 0010 10z" />
  ),
  browser: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M3 8h18M6 6.5h.01M9 6.5h.01" />
    </>
  ),
  start: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5v9M12 7.5c2-1.6 4.5-.8 4.5 1.6 0 2.4-4.5 2-4.5 4.4M12 7.5C10 5.9 7.5 6.7 7.5 9.1c0 2.4 4.5 2 4.5 4.4" />
    </>
  ),
  folder: (
    <path d="M3 6a2 2 0 012-2h4l2 2h8a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V6z" />
  ),
  settings: (
    <>
      <circle cx="12" cy="12" r="3.2" />
      <path d="M12 2.8l1.2 2.4 2.6.4 1.8-1.9 2 2-1.9 1.8.4 2.6 2.4 1.2v2.6L20 14.7l-.4 2.6 1.9 1.8-2 2-1.8-1.9-2.6.4-1.2 2.4h-2.6l-1.2-2.4-2.6-.4-1.8 1.9-2-2 1.9-1.8-.4-2.6-2.4-1.2V9.9l2.4-1.2.4-2.6-1.9-1.8 2-2 1.8 1.9 2.6-.4L9.4 2.8h2.6z" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4.5 21a7.5 7.5 0 0115 0" />
    </>
  ),
  arrow: (
    <path d="M5 12h14M13 6l6 6-6 6" />
  ),
  play: (
    <path d="M7 5l12 7-12 7V5z" />
  ),
  cpu: (
    <>
      <rect x="6" y="6" width="12" height="12" rx="2" />
      <rect x="9.5" y="9.5" width="5" height="5" />
      <path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3" />
    </>
  ),
  check: (
    <path d="M4 12.5l5 5L20 6.5" />
  ),
  x: (
    <path d="M6 6l12 12M18 6L6 18" />
  ),
  spark: (
    <path d="M12 2l1.7 6.3L20 10l-6.3 1.7L12 18l-1.7-6.3L4 10l6.3-1.7L12 2zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16z" />
  ),
  copy: (
    <>
      <rect x="9" y="9" width="12" height="12" rx="2" />
      <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="M16.5 16.5L21 21" />
    </>
  ),
  bell: (
    <path d="M18 9a6 6 0 10-12 0c0 5-2 6-2 6h16s-2-1-2-6M10 19a2 2 0 004 0" />
  ),
  python: (
    <>
      <rect x="9" y="4" width="7" height="7" rx="1.5" transform="skewX(6)" />
      <rect x="8" y="12" width="7" height="7" rx="1.5" transform="skewX(-6)" />
      <path d="M15.5 7.5c2.5 0 2.5 1.5 2.5 2.5M8.5 16.5c-2.5 0-2.5-1.5-2.5-2.5" />
    </>
  ),
  vscode: (
    <>
      <path d="M15 3l5 3v12l-5 3-7-5h-4l-1-2 1-2h4z" />
      <path d="M15 3l5 4v8l-5-4V3zm0 18l-5-3 5-4v7z" />
    </>
  ),
  burp: (
    <>
      <circle cx="9" cy="17" r="1.4" />
      <path d="M7 12c2.5-5 8-5 8-9-2.5 3-7 3-8 9zM9 15.5c-.5-1.5 2-2.5 5-5 1.5 1 3-2.5 1-4-2 1.5-3.5 5-6 9z" />
    </>
  ),
  tools: (
    <>
      <rect x="3" y="3" width="7.5" height="7.5" rx="1.5" />
      <rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5" />
      <rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5" />
      <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5" />
    </>
  ),
  notepad: (
    <>
      <rect x="6" y="3" width="12" height="18" rx="2" />
      <path d="M9 3V2h6v1M9 8h6M9 12h6M9 16h4" />
    </>
  ),
  gauge: (
    <>
      <path d="M4 14a8 8 0 1116 0" />
      <path d="M12 14l3-4M6.5 17h11" />
    </>
  ),
  download: (
    <path d="M12 3v12m0 0l-4-4m4 4l4-4M4 21h16" />
  ),
  menu: (
    <path d="M4 6h16M4 12h16M4 18h16" />
  ),
  plus: (
    <path d="M12 5v14M5 12h14" />
  ),
  refresh: (
    <path d="M20 12a8 8 0 11-2.34-5.66M20 4v5h-5" />
  ),
  logout: (
    <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" />
  ),
  eye: (
    <>
      <path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  edit: (
    <path d="M12 20h9M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4L16.5 3.5z" />
  ),
  trash: (
    <path d="M4 7h16M9 7V5a1 1 0 011-1h4a1 1 0 011 1v2M6 7l1 13a2 2 0 002 2h6a2 2 0 002-2l1-13M10 11v6M14 11v6" />
  ),
  scan: (
    <>
      <path d="M4 8V6a2 2 0 012-2h2M16 4h2a2 2 0 012 2v2M20 16v2a2 2 0 01-2 2h-2M8 20H6a2 2 0 01-2-2v-2" />
      <path d="M4 12h16" />
    </>
  ),
};

export function Icon({
  name,
  size = 20,
  color = "currentColor",
  strokeWidth = 1.8,
}: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{ flexShrink: 0 }}
    >
      {PATHS[name]}
    </svg>
  );
}
