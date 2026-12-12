// ============================================================================
// CYBER ARENA OS — Shared types
// ============================================================================

/** One of the six selectable desktop environments. */
export type EnvironmentId = "windows" | "ubuntu" | "debian" | "kali" | "parrot" | "arch";

export interface WindowRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export type SnapState = "left" | "right" | "full" | null;

export interface OSWindow {
  /** App id (registry key). */
  appId: string;
  /** Stable instance id for multi-window support. */
  winId: string;
  title: string;
  rect: WindowRect;
  minimized: boolean;
  maximized: boolean;
  snap: SnapState;
  z: number;
  workspace: number;
  /** Hyprland-style floating override (tiling desktops only). */
  floating?: boolean;
  /** Optional app-specific persisted state. */
  appState: Record<string, unknown>;
}

export interface Workspace {
  id: number;
  label: string;
}

export type OSNotificationKind = "success" | "info" | "warn" | "error";

export interface OSNotification {
  id: string;
  kind: OSNotificationKind;
  title: string;
  message: string;
  time: number;
  read: boolean;
  appId?: string;
}

export interface DesktopIcon {
  id: string;
  label: string;
  icon: string;
  appId?: string;
  href?: string;
  x: number;
  y: number;
  selected?: boolean;
}

export type TerminalThemeName =
  | "cyber-green"
  | "blue-matrix"
  | "amber-crt"
  | "ubuntu"
  | "debian"
  | "parrot"
  | "kali"
  | "arch"
  | "windows"
  | "monokai"
  | "tokyo-night"
  | "nord"
  | "dracula"
  | "solarized"
  | "gruvbox"
  | "glass"
  | "stealth";
