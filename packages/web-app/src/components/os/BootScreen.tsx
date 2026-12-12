"use client";

// ============================================================================
// CYBER ARENA OS — Boot screen (per-environment personality)
// ============================================================================
// In free-play mode the machine first runs the "F SOCIETY NETWORK" uplink
// sequence (typewriter splash), then falls through to the normal per-OS boot
// log so every environment keeps its identity.
// ============================================================================

import { useEffect, useMemo, useRef, useState } from "react";
import { useEffectiveEnvironment } from "@/lib/os/store";

interface BootScreenProps {
  onDone: () => void;
  /** Free-play (demo) machines boot the F SOCIETY NETWORK uplink first. */
  demo?: boolean;
}

const SOCIETY_LINES: { text: string; dim?: boolean }[] = [
  { text: "F SOCIETY NETWORK v3.6", dim: true },
  { text: "> establishing uplink ..." },
  { text: "> handshake OK [gateway 10.0.0.1]" },
  { text: "> encrypting channel (AES-256)" },
  { text: "> room credentials received" },
  { text: "> loading workspace image ..." },
  { text: "\u201CThe most dangerous phrase in the language is: we've always done it this way.\u201D", dim: true },
  { text: "\u2014 Grace Hopper", dim: true },
];

export default function BootScreen({ onDone, demo = false }: BootScreenProps) {
  const { env, accent } = useEffectiveEnvironment();
  const [phase, setPhase] = useState(0);
  const [progress, setProgress] = useState(0);
  const [fading, setFading] = useState(false);

  const phases = env.bootPhases;
  const totalSteps = demo ? SOCIETY_LINES.length + phases.length : phases.length;

  // Society uplink: reveal one line every ~2.1s (typed progressively).
  const [typed, setTyped] = useState(0);
  const [societyDone, setSocietyDone] = useState(!demo);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useEffect(() => {
    if (!demo) return;
    const iv = setInterval(() => {
      setTyped((t) => {
        if (t >= SOCIETY_LINES.length) {
          clearInterval(iv);
          return t;
        }
        return t + 1;
      });
    }, 380);
    return () => clearInterval(iv);
  }, [demo]);

  // Regular per-OS boot log, after the uplink finishes.
  useEffect(() => {
    if (demo && typed < SOCIETY_LINES.length) return;
    setSocietyDone(true);
    let p = 0;
    const iv = setInterval(() => {
      p += 1;
      setPhase(Math.min(p, phases.length));
      setProgress(Math.min(100, Math.round((p / totalSteps) * 100)));
      if (p >= phases.length) {
        clearInterval(iv);
        setTimeout(() => setFading(true), 350);
        setTimeout(() => doneRef.current(), 900);
      }
    }, 260);
    return () => clearInterval(iv);
  }, [demo, typed, phases.length, totalSteps]);

  // While the uplink runs, show its own progress across all lines.
  const societyPct = demo ? Math.round((typed / SOCIETY_LINES.length) * 100) : 0;

  const totalProgress = useMemo(() => (demo && !societyDone ? societyPct : progress), [demo, societyDone, societyPct, progress]);

  const showSociety = demo && !societyDone;

  const bootLines = useMemo(() => {
    if (showSociety) {
      return SOCIETY_LINES.slice(0, typed).map((l, i) => ({
        idx: i,
        label: l.text,
        detail: "",
        check: false,
        dim: l.dim,
      }));
    }
    return phases.slice(0, phase).map((ph, i) => ({
      idx: i,
      label: ph.label,
      detail: ph.detail,
      check: i < phase - 1,
      dim: false,
    }));
  }, [showSociety, typed, phases, phase]);

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        zIndex: 1000,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        background: showSociety ? "#04070a" : "#070a0e",
        transition: "opacity .55s ease, transform .55s ease",
        opacity: fading ? 0 : 1,
        transform: fading ? "scale(1.04)" : "none",
      }}
    >
      {showSociety ? (
        <SocietySplash lines={bootLines as any} accent="#30d158" mono={env.theme.monoFont} />
      ) : (
        <>
          {/* Boot logo */}
          <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 28 }}>
            <div
              style={{
                width: 52,
                height: 52,
                borderRadius: 14,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: `${accent}1a`,
                border: `1px solid ${accent}55`,
                color: accent,
                fontFamily: env.theme.monoFont,
                fontSize: 20,
                fontWeight: 800,
                letterSpacing: "0.02em",
                boxShadow: `0 0 34px ${accent}33`,
              }}
            >
              {env.bootLogo}
            </div>
            <div style={{ textAlign: "left" }}>
              <div
                style={{
                  color: "#e6edf3",
                  fontSize: 24,
                  fontWeight: 800,
                  fontFamily: env.theme.font,
                  letterSpacing: "0.01em",
                }}
              >
                {env.name}
              </div>
              <div style={{ color: "#5a6675", fontSize: 12.5, fontFamily: env.theme.monoFont, marginTop: 2 }}>
                {env.fullName}
              </div>
            </div>
          </div>

          {/* Boot log */}
          <div
            style={{
              width: 420,
              maxWidth: "82vw",
              fontFamily: env.theme.monoFont,
              fontSize: 12,
              minHeight: phases.length * 22,
              marginBottom: 22,
            }}
          >
            {bootLines.map((line) => (
              <div
                key={line.idx}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "2px 0",
                  animation: "osBootLine .2s ease",
                }}
              >
                <span style={{ color: "#3a4553", flexShrink: 0 }}>[{String(line.idx + 1).padStart(2, "0")}]</span>
                <span style={{ color: "#9fb0bf" }}>{line.label}</span>
                <span style={{ flex: 1 }} />
                <span style={{ color: "#5a6675" }}>{line.detail}</span>
                <span style={{ color: "#30d158", fontWeight: 700, width: 12, textAlign: "right" }}>
                  {line.check ? "✓" : ""}
                </span>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Progress bar */}
      <div style={{ width: 420, maxWidth: "82vw", height: 3, background: "#151b22", borderRadius: 2, overflow: "hidden" }}>
        <div
          style={{
            height: "100%",
            width: `${totalProgress}%`,
            background: `linear-gradient(90deg, ${accent}66, ${accent})`,
            transition: "width .25s ease",
          }}
        />
      </div>

      <style>{`
        @keyframes osBootLine { from { opacity: 0; transform: translateX(-6px); } to { opacity: 1; transform: none; } }
      `}</style>
    </div>
  );
}

function SocietySplash({
  lines,
  accent,
  mono,
}: {
  lines: { idx: number; label: string; dim?: boolean }[];
  accent: string;
  mono: string;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
      {/* F SOCIETY NETWORK logo (stylised) */}
      <div
        style={{
          width: 84,
          height: 84,
          borderRadius: 24,
          border: `2px solid ${accent}`,
          color: accent,
          fontFamily: mono,
          fontSize: 13,
          fontWeight: 800,
          letterSpacing: "0.14em",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: `0 0 44px ${accent}55, inset 0 0 22px ${accent}22`,
          background: "radial-gradient(circle at 50% 40%, rgba(48,209,88,0.08), transparent 70%)",
          transform: "rotate(-4deg)",
          marginBottom: 26,
        }}
      >
        F&#8203;/S
      </div>

      <div
        style={{
          color: accent,
          fontFamily: mono,
          fontSize: 18,
          fontWeight: 700,
          letterSpacing: "0.22em",
          marginBottom: 20,
        }}
      >
        F SOCIETY NETWORK
      </div>

      {/* Uplink log */}
      <div style={{ width: 460, maxWidth: "84vw", minHeight: 172, fontFamily: mono, fontSize: 12.5, lineHeight: 1.7 }}>
        {lines.map((l) => (
          <div
            key={l.idx}
            style={{
              color: l.dim ? "#5a6675" : "#bfe8c8",
              animation: "osBootLine .25s ease",
              whiteSpace: "pre-wrap",
            }}
          >
            {l.label}
          </div>
        ))}
      </div>

      <style>{`
        @keyframes osBootLine { from { opacity: 0; transform: translateX(-6px); } to { opacity: 1; transform: none; } }
      `}</style>
    </div>
  );
}