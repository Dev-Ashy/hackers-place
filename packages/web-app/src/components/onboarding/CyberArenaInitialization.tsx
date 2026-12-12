"use client";

// ============================================================================
// CYBER ARENA — INITIALIZATION
// ============================================================================
// First-time onboarding cinematic. This is the identity/introduction of Cyber
// Arena as a cybersecurity platform — deliberately NOT an OS boot screen. It
// never shows Windows/Ubuntu/Debian/Kali/Parrot/Arch logos and never claims a
// real VM is being started. All copy must remain technically truthful.

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

const INIT_LINES = [
  "Loading F Society core",
  "Initializing simulation runtime",
  "Loading virtual filesystem",
  "Loading virtual network",
  "Loading security environment",
  "Loading training framework",
  "Loading operation database",
  "Establishing member session",
] as const;

const TAGLINE = "We are F Society. Learn. Explore. Break. Understand.";

type Phase = "brand" | "subtitle" | "init" | "ready";

interface CyberArenaInitializationProps {
  displayName: string;
  isFirstSession: boolean;
  onComplete: (skipped: boolean) => void;
}

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

export default function CyberArenaInitialization({
  displayName,
  isFirstSession,
  onComplete,
}: CyberArenaInitializationProps) {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("brand");
  const [lineCount, setLineCount] = useState(0);
  const [fading, setFading] = useState(false);
  const reduced = prefersReducedMotion();
  const mainRef = useRef<HTMLDivElement>(null);

  // --- stage sequencing ----------------------------------------------
  useEffect(() => {
    if (reduced) {
      // Reduced motion: skip straight to the ready card.
      setPhase("ready");
      setLineCount(INIT_LINES.length);
      return;
    }
    const timers: ReturnType<typeof setTimeout>[] = [];
    timers.push(setTimeout(() => setPhase("subtitle"), 900));
    timers.push(setTimeout(() => setPhase("init"), 1650));
    timers.push(
      setTimeout(() => {
        setLineCount(INIT_LINES.length);
        setPhase("ready");
      }, 1650 + INIT_LINES.length * 330 + 400)
    );
    return () => timers.forEach(clearTimeout);
  }, [reduced]);

  // --- Line-by-line [ OK ] reveal ------------------------------------
  useEffect(() => {
    if (phase !== "init") return;
    const iv = setInterval(() => {
      setLineCount((n) => {
        if (n >= INIT_LINES.length) {
          clearInterval(iv);
          return n;
        }
        return n + 1;
      });
    }, 330);
    return () => clearInterval(iv);
  }, [phase]);

  // --- announce readiness to assistive tech --------------------------
  useEffect(() => {
    if (phase === "ready") {
      const live = document.getElementById("ca-ready-live");
      if (live) {
        live.setAttribute("aria-live", "polite");
        live.setAttribute("role", "status");
      }
      mainRef.current?.focus();
    }
  }, [phase]);

  const go = useCallback(
    (to: string) => {
      setFading(true);
      setTimeout(() => {
        onComplete(false);
        router.push(to);
      }, 300);
    },
    [onComplete, router]
  );

  const skip = useCallback(() => onComplete(true), [onComplete]);

  // --- Keyboard: ESC skips --------------------------------------------
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") skip();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [skip]);

  const greeting = isFirstSession
    ? `Hello, friend. Welcome to F Society, ${displayName}`
    : `Hello, friend. Welcome back, ${displayName}`;

  return (
    <div
      ref={mainRef}
      tabIndex={-1}
      data-ca-cinematic
      aria-label="F Society initialization"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 2000,
        overflow: "hidden",
        background: "#05070c",
        color: "#e2e2e9",
        fontFamily: "var(--font-mono)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px",
        transition: "opacity .45s ease",
        opacity: fading ? 0 : 1,
        outline: "none",
      }}
    >
      {/* Ambient backdrop: grid + scanlines + glow sheen (pure cyber, no OS) */}
      <div aria-hidden style={{ position: "absolute", inset: 0 }}>
        <div className="bg-grid-pattern" style={{ position: "absolute", inset: 0, opacity: 0.4 }} />
        <div className="scanline-overlay" style={{ position: "absolute", inset: 0, opacity: 0.6 }} />
        <div className="ca-scan-sweep" style={{ position: "absolute", left: 0, right: 0, height: 110, top: 0 }} />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(900px 500px at 50% 40%, rgba(196,30,58,0.10) 0%, transparent 60%)",
          }}
        />
      </div>

      {/* Skip control (always reachable, top-right) */}
      <button
        onClick={skip}
        aria-label="Skip intro"
        style={{
          position: "absolute",
          top: "14px",
          right: "16px",
          zIndex: 3,
          background: "rgba(255,255,255,0.04)",
          color: "var(--text-muted)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius-sm)",
          padding: "6px 14px",
          fontSize: 11.5,
          fontFamily: "var(--font-mono)",
          letterSpacing: "0.2em",
          cursor: "pointer",
        }}
      >
        SKIP INTRO_
      </button>

      <div
        data-testid="ca-stage"
        style={{
          position: "relative",
          zIndex: 2,
          width: "min(680px, 94vw)",
          textAlign: "center",
        }}
      >
        {/* Phase: brand + subtitle */}
        {(phase === "brand" || phase === "subtitle") && (
          <div className="ca-fade">
            <h1
              className="mono-caps"
              style={{
                fontSize: "clamp(30px, 7vw, 54px)",
                fontWeight: 800,
                letterSpacing: "0.18em",
                color: "var(--primary)",
                textShadow: "0 0 26px rgba(255,0,60,0.5)",
                marginBottom: 12,
              }}
            >
              F SOCIETY
            </h1>
            {phase === "subtitle" && (
              <p
                className="ca-fade"
                style={{
                  fontSize: "clamp(11px, 2.6vw, 15px)",
                  letterSpacing: "0.42em",
                  color: "var(--text-secondary)",
                  textShadow: "0 0 16px rgba(255,0,60,0.4)",
                  marginTop: 8,
                }}
              >
                SIMULATION ENVIRONMENT INITIALIZATION
              </p>
            )}
          </div>
        )}

        {/* Phase: initialization [ OK ] list */}
        {phase === "init" && (
          <div className="ca-fade" style={{ textAlign: "left" }}>
            <p
              className="mono-caps"
              style={{
                color: "var(--text-secondary)",
                fontSize: 11,
                letterSpacing: "0.3em",
                marginBottom: 14,
              }}
            >
              SIMULATION ENVIRONMENT INITIALIZATION
            </p>
            <div style={{ minHeight: INIT_LINES.length * 24 }}>
              {INIT_LINES.slice(0, lineCount).map((line, i) => (
                <div
                  key={line}
                  className="ca-line"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    padding: "1px 0",
                    fontSize: "clamp(12px, 2.6vw, 14px)",
                  }}
                >
                  <span style={{ color: "var(--primary)", fontWeight: 700, width: 26, flexShrink: 0 }}>
                    [{i < lineCount - 1 ? " OK " : "  .  "}]
                  </span>
                  <span style={{ color: "#c7d3d9" }}>{line}</span>
                  <span aria-hidden style={{ marginLeft: "auto", color: "var(--text-muted)" }}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ---------------- ready card ---------------- */}
        {phase === "ready" && (
          <div
            id="ca-ready-live"
            className="ca-fade glass-panel corner-accent"
            style={{
              padding: "clamp(22px, 5vw, 34px)",
              borderRadius: "var(--radius-lg)",
              textAlign: "center",
              borderTop: "2px solid var(--primary)",
              outline: "none",
            }}
          >
            <p
              className="mono-caps"
              style={{
                color: "var(--text-secondary)",
                fontSize: 11,
                letterSpacing: "0.3em",
                marginBottom: 10,
              }}
            >
              SIMULATION ENVIRONMENT ACTIVE
            </p>
            <h2 className="ca-ready-title" style={{ fontSize: "clamp(20px, 4.6vw, 30px)", fontWeight: 800, letterSpacing: "0.02em", marginBottom: 8 }}>
              F SOCIETY
            </h2>
            <p className="mono-caps" style={{ color: "var(--primary)", fontSize: 12, letterSpacing: "0.28em", marginBottom: 12 }}>
              CYBERSECURITY TRAINING ENVIRONMENT
            </p>
            <p style={{ color: "var(--secondary)", letterSpacing: "0.1em", fontSize: 13, marginBottom: 18 }}>
              {TAGLINE}
            </p>
            <p className="mono" style={{ color: "var(--text-secondary)", fontSize: 14, marginBottom: 22 }}>
              {greeting}
            </p>
            <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
              <button
                autoFocus
                onClick={() => go("/rooms")}
                style={{
                  padding: "13px 30px",
                  background: "var(--primary)",
                  color: "#ffffff",
                  border: "none",
                  borderRadius: "var(--radius-md)",
                  fontWeight: 700,
                  fontSize: 14,
                  fontFamily: "var(--font-mono)",
                  letterSpacing: "0.06em",
                  cursor: "pointer",
                  boxShadow: "0 0 22px rgba(255,0,60,0.4)",
                }}
              >
                ENTER OPERATIONS
              </button>
              <button
                onClick={() => go("/workspace")}
                style={{
                  padding: "13px 30px",
                  background: "transparent",
                  color: "var(--secondary)",
                  border: "1px solid rgba(255,0,60,0.5)",
                  borderRadius: "var(--radius-md)",
                  fontWeight: 700,
                  fontSize: 14,
                  fontFamily: "var(--font-mono)",
                  letterSpacing: "0.06em",
                  cursor: "pointer",
                }}
              >
                EXPLORE FREE PLAY
              </button>
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes caLineIn {
          from { opacity: 0; transform: translateX(-8px); }
          to   { opacity: 1; transform: none; }
        }
        @keyframes caFade {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
        @keyframes caScanSweep {
          0%   { transform: translateY(0); opacity: 0.12; }
          50%  { opacity: 0.45; }
          100% { transform: translateY(100vh); opacity: 0; }
        }
        @keyframes caGlitch {
          0%, 92%, 100% { transform: none; text-shadow: 0 0 16px rgba(255,0,60,0.4); }
          94% { transform: translateX(-1px); text-shadow: 2px 0 rgba(255,0,60,0.25), -2px 0 rgba(77,163,255,0.3); }
          96% { transform: translateX(1px); }
        }
        .ca-fade   { animation: caFade .6s ease both; }
        .ca-line   { animation: caLineIn .22s ease both; }
        .ca-scan-sweep { background: linear-gradient(to bottom, transparent, rgba(255,0,60,0.04), rgba(255,0,60,0.1), transparent); animation: caScanSweep 7s linear infinite; }
        .ca-ready-title { animation: caGlitch 4s ease-in-out 1s infinite; }
        @media (prefers-reduced-motion: reduce) {
          .ca-fade, .ca-line, .ca-scan-sweep, .ca-ready-title { animation: none !important; }
        }
      `}</style>
    </div>
  );
}