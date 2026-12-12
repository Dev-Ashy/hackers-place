"use client";

// ============================================================================
// CYBER ARENA OS — Wallpaper layer
// ============================================================================

import { useMemo } from "react";
import { useSettings, useEffectiveEnvironment } from "@/lib/os/store";
import { getWallpaperComponent } from "@/lib/os/wallpapers";

export default function Wallpaper() {
  const env = useEffectiveEnvironment();
  const wallpaperId = useSettings((s) => s.wallpaperId);
  const reduceMotion = useSettings((s) => s.reduceMotion);
  const Cmp = useMemo(() => getWallpaperComponent(wallpaperId), [wallpaperId]);
  const dim = env.env.defaultWallpaper;

  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: dim }}>
      <svg
        className="os-wallpaper-svg"
        preserveAspectRatio="xMidYMid slice"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          display: "block",
          animation: reduceMotion ? "none" : "osWallpaperDrift 60s ease-in-out infinite alternate",
        }}
      >
        <defs>
          <linearGradient id="os-vignette" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(0,0,0,0)" />
            <stop offset="100%" stopColor="rgba(0,0,0,0.42)" />
          </linearGradient>
        </defs>
        <Cmp width={1600} height={900} />
        <rect width="100%" height="100%" fill="url(#os-vignette)" />
      </svg>

      {/* Subtle scanline texture */}
      <div
        className="os-scanlines"
        style={{
          position: "absolute",
          inset: 0,
          opacity: 0.06,
          backgroundImage:
            "repeating-linear-gradient(to bottom, rgba(255,255,255,0.14) 0 1px, transparent 1px 3px)",
          pointerEvents: "none",
        }}
      />
    </div>
  );
}
