// ============================================================================
// CYBER ARENA OS — Environment definitions
// Six desktop environments, each with its own identity: colors, fonts,
// wallpaper, window chrome, taskbar styling, boot sequence and lock screen.
// ============================================================================

import type { EnvironmentId, TerminalThemeName } from "./types";

export interface EnvironmentTheme {
  /** Primary accent (taskbar highlights, focus rings). */
  accent: string;
  /** Secondary accent. */
  accent2: string;
  /** Window title bar tint. */
  chrome: string;
  /** Taskbar/dock background. */
  taskbarBg: string;
  /** Window title bar background. */
  titlebarBg: string;
  /** Font for the whole environment. */
  font: string;
  /** Terminal font stack. */
  monoFont: string;
}

export interface EnvironmentBootPhase {
  label: string;
  detail: string;
}

export interface EnvironmentDef {
  id: EnvironmentId;
  name: string;
  fullName: string;
  tagline: string;
  category: "windows" | "linux";
  desktop: "windows-taskbar" | "gnome-top" | "hyprland-top";
  /** 0 = bottom taskbar, 1 = top bar (GNOME/Hyprland style). */
  taskbarPosition: "bottom" | "top";
  /** Launcher paradigm: Windows Start, GNOME overview, or tiling compositor. */
  launcher: "start" | "overview" | "tiling";
  /** Label shown on the system-menu button. */
  systemMenu: string;
  /** Where window controls (close/min/max) sit. */
  windowControls: "left" | "right";
  /** Apps pinned in the taskbar/dock launcher. */
  dockApps: string[];
  /** Default terminal prompt, with placeholders replaced at runtime. */
  prompt: string;
  /** Environment-specific app display names (appId → label). */
  terminology: Record<string, string>;
  /** Keyboard shortcuts this environment recognises (Super = Win/Meta). */
  shortcuts: { keys: string; label: string; action: string }[];
  /** Notification presentation. */
  notifications: "toast" | "banner";
  theme: EnvironmentTheme;
  terminalTheme: TerminalThemeName;
  /** Boot log lines shown during startup. */
  bootPhases: EnvironmentBootPhase[];
  bootLogo: string;
  /** Default wallpaper gradient/css used until a custom one is chosen. */
  defaultWallpaper: string;
  /** Wallpaper component id from the wallpaper library. */
  wallpaperId: string;
  /** Default desktop icons (app ids) pre-placed on first boot. */
  defaultApps: string[];
  /** Hint for lock screen header. */
  lockHint: string;
}

export const ENVIRONMENTS: Record<EnvironmentId, EnvironmentDef> = {
  windows: {
    id: "windows",
    name: "Windows",
    fullName: "Windows 11 Workspace",
    tagline: "Corporate desktop environment",
    category: "windows",
    desktop: "windows-taskbar",
    taskbarPosition: "bottom",
    launcher: "start",
    systemMenu: "Start",
    windowControls: "right",
    dockApps: ["terminal", "files", "browser", "settings"],
    prompt: "student@CYBERLAB C:\\Users\\student>",
    terminology: {
      terminal: "Command Prompt",
      files: "File Explorer",
      notes: "Notepad",
      settings: "Settings",
      "system-monitor": "Task Manager",
      logs: "Event Viewer",
      downloads: "Downloads",
      objectives: "Objectives",
      "software-center": "Store",
      network: "Network Connections",
      processes: "Task Manager",
      services: "Services",
      users: "Local Users",
      registry: "Registry Editor",
      "hex-viewer": "Hex Editor",
    },
    shortcuts: [
      { keys: "Win", label: "Open Start menu", action: "open-launcher" },
      { keys: "Win + E", label: "Open File Explorer", action: "open files" },
      { keys: "Win + 1…9", label: "Launch pinned apps", action: "launch-pinned" },
      { keys: "Alt + Tab", label: "Switch windows", action: "alt-tab" },
      { keys: "Win + L", label: "Lock desktop", action: "lock" },
      { keys: "Win + D", label: "Show desktop", action: "minimize-all" },
    ],
    notifications: "toast",
    theme: {
      accent: "#4cc2ff",
      accent2: "#3a8fe0",
      chrome: "#1c1f26",
      taskbarBg: "rgba(18, 20, 26, 0.82)",
      titlebarBg: "#1e222b",
      font: "'Segoe UI', 'Inter', system-ui, sans-serif",
      monoFont: "'Cascadia Mono', 'JetBrains Mono', monospace",
    },
    terminalTheme: "windows",
    bootLogo: "WIN",
    bootPhases: [
      { label: "Initializing hardware", detail: "BIOS v2026 · 8192MB RAM" },
      { label: "Loading kernel", detail: "ntoskrnl.exe · windows-sim" },
      { label: "Mounting filesystem", detail: "C: NTFS (simulated)" },
      { label: "Starting services", detail: "WinSock · SMB · RPC" },
      { label: "Starting network", detail: "eth0 10.10.20.15/24" },
      { label: "Loading desktop", detail: "explorer.exe shell" },
      { label: "Ready", detail: "Session restored" },
    ],
    defaultWallpaper:
      "radial-gradient(1200px 700px at 70% 110%, #0b3a5e 0%, transparent 60%), linear-gradient(160deg, #0a111c 0%, #0d1117 100%)",
    wallpaperId: "windows-flow",
    defaultApps: ["terminal", "files", "browser", "notepad", "settings", "downloads"],
    lockHint: "Press Enter or click to unlock the workspace",
  },

  ubuntu: {
    id: "ubuntu",
    name: "Ubuntu",
    fullName: "Ubuntu 24.04 LTS",
    tagline: "GNOME desktop environment",
    category: "linux",
    desktop: "gnome-top",
    taskbarPosition: "top",
    launcher: "overview",
    systemMenu: "Activities",
    windowControls: "right",
    dockApps: ["terminal", "files", "browser", "settings"],
    prompt: "student@ubuntu:~$",
    terminology: {
      terminal: "Terminal",
      files: "Files",
      notes: "Text Editor",
      settings: "Settings",
      "system-monitor": "System Monitor",
      logs: "System Logs",
      downloads: "Downloads",
      objectives: "Objectives",
      "software-center": "Software Center",
      network: "Network",
      processes: "Processes",
      services: "Services",
      users: "Users",
      disks: "Disks",
      "hex-viewer": "Hex Viewer",
    },
    shortcuts: [
      { keys: "Super", label: "Activities overview", action: "open-launcher" },
      { keys: "Super + Enter", label: "Open Terminal", action: "open terminal" },
      { keys: "Super + A", label: "Application grid", action: "open-app-grid" },
      { keys: "Alt + Tab", label: "Switch windows", action: "alt-tab" },
      { keys: "Super + D", label: "Show desktop", action: "minimize-all" },
    ],
    notifications: "toast",
    theme: {
      accent: "#e95420",
      accent2: "#f47834",
      chrome: "#2b1a12",
      taskbarBg: "rgba(24, 16, 12, 0.78)",
      titlebarBg: "#251812",
      font: "'Ubuntu', 'Inter', system-ui, sans-serif",
      monoFont: "'Ubuntu Mono', 'JetBrains Mono', monospace",
    },
    terminalTheme: "ubuntu",
    bootLogo: "UB",
    bootPhases: [
      { label: "BIOS initializing", detail: "GNOME · 4096MB RAM" },
      { label: "Loading kernel", detail: "6.8.0-cyber-arena-generic" },
      { label: "Mounting filesystem", detail: "/ ext4 (simulated)" },
      { label: "Starting services", detail: "systemd · ssh · dbus" },
      { label: "Starting network", detail: "eth0 10.10.20.15/24" },
      { label: "Loading shell", detail: "gnome-shell" },
      { label: "Ready", detail: "Workspace restored" },
    ],
    defaultWallpaper:
      "radial-gradient(1100px 650px at 25% 0%, #7a2f16 0%, transparent 55%), linear-gradient(165deg, #1a0d07 0%, #0d1117 100%)",
    wallpaperId: "ubuntu-aurora",
    defaultApps: ["terminal", "files", "browser", "notes", "settings", "system-monitor"],
    lockHint: "Enter your passphrase to resume the session",
  },

  debian: {
    id: "debian",
    name: "Debian",
    fullName: "Debian 12 (Bookworm)",
    tagline: "GNOME desktop environment",
    category: "linux",
    desktop: "gnome-top",
    taskbarPosition: "top",
    launcher: "overview",
    systemMenu: "Activities",
    windowControls: "right",
    dockApps: ["terminal", "files", "browser", "settings"],
    prompt: "student@debian:~$",
    terminology: {
      terminal: "Terminal",
      files: "Files",
      notes: "Text Editor",
      settings: "Settings",
      "system-monitor": "System Monitor",
      logs: "System Logs",
      downloads: "Downloads",
      objectives: "Objectives",
      "software-center": "Software",
      network: "Network",
      processes: "Processes",
      services: "Services",
      users: "Users",
      disks: "Disks",
    },
    shortcuts: [
      { keys: "Super", label: "Activities overview", action: "open-launcher" },
      { keys: "Super + Enter", label: "Open Terminal", action: "open terminal" },
      { keys: "Alt + Tab", label: "Switch windows", action: "alt-tab" },
    ],
    notifications: "toast",
    theme: {
      accent: "#d70a53",
      accent2: "#e3356f",
      chrome: "#2a0d18",
      taskbarBg: "rgba(24, 12, 18, 0.78)",
      titlebarBg: "#261019",
      font: "'Inter', 'Noto Sans', system-ui, sans-serif",
      monoFont: "'JetBrains Mono', 'DejaVu Sans Mono', monospace",
    },
    terminalTheme: "debian",
    bootLogo: "DB",
    bootPhases: [
      { label: "GRUB loading", detail: "Debian 12 (simulated)" },
      { label: "Loading kernel", detail: "6.1.0-cyber-arena" },
      { label: "Mounting filesystem", detail: "/ ext4 (simulated)" },
      { label: "Starting services", detail: "systemd · ssh · cups" },
      { label: "Starting network", detail: "eth0 10.10.20.15/24" },
      { label: "Loading shell", detail: "gnome-shell" },
      { label: "Ready", detail: "Session restored" },
    ],
    defaultWallpaper:
      "radial-gradient(1100px 650px at 75% 0%, #5c1030 0%, transparent 55%), linear-gradient(165deg, #16070d 0%, #0d1117 100%)",
    wallpaperId: "debian-grid",
    defaultApps: ["terminal", "files", "browser", "editor", "settings", "downloads"],
    lockHint: "Enter your passphrase to resume the session",
  },

  kali: {
    id: "kali",
    name: "Kali Linux",
    fullName: "Kali Linux 2026",
    tagline: "Offensive security toolkit",
    category: "linux",
    desktop: "gnome-top",
    taskbarPosition: "top",
    launcher: "overview",
    systemMenu: "Applications",
    windowControls: "right",
    dockApps: ["terminal", "files", "browser", "nmap", "burp", "settings"],
    prompt: "student@kali:~#",
    terminology: {
      terminal: "Kali Terminal",
      files: "Files",
      notes: "Mousepad",
      settings: "Settings",
      "system-monitor": "System Monitor",
      logs: "System Logs",
      downloads: "Downloads",
      objectives: "Objectives",
      "software-center": "Software Center",
      network: "Network",
      processes: "Processes",
      services: "Services",
      users: "Users",
      disks: "Disks",
      "hex-viewer": "Hex Viewer",
      cmd: "Command Shell",
    },
    shortcuts: [
      { keys: "Super", label: "Applications menu", action: "open-launcher" },
      { keys: "Super + T", label: "Open terminal", action: "open terminal" },
      { keys: "Ctrl + Alt + T", label: "Open terminal", action: "open terminal" },
      { keys: "Alt + Tab", label: "Switch windows", action: "alt-tab" },
    ],
    notifications: "toast",
    theme: {
      accent: "#3f86c9",
      accent2: "#66a9e6",
      chrome: "#101d2e",
      taskbarBg: "rgba(12, 20, 30, 0.8)",
      titlebarBg: "#14202e",
      font: "'Inter', system-ui, sans-serif",
      monoFont: "'JetBrains Mono', 'Hack', monospace",
    },
    terminalTheme: "kali",
    bootLogo: "KALI",
    bootPhases: [
      { label: "GRUB loading", detail: "Kali GNU/Linux (simulated)" },
      { label: "Loading kernel", detail: "6.9.0-kali-cyber" },
      { label: "Mounting filesystem", detail: "/ overlay (simulated)" },
      { label: "Starting services", detail: "systemd · ssh · tor" },
      { label: "Starting network", detail: "eth0 10.10.20.15/24" },
      { label: "Loading desktop", detail: "gnome-shell + tools" },
      { label: "Ready", detail: "Offensive toolkit online" },
    ],
    defaultWallpaper:
      "radial-gradient(1200px 700px at 30% -10%, #16395e 0%, transparent 55%), radial-gradient(900px 500px at 100% 0%, #0c1f33 0%, transparent 50%), linear-gradient(165deg, #0a1018 0%, #0d1117 100%)",
    wallpaperId: "kali-nodes",
    defaultApps: ["terminal", "files", "browser", "burp", "nmap", "settings", "system-monitor"],
    lockHint: "Enter your passphrase to resume the session",
  },

  parrot: {
    id: "parrot",
    name: "Parrot OS",
    fullName: "Parrot OS Security",
    tagline: "Privacy-first security distro",
    category: "linux",
    desktop: "gnome-top",
    taskbarPosition: "top",
    launcher: "overview",
    systemMenu: "Applications",
    windowControls: "right",
    dockApps: ["terminal", "files", "browser", "nmap", "settings"],
    prompt: "student@parrot:~$",
    terminology: {
      terminal: "Terminal",
      files: "Files",
      notes: "Text Editor",
      settings: "Settings",
      "system-monitor": "System Monitor",
      logs: "System Logs",
      downloads: "Downloads",
      objectives: "Objectives",
      "software-center": "Software Center",
      network: "Network",
      processes: "Processes",
      services: "Services",
      users: "Users",
      disks: "Disks",
      "hex-viewer": "Hex Viewer",
    },
    shortcuts: [
      { keys: "Super", label: "Applications menu", action: "open-launcher" },
      { keys: "Ctrl + Alt + T", label: "Open terminal", action: "open terminal" },
      { keys: "Alt + Tab", label: "Switch windows", action: "alt-tab" },
    ],
    notifications: "toast",
    theme: {
      accent: "#14b8a6",
      accent2: "#2dd4bf",
      chrome: "#0e2622",
      taskbarBg: "rgba(10, 24, 22, 0.8)",
      titlebarBg: "#10241f",
      font: "'Inter', system-ui, sans-serif",
      monoFont: "'JetBrains Mono', 'Hack', monospace",
    },
    terminalTheme: "parrot",
    bootLogo: "P",
    bootPhases: [
      { label: "Bootloader", detail: "Parrot GNU/Linux (simulated)" },
      { label: "Loading kernel", detail: "6.6.0-parrot-cyber" },
      { label: "Mounting filesystem", detail: "/ overlay (simulated)" },
      { label: "Starting services", detail: "systemd · ssh · firewall" },
      { label: "Starting network", detail: "eth0 10.10.20.15/24" },
      { label: "Loading desktop", detail: "MATE shell" },
      { label: "Ready", detail: "Secure workspace online" },
    ],
    defaultWallpaper:
      "radial-gradient(1100px 650px at 70% -10%, #0d4036 0%, transparent 55%), linear-gradient(165deg, #071612 0%, #0d1117 100%)",
    wallpaperId: "parrot-pulse",
    defaultApps: ["terminal", "files", "browser", "notes", "settings", "system-monitor"],
    lockHint: "Enter your passphrase to resume the session",
  },

  arch: {
    id: "arch",
    name: "Arch Linux",
    fullName: "Arch Linux · Hyprland",
    tagline: "Rolling release tiling desktop",
    category: "linux",
    desktop: "hyprland-top",
    taskbarPosition: "top",
    launcher: "tiling",
    systemMenu: "Super",
    windowControls: "right",
    dockApps: ["terminal", "files", "browser", "settings"],
    prompt: "student@arch:~$",
    terminology: {
      terminal: "Terminal (kitty)",
      files: "Files",
      notes: "Text Editor",
      settings: "Settings",
      "system-monitor": "System Monitor",
      logs: "System Logs",
      downloads: "Downloads",
      objectives: "Objectives",
      "software-center": "Package Manager",
      network: "Network",
      processes: "Processes",
      services: "Services",
      users: "Users",
      disks: "Disks",
      "hex-viewer": "Hex Viewer",
    },
    shortcuts: [
      { keys: "Super + Q", label: "Close focused window", action: "close-focused" },
      { keys: "Super + Enter", label: "Open terminal", action: "open terminal" },
      { keys: "Super + 1…9", label: "Switch workspace", action: "workspace-n" },
      { keys: "Super + Space", label: "Toggle floating", action: "toggle-float" },
      { keys: "Super + Shift + Q", label: "Lock / exit", action: "lock" },
      { keys: "Alt + Tab", label: "Switch windows", action: "alt-tab" },
    ],
    notifications: "banner",
    theme: {
      accent: "#7aa2f7",
      accent2: "#bb9af7",
      chrome: "#10131c",
      taskbarBg: "rgba(13, 16, 24, 0.78)",
      titlebarBg: "#151a26",
      font: "'Inter', system-ui, sans-serif",
      monoFont: "'JetBrains Mono', 'Fira Code', monospace",
    },
    terminalTheme: "arch",
    bootLogo: "ARCH",
    bootPhases: [
      { label: "Bootloader", detail: "systemd-boot · Arch (simulated)" },
      { label: "Loading kernel", detail: "6.10.0-arch-cyber" },
      { label: "Mounting filesystem", detail: "/ btrfs (simulated)" },
      { label: "Starting services", detail: "systemd · ssh · pipewire" },
      { label: "Starting network", detail: "eth0 10.10.20.15/24" },
      { label: "Loading compositor", detail: "Hyprland wayland" },
      { label: "Ready", detail: "Tiling workspace online" },
    ],
    defaultWallpaper:
      "radial-gradient(1200px 700px at 50% 0%, #1a2340 0%, transparent 60%), linear-gradient(165deg, #0b0e16 0%, #0d1117 100%)",
    wallpaperId: "arch-waves",
    defaultApps: ["terminal", "files", "browser", "editor", "settings", "system-monitor"],
    lockHint: "Enter your passphrase to resume the session",
  },
};

export const ENVIRONMENT_LIST: EnvironmentDef[] = Object.values(ENVIRONMENTS);

export function getEnvironment(id: string | null | undefined): EnvironmentDef {
  return ENVIRONMENTS[(id as EnvironmentId) ?? "ubuntu"] ?? ENVIRONMENTS.ubuntu;
}

/** Map an attack template id to its closest environment. */
export function environmentForMachine(os: string, templateId: string | undefined): EnvironmentDef {
  if (os === "windows") return ENVIRONMENTS.windows;
  const map: Record<string, EnvironmentId> = {
    kali: "kali",
    ubuntu: "ubuntu",
    debian: "debian",
    parrot: "parrot",
  };
  return ENVIRONMENTS[map[templateId ?? ""] ?? "ubuntu"];
}
