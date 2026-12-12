"use client";

// ============================================================================
// CYBER ARENA — FSocietyControls (web-app only)
// ============================================================================
// Small dashboard controls:
//   - "Replay Initialization" — opt-in replay of the intro cinematic (F Society
//     atmosphere → CYBER ARENA init). Never forces the cinematic on returning
//     users unless they click this.
//   - "F Society atmosphere" — opt-in web-shell skin (backdrop only). Does NOT
//     touch the OS desktop, terminal themes, or the simulation engine.

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { Icon } from "@/components/icons";
import {
  ATMOSPHERE_EVENT,
  REPLAY_EVENT,
  readAtmosphere,
  requestReplay,
  writeAtmosphere,
} from "@/lib/onboarding/fsociety";

export default function FSocietyControls() {
  const { user } = useAuth();
  const [atmosphere, setAtmosphere] = useState(false);

  useEffect(() => {
    setAtmosphere(readAtmosphere());
  }, []);

  const toggleAtmosphere = () => {
    const next = !atmosphere;
    setAtmosphere(next);
    writeAtmosphere(next);
    window.dispatchEvent(new Event(ATMOSPHERE_EVENT));
  };

  const replay = () => {
    if (!user) return;
    requestReplay(user.email);
    // The OnboardingGate listens for this and re-opens the cinematic.
    window.dispatchEvent(new Event(REPLAY_EVENT));
  };

  if (!user) return null;

  return (
    <div
      data-testid="fsociety-controls"
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        padding: "14px 18px",
        borderRadius: "var(--radius-lg)",
        background: "var(--glass-bg)",
        border: "1px solid rgba(178,34,52,0.18)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        flexWrap: "wrap",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 9, minWidth: 0, flex: 1 }}>
        <span
          style={{
            width: 30,
            height: 30,
            borderRadius: 8,
            background: "rgba(178,34,52,0.14)",
            border: "1px solid rgba(178,34,52,0.35)",
            color: "#e8e8e8",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <Icon name="scan" size={15} color="#c8102e" />
        </span>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: "var(--text-primary)" }}>
            Cinematic layer
          </div>
          <div style={{ fontSize: 11.5, color: "var(--text-muted)" }}>
            F Society intro & atmosphere controls
          </div>
        </div>
      </div>

      <button
        onClick={toggleAtmosphere}
        aria-pressed={atmosphere}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          padding: "8px 14px",
          borderRadius: 8,
          background: atmosphere ? "rgba(178,34,52,0.18)" : "rgba(255,255,255,0.04)",
          border: atmosphere ? "1px solid rgba(178,34,52,0.5)" : "1px solid var(--border)",
          color: atmosphere ? "#f0f0f0" : "var(--text-secondary)",
          fontSize: 12,
          fontWeight: 600,
          fontFamily: "var(--font-mono)",
          letterSpacing: "0.06em",
          cursor: "pointer",
        }}
      >
        <span
          style={{
            width: 9,
            height: 9,
            borderRadius: "50%",
            background: atmosphere ? "#c8102e" : "#6f7a86",
            boxShadow: atmosphere ? "0 0 10px rgba(200,16,46,0.7)" : "none",
          }}
        />
        {atmosphere ? "ATM On" : "Atmosphere Off"}
      </button>

      <button
        onClick={replay}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          padding: "8px 14px",
          borderRadius: 8,
          background: "rgba(255,255,255,0.05)",
          border: "1px solid var(--border)",
          color: "var(--text-secondary)",
          fontSize: 12,
          fontWeight: 600,
          fontFamily: "var(--font-mono)",
          letterSpacing: "0.06em",
          cursor: "pointer",
        }}
      >
        <Icon name="refresh" size={13} color="var(--text-muted)" />
        Replay Initialization
      </button>
    </div>
  );
}
