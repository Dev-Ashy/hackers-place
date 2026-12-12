// ============================================================================
// CYBER ARENA OS — Terminal themes (xterm.js compatible)
// ============================================================================

import type { TerminalThemeName } from "./types";

export interface XtermTheme {
  name: TerminalThemeName;
  label: string;
  background: string;
  foreground: string;
  cursor: string;
  cursorAccent: string;
  selectionBackground: string;
  black: string;
  red: string;
  green: string;
  yellow: string;
  blue: string;
  magenta: string;
  cyan: string;
  white: string;
  brightBlack: string;
  brightRed: string;
  brightGreen: string;
  brightYellow: string;
  brightBlue: string;
  brightMagenta: string;
  brightCyan: string;
  brightWhite: string;
}

const T = (t: Omit<XtermTheme, "name" | "label">): Omit<XtermTheme, "name" | "label"> => t;

const BASE: Record<string, Omit<XtermTheme, "name" | "label">> = {
  "cyber-green": T({
    background: "#070b09",
    foreground: "#d9f7d0",
    cursor: "#74e930",
    cursorAccent: "#061000",
    selectionBackground: "rgba(116,233,48,0.28)",
    black: "#10180f", red: "#ff4d5e", green: "#74e930", yellow: "#f5d90a",
    blue: "#4da3ff", magenta: "#c792ea", cyan: "#00d9ff", white: "#e6f4e2",
    brightBlack: "#5a6a58", brightRed: "#ff7a8a", brightGreen: "#a0ff5e", brightYellow: "#ffe77a",
    brightBlue: "#7ab8ff", brightMagenta: "#d9b3f0", brightCyan: "#5ee7ff", brightWhite: "#ffffff",
  }),
  "blue-matrix": T({
    background: "#050a12", foreground: "#cfe6ff", cursor: "#4da3ff", cursorAccent: "#050a12",
    selectionBackground: "rgba(77,163,255,0.3)",
    black: "#0a1520", red: "#ff6b6b", green: "#5ce1b6", yellow: "#f5d90a",
    blue: "#4da3ff", magenta: "#b48ee6", cyan: "#5ee7ff", white: "#e6f4ff",
    brightBlack: "#3d5873", brightRed: "#ff9c9c", brightGreen: "#7df7cf", brightYellow: "#ffe77a",
    brightBlue: "#7ab8ff", brightMagenta: "#d2b3f0", brightCyan: "#8ef1ff", brightWhite: "#ffffff",
  }),
  "amber-crt": T({
    background: "#120e05", foreground: "#ffd98a", cursor: "#ffb454", cursorAccent: "#120e05",
    selectionBackground: "rgba(255,180,84,0.28)",
    black: "#1a1408", red: "#ff6b6b", green: "#b5c933", yellow: "#ffb454",
    blue: "#7aa2f7", magenta: "#c792ea", cyan: "#8adfc4", white: "#ffe7b3",
    brightBlack: "#6a5a33", brightRed: "#ff8c8c", brightGreen: "#d3e05f", brightYellow: "#ffd98a",
    brightBlue: "#9ab4ff", brightMagenta: "#dcb3f2", brightCyan: "#a5ebd5", brightWhite: "#fff3d6",
  }),
  ubuntu: T({
    background: "#300a24", foreground: "#e0e0e0", cursor: "#c8c8c8", cursorAccent: "#300a24",
    selectionBackground: "rgba(255,255,255,0.2)",
    black: "#2c001e", red: "#e95420", green: "#65c540", yellow: "#f5d90a",
    blue: "#3465a4", magenta: "#75507b", cyan: "#34a4c5", white: "#e0e0e0",
    brightBlack: "#555753", brightRed: "#ef5f42", brightGreen: "#7ce05c", brightYellow: "#ffe77a",
    brightBlue: "#5a94d6", brightMagenta: "#9b84a0", brightCyan: "#5fc2df", brightWhite: "#ffffff",
  }),
  debian: T({
    background: "#0c0c0c", foreground: "#d0d0d0", cursor: "#d70a53", cursorAccent: "#ffffff",
    selectionBackground: "rgba(215,10,83,0.3)",
    black: "#1a1a1a", red: "#d70a53", green: "#60d26a", yellow: "#e6c54f",
    blue: "#4a78d0", magenta: "#c1549a", cyan: "#5fc2c2", white: "#d8d8d8",
    brightBlack: "#5f5f5f", brightRed: "#ef4d8a", brightGreen: "#7fe88b", brightYellow: "#f5e08a",
    brightBlue: "#7f9fe8", brightMagenta: "#e08ac4", brightCyan: "#8fe8e8", brightWhite: "#ffffff",
  }),
  parrot: T({
    background: "#081b19", foreground: "#b8e6dd", cursor: "#14b8a6", cursorAccent: "#04110f",
    selectionBackground: "rgba(20,184,166,0.28)",
    black: "#0c221f", red: "#ff5f56", green: "#2dcc9c", yellow: "#f5c445",
    blue: "#3da5ff", magenta: "#c678dd", cyan: "#46e0c8", white: "#d9f2ec",
    brightBlack: "#3d5a55", brightRed: "#ff837c", brightGreen: "#5ce7bd", brightYellow: "#ffe08a",
    brightBlue: "#70c0ff", brightMagenta: "#e0a0f0", brightCyan: "#80f0df", brightWhite: "#ffffff",
  }),
  kali: T({
    background: "#0b0f14", foreground: "#d4e3f5", cursor: "#3f86c9", cursorAccent: "#0b0f14",
    selectionBackground: "rgba(63,134,201,0.3)",
    black: "#12202e", red: "#ef5350", green: "#66bb6a", yellow: "#f5c518",
    blue: "#3f86c9", magenta: "#9c7bd6", cyan: "#4dd0e1", white: "#d4e3f5",
    brightBlack: "#4a6a85", brightRed: "#ff7a75", brightGreen: "#8ce78f", brightYellow: "#ffe77a",
    brightBlue: "#6fabe0", brightMagenta: "#c4a8ef", brightCyan: "#8be6f2", brightWhite: "#ffffff",
  }),
  arch: T({
    background: "#0d1017", foreground: "#c9d3f0", cursor: "#7aa2f7", cursorAccent: "#0d1017",
    selectionBackground: "rgba(122,162,247,0.3)",
    black: "#24283b", red: "#f7768e", green: "#9ece6a", yellow: "#e0af68",
    blue: "#7aa2f7", magenta: "#bb9af7", cyan: "#7dcfff", white: "#a9b1d6",
    brightBlack: "#414868", brightRed: "#f7768e", brightGreen: "#9ece6a", brightYellow: "#e0af68",
    brightBlue: "#7aa2f7", brightMagenta: "#bb9af7", brightCyan: "#7dcfff", brightWhite: "#c0caf5",
  }),
  windows: T({
    background: "#0c0c0c", foreground: "#cccccc", cursor: "#cccccc", cursorAccent: "#0c0c0c",
    selectionBackground: "rgba(76,194,255,0.35)",
    black: "#0c0c0c", red: "#c50f1f", green: "#13a10e", yellow: "#c19c00",
    blue: "#0037da", magenta: "#881798", cyan: "#3a96dd", white: "#cccccc",
    brightBlack: "#767676", brightRed: "#e74856", brightGreen: "#16c60c", brightYellow: "#f9f1a5",
    brightBlue: "#3b78ff", brightMagenta: "#b4009e", brightCyan: "#61d6d6", brightWhite: "#f2f2f2",
  }),
  monokai: T({
    background: "#272822", foreground: "#f8f8f2", cursor: "#f8f8f0", cursorAccent: "#272822",
    selectionBackground: "rgba(249,38,76,0.4)",
    black: "#272822", red: "#f92672", green: "#a6e22e", yellow: "#f4bf75",
    blue: "#66d9ef", magenta: "#ae81ff", cyan: "#a1efe4", white: "#f8f8f2",
    brightBlack: "#75715e", brightRed: "#f92672", brightGreen: "#a6e22e", brightYellow: "#f4bf75",
    brightBlue: "#66d9ef", brightMagenta: "#ae81ff", brightCyan: "#a1efe4", brightWhite: "#f9f8f5",
  }),
  "tokyo-night": T({
    background: "#1a1b26", foreground: "#c0caf5", cursor: "#c0caf5", cursorAccent: "#1a1b26",
    selectionBackground: "rgba(122,162,247,0.35)",
    black: "#15161e", red: "#f7768e", green: "#9ece6a", yellow: "#e0af68",
    blue: "#7aa2f7", magenta: "#bb9af7", cyan: "#7dcfff", white: "#a9b1d6",
    brightBlack: "#414868", brightRed: "#f7768e", brightGreen: "#9ece6a", brightYellow: "#e0af68",
    brightBlue: "#7aa2f7", brightMagenta: "#bb9af7", brightCyan: "#7dcfff", brightWhite: "#c0caf5",
  }),
  nord: T({
    background: "#2e3440", foreground: "#d8dee9", cursor: "#88c0d0", cursorAccent: "#2e3440",
    selectionBackground: "rgba(136,192,208,0.35)",
    black: "#3b4252", red: "#bf616a", green: "#a3be8c", yellow: "#ebcb8b",
    blue: "#81a1c1", magenta: "#b48ead", cyan: "#88c0d0", white: "#e5e9f0",
    brightBlack: "#4c566a", brightRed: "#bf616a", brightGreen: "#a3be8c", brightYellow: "#ebcb8b",
    brightBlue: "#81a1c1", brightMagenta: "#b48ead", brightCyan: "#8fbcbb", brightWhite: "#eceff4",
  }),
  dracula: T({
    background: "#282a36", foreground: "#f8f8f2", cursor: "#f8f8f2", cursorAccent: "#282a36",
    selectionBackground: "rgba(255,121,198,0.35)",
    black: "#21222c", red: "#ff5555", green: "#50fa7b", yellow: "#f1fa8c",
    blue: "#bd93f9", magenta: "#ff79c6", cyan: "#8be9fd", white: "#f8f8f2",
    brightBlack: "#6272a4", brightRed: "#ff6e6e", brightGreen: "#69ff94", brightYellow: "#ffffa5",
    brightBlue: "#d6acff", brightMagenta: "#ff92df", brightCyan: "#a4ffff", brightWhite: "#ffffff",
  }),
  solarized: T({
    background: "#002b36", foreground: "#839496", cursor: "#93a1a1", cursorAccent: "#002b36",
    selectionBackground: "rgba(147,161,161,0.4)",
    black: "#073642", red: "#dc322f", green: "#859900", yellow: "#b58900",
    blue: "#268bd2", magenta: "#d33682", cyan: "#2aa198", white: "#eee8d5",
    brightBlack: "#586e75", brightRed: "#cb4b16", brightGreen: "#859900", brightYellow: "#b58900",
    brightBlue: "#268bd2", brightMagenta: "#d33682", brightCyan: "#2aa198", brightWhite: "#fdf6e3",
  }),
  gruvbox: T({
    background: "#282828", foreground: "#ebdbb2", cursor: "#ebdbb2", cursorAccent: "#282828",
    selectionBackground: "rgba(214,93,14,0.4)",
    black: "#282828", red: "#cc241d", green: "#98971a", yellow: "#d79921",
    blue: "#458588", magenta: "#b16286", cyan: "#689d6a", white: "#a89984",
    brightBlack: "#928374", brightRed: "#fb4934", brightGreen: "#b8bb26", brightYellow: "#fabd2f",
    brightBlue: "#83a598", brightMagenta: "#d3869b", brightCyan: "#8ec07c", brightWhite: "#ebdbb2",
  }),
  glass: T({
    background: "rgba(12, 16, 20, 0.55)", foreground: "#dfe8f2", cursor: "#74e930", cursorAccent: "#061000",
    selectionBackground: "rgba(116,233,48,0.25)",
    black: "#1a232c", red: "#ff6b6b", green: "#74e930", yellow: "#f5d90a",
    blue: "#4da3ff", magenta: "#c792ea", cyan: "#00d9ff", white: "#e6eef5",
    brightBlack: "#5a6a78", brightRed: "#ff8c8c", brightGreen: "#a0ff5e", brightYellow: "#ffe77a",
    brightBlue: "#7ab8ff", brightMagenta: "#dcb3f0", brightCyan: "#5ee7ff", brightWhite: "#ffffff",
  }),
  stealth: T({
    background: "#0a0d10", foreground: "#9fb4c8", cursor: "#4da3ff", cursorAccent: "#0a0d10",
    selectionBackground: "rgba(77,163,255,0.25)",
    black: "#10161c", red: "#c0574f", green: "#5f8f6f", yellow: "#a58a4f",
    blue: "#4a6a8f", magenta: "#7a5f8f", cyan: "#4f8f8f", white: "#a9b8c6",
    brightBlack: "#3c4a58", brightRed: "#d9776f", brightGreen: "#7fa88f", brightYellow: "#c0a86f",
    brightBlue: "#6a8fb0", brightMagenta: "#9a80b0", brightCyan: "#6fb0b0", brightWhite: "#c6d2de",
  }),
};

export const TERMINAL_THEMES: Record<TerminalThemeName, XtermTheme> = Object.fromEntries(
  Object.entries(BASE).map(([k, v]) => [
    k,
    {
      name: k as TerminalThemeName,
      label: k
        .split("-")
        .map((w) => w[0].toUpperCase() + w.slice(1))
        .join(" "),
      ...v,
    },
  ])
) as Record<TerminalThemeName, XtermTheme>;

export const TERMINAL_THEME_LIST: XtermTheme[] = Object.values(TERMINAL_THEMES);
