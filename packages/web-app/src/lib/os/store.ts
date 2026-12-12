// ============================================================================
// CYBER ARENA OS — Settings store (zustand + persistence)
// ============================================================================

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { ENVIRONMENTS, type EnvironmentDef } from "./environments";
import type { EnvironmentId, TerminalThemeName } from "./types";

export type ClockFormat = "12h" | "24h";
export type CursorStyle = "block" | "underline" | "bar";

export interface SettingsState {
  /** Selected desktop environment. */
  envId: EnvironmentId;
  /** Wallpaper id from the wallpaper library. */
  wallpaperId: string;
  /** Terminal theme id. */
  terminalTheme: TerminalThemeName;
  /** Terminal font size in px. */
  terminalFontSize: number;
  /** Terminal cursor style. */
  cursorStyle: CursorStyle;
  /** Print the env banner in new terminal sessions. */
  terminalBanner: boolean;
  /** Optional greeting line shown under the terminal banner ("" = off). */
  terminalGreeting: string;
  /** Show the bottom Dock on GNOME / Hyprland desktops. */
  showDock: boolean;
  /** Clock format. */
  clockFormat: ClockFormat;
  /** Accent override ("" = use environment default). */
  accent: string;
  /** Window animations on/off. */
  animations: boolean;
  /** Reduced motion (accessibility). */
  reduceMotion: boolean;
  /** High contrast (accessibility). */
  highContrast: boolean;
  /** Require a passphrase click to unlock the desktop. */
  lockScreen: boolean;
  /** Taskbar auto-hide. */
  autoHideTaskbar: boolean;
  /** Desktop icon labels shown. */
  showLabels: boolean;
  /** Show desktop icons at all. */
  showDesktopIcons: boolean;
  /** Show desktop notifications. */
  notificationsEnabled: boolean;

  setEnv: (id: EnvironmentId) => void;
  setWallpaper: (id: string) => void;
  setTerminalTheme: (id: TerminalThemeName) => void;
  setTerminalFontSize: (px: number) => void;
  setCursorStyle: (s: CursorStyle) => void;
  setTerminalBanner: (v: boolean) => void;
  setTerminalGreeting: (v: string) => void;
  setShowDock: (v: boolean) => void;
  setClockFormat: (f: ClockFormat) => void;
  setAccent: (color: string) => void;
  setAnimations: (v: boolean) => void;
  setReduceMotion: (v: boolean) => void;
  setHighContrast: (v: boolean) => void;
  setLockScreen: (v: boolean) => void;
  setAutoHideTaskbar: (v: boolean) => void;
  setShowLabels: (v: boolean) => void;
  setShowDesktopIcons: (v: boolean) => void;
  setNotificationsEnabled: (v: boolean) => void;
  reset: () => void;
}

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      envId: "ubuntu",
      wallpaperId: "ubuntu-aurora",
      terminalTheme: "cyber-green",
      terminalFontSize: 13,
      cursorStyle: "block",
      terminalBanner: true,
      terminalGreeting: "",
      showDock: true,
      clockFormat: "24h",
      accent: "",
      animations: true,
      reduceMotion: false,
      highContrast: false,
      lockScreen: true,
      autoHideTaskbar: false,
      showLabels: true,
      showDesktopIcons: true,
      notificationsEnabled: true,

      setEnv: (id) =>
        set((s) => ({
          envId: id,
          wallpaperId: ENVIRONMENTS[id].wallpaperId,
        })),
      setWallpaper: (id) => set({ wallpaperId: id }),
      setTerminalTheme: (id) => set({ terminalTheme: id }),
      setTerminalFontSize: (terminalFontSize) => set({ terminalFontSize }),
      setCursorStyle: (cursorStyle) => set({ cursorStyle }),
      setTerminalBanner: (terminalBanner) => set({ terminalBanner }),
      setTerminalGreeting: (terminalGreeting) => set({ terminalGreeting }),
      setShowDock: (showDock) => set({ showDock }),
      setClockFormat: (clockFormat) => set({ clockFormat }),
      setAccent: (accent) => set({ accent }),
      setAnimations: (v) => set({ animations: v }),
      setReduceMotion: (v) => set({ reduceMotion: v }),
      setHighContrast: (v) => set({ highContrast: v }),
      setLockScreen: (v) => set({ lockScreen: v }),
      setAutoHideTaskbar: (v) => set({ autoHideTaskbar: v }),
      setShowLabels: (v) => set({ showLabels: v }),
      setShowDesktopIcons: (v) => set({ showDesktopIcons: v }),
      setNotificationsEnabled: (v) => set({ notificationsEnabled: v }),
      reset: () =>
        set({
          envId: "ubuntu",
          wallpaperId: "ubuntu-aurora",
          terminalTheme: "cyber-green",
          terminalFontSize: 13,
          cursorStyle: "block",
          terminalBanner: true,
          terminalGreeting: "",
          showDock: true,
          clockFormat: "24h",
          accent: "",
          animations: true,
          reduceMotion: false,
          highContrast: false,
          lockScreen: true,
          autoHideTaskbar: false,
          showLabels: true,
          showDesktopIcons: true,
          notificationsEnabled: true,
        }),
    }),
    { name: "cyber-arena:os-settings" }
  )
);

/** Resolve the effective environment + accent color. */
export function useEffectiveEnvironment(): {
  env: EnvironmentDef;
  accent: string;
  accent2: string;
} {
  const envId = useSettings((s) => s.envId);
  const accentOverride = useSettings((s) => s.accent);
  const env = ENVIRONMENTS[envId] ?? ENVIRONMENTS.ubuntu;
  return {
    env,
    accent: accentOverride || env.theme.accent,
    accent2: env.theme.accent2,
  };
}
