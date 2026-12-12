"use client";

/**
 * F SOCIETY backdrop: near-black surface + red grid + heavy CRT scanlines +
 * film grain. Renders behind all content (z-index 0). Pure presentation.
 */
import { useEffect, useState } from "react";
import {
  ATMOSPHERE_EVENT,
  readAtmosphere,
  resolveFSocietyConfig,
} from "@/lib/onboarding/fsociety";

const cfg = resolveFSocietyConfig();

export default function Background() {
  const [fsociety, setFsociety] = useState(true);

  useEffect(() => {
    const sync = () => setFsociety(readAtmosphere());
    sync();
    window.addEventListener(ATMOSPHERE_EVENT, sync);
    return () => window.removeEventListener(ATMOSPHERE_EVENT, sync);
  }, []);

  return (
    <div
      aria-hidden
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 0,
        pointerEvents: "none",
        overflow: "hidden",
      }}
    >
      <div style={{ position: "absolute", inset: 0, background: "var(--bg-primary)" }} />
      <div className="bg-grid-red" style={{ position: "absolute", inset: 0, opacity: 0.6 }} />
      {/* Heavy CRT scanlines */}
      <div className="fs-crt" style={{ position: "absolute", inset: 0, opacity: 0.55 }} />
      {/* Film grain */}
      <div className="fs-grain" style={{ position: "absolute", inset: 0, opacity: 0.4 }} />
      {/* Vignette */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse at center, transparent 0%, rgba(0,0,0,0.45) 100%)",
        }}
      />
      {fsociety && (
        <div style={{ position: "absolute", inset: 0 }}>
          {cfg.wallpaperPath ? (
            <img
              src={cfg.wallpaperPath}
              alt=""
              style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.28 }}
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = "none";
              }}
            />
          ) : null}
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "radial-gradient(900px 520px at 50% 30%, rgba(196,30,58,0.12) 0%, transparent 62%)",
            }}
          />
        </div>
      )}
    </div>
  );
}
