// ============================================================================
// CYBER ARENA OS — Icon set (inline SVG, 24px design grid)
// ============================================================================

import type { CSSProperties } from "react";

export type IconName =
  | "terminal"
  | "files"
  | "browser"
  | "settings"
  | "notes"
  | "calculator"
  | "system-monitor"
  | "downloads"
  | "notepad"
  | "editor"
  | "burp"
  | "nmap"
  | "system-info"
  | "about"
  | "logs"
  | "trash"
  | "computer"
  | "folder"
  | "search"
  | "wifi"
  | "volume"
  | "battery"
  | "power"
  | "lock"
  | "refresh"
  | "close"
  | "minimize"
  | "maximize"
  | "restore"
  | "left"
  | "right"
  | "up"
  | "down"
  | "home"
  | "network"
  | "key"
  | "shield"
  | "puzzle"
  | "star"
  | "clock"
  | "eye"
  | "copy"
  | "paste"
  | "trash-empty"
  | "exit"
  | "hardware"
  | "grid"
  | "user"
  | "flame"
  | "check"
  | "bell"
  | "cog"
  | "plus"
  | "link"
  | "edit"
  | "radio"
  | "chip"
  | "globe"
  | "doc"
  | "image"
  | "archive"
  | "code"
  | "sun"
  | "moon"
  | "brand-windows"
  | "brand-ubuntu"
  | "brand-debian"
  | "brand-kali"
  | "brand-parrot"
  | "brand-arch"
  | "app-grid"
  | "process"
  | "service"
  | "users"
  | "package"
  | "registry"
  | "cmd"
  | "powershell"
  | "device"
  | "disk"
  // Recognizable application icons (brand-approximating, original SVGs)
  | "edge"
  | "firefox"
  | "chrome"
  | "chromium"
  | "notepad"
  | "paint"
  | "photos"
  | "task-manager"
  | "kitty"
  | "wireshark"
  | "metasploit"
  | "ghidra"
  | "gdb"
  | "john"
  | "hashcat"
  | "hydra"
  | "sqlmap"
  | "nikto"
  | "gobuster"
  | "aircrack"
  | "kismet"
  | "ettercap"
  | "autopsy"
  | "volatility"
  | "maltego"
  | "reconng"
  | "theharvester"
  | "zap"
  | "set"
  | "meterpreter"
  | "empire"
  | "tor"
  | "keepass"
  | "mat"
  | "gvm"
  | "searchsploit";

export interface IconProps {
  name: IconName;
  size?: number;
  className?: string;
  style?: CSSProperties;
}

const PATHS: Record<IconName, React.ReactNode> = {
  terminal: (
    <path d="M4 4h16a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Zm2 4 3 3-3 3m5 1h4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
  ),
  files: (
    <path d="M3 6a1 1 0 0 1 1-1h5l2 2h9a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6Z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
  ),
  browser: (
    <>
      <circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" strokeWidth="1.7" />
      <path d="M3.5 12h17M12 3.5c2.5 2 3.8 5 3.8 8.5S14.5 18.5 12 20.5c-2.5-2-3.8-5-3.8-8.5S9.5 5.5 12 3.5Z" fill="none" stroke="currentColor" strokeWidth="1.4" />
    </>
  ),
  settings: (
    <>
      <circle cx="12" cy="12" r="3.2" fill="none" stroke="currentColor" strokeWidth="1.7" />
      <path d="M12 3.5v2.4m0 12.2v2.4M3.5 12h2.4m12.2 0h2.4M6 6l1.7 1.7M16.3 16.3 18 18M18 6l-1.7 1.7M7.7 16.3 6 18" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </>
  ),
  notes: (
    <path d="M6 3.5h12a1 1 0 0 1 1 1v15a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-15a1 1 0 0 1 1-1Zm2 4h8M8 11h8M8 14.5h5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  ),
  calculator: (
    <>
      <rect x="5.5" y="3.5" width="13" height="17" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M8.5 7h7M9 11h.01M12 11h.01M15 11h.01M9 14.5h.01M12 14.5h.01M15 14.5h.01M9 18h.01M12 18h.01M15 18h.01" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </>
  ),
  "system-monitor": (
    <>
      <rect x="3.5" y="4.5" width="17" height="12" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M5.5 13.5 8.7 9l2.4 2 4.2-4 3.2 2.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M8.5 20h7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </>
  ),
  downloads: (
    <path d="M12 3.5v10m0 0 4-4m-4 4-4-4M4 16.5v1a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-1" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
  ),
  editor: (
    <path d="M4 6.5 10 12 4 17.5M10 19h10" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
  ),
  burp: (
    <path d="M12 3c-1.5 1.5-2.5 4.5-1 8.5L8 15.5v5h8v-5l-3-4c1.5-4 .5-7-1-8.5Z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  ),
  nmap: (
    <>
      <circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M12 12 5 7m7 5 4-6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </>
  ),
  "system-info": (
    <>
      <rect x="3.5" y="4.5" width="17" height="15" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M9 12h.01M12 12h.01M15 12h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  about: (
    <>
      <circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M12 11v4m0-7h.01" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </>
  ),
  logs: (
    <>
      <path d="M5 3.5h14v17H5z" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M8.5 8h7M8.5 11.5h7M8.5 15h4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </>
  ),
  trash: (
    <path d="M6 7h12M9.5 7V5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v2m-9 0 1 12.5a1 1 0 0 0 1 .9h5.4a1 1 0 0 0 1-.9L18.5 7" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  ),
  computer: (
    <>
      <rect x="3.5" y="4.5" width="17" height="12" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M9.5 20h5M12 16.5V20" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </>
  ),
  folder: (
    <path d="M3 6.5A1.5 1.5 0 0 1 4.5 5h4l2 2h9A1.5 1.5 0 0 1 21 8.5v9A1.5 1.5 0 0 1 19.5 19h-15A1.5 1.5 0 0 1 3 17.5v-11Z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.7" />
      <path d="m16 16 4 4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </>
  ),
  wifi: (
    <path d="M3.5 9.5a12.5 12.5 0 0 1 17 0M6.5 12.5a8.5 8.5 0 0 1 11 0M9.5 15.5a4.5 4.5 0 0 1 5 0M12 18.5h.01" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
  ),
  volume: (
    <path d="M4 9.5v5h3l4 3.5v-12L7 9.5H4ZM15 9a4 4 0 0 1 0 6M17.5 6.5a8 8 0 0 1 0 11" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
  ),
  battery: (
    <>
      <rect x="3" y="8" width="15" height="8" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <rect x="5" y="10" width="7" height="4" rx="0.5" fill="currentColor" />
      <path d="M20 10.5v3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </>
  ),
  power: (
    <path d="M12 3v8m5-6.5a8 8 0 1 1-10 0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  ),
  lock: (
    <>
      <rect x="5" y="10.5" width="14" height="9" rx="2" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
    </>
  ),
  refresh: (
    <path d="M4 12a8 8 0 0 1 13.5-5.8L20 8.5M20 4v4.5h-4.5M20 12a8 8 0 0 1-13.5 5.8L4 15.5M4 20v-4.5h4.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
  ),
  close: <path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />,
  minimize: <path d="M6 12h12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />,
  maximize: <path d="M5 5h14v14H5z" fill="none" stroke="currentColor" strokeWidth="1.7" />,
  restore: (
    <>
      <path d="M9 9V5h10v10h-4" fill="none" stroke="currentColor" strokeWidth="1.7" />
      <rect x="4" y="9" width="10" height="10" rx="0.5" fill="none" stroke="currentColor" strokeWidth="1.7" />
    </>
  ),
  left: <path d="m14 6-6 6 6 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />,
  right: <path d="m10 6 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />,
  up: <path d="m6 14 6-6 6 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />,
  down: <path d="m6 10 6 6 6-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />,
  home: <path d="m4 11 8-6.5L20 11v8a1 1 0 0 1-1 1h-4.5v-5h-5v5H5a1 1 0 0 1-1-1v-8Z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />,
  network: (
    <>
      <circle cx="12" cy="5" r="2" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="5" cy="18" r="2" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="19" cy="18" r="2" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M12 7v4l-5.5 5M12 11l5.5 5" stroke="currentColor" strokeWidth="1.6" />
    </>
  ),
  key: (
    <path d="M8 3.5A5.5 5.5 0 1 1 8 14.4L3.5 18.9V21h3v-2h2v-2h2l2-2" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  ),
  shield: <path d="M12 3 5 6v6c0 4 3 6.5 7 8 4-1.5 7-4 7-8V6l-7-3Z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />,
  puzzle: (
    <>
      <path d="M9 3h3v2.5a1.5 1.5 0 0 0 3 0V3h3v3a1.5 1.5 0 0 0 3 0V4a1 1 0 0 1 1 1v5h-2.5a1.5 1.5 0 0 0 0 3H19v6a1 1 0 0 1-1 1h-3.5V17.5a1.5 1.5 0 0 0-3 0V20H8a1 1 0 0 1-1-1v-2.5H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5Z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    </>
  ),
  star: <path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 17l-5.2 2.6 1-5.8-4.3-4.1 5.9-.9L12 3.5Z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M12 7v5l3 2" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </>
  ),
  eye: (
    <>
      <path d="M3 12s3.5-6.5 9-6.5S21 12 21 12s-3.5 6.5-9 6.5S3 12 3 12Z" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="12" cy="12" r="2.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
    </>
  ),
  copy: (
    <>
      <rect x="8" y="8" width="12" height="12" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M5 16H4.5A1.5 1.5 0 0 1 3 14.5v-10A1.5 1.5 0 0 1 4.5 3h10A1.5 1.5 0 0 1 16 4.5V5" fill="none" stroke="currentColor" strokeWidth="1.6" />
    </>
  ),
  paste: (
    <>
      <rect x="5" y="5" width="14" height="16" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M9 5V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v1M9 11h6M9 15h6M9 8.5h.01" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </>
  ),
  "trash-empty": <path d="M6 7h12M9.5 7V5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v2M8 7l.8 11.4a1 1 0 0 0 1 .9h4.4a1 1 0 0 0 1-.9L16 7" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />,
  exit: <path d="M12 12h8m0 0-3.5-3.5M20 12l-3.5 3.5M9 4H6a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h3" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />,
  hardware: (
    <>
      <rect x="3.5" y="4.5" width="17" height="15" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M7 9h6M7 13h6M16 9v.01M16 13v.01" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </>
  ),
  grid: (
    <>
      <rect x="4" y="4" width="6.5" height="6.5" rx="1.2" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.2" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.2" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.2" fill="none" stroke="currentColor" strokeWidth="1.6" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="4" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M4 20.5a8 8 0 0 1 16 0" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </>
  ),
  flame: <path d="M12 3c1.5 3 4.5 4.5 4.5 8.5A4.5 4.5 0 0 1 12 16a4.5 4.5 0 0 1-4.5-4.5c0-2.5 1.5-3.5 2.5-5 .5 1 1 1.5 2 1.5C12 6 12 4 12 3Z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />,
  bell: <path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2.5H4.5L6 16ZM10 20.5a2 2 0 0 0 4 0" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />,
  cog: (
    <>
      <circle cx="12" cy="12" r="3.2" fill="none" stroke="currentColor" strokeWidth="1.7" />
      <path d="M12 3.5v2.4m0 12.2v2.4M3.5 12h2.4m12.2 0h2.4M6 6l1.7 1.7M16.3 16.3 18 18M18 6l-1.7 1.7M7.7 16.3 6 18" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />,
  link: (
    <>
      <path d="M10 14a5 5 0 0 0 7.5.5l2-2a5 5 0 0 0-7-7l-1.5 1.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M14 10a5 5 0 0 0-7.5-.5l-2 2a5 5 0 0 0 7 7l1.5-1.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  edit: <path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17v3ZM14 6.5l3 3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />,
  radio: (
    <>
      <circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M8 8a6 6 0 0 0 0 8M16 8a6 6 0 0 1 0 8M4.5 4.5a10.5 10.5 0 0 0 0 15M19.5 4.5a10.5 10.5 0 0 1 0 15" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </>
  ),
  chip: (
    <>
      <rect x="7" y="7" width="10" height="10" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3M10 10h4v4h-4z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </>
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M3.5 12h17M12 3.5c-2.5 2.5-3.5 5-3.5 8.5s1 6 3.5 8.5c2.5-2.5 3.5-5 3.5-8.5s-1-6-3.5-8.5Z" fill="none" stroke="currentColor" strokeWidth="1.4" />
    </>
  ),
  doc: (
    <>
      <path d="M7 3.5h7l4 4V20.5H7z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M14 3.5V8h4M9.5 12h5M9.5 15.5h5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </>
  ),
  image: (
    <>
      <rect x="3.5" y="4.5" width="17" height="15" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="9" cy="10" r="1.8" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="m5 17 5-4.5 3 2.5 3-3 3 3" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  archive: (
    <>
      <path d="M4 5h16v3H4zM5.5 8v12h13V8M9 11h6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  code: <path d="m8.5 8-4 4 4 4m7-8 4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />,
  sun: (
    <>
      <circle cx="12" cy="12" r="3.6" fill="none" stroke="currentColor" strokeWidth="1.7" />
      <path d="M12 3v1.5M12 19.5V21M3 12h1.5M19.5 12H21M5.6 5.6l1 1M17.4 17.4l1 1M18.4 5.6l-1 1M6.6 17.4l-1 1" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </>
  ),
  moon: <path d="M20 13.5A8 8 0 1 1 10.5 4a6.5 6.5 0 0 0 9.5 9.5Z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />,
  "brand-windows": (
    <path d="M3.5 5.5 10.5 4.4v7.1H3.5V5.5Zm7 8.6v7.1l-7-1.1v-6h7Zm1-9L20.5 3.8v8.7h-9V5.1Zm9 9.7v8.7l-9-1.6V14.8h9Z" fill="currentColor" />
  ),
  "brand-ubuntu": (
    <>
      <circle cx="12" cy="12" r="2.6" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="M12 4.5c1.2 0 2.2.6 2.8 1.5M12 19.5c-1.2 0-2.2-.6-2.8-1.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="18.5" cy="7" r="1.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="18.5" cy="17" r="1.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <path d="m17.5 8.3-2.9 1.6M17.5 15.7l-2.9-1.6M6.5 8.3l2.9 1.6M6.5 15.7l2.9-1.6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </>
  ),
  "brand-debian": (
    <>
      <circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" strokeWidth="1.7" />
      <path d="M6 10a4 4 0 0 1 4-4c1.5 0 2 .8 2 2.5S10 10.5 10 12s2.5 3 4 1c1-1.2 2.5 0 2.5 2.5 0 4-4.5 5.5-7 3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  "brand-kali": (
    <path d="M12 3.5c2 3.5 4 5 4 8.5 0 2-2 4-4 6-2-2-4-4-4-6 0-3.5 2-5 4-8.5ZM9 8.5h6M8 12h8M9 15.5h6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
  ),
  "brand-parrot": (
    <path d="M12 3c-4 1.5-7 5-7 9.5C5 16 7 19 12 21c5-2 7-5 7-8.5 0-4.5-3-8-7-9.5ZM12 3v6m4.5-2.5L12 9M7.5 6.5 12 9m-3 9 1.5-3h3L15 18m-3-3v6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  ),
  "brand-arch": (
    <path d="M12 3c1 3.5 2.5 6 2.5 9a2.5 2.5 0 0 1-5 0c0-3 1.5-5.5 2.5-9Zm-1.5 6.5c.3 2.5 1.8 3.7 1.8 5.5 0 1-.5 1.5-.8 2 1.8-.3 3-1.6 3-4 0-1.8-1-3.2-2-5.5h-2Z" fill="currentColor" />
  ),
  "app-grid": (
    <>
      <rect x="4" y="4" width="7" height="7" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <rect x="13" y="4" width="7" height="7" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <rect x="4" y="13" width="7" height="7" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <rect x="13" y="13" width="7" height="7" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </>
  ),
  process: (
    <>
      <circle cx="5" cy="6" r="1.6" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="5" cy="18" r="1.6" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="12" cy="12" r="1.8" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="19" cy="7" r="1.6" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="19" cy="17" r="1.6" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="m6.6 6 3.6 4.2M6.6 18l3.6-4.2M13.8 12l3.4-4M13.8 12l3.4 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </>
  ),
  service: (
    <>
      <path d="M12 4.5c1.5 2 3 2.5 5 2.5v5c0 3-2 5.5-5 7-3-1.5-5-4-5-7V7c2 0 3.5-.5 5-2.5Z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M12 9v4m-2 1 2 2 3-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  users: (
    <>
      <circle cx="9" cy="8.5" r="3.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M3 20a6 6 0 0 1 12 0M16 5.5a3.5 3.5 0 0 1 0 6M17.5 15a5 5 0 0 1 3.5 4.8" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </>
  ),
  package: (
    <>
      <path d="M4 7.5 12 4l8 3.5v9L12 20l-8-3.5v-9Z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M4 7.5 12 11l8-3.5M12 11v9" stroke="currentColor" strokeWidth="1.5" />
    </>
  ),
  registry: (
    <>
      <path d="M3.5 9.5 12 4l8.5 5.5v5L12 20l-8.5-5.5v-5Z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M12 12v8M3.5 9.5 12 12l8.5-2.5" stroke="currentColor" strokeWidth="1.4" />
    </>
  ),
  cmd: (
    <>
      <rect x="3.5" y="4.5" width="17" height="15" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M7 9.5 10 12l-3 2.5M13.5 15H17" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  powershell: (
    <>
      <path d="m4 18.5 8.5-5.5-8.5-5.5M14 17.5h6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  device: (
    <>
      <rect x="3" y="5" width="18" height="11" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M8 20h8M12 16v4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="9.5" cy="10.5" r="2.6" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="16" cy="9" r="1.6" fill="none" stroke="currentColor" strokeWidth="1.4" />
    </>
  ),
  disk: (
    <>
      <ellipse cx="12" cy="6.5" rx="8" ry="3" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M4 6.5v11c0 1.7 3.6 3 8 3s8-1.3 8-3v-11" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </>
  ),
  // ---------------------------------------------------------------------------
  // Recognizable application icons (original SVG approximations)
  // ---------------------------------------------------------------------------
  edge: (
    <>
      <path d="M12 3.5c3 0 5 2 5 4.8 0 1-.3 1.9-.8 2.7-2.3-.6-5-.8-7.6-.4C9.2 9.3 10 8.6 10 8.6S9.4 7.4 9 7.9C8 9 8.6 10.3 8.6 10.3c-2-1-3-2.7-3-4.6C5.6 3.9 8.6 3.5 12 3.5Z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M16.2 11c-4.5 0-8.4 3.2-8.4 7 0 2.4 1.5 3.8 3.6 3.8 3.5 0 6.9-3 6.9-8.2 0-1-.1-1.9-.4-2.6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M13.5 19.2c2.3-1.3 3.9-3.8 4.2-6.6" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </>
  ),
  firefox: (
    <>
      <path d="M12 3.5c3.6 0 5.8 2.2 5.8 5.2 0 2.4-1.7 4.6-4 4.6-1.5 0-2.8-1-2.8-2.6l3.3-3.3-1.6.3c-.5-1.2-1.8-2-3.3-2-2.4 0-4.3 2-4.3 4.5 0 3.2 2.7 5.8 5.9 5.8 2.7 0 5-1.7 5.8-4.2" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M18.5 10c.2-.5.4-1 .4-1.4 0-.9-.7-1.2-1.3-1-.2.8-.4 1.7-.5 2.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </>
  ),
  chrome: (
    <>
      <circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="12" cy="12" r="2.6" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M12 3.5h5l-2.9 5M3.5 12l2.9 5h5.8M14.9 7 6.4 17M20.5 12 14.9 7" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  chromium: (
    <>
      <circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M5.3 7h13.4L15 8.8M18.7 17 12 8M4.5 14l2.5-2.5" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
    </>
  ),
  notepad: (
    <>
      <path d="M6 3.5h12a1 1 0 0 1 1 1v15a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-15a1 1 0 0 1 1-1Z" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M4 7h16M9 3v4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M8 11h8M8 14h8M8 17h5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </>
  ),
  paint: (
    <>
      <path d="M4 11a8 8 0 0 1 16 0c0 2-1 3.5-2.5 3.5h-2A2 2 0 0 0 13.5 17c0 1-.5 2-1.5 2.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M8 10h.01M16 8h.01M19 12h.01M5 13h2" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
      <path d="M9 20h.01M11 21.5h.01" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </>
  ),
  photos: (
    <>
      <rect x="3.5" y="4.5" width="17" height="15" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="9" cy="10" r="1.6" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <path d="m5 17 4.5-4 3 2.5 2.5-2 4 3.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  "task-manager": (
    <>
      <path d="M4 19V5m4 14V9m4 10v-8m4 8V7m4 12V3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </>
  ),
  kitty: (
    <>
      <rect x="3.5" y="4.5" width="17" height="15" rx="2" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M7.5 8.5 11 12l-3.5 3.5M13.5 15.5H17" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  wireshark: (
    <>
      <path d="M4 7c-1 2-1 6 1 9l2-1.5c.4.6 1 1.2 1.7 1.6l-.7 2.4h4l-.7-2.4a6 6 0 1 1-3.1-9L9 5.5H5L4 7Z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M13.5 9.5c1.3 1.6 1.6 3.4 0 5M16 7c2.4 2 3 5 1 8.5" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </>
  ),
  metasploit: (
    <>
      <path d="M12 3 4 7v5c0 4.5 3.5 7.5 8 9 4.5-1.5 8-4.5 8-9V7l-8-4Z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M12 7v10M8 9.5h8M8 13h8" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </>
  ),
  ghidra: (
    <>
      <circle cx="12" cy="9" r="4" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M8.5 12.5 6 17h4l-1 3.5M15.5 12.5 18 17h-4l1 3.5M12 13v3" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  gdb: (
    <>
      <path d="M7 12a5 5 0 1 1 8.4 3.8c1.2 1 1.6 2.4 1 3.7-1.5-1-3-1.2-4.4-.5-.6.4-1.3.5-2 0-1.4-.7-2.9-.5-4.4.5-.6-1.3-.2-2.7 1-3.7A5 5 0 0 1 7 12Z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M12 13v3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </>
  ),
  john: (
    <>
      <path d="M8 4a4 4 0 1 1 0 7.9L3.5 15.7V18.5h2.5v-2h2v-2h2l1.5-1.5A4 4 0 1 1 8 4Z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M6.5 6h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  hashcat: (
    <>
      <path d="M4 8.5 12 4l8 4.5v7L12 20l-8-4.5v-7Z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M5 8.5 12 12l7-3.5M12 12v7.5" stroke="currentColor" strokeWidth="1.3" />
    </>
  ),
  hydra: (
    <>
      <circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M6 15c2-2.5 10-2.5 12 0M6 19c2-2 10-2 12 0M8 10h.01M16 10h.01" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </>
  ),
  sqlmap: (
    <>
      <ellipse cx="12" cy="6" rx="7" ry="3" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <path d="M16 3v5.5m0 0 2-2m-2 2-2-2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  nikto: (
    <>
      <path d="M12 3 5 5.5v5.5c0 4 3 6.5 7 8 4-1.5 7-4 7-8V5.5L12 3Z" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M9 12l2 2 4-4.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  gobuster: (
    <path d="M12 3c-2 1.5-3 3.5-3 5.5 0-.8-3.2-.8-3.2.8 0 1.5.6 2.2-.3 3.7-.5.9-.3 2.5.7 2.5 1.1 0 1.8-1 2.4-2 .3 1.5.6 4.5 4.4 3-1-1-1-2.3-.5-3.4 2 1.5 4-2.5 2-6-1-.4-1.8-.4-2.5-.1Z" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  ),
  aircrack: (
    <>
      <path d="M3.5 9.5a12.5 12.5 0 0 1 17 0M6.5 12.5a8.5 8.5 0 0 1 11 0M9.5 15.5a4.5 4.5 0 0 1 5 0" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M12 18.5h.01M10.5 11l1.5 4 .6-3.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  kismet: (
    <>
      <circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="12" cy="12" r="2.2" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <path d="M12 3.5 12 9.8m0 4.4v6.3M3.5 12h6.3m4.4 0h6.3" stroke="currentColor" strokeWidth="1.3" />
    </>
  ),
  ettercap: (
    <>
      <path d="M7 6 4 9l3 3M17 6l3 3-3 3M9 8h3a3 3 0 0 1 3 3" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M4 16h9l-2 3M4 13v3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  autopsy: (
    <>
      <path d="M3 7h6l2 2h10v10H3V7Z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M9.5 10.5h.01M12.5 10.5h.01M15.5 10.5h.01M9.5 14h.01M12.5 14h.01M15.5 14h.01" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </>
  ),
  volatility: (
    <>
      <path d="M6 6h5v12H6zM13 9h5v6h-5z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M8.5 9.5v5M15.5 10.5v3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </>
  ),
  maltego: (
    <>
      <circle cx="12" cy="12" r="2" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M12 10V5.5M12 14v4.5M10 12H5.5M14 12h4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M7 5.5C9.5 9 9.5 15 7 18.5" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </>
  ),
  reconng: (
    <>
      <circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M12 3.5v4M12 16.5v4M3.5 12h4M16.5 12h4" stroke="currentColor" strokeWidth="1.3" />
      <path d="m12 12 4-3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </>
  ),
  theharvester: (
    <>
      <path d="M4 4c4 3 8 3 12 0 1 3 1 6 0 9-1 4-4 6-8 7L5 14c3 1 6 0 7-3 1-3 0-6-8-7Z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    </>
  ),
  zap: (
    <>
      <path d="M12 3c1.5 1.2 2.5 2.8 2.5 4.5S13 11 12 12.5C11 11 9.5 9.5 9.5 8.5 9.5 5.8 10.5 4.2 12 3Z" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M6 15h12v5H6zM9 15v-2.5h6V15" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
    </>
  ),
  set: (
    <>
      <circle cx="12" cy="8" r="3.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M4 19.5a8 8 0 0 1 16 0M9 5.5 6.5 3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </>
  ),
  meterpreter: (
    <>
      <path d="M5 4h14v6H5zM5 14h14v6H5zM3 7v1M3 17v1M21 7v1M21 17v1" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" strokeLinecap="round" />
      <path d="M9 10.5 11 12l-2 1.5M14.5 13.5H16" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  empire: (
    <>
      <path d="M4 8.5 12 4l8 4.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M5.5 8.5v4L12 20l6.5-7.5v-4M12 20V8.5M8 8.5h.01M16 8.5h.01" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  tor: (
    <>
      <ellipse cx="12" cy="9.5" rx="7" ry="5" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <path d="M12 11v6M9 8c1.5.3 3 .3 4.5 0M12 17c2-.8 5.5.3 6.8 2.5-4.7 2-9 2-13.6 0C7.5 17.3 10 16.2 12 17Z" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  keepass: (
    <>
      <rect x="5" y="10.5" width="14" height="9" rx="2" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3M12 14v.01" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </>
  ),
  mat: (
    <>
      <path d="M6 3.5h8l4 4V20.5H6z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M14 3.5V8h4M8.5 11h6M8.5 14.5h6M8.5 18h4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </>
  ),
  gvm: (
    <>
      <path d="M12 3 6 5.5v5.5c0 4 2.7 6.5 6 8 3.3-1.5 6-4 6-8V5.5L12 3Z" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M8.5 12h.01M12 12h.01M15.5 12h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  searchsploit: (
    <>
      <circle cx="10.5" cy="10.5" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="m14.5 14.5 5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M8.5 10.5h.01M10.5 10.5h.01M12.5 10.5h.01" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
    </>
  ),
};

export const OSIcon: React.FC<IconProps> = ({ name, size = 20, className, style }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" className={className} style={style} aria-hidden="true" fill="none">
    {PATHS[name]}
  </svg>
);

export const APP_ICON_COLORS: Record<string, string> = {
  terminal: "#30d158",
  files: "#f5c518",
  browser: "#4cc2ff",
  settings: "#8e8e93",
  notes: "#ffd60a",
  calculator: "#ff9f0a",
  "system-monitor": "#64d2ff",
  downloads: "#30d158",
  notepad: "#5e9bd6",
  editor: "#7aa2f7",
  burp: "#a6a6a6",
  nmap: "#f07178",
  "system-info": "#34aadc",
  about: "#bf5af2",
  logs: "#5e9bd6",
  trash: "#9aa0a6",
  computer: "#b3b6bd",
  network: "#30d158",
  process: "#64d2ff",
  service: "#5e9bd6",
  users: "#ff9f0a",
  package: "#f5c518",
  registry: "#e3b341",
  cmd: "#4cc2ff",
  powershell: "#2f7ce8",
  device: "#8e8e93",
  disk: "#f78c6c",
  "app-grid": "#a855f7",
  edge: "#35b6e0",
  firefox: "#ff6f3d",
  chrome: "#4285f4",
  chromium: "#4cc2ff",
  paint: "#35a0ee",
  photos: "#2ea0e2",
  "task-manager": "#f5c518",
  kitty: "#c792ea",
  wireshark: "#5fa8a0",
  metasploit: "#3ba55d",
  ghidra: "#c97bff",
  gdb: "#ff9f0a",
  john: "#f5c518",
  hashcat: "#e0af68",
  hydra: "#5e9bd6",
  sqlmap: "#3f86c9",
  nikto: "#ef5350",
  gobuster: "#f07178",
  aircrack: "#30d158",
  kismet: "#00d9ff",
  ettercap: "#ff6b9d",
  autopsy: "#9aa7b4",
  volatility: "#b48ead",
  maltego: "#66bb6a",
  reconng: "#64d2ff",
  theharvester: "#f78c6c",
  zap: "#c1549a",
  set: "#ff9f0a",
  meterpreter: "#f5c518",
  empire: "#bf5af2",
  tor: "#7b62c9",
  keepass: "#52b788",
  mat: "#8b98a8",
  gvm: "#4aa3df",
  searchsploit: "#e6c54f",
};
