import { useCallback, useEffect, useState } from "react";
import { loadJSON, saveJSON } from "./storage";

export interface DesktopConfig {
  wallpaper: string;
  accent: string;
}

export const DEFAULT_DESKTOP: DesktopConfig = { wallpaper: "template", accent: "default" };

const KEY = "cyber-arena:desktop";

export interface WallpaperOption {
  id: string;
  label: string;
  css: string;
}

export const WALLPAPERS: WallpaperOption[] = [
  { id: "template", label: "Template", css: "" },
  {
    id: "aurora",
    label: "Aurora",
    css: "radial-gradient(1100px 700px at 15% 10%, #143a5e 0%, #0b1322 52%, #060a13 100%)",
  },
  {
    id: "grid",
    label: "Cyber Grid",
    css: "radial-gradient(900px 620px at 75% 8%, #10406b 0%, #0a111c 58%, #05080d 100%)",
  },
  {
    id: "sunset",
    label: "Sunset",
    css: "linear-gradient(165deg, #2b1222 0%, #41203f 32%, #1a2150 70%, #0a0f1e 100%)",
  },
  {
    id: "matrix",
    label: "Matrix",
    css: "radial-gradient(820px 700px at 50% 120%, #0c3518 0%, #081408 55%, #040805 100%)",
  },
];

export interface AccentOption {
  id: string;
  label: string;
  color: string;
}

export const ACCENTS: AccentOption[] = [
  { id: "default", label: "Template", color: "" },
  { id: "green", label: "Matrix Green", color: "#22c55e" },
  { id: "blue", label: "Cyber Blue", color: "#4da3ff" },
  { id: "purple", label: "Neon Purple", color: "#a855f7" },
  { id: "cyan", label: "Cyan", color: "#22d3ee" },
  { id: "amber", label: "Amber", color: "#f5c518" },
  { id: "red", label: "Crimson", color: "#ef4444" },
];

export function useDesktopStore() {
  const [config, setConfig] = useState<DesktopConfig>(() =>
    Object.assign({}, DEFAULT_DESKTOP, loadJSON<Partial<DesktopConfig>>(KEY, {}))
  );

  useEffect(() => {
    saveJSON(KEY, config);
  }, [config]);

  const setWallpaper = useCallback((wallpaper: string) => setConfig((c) => ({ ...c, wallpaper })), []);
  const setAccent = useCallback((accent: string) => setConfig((c) => ({ ...c, accent })), []);
  const reset = useCallback(() => setConfig({ ...DEFAULT_DESKTOP }), []);

  return { config, setWallpaper, setAccent, reset };
}
