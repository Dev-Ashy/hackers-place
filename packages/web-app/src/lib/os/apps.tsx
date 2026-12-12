// ============================================================================
// CYBER ARENA OS — App registry (code-split with React.lazy)
// ============================================================================

import { lazy, type ComponentType } from "react";
import type { IconName } from "./icons";
import type { EnvironmentId } from "./types";

export interface AppProps {
  slug: string;
  winId: string;
  /** App id from the registry (e.g. "cmd" vs "powershell"). */
  appId: string;
  /** Persisted per-window app state (set via setAppState). */
  appState: Record<string, unknown>;
  setAppState: (state: Record<string, unknown>) => void;
}

export type AppCategory =
  | "core"
  | "linux"
  | "security"
  | "windows"
  | "system"
  // Kali / Parrot tool categories (keyed → their OS-specific grouping).
  | "information-gathering"
  | "vulnerability-analysis"
  | "web-analysis"
  | "password-attacks"
  | "wireless-attacks"
  | "sniffing-spoofing"
  | "exploitation"
  | "post-exploitation"
  | "forensics"
  | "reverse-engineering"
  | "privacy-anonymity";

export interface AppDef {
  id: string;
  name: string;
  icon: IconName;
  color: string;
  /** Short description shown in the launcher. */
  description: string;
  /** Category grouping in the launcher. */
  category: AppCategory;
  /** Environments that surface this app ([] = all). */
  envs: EnvironmentId[] | "all";
  /** Human-readable group heading shown in OS launchers (defaults to category). */
  group?: string;
  /** True when this app has NO real implementation and opens the simulated window. */
  simulated?: boolean;
  /** Versions/detail appended to the simulated window (e.g. "v11.1-r6"). */
  version?: string;
  /** Keyboard shortcut hint (display only). */
  shortcut?: string;
  /** Default window size on first open. */
  defaultSize: { w: number; h: number };
  minSize: { w: number; h: number };
  /** Single instance per desktop (focus existing instead of opening a new one). */
  singleton?: boolean;
  component: ComponentType<AppProps>;
}

/** Generic fallback window for applications without a real implementation. */
const SIMULATED = lazy(() => import("@/components/os/apps/SimulatedApp"));

const ALL: EnvironmentId[] = ["windows", "ubuntu", "debian", "kali", "parrot", "arch"];
const LINUX: EnvironmentId[] = ["ubuntu", "debian", "kali", "parrot", "arch"];
const WINDOWS: EnvironmentId[] = ["windows"];
const SECURITY: EnvironmentId[] = ["kali", "parrot"];

const DEF_SIZE = { w: 680, h: 460 };
const DEF_MIN = { w: 440, h: 280 };

/** Build a simulated (placeholder) AppDef pointing at the generic window. */
function sim(
  id: AppId,
  name: string,
  icon: IconName,
  color: string,
  category: AppCategory,
  group: string,
  envs: EnvironmentId[] | "all",
  extra?: Partial<Omit<AppDef, "id" | "name" | "icon" | "color" | "category" | "group" | "envs" | "component">>
): AppDef {
  const { description, ...rest } = extra ?? {};
  return {
    id,
    name,
    icon,
    color,
    description: description ?? `${name} — represented inside the F Society simulation.`,
    category,
    group,
    envs,
    simulated: true,
    singleton: true,
    defaultSize: DEF_SIZE,
    minSize: DEF_MIN,
    component: SIMULATED,
    ...rest,
  };
}

/** Build an AppDef that maps to a real implementation via the WM alias map. */
function alias(
  id: AppId,
  name: string,
  icon: IconName,
  color: string,
  target: string,
  envs: EnvironmentId[] | "all" = "all",
  extra?: Partial<Omit<AppDef, "id" | "name" | "icon" | "color" | "category" | "envs" | "component">>
): AppDef {
  return {
    id,
    name,
    icon,
    color,
    description: extra?.description ?? `${name} — opens the workspace's ${target} application.`,
    category: "core",
    envs,
    singleton: true,
    defaultSize: DEF_SIZE,
    minSize: DEF_MIN,
    ...extra,
    // Components are resolved through the alias map in the window manager, so
    // every alias renders through its real implementation (never a placeholder).
    component: lazy(() => import("@/components/os/apps/SimulatedApp")),
  };
}

/** Aliases that resolve to a real app id (single instance per desktop). */
export const APP_ALIASES: Record<string, { id: string; title?: string }> = {
  edge: { id: "browser", title: "Microsoft Edge" },
  firefox: { id: "browser", title: "Firefox" },
  chromium: { id: "browser", title: "Chromium" },
  "windows-terminal": { id: "terminal", title: "Windows Terminal" },
  "file-explorer": { id: "files", title: "File Explorer" },
  notepad: { id: "notes", title: "Notepad" },
  wordpad: { id: "notes", title: "WordPad" },
  "text-editor": { id: "notes", title: "Text Editor" },
  "gnome-calculator": { id: "calculator", title: "Calculator" },
  "calculator-windows": { id: "calculator", title: "Calculator" },
  "task-manager": { id: "system-monitor", title: "Task Manager" },
  "log-viewer": { id: "logs", title: "Log Viewer" },
  "downloads-windows": { id: "downloads", title: "Downloads" },
};

/** Resolve an app id to its real implementation (identity for real apps). */
export function resolveAppId(id: string): { id: string; title?: string } {
  return APP_ALIASES[id] ?? { id };
}

export type AppId =
  | "app-locked"
  | "terminal"
  | "files"
  | "browser"
  | "notes"
  | "settings"
  | "system-monitor"
  | "system-info"
  | "about"
  | "downloads"
  | "logs"
  | "calculator"
  | "objectives"
  | "network"
  | "processes"
  | "services"
  | "users"
  | "software-center"
  | "hex-viewer"
  | "cmd"
  | "powershell"
  | "registry"
  | "event-viewer"
  | "device-manager"
  | "disks"
  | "package-manager"
  | "control-panel"
  // --- Windows 11 application catalog ---
  | "edge"
  | "chrome"
  | "file-explorer"
  | "notepad"
  | "wordpad"
  | "calculator-windows"
  | "paint"
  | "photos"
  | "task-manager"
  | "windows-terminal"
  | "downloads-windows"
  // --- GNOME / Linux application catalog ---
  | "firefox"
  | "chromium"
  | "text-editor"
  | "gnome-calculator"
  | "log-viewer"
  // --- Hybrid terminals & launchers ---
  | "kitty"
  | "foot"
  // --- Kali / Parrot security tool catalog ---
  | "wireshark"
  | "burp"
  | "nmap-zenmap"
  | "maltego"
  | "recon-ng"
  | "theharvester"
  | "nikto"
  | "gvm"
  | "searchsploit"
  | "owasp-zap"
  | "sqlmap"
  | "john-the-ripper"
  | "hashcat"
  | "hydra"
  | "aircrack-ng"
  | "kismet"
  | "ettercap"
  | "metasploit"
  | "set-toolkit"
  | "meterpreter"
  | "empire"
  | "autopsy"
  | "volatility"
  | "ghidra"
  | "gdb"
  | "tor-browser"
  | "armitage"
  | "beef"
  | "wifite"
  | "fern-wifi-cracker"
  | "responder"
  | "mimikatz"
  | "bloodhound"
  | "netdiscover"
  | "nbtscan"
  | "openvas"
  | "laudanum"
  | "insertion"
  | "msfpayload"
  | "weevely"
  | "sherlock"
  | "exiftool"
  | "binwalk"
  | "foremost"
  | "bulk-extractor"
  | "stegseek"
  | "nuclei"
  | "whatweb"
  | "dirb"
  | "ffuf"
  | "amass"
  | "masscan"
  | "openssh"
  | "keepassxc"
  | "mat"
  | "anon-surf"
  | "secure-delete"
  | "gpg";

export const APPS: Record<AppId, AppDef> = {
  // Internal lock-screen window: opened by the window manager when a launch is
  // blocked by the app unlock system. envs: [] keeps it out of every launcher.
  "app-locked": {
    id: "app-locked",
    name: "Application Access",
    icon: "lock",
    color: "#f5c518",
    description: "Application locked until the required F Society level.",
    category: "system",
    envs: [],
    singleton: false,
    defaultSize: { w: 520, h: 360 },
    minSize: { w: 420, h: 300 },
    component: lazy(() => import("@/components/os/apps/AppLockedApp")),
  },
  terminal: {
    id: "terminal",
    name: "Terminal",
    icon: "terminal",
    color: "#30d158",
    description: "Interactive shell routed through the simulation engine.",
    category: "core",
    envs: "all",
    shortcut: "Super+Enter",
    defaultSize: { w: 820, h: 500 },
    minSize: { w: 480, h: 260 },
    singleton: true,
    component: lazy(() => import("@/components/os/apps/TerminalApp")),
  },
  files: {
    id: "files",
    name: "Files",
    icon: "files",
    color: "#f5c518",
    description: "Browse and edit the simulated filesystem.",
    category: "core",
    envs: "all",
    defaultSize: { w: 820, h: 520 },
    minSize: { w: 520, h: 300 },
    component: lazy(() => import("@/components/os/apps/FilesApp")),
  },
  browser: {
    id: "browser",
    name: "Browser",
    icon: "browser",
    color: "#4cc2ff",
    description: "Browse simulated web apps and network targets.",
    category: "core",
    envs: "all",
    defaultSize: { w: 860, h: 540 },
    minSize: { w: 520, h: 300 },
    singleton: true,
    component: lazy(() => import("@/components/os/apps/BrowserApp")),
  },
  notes: {
    id: "notes",
    name: "Notes",
    icon: "notes",
    color: "#ffd60a",
    description: "A scratchpad for your findings.",
    category: "core",
    envs: "all",
    defaultSize: { w: 640, h: 440 },
    minSize: { w: 400, h: 260 },
    component: lazy(() => import("@/components/os/apps/NotesApp")),
  },
  settings: {
    id: "settings",
    name: "Settings",
    icon: "settings",
    color: "#9aa0a6",
    description: "Customize the simulated environment.",
    category: "core",
    envs: "all",
    defaultSize: { w: 760, h: 540 },
    minSize: { w: 560, h: 340 },
    singleton: true,
    component: lazy(() => import("@/components/os/apps/SettingsApp")),
  },
  "system-monitor": {
    id: "system-monitor",
    name: "System Monitor",
    icon: "system-monitor",
    color: "#64d2ff",
    description: "Simulated CPU, memory, disk and network gauges.",
    category: "system",
    envs: "all",
    defaultSize: { w: 680, h: 500 },
    minSize: { w: 440, h: 320 },
    component: lazy(() => import("@/components/os/apps/SystemMonitorApp")),
  },
  "system-info": {
    id: "system-info",
    name: "System Info",
    icon: "system-info",
    color: "#34aadc",
    description: "Hardware and OS details of the simulated machine.",
    category: "system",
    envs: "all",
    defaultSize: { w: 620, h: 460 },
    minSize: { w: 420, h: 300 },
    singleton: true,
    component: lazy(() => import("@/components/os/apps/SystemInfoApp")),
  },
  about: {
    id: "about",
    name: "About",
    icon: "about",
    color: "#bf5af2",
    description: "About the F Society simulated OS.",
    category: "core",
    envs: "all",
    defaultSize: { w: 560, h: 420 },
    minSize: { w: 400, h: 300 },
    singleton: true,
    component: lazy(() => import("@/components/os/apps/AboutApp")),
  },
  downloads: {
    id: "downloads",
    name: "Downloads",
    icon: "downloads",
    color: "#30d158",
    description: "Files fetched in this workspace.",
    category: "core",
    envs: "all",
    defaultSize: { w: 620, h: 420 },
    minSize: { w: 420, h: 280 },
    component: lazy(() => import("@/components/os/apps/DownloadsApp")),
  },
  logs: {
    id: "logs",
    name: "Event Log",
    icon: "logs",
    color: "#5e9bd6",
    description: "Live command and system event history.",
    category: "system",
    envs: "all",
    defaultSize: { w: 680, h: 460 },
    minSize: { w: 440, h: 300 },
    component: lazy(() => import("@/components/os/apps/LogsApp")),
  },
  calculator: {
    id: "calculator",
    name: "Calculator",
    icon: "calculator",
    color: "#ff9f0a",
    description: "A simple scientific calculator.",
    category: "core",
    envs: "all",
    defaultSize: { w: 340, h: 460 },
    minSize: { w: 300, h: 420 },
    component: lazy(() => import("@/components/os/apps/CalculatorApp")),
  },
  objectives: {
    id: "objectives",
    name: "Objectives",
    icon: "star",
    color: "#f5c518",
    description: "Room objectives and hints.",
    category: "core",
    envs: "all",
    defaultSize: { w: 640, h: 460 },
    minSize: { w: 440, h: 300 },
    singleton: true,
    component: lazy(() => import("@/components/os/apps/ObjectivesApp")),
  },
  network: {
    id: "network",
    name: "Network",
    icon: "network",
    color: "#30d158",
    description: "Interfaces, routes, DNS and open ports.",
    category: "system",
    envs: "all",
    defaultSize: { w: 700, h: 500 },
    minSize: { w: 460, h: 320 },
    component: lazy(() => import("@/components/os/apps/NetworkApp")),
  },
  processes: {
    id: "processes",
    name: "Processes",
    icon: "process",
    color: "#64d2ff",
    description: "Simulated running processes and services.",
    category: "system",
    envs: "all",
    defaultSize: { w: 700, h: 480 },
    minSize: { w: 460, h: 320 },
    component: lazy(() => import("@/components/os/apps/ProcessesApp")),
  },
  services: {
    id: "services",
    name: "Services",
    icon: "service",
    color: "#5e9bd6",
    description: "Simulated system services and their state.",
    category: "system",
    envs: "all",
    defaultSize: { w: 680, h: 460 },
    minSize: { w: 440, h: 300 },
    component: lazy(() => import("@/components/os/apps/ServicesApp")),
  },
  users: {
    id: "users",
    name: "Users",
    icon: "users",
    color: "#ff9f0a",
    description: "Accounts on the simulated machine.",
    category: "system",
    envs: "all",
    defaultSize: { w: 620, h: 460 },
    minSize: { w: 420, h: 300 },
    component: lazy(() => import("@/components/os/apps/UsersApp")),
  },
  "software-center": {
    id: "software-center",
    name: "Software Center",
    icon: "app-grid",
    color: "#a855f7",
    description: "Browse applications installed on the image.",
    category: "linux",
    envs: LINUX,
    defaultSize: { w: 720, h: 500 },
    minSize: { w: 460, h: 320 },
    component: lazy(() => import("@/components/os/apps/SoftwareCenterApp")),
  },
  "package-manager": {
    id: "package-manager",
    name: "Package Manager",
    icon: "package",
    color: "#f5c518",
    description: "Simulated apt/pacman package manager.",
    category: "linux",
    envs: LINUX,
    defaultSize: { w: 680, h: 480 },
    minSize: { w: 440, h: 300 },
    component: lazy(() => import("@/components/os/apps/PackageManagerApp")),
  },
  disks: {
    id: "disks",
    name: "Disks",
    icon: "disk",
    color: "#f78c6c",
    description: "Simulated block devices and mount points.",
    category: "linux",
    envs: LINUX,
    defaultSize: { w: 620, h: 440 },
    minSize: { w: 420, h: 300 },
    component: lazy(() => import("@/components/os/apps/DisksApp")),
  },
  "hex-viewer": {
    id: "hex-viewer",
    name: "Hex Viewer",
    icon: "code",
    color: "#7aa2f7",
    description: "Inspect simulated file contents as hex.",
    category: "security",
    envs: "all",
    defaultSize: { w: 660, h: 480 },
    minSize: { w: 440, h: 300 },
    component: lazy(() => import("@/components/os/apps/HexViewerApp")),
  },
  cmd: {
    id: "cmd",
    name: "Command Prompt",
    icon: "cmd",
    color: "#4cc2ff",
    description: "Windows-style shell (simulated).",
    category: "windows",
    envs: WINDOWS,
    defaultSize: { w: 760, h: 460 },
    minSize: { w: 480, h: 260 },
    singleton: true,
    component: lazy(() => import("@/components/os/apps/ShellApp")),
  },
  powershell: {
    id: "powershell",
    name: "PowerShell",
    icon: "powershell",
    color: "#2f7ce8",
    description: "PowerShell-style shell (simulated).",
    category: "windows",
    envs: WINDOWS,
    defaultSize: { w: 780, h: 480 },
    minSize: { w: 480, h: 260 },
    singleton: true,
    component: lazy(() => import("@/components/os/apps/ShellApp")),
  },
  registry: {
    id: "registry",
    name: "Registry Editor",
    icon: "registry",
    color: "#e3b341",
    description: "Simulated Windows registry hive.",
    category: "windows",
    envs: WINDOWS,
    defaultSize: { w: 640, h: 460 },
    minSize: { w: 420, h: 300 },
    singleton: true,
    component: lazy(() => import("@/components/os/apps/RegistryApp")),
  },
  "event-viewer": {
    id: "event-viewer",
    name: "Event Viewer",
    icon: "logs",
    color: "#5e9bd6",
    description: "Simulated Windows event log.",
    category: "windows",
    envs: WINDOWS,
    defaultSize: { w: 700, h: 480 },
    minSize: { w: 440, h: 300 },
    component: lazy(() => import("@/components/os/apps/EventViewerApp")),
  },
  "device-manager": {
    id: "device-manager",
    name: "Device Manager",
    icon: "device",
    color: "#8e8e93",
    description: "Simulated hardware devices.",
    category: "windows",
    envs: WINDOWS,
    defaultSize: { w: 620, h: 460 },
    minSize: { w: 420, h: 300 },
    singleton: true,
    component: lazy(() => import("@/components/os/apps/DeviceManagerApp")),
  },
  "control-panel": {
    id: "control-panel",
    name: "Control Panel",
    icon: "settings",
    color: "#8e8e93",
    description: "Windows-style settings categories.",
    category: "windows",
    envs: WINDOWS,
    defaultSize: { w: 720, h: 500 },
    minSize: { w: 460, h: 320 },
    singleton: true,
    component: lazy(() => import("@/components/os/apps/ControlPanelApp")),
  },

  // ==========================================================================
  // Application catalog — OS-specific apps & security tools
  // ==========================================================================
  // `simulated` entries open the generic APPLICATION SIMULATION window so a
  // click always does something visible, without ever launching a real app.
  // Aliases (edge / firefox / chromium / file-explorer / …) resolve to their
  // real implementation via the window manager's alias map.
  // ==========================================================================

  edge: alias("edge", "Microsoft Edge", "edge", "#35b6e0", "browser", WINDOWS),
  firefox: alias("firefox", "Firefox", "firefox", "#ff6f3d", "browser", "all"),
  chromium: alias("chromium", "Chromium", "chromium", "#4cc2ff", "browser", "all"),
  "windows-terminal": alias("windows-terminal", "Windows Terminal", "terminal", "#4cc2ff", "terminal", WINDOWS),
  "file-explorer": alias("file-explorer", "File Explorer", "files", "#f5c518", "files", WINDOWS),
  notepad: alias("notepad", "Notepad", "notepad", "#dbe4ee", "notes", WINDOWS),
  wordpad: alias("wordpad", "WordPad", "mat", "#5e9bd6", "notes", WINDOWS),
  "text-editor": alias("text-editor", "Text Editor", "notes", "#ffd60a", "notes", "all"),
  "gnome-calculator": alias("gnome-calculator", "Calculator", "calculator", "#ff9f0a", "calculator", "all"),
  "calculator-windows": alias("calculator-windows", "Calculator", "calculator", "#ff9f0a", "calculator", WINDOWS),
  "task-manager": alias("task-manager", "Task Manager", "task-manager", "#f5c518", "system-monitor", "all"),
  "log-viewer": alias("log-viewer", "Log Viewer", "logs", "#5e9bd6", "logs", "all"),
  "downloads-windows": alias("downloads-windows", "Downloads", "downloads", "#30d158", "downloads", "all"),
  chrome: {
    id: "chrome", name: "Google Chrome", icon: "chrome", color: "#4285f4",
    description: "A popular third-party browser (representation only).", category: "core",
    group: "Internet", envs: ["windows", "arch"], simulated: true, version: "130.0.6723",
    defaultSize: { w: 820, h: 540 }, minSize: { w: 520, h: 300 }, singleton: true, component: SIMULATED,
  },
  kitty: alias("kitty", "Terminal (kitty)", "kitty", "#c792ea", "terminal"),
  foot: alias("foot", "Terminal (foot)", "terminal", "#a6adc8", "terminal"),
  paint: {
    id: "paint", name: "Paint", icon: "paint", color: "#35a0ee",
    description: "Draw and edit simple simulated images.", category: "windows",
    group: "Accessories", envs: WINDOWS, simulated: true, version: "11.2406.4.0",
    defaultSize: { w: 620, h: 440 }, minSize: { w: 420, h: 280 }, singleton: false, component: SIMULATED,
  },
  photos: {
    id: "photos", name: "Photos", icon: "photos", color: "#2ea0e2",
    description: "Browse photos stored in this simulated workspace.", category: "windows",
    group: "Accessories", envs: WINDOWS, simulated: true, version: "2024.11220.1001",
    defaultSize: { w: 720, h: 480 }, minSize: { w: 440, h: 300 }, singleton: false, component: SIMULATED,
  },

  // ---- Kali / Parrot offensive-security tools ---------------------------------
  "nmap-zenmap": sim("nmap-zenmap", "Zenmap", "nmap", "#f07178", "information-gathering", "Information Gathering", SECURITY, { version: "7.95" }),
  maltego: sim("maltego", "Maltego", "maltego", "#66bb6a", "information-gathering", "Information Gathering", SECURITY, { version: "4.3.1" }),
  "recon-ng": sim("recon-ng", "Recon-ng", "reconng", "#64d2ff", "information-gathering", "Information Gathering", SECURITY, { version: "5.1.2" }),
  theharvester: sim("theharvester", "theHarvester", "theharvester", "#f78c6c", "information-gathering", "Information Gathering", SECURITY, { version: "4.6.0" }),
  amass: sim("amass", "OWASP Amass", "network", "#a855f7", "information-gathering", "Information Gathering", SECURITY, { version: "4.2.0" }),
  netdiscover: sim("netdiscover", "netdiscover", "network", "#64d2ff", "information-gathering", "Information Gathering", SECURITY, { version: "0.3beta7" }),
  nbtscan: sim("nbtscan", "nbtscan", "network", "#64d2ff", "information-gathering", "Information Gathering", SECURITY, { version: "1.0.2" }),
  masscan: sim("masscan", "masscan", "radio", "#00d9ff", "information-gathering", "Information Gathering", SECURITY, { version: "1.3.2" }),
  whatweb: sim("whatweb", "WhatWeb", "globe", "#5e9bd6", "information-gathering", "Information Gathering", SECURITY, { version: "0.5.5" }),
  sherlock: sim("sherlock", "Sherlock", "search", "#f5c518", "information-gathering", "Information Gathering", SECURITY, { version: "0.15.0" }),
  dirb: sim("dirb", "Dirb", "gobuster", "#f07178", "information-gathering", "Information Gathering", SECURITY, { version: "2.22" }),
  ffuf: sim("ffuf", "FFUF", "flame", "#ff9f0a", "information-gathering", "Information Gathering", SECURITY, { version: "2.1.0" }),
  nuclei: sim("nuclei", "Nuclei", "shield", "#f5c518", "vulnerability-analysis", "Vulnerability Analysis", SECURITY, { version: "3.3.9" }),
  nikto: sim("nikto", "Nikto", "nikto", "#ef5350", "vulnerability-analysis", "Vulnerability Analysis", SECURITY, { version: "2.5.0" }),
  gvm: sim("gvm", "GVM / OpenVAS", "gvm", "#4aa3df", "vulnerability-analysis", "Vulnerability Analysis", SECURITY, { version: "23.6.1" }),
  openvas: sim("openvas", "OpenVAS Scanner", "gvm", "#3f86c9", "vulnerability-analysis", "Vulnerability Analysis", SECURITY, { version: "23.6.1" }),
  searchsploit: sim("searchsploit", "SearchSploit", "searchsploit", "#e6c54f", "vulnerability-analysis", "Vulnerability Analysis", SECURITY, { version: "exploitdb-2026" }),
  burp: {
    id: "burp", name: "Burp Suite", icon: "burp", color: "#a6a6a6",
    description: "Intercept and analyze web traffic.", category: "web-analysis",
    group: "Web Application Analysis", envs: SECURITY, simulated: true, version: "Professional 2024.7",
    shortcut: "Intercept · Repeater · Intruder", defaultSize: { w: 780, h: 520 },
    minSize: { w: 520, h: 340 }, singleton: true, component: SIMULATED,
  },
  "owasp-zap": sim("owasp-zap", "OWASP ZAP", "zap", "#c1549a", "web-analysis", "Web Application Analysis", SECURITY, { version: "2.15.0" }),
  laudanum: sim("laudanum", "Laudanum", "code", "#c1549a", "web-analysis", "Web Application Analysis", SECURITY, { version: "0.9" }),
  insertion: sim("insertion", "Insertion", "code", "#c1549a", "web-analysis", "Web Application Analysis", SECURITY, { version: "2.1" }),
  sqlmap: sim("sqlmap", "SQLmap", "sqlmap", "#3f86c9", "web-analysis", "Web Application Analysis", SECURITY, { version: "1.8.14" }),
  beef: sim("beef", "BeEF", "eye", "#ef5350", "web-analysis", "Web Application Analysis", SECURITY, { version: "0.5.3" }),
  "john-the-ripper": sim("john-the-ripper", "John the Ripper", "john", "#f5c518", "password-attacks", "Password Attacks", SECURITY, { version: "jumbo-1.9.0" }),
  hashcat: sim("hashcat", "Hashcat", "hashcat", "#e0af68", "password-attacks", "Password Attacks", SECURITY, { version: "6.2.6" }),
  hydra: sim("hydra", "Hydra", "hydra", "#5e9bd6", "password-attacks", "Password Attacks", SECURITY, { version: "9.5" }),
  mimikatz: sim("mimikatz", "Mimikatz", "key", "#dbe4ee", "password-attacks", "Password Attacks", SECURITY, { version: "2.2.0-20230619" }),
  "aircrack-ng": sim("aircrack-ng", "Aircrack-ng", "aircrack", "#30d158", "wireless-attacks", "Wireless Attacks", SECURITY, { version: "1.7" }),
  wifite: sim("wifite", "Wifite", "aircrack", "#30d158", "wireless-attacks", "Wireless Attacks", SECURITY, { version: "2.7.0" }),
  kismet: sim("kismet", "Kismet", "kismet", "#00d9ff", "wireless-attacks", "Wireless Attacks", SECURITY, { version: "2023-07-R1" }),
  "fern-wifi-cracker": sim("fern-wifi-cracker", "Fern Wifi Cracker", "wifi", "#30d158", "wireless-attacks", "Wireless Attacks", SECURITY, { version: "2.5" }),
  wireshark: sim("wireshark", "Wireshark", "wireshark", "#5fa8a0", "sniffing-spoofing", "Sniffing & Spoofing", SECURITY, { version: "4.2.5" }),
  ettercap: sim("ettercap", "Ettercap", "ettercap", "#ff6b9d", "sniffing-spoofing", "Sniffing & Spoofing", SECURITY, { version: "0.8.3.1" }),
  responder: sim("responder", "Responder", "radio", "#ff9f0a", "sniffing-spoofing", "Sniffing & Spoofing", SECURITY, { version: "3.1.4" }),
  metasploit: {
    id: "metasploit", name: "Metasploit Framework", icon: "metasploit", color: "#3ba55d",
    description: "Exploit development and delivery framework.", category: "exploitation",
    group: "Exploitation Tools", envs: SECURITY, simulated: true, version: "6.4.28",
    shortcut: "msfconsole", defaultSize: { w: 720, h: 500 }, minSize: { w: 460, h: 320 }, singleton: false, component: SIMULATED,
  },
  armitage: sim("armitage", "Armitage", "metasploit", "#3ba55d", "exploitation", "Exploitation Tools", SECURITY, { version: "3.2024" }),
  "set-toolkit": sim("set-toolkit", "Social-Engineer Toolkit", "set", "#ff9f0a", "exploitation", "Exploitation Tools", SECURITY, { version: "8.0.3" }),
  msfpayload: sim("msfpayload", "MSFvenom", "metasploit", "#3ba55d", "exploitation", "Exploitation Tools", SECURITY, { version: "6.4.28" }),
  meterpreter: sim("meterpreter", "Meterpreter", "meterpreter", "#f5c518", "post-exploitation", "Post Exploitation", SECURITY, { version: "6.4.28" }),
  empire: sim("empire", "Empire", "empire", "#bf5af2", "post-exploitation", "Post Exploitation", SECURITY, { version: "5.9" }),
  bloodhound: sim("bloodhound", "BloodHound", "network", "#ef5350", "post-exploitation", "Post Exploitation", SECURITY, { version: "4.3.1" }),
  weevely: sim("weevely", "Weevely", "code", "#5e9bd6", "post-exploitation", "Post Exploitation", SECURITY, { version: "4.0" }),
  autopsy: sim("autopsy", "Autopsy", "autopsy", "#9aa7b4", "forensics", "Forensics", SECURITY, { version: "4.21.0" }),
  volatility: sim("volatility", "Volatility", "volatility", "#b48ead", "forensics", "Forensics", SECURITY, { version: "3.0.0" }),
  binwalk: sim("binwalk", "Binwalk", "archive", "#dbe4ee", "forensics", "Forensics", SECURITY, { version: "2.3.4" }),
  foremost: sim("foremost", "Foremost", "search", "#f5c518", "forensics", "Forensics", SECURITY, { version: "1.5.7" }),
  "bulk-extractor": sim("bulk-extractor", "Bulk Extractor", "archive", "#f78c6c", "forensics", "Forensics", SECURITY, { version: "2.0.0" }),
  exiftool: sim("exiftool", "ExifTool", "doc", "#5e9bd6", "forensics", "Forensics", SECURITY, { version: "12.92" }),
  stegseek: sim("stegseek", "Stegseek", "eye", "#64d2ff", "forensics", "Forensics", SECURITY, { version: "0.6" }),
  ghidra: sim("ghidra", "Ghidra", "ghidra", "#c97bff", "reverse-engineering", "Reverse Engineering", SECURITY, { version: "11.1.2" }),
  gdb: sim("gdb", "GDB", "gdb", "#ff9f0a", "reverse-engineering", "Reverse Engineering", SECURITY, { version: "15.2" }),

  // ---- Parrot privacy / anonymity tools --------------------------------------
  "tor-browser": sim("tor-browser", "Tor Browser", "tor", "#7b62c9", "privacy-anonymity", "Anonymity & Privacy", ["parrot", "kali"], { version: "13.0.17" }),
  keepassxc: sim("keepassxc", "KeePassXC", "keepass", "#52b788", "privacy-anonymity", "Anonymity & Privacy", ["parrot", "ubuntu", "debian"], { version: "2.7.9" }),
  mat: sim("mat", "MAT - Metadata Anonymizer", "mat", "#8b98a8", "privacy-anonymity", "Anonymity & Privacy", ["parrot"], { version: "0.13.4" }),
  "anon-surf": sim("anon-surf", "AnonSurf", "tor", "#7b62c9", "privacy-anonymity", "Anonymity & Privacy", ["parrot"], { version: "3.4-2" }),
  "secure-delete": sim("secure-delete", "Secure Delete", "trash-empty", "#ef5350", "privacy-anonymity", "Anonymity & Privacy", ["parrot"], { version: "3.1" }),
  gpg: sim("gpg", "GnuPG Keys", "key", "#5e9bd6", "privacy-anonymity", "Anonymity & Privacy", ["parrot", "ubuntu", "debian", "arch"], { version: "2.4.5" }),
  openssh: sim("openssh", "OpenSSH Client", "network", "#30d158", "system", "System", LINUX, { version: "9.6" }),
};

export function getAppDef(id: string): AppDef | null {
  return (APPS as Record<string, AppDef>)[id] ?? null;
}

export const APP_LIST: AppDef[] = Object.values(APPS);

/** Browser identity used per environment so the default browser looks right. */
export const BROWSER_VARIANTS: Partial<Record<EnvironmentId, { name: string; icon: IconName; color: string }>> = {
  windows: { name: "Microsoft Edge", icon: "edge", color: "#35b6e0" },
  ubuntu: { name: "Firefox", icon: "firefox", color: "#ff6f3d" },
  debian: { name: "Firefox", icon: "firefox", color: "#ff6f3d" },
  kali: { name: "Firefox", icon: "firefox", color: "#ff6f3d" },
  parrot: { name: "Firefox", icon: "firefox", color: "#ff6f3d" },
  arch: { name: "Firefox", icon: "firefox", color: "#ff6f3d" },
};

/** Apps visible in a given environment (launcher filtering). */
export function appsForEnv(envId: EnvironmentId, category?: AppCategory): AppDef[] {
  return APP_LIST.filter(
    (a) => (a.envs === "all" || a.envs.includes(envId)) && (!category || a.category === category)
  );
}

/** Environment-scoped app variant (e.g. the browser becomes Edge on Windows). */
export function appVariant(def: AppDef, envId: EnvironmentId): AppDef {
  if (def.id !== "browser") return def;
  const v = BROWSER_VARIANTS[envId];
  return v ? { ...def, name: v.name, icon: v.icon, color: v.color } : def;
}

/** Applications surfaced for an OS desktop (the OSApplicationRegistry). */
export function getApplications(envId: EnvironmentId): AppDef[] {
  return appsForEnv(envId).map((a) => appVariant(a, envId));
}

/** Case-insensitive application search scoped to an environment. */
export function searchApplications(envId: EnvironmentId, query: string): AppDef[] {
  const q = query.trim().toLowerCase();
  const list = getApplications(envId);
  if (!q) return list;
  return list.filter(
    (a) => a.name.toLowerCase().includes(q) || a.id.includes(q) || (a.group ?? "").toLowerCase().includes(q)
  );
}

/** Grouped applications for OS overview launchers (Kali/Parrot category grids). */
export interface AppGroup {
  group: string;
  apps: AppDef[];
}

export function getApplicationGroups(envId: EnvironmentId): AppGroup[] {
  const map = new Map<string, AppDef[]>();
  for (const app of getApplications(envId)) {
    const g = app.group ?? categoryLabel(app.category, envId);
    const list = map.get(g) ?? [];
    list.push(app);
    map.set(g, list);
  }
  return Array.from(map.entries()).map(([group, apps]) => ({ group, apps }));
}

/** Human-readable heading for an app category. */
export function categoryLabel(category: AppCategory, envId: EnvironmentId): string {
  const map: Record<string, string> = {
    core: "Applications",
    linux: "System",
    windows: "Windows Tools",
    system: "System",
    security: "Security Tools",
    "information-gathering": "Information Gathering",
    "vulnerability-analysis": "Vulnerability Analysis",
    "web-analysis": "Web Application Analysis",
    "password-attacks": "Password Attacks",
    "wireless-attacks": "Wireless Attacks",
    "sniffing-spoofing": "Sniffing & Spoofing",
    exploitation: "Exploitation Tools",
    "post-exploitation": "Post Exploitation",
    forensics: "Forensics",
    "reverse-engineering": "Reverse Engineering",
    "privacy-anonymity": "Anonymity & Privacy",
  };
  return map[category] ?? (envId === "windows" ? "Windows Tools" : "Applications");
}

/** True when the app has no real implementation (simulated fallback). */
export function isSimulated(appId: string): boolean {
  const def = getAppDef(resolveAppId(appId).id);
  return !!def?.simulated;
}
