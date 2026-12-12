"use client";

// ============================================================================
// CYBER ARENA OS — Lock screen
// ============================================================================

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { useEffectiveEnvironment } from "@/lib/os/store";
import { OSIcon } from "@/lib/os/icons";
import Wallpaper from "./Wallpaper";

interface LockScreenProps {
  onUnlock: () => void;
}

export default function LockScreen({ onUnlock }: LockScreenProps) {
  const { env, accent } = useEffectiveEnvironment();
  const { user } = useAuth();
  const [time, setTime] = useState(new Date());
  const [pulse, setPulse] = useState(false);

  useEffect(() => {
    const iv = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(iv);
  }, []);

  const initials = user
    ? user.displayName
        .split(" ")
        .map((p) => p[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "CA";

  const unlock = () => {
    setPulse(true);
    setTimeout(onUnlock, 260);
  };

  const date = time.toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" });
  const clock = time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        zIndex: 900,
        overflow: "hidden",
        animation: "osLockFade .5s ease",
      }}
    >
      <Wallpaper />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "rgba(6,8,12,0.42)",
          backdropFilter: "blur(6px)",
          WebkitBackdropFilter: "blur(6px)",
        }}
      />

      {/* Top status */}
      <div
        style={{
          position: "absolute",
          top: 18,
          left: 22,
          right: 22,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          color: "rgba(235,240,246,0.85)",
          fontFamily: env.theme.font,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12.5 }}>
          <OSIcon name="wifi" size={15} />
          <OSIcon name="volume" size={15} />
          <span style={{ fontFamily: env.theme.monoFont, fontSize: 12 }}>
            {time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
          </span>
        </div>
        <div style={{ fontSize: 12.5 }}>{env.name}</div>
      </div>

      {/* Center */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 18,
        }}
      >
        <div style={{ textAlign: "center", fontFamily: env.theme.font }}>
          <div
            style={{
              fontSize: 72,
              fontWeight: 200,
              color: "#f2f5f9",
              letterSpacing: "0.02em",
              lineHeight: 1,
              textShadow: "0 2px 24px rgba(0,0,0,0.5)",
            }}
          >
            {clock}
          </div>
          <div style={{ fontSize: 16, color: "rgba(235,240,246,0.85)", marginTop: 8 }}>{date}</div>
        </div>

        <button
          onClick={unlock}
          className="os-unlock-btn"
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 10,
            background: "transparent",
            border: "none",
            cursor: "pointer",
            padding: 12,
            borderRadius: 16,
            transition: "transform .2s",
            transform: pulse ? "scale(0.94)" : "none",
          }}
        >
          <span
            style={{
              width: 74,
              height: 74,
              borderRadius: "50%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "rgba(255,255,255,0.09)",
              border: `1.5px solid ${accent}aa`,
              color: "#f2f5f9",
              fontSize: 22,
              fontWeight: 800,
              boxShadow: `0 0 40px ${accent}33`,
            }}
          >
            {initials}
          </span>
          <span style={{ fontSize: 13, color: "rgba(235,240,246,0.92)", fontWeight: 600, fontFamily: env.theme.font }}>
            {user?.displayName || "Guest"} — click to unlock
          </span>
          <span style={{ fontSize: 11.5, color: "rgba(235,240,246,0.55)", fontFamily: env.theme.monoFont }}>
            {env.lockHint}
          </span>
        </button>
      </div>

      {/* Bottom hint */}
      <div
        style={{
          position: "absolute",
          bottom: 20,
          left: 0,
          right: 0,
          textAlign: "center",
          color: "rgba(235,240,246,0.5)",
          fontSize: 11.5,
          fontFamily: env.theme.monoFont,
        }}
      >
        {env.fullName} · simulated workspace · no real machine is running
      </div>

      <style>{`
        @keyframes osLockFade { from { opacity: 0; } to { opacity: 1; } }
      `}</style>
    </div>
  );
}
