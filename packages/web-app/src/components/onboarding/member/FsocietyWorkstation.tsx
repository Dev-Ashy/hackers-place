"use client";

// ============================================================================
// F SOCIETY — FsocietyWorkstation
// ============================================================================
// The centerpiece: a simulated F Society workstation / terminal machine that
// renders the member's identity as it forms. It is a live visualization, never
// a static image — a CRT-ish screen with ambient flicker, scanlines, noise and
// a red standby glow wraps the FsocietyTerminal readout.

import FsocietyTerminal from "./FsocietyTerminal";
import type { MemberProfile } from "@/lib/onboarding/member";
import FSMask from "@/components/FSMask";

interface FsocietyWorkstationProps {
  profile: MemberProfile;
  activeStep: number;
  compact?: boolean;
}

/**
 * A "monitor" frame in pure CSS: outer housing + tilted screen bezel + stand,
 * with the terminal rendered inside. `compact` shrinks it for tablet/mobile.
 */
export default function FsocietyWorkstation({
  profile,
  activeStep,
  compact = false,
}: FsocietyWorkstationProps) {
  return (
    <div
      className="fs-workstation"
      aria-label="F Society workstation preview"
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        width: "100%",
        maxWidth: compact ? 340 : 520,
        margin: "0 auto",
        userSelect: "none",
      }}
    >
      {/* Stand */}
      <div
        aria-hidden
        style={{
          width: "26%",
          height: compact ? 18 : 24,
          background: "linear-gradient(180deg, #1a1a1a, #0a0a0a)",
          borderLeft: "1px solid rgba(255,255,255,0.06)",
          borderRight: "1px solid rgba(255,255,255,0.06)",
          clipPath: "polygon(8% 0, 92% 0, 100% 100%, 0 100%)",
        }}
      />
      <div
        aria-hidden
        style={{
          width: "52%",
          height: 8,
          background: "#0a0a0a",
          borderTop: "1px solid rgba(255,255,255,0.05)",
          boxShadow: "0 10px 20px rgba(0,0,0,0.6)",
        }}
      />

      {/* Monitor casing */}
      <div
        className="fa-monitor"
        style={{
          width: "100%",
          padding: compact ? 10 : 14,
          background:
            "linear-gradient(145deg, #222, #121212 55%, #0c0c0c)",
          borderRadius: 10,
          border: "1px solid rgba(255,255,255,0.08)",
          boxShadow:
            "0 0 0 1px rgba(0,0,0,0.6), 0 30px 60px rgba(0,0,0,0.6), 0 0 42px rgba(255,0,60,0.12)",
          position: "relative",
        }}
      >
        {/* Ambient glow behind the bezel */}
        <div
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: 10,
            background:
              "radial-gradient(60% 50% at 50% 40%, rgba(196,30,58,0.16) 0%, transparent 70%)",
            pointerEvents: "none",
          }}
        />

        {/* Screen */}
        <div
          className="fa-screen"
          style={{
            position: "relative",
            overflow: "hidden",
            borderRadius: 7,
            background: "#040404",
            border: "1px solid rgba(0,0,0,0.9)",
            boxShadow: "inset 0 0 26px rgba(0,0,0,0.95)",
            aspectRatio: "16 / 10",
            padding: compact ? "10px 12px" : "16px 20px",
            display: "flex",
            flexDirection: "column",
          }}
        >
          {/* CRT textures */}
          <div className="fs-scanlines" aria-hidden style={{ position: "absolute", inset: 0, opacity: 0.5, zIndex: 2 }} />
          <div className="fs-noise" aria-hidden style={{ position: "absolute", inset: 0, opacity: 0.13, zIndex: 2 }} />
          <div className="fs-vignette" aria-hidden style={{ position: "absolute", inset: 0, zIndex: 2 }} />
          <div className="fs-flicker" aria-hidden style={{ position: "absolute", inset: 0, zIndex: 2, pointerEvents: "none" }} />
          {/* Red phosphor under-glow */}
          <div
            aria-hidden
            style={{
              position: "absolute",
              inset: 0,
              zIndex: 2,
              pointerEvents: "none",
              background:
                "radial-gradient(80% 70% at 50% 45%, rgba(255,0,60,0.12) 0%, rgba(255,0,60,0.03) 55%, transparent 85%)",
            }}
          />
          {/* Subtle screen curvature shading */}
          <div
            aria-hidden
            style={{
              position: "absolute",
              inset: 0,
              zIndex: 2,
              pointerEvents: "none",
              background:
                "radial-gradient(130% 130% at 50% 50%, rgba(255,255,255,0.02) 30%, rgba(0,0,0,0.16) 75%)",
            }}
          />

          {/* Chrome bar */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 8,
              marginBottom: compact ? 6 : 10,
              paddingBottom: 6,
              borderBottom: "1px solid rgba(255,0,60,0.14)",
              position: "relative",
              zIndex: 3,
            }}
          >
            <span
              className="mono-caps"
              style={{
                fontSize: compact ? 8 : 10,
                letterSpacing: "0.14em",
                color: "var(--primary)",
                fontWeight: 700,
                fontFamily: "var(--font-mono)",
              }}
            >
              F SOCIETY // TERMINAL
            </span>
            <span style={{ display: "flex", gap: 5 }}>
              <i style={{ width: 7, height: 7, borderRadius: "50%", background: "var(--primary)", boxShadow: "0 0 6px rgba(255,0,60,0.9)", display: "inline-block" }} />
              <i style={{ width: 7, height: 7, borderRadius: "50%", background: "#333", display: "inline-block" }} />
              <i style={{ width: 7, height: 7, borderRadius: "50%", background: "#333", display: "inline-block" }} />
            </span>
          </div>

          {/* Terminal */}
          <div style={{ position: "relative", zIndex: 3, flex: 1, minHeight: 0, overflow: "hidden" }}>
            <FsocietyTerminal profile={profile} activeStep={activeStep} />
          </div>

          {/* Small mask watermark, bottom-right of the screen */}
          <div
            aria-hidden
            style={{
              position: "absolute",
              right: compact ? 8 : 12,
              bottom: compact ? 6 : 10,
              zIndex: 3,
              opacity: 0.55,
              pointerEvents: "none",
            }}
          >
            <FSMask size={compact ? 18 : 22} alt="" />
          </div>

          {/* CRT curve reflection */}
          <div aria-hidden style={{ position: "absolute", inset: 0, zIndex: 2, pointerEvents: "none", background: "linear-gradient(115deg, rgba(255,255,255,0.03) 0%, transparent 40%, transparent 70%, rgba(255,60,90,0.04) 100%)" }} />
        </div>

        {/* Housing label plate */}
        <div
          aria-hidden
          className="fa-plate"
          style={{
            width: "38%",
            height: 10,
            marginTop: 8,
            background: "linear-gradient(180deg, #262626, #171717)",
            borderRadius: 2,
            border: "1px solid rgba(255,255,255,0.06)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "0 10px",
          }}
        >
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 7, letterSpacing: "0.2em", color: "#888" }}>
            F-SOC
          </span>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 7, letterSpacing: "0.2em", color: "var(--primary)" }}>
            M-01
          </span>
        </div>
      </div>

      <style>{`
        .fa-monitor { animation: fsWorkIdle 9s ease-in-out infinite; }
        @keyframes fsWorkIdle {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-3px); }
        }
        .fs-scanlines {
          pointer-events: none;
          background: repeating-linear-gradient(to bottom, transparent 0 2px, rgba(0,0,0,0.35) 2px 3px);
        }
        .fs-noise {
          pointer-events: none;
          background-image: repeating-radial-gradient(circle at 20% 30%, rgba(255,255,255,0.05) 0 1px, transparent 1px 3px);
          animation: fsNoise .6s steps(5) infinite;
          mix-blend-mode: overlay;
        }
        .fs-vignette {
          pointer-events: none;
          background: radial-gradient(120% 120% at 50% 50%, transparent 55%, rgba(0,0,0,0.65) 100%);
        }
        .fs-flicker { animation: fsFlicker 4s steps(2) infinite; }
        .fs-cursor { color: var(--primary); animation: fsBlink 1s steps(2) infinite; }
        @keyframes fsBlink { 0%, 55% { opacity: 1; } 56%, 100% { opacity: 0; } }
        @keyframes fsNoise {
          0%, 100% { background-position: 0 0; }
          20% { background-position: -2% 1%; }
          40% { background-position: 2% -1%; }
          60% { background-position: -1% -2%; }
          80% { background-position: 1% 2%; }
        }
        @keyframes fsFlicker {
          0%, 92%, 100% { opacity: 1; }
          93% { opacity: 0.72; }
          95% { opacity: 0.95; }
          97% { opacity: 0.6; }
        }
        @media (prefers-reduced-motion: reduce) {
          .fa-monitor, .fs-noise, .fs-flicker, .fs-cursor { animation: none !important; }
        }
      `}</style>
    </div>
  );
}