"use client";

// ============================================================================
// F SOCIETY — FsocietyInitialization
// ============================================================================
// The final cinematic sequence after all questions. A black terminal builds a
// progress bar, then prints ACCESS GRANTED / HELLO, FRIEND and offers
// [ ENTER THE NETWORK ] which routes the member into the platform.

import { useEffect, useRef, useState } from "react";
import type { MemberProfile } from "@/lib/onboarding/member";
import { terminalFor } from "@/lib/onboarding/member-questions";
import FSMask from "@/components/FSMask";

interface FsocietyInitializationProps {
  profile: MemberProfile;
  displayName: string;
  onEnter: () => void;
}

const BOOT_LINES = [
  "> verifying identity...",
  "> creating profile...",
  "> assigning training path...",
  "> configuring environment...",
  "> granting simulation access...",
];

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

export default function FsocietyInitialization({
  profile,
  displayName,
  onEnter,
}: FsocietyInitializationProps) {
  const reduced = typeof window !== "undefined" ? prefersReducedMotion() : false;
  const [lineCount, setLineCount] = useState(0);
  const [pct, setPct] = useState(0);
  const [ready, setReady] = useState(false);
  const doneRef = useRef(false);

  // Progressive boot: reveal each line, then ramp the progress bar.
  useEffect(() => {
    if (reduced) {
      setLineCount(BOOT_LINES.length);
      setPct(100);
      setReady(true);
      return;
    }
    const timers: ReturnType<typeof setTimeout>[] = [];
    BOOT_LINES.forEach((_, i) => {
      timers.push(setTimeout(() => setLineCount(i + 1), 200 * (i + 1)));
    });
    // Start the bar after the last line, run it to 100%.
    timers.push(
      setTimeout(() => {
        const start = Date.now();
        const DURATION = 1900;
        const iv = setInterval(() => {
          const t = Math.min(1, (Date.now() - start) / DURATION);
          setPct(Math.round(t * 100));
          if (t >= 1) {
            clearInterval(iv);
            setReady(true);
          }
        }, 60);
        return () => clearInterval(iv);
      }, 200 * BOOT_LINES.length + 120)
    );
    return () => timers.forEach(clearTimeout);
  }, [reduced]);

  const enter = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    onEnter();
  };

  // ESC / Enter accelerate entry once ready.
  useEffect(() => {
    if (!ready) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        enter();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  return (
    <div
      data-testid="fs-initialization"
      style={{
        position: "relative",
        width: "100%",
        maxWidth: 720,
        margin: "0 auto",
        background: "#040404",
        border: "1px solid rgba(255,0,60,0.3)",
        borderRadius: 12,
        padding: "clamp(18px, 4vw, 34px)",
        boxShadow: "0 0 60px rgba(0,0,0,0.8), 0 0 40px rgba(255,0,60,0.18)",
        fontFamily: "var(--font-mono)",
        color: "var(--text-secondary)",
        overflow: "hidden",
      }}
    >
      {/* CRT textures over the whole screen */}
      <div className="fs-scanlines" aria-hidden style={{ position: "absolute", inset: 0, opacity: 0.5, zIndex: 2, pointerEvents: "none" }} />
      <div className="fs-noise" aria-hidden style={{ position: "absolute", inset: 0, opacity: 0.14, zIndex: 2, pointerEvents: "none" }} />
      <div className="fs-flicker" aria-hidden style={{ position: "absolute", inset: 0, zIndex: 2, pointerEvents: "none" }} />

      <div style={{ position: "relative", zIndex: 3 }}>
        {/* Brand header */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
          <FSMask size={22} glow alt="" />
          <span style={{ fontSize: 13, fontWeight: 800, letterSpacing: "0.14em", color: "var(--primary)" }}>
            F SOCIETY
          </span>
          <span className="mono-caps" style={{ marginLeft: "auto", fontSize: 10, color: "var(--text-muted)" }}>
            MEMBER INITIALIZATION
          </span>
        </div>

        <div style={{ height: 1, background: "rgba(255,0,60,0.25)", marginBottom: 18 }} />

        {/* Boot log */}
        <div data-testid="fi-lines" aria-live="polite" role="log" style={{ minHeight: BOOT_LINES.length * 24, fontSize: "clamp(12px, 1.8vw, 14px)" }}>
          {BOOT_LINES.slice(0, lineCount).map((line, i) => (
            <div key={line} style={{ display: "flex", gap: 8, padding: "2px 0" }}>
              <span style={{ color: "var(--primary)", width: 26, flexShrink: 0 }}>[{i < lineCount - 1 ? "OK" : "~."}]</span>
              <span>{line}</span>
            </div>
          ))}
        </div>

        {/* Identity recap (terminal-flavoured) */}
        {lineCount >= 3 && (
          <div
            data-testid="fi-recap"
            style={{
              fontSize: "clamp(11px, 1.6vw, 13px)",
              margin: "8px 0 16px 0",
              padding: "10px 12px",
              background: "rgba(0,0,0,0.3)",
              border: "1px solid rgba(255,0,60,0.18)",
              borderRadius: 4,
            }}
          >
            {[
              { k: "IDENTITY", v: ready ? "VERIFIED" : "VERIFYING" },
              { k: "ROLE", v: terminalFor(profile.role) },
              { k: "OBJECTIVE", v: terminalFor(profile.objective) },
              { k: "EXPERIENCE", v: terminalFor(profile.experienceLevel) },
              { k: "PATH", v: terminalFor(profile.learningInterest) },
            ].map((r) => (
              <div key={r.k} style={{ display: "flex", alignItems: "baseline", whiteSpace: "nowrap", padding: "1px 0" }}>
                <span style={{ color: "var(--text-muted)" }}>{r.k}</span>
                <span
                  aria-hidden
                  style={{
                    flex: 1,
                    overflow: "hidden",
                    color: "rgba(153,153,153,0.35)",
                    padding: "0 6px",
                    fontSize: "0.9em",
                  }}
                >
                  {".".repeat(9)}
                </span>
                <span style={{ color: "var(--primary)" }}>{r.v || "—"}</span>
              </div>
            ))}
            <div style={{ display: "flex", alignItems: "baseline", whiteSpace: "nowrap", padding: "2px 0 0 0", borderTop: "1px solid rgba(255,0,60,0.15)", marginTop: 2 }}>
              <span style={{ color: "var(--text-muted)" }}>NETWORK ACCESS</span>
              <span aria-hidden style={{ flex: 1, overflow: "hidden", color: "rgba(153,153,153,0.35)", padding: "0 6px", fontSize: "0.9em" }}>
                {".".repeat(9)}
              </span>
              <span style={{ color: ready ? "var(--secondary)" : "var(--warning)" }}>
                {ready ? "GRANTED" : "PENDING"}
              </span>
            </div>
          </div>
        )}

        {/* Progress bar */}
        <div style={{ marginTop: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "var(--text-muted)", marginBottom: 6 }}>
            <span>{[pad(pct)]}%</span>
            <span className="mono-caps">initializing member session</span>
          </div>
          <div
            role="progressbar"
            aria-valuenow={pct}
            aria-valuemin={0}
            aria-valuemax={100}
            style={{ height: 10, background: "var(--bg-inset)", borderRadius: 4, overflow: "hidden", border: "1px solid var(--border)" }}
          >
            <div
              style={{
                width: `${pct}%`,
                height: "100%",
                background: "var(--primary)",
                transition: "width .12s linear",
                boxShadow: "0 0 12px rgba(255,0,60,0.6)",
              }}
            />
          </div>
        </div>

        {/* Ready / CTA */}
        {ready && (
          <div data-testid="fi-ready" className="fi-ready" style={{ marginTop: 26, textAlign: "center" }}>
            <p className="fi-accept" style={{ fontSize: "clamp(16px, 2.6vw, 22px)", fontWeight: 800, letterSpacing: "0.18em", color: "var(--secondary)", marginBottom: 10, textShadow: "0 0 18px rgba(255,77,106,0.5)" }}>
              ACCESS GRANTED
            </p>
            <p className="mono" style={{ fontSize: "clamp(13px, 2vw, 16px)", color: "var(--text-primary)", lineHeight: 1.7 }}>
              hello, friend.
              <br />
              <span className="mono-caps" style={{ color: "var(--text-muted)", fontSize: "clamp(10px, 1.6vw, 12px)" }}>
                WELCOME TO F SOCIETY, {displayName}.
              </span>
            </p>
            <button
              type="button"
              data-testid="fi-enter"
              autoFocus
              onClick={enter}
              className="fi-enter"
              style={{
                marginTop: 18,
                padding: "14px 34px",
                background: "var(--primary)",
                color: "#fff",
                border: "none",
                borderRadius: "var(--radius-md)",
                fontWeight: 800,
                fontSize: 14,
                fontFamily: "var(--font-mono)",
                letterSpacing: "0.12em",
                cursor: "pointer",
                boxShadow: "0 0 26px rgba(255,0,60,0.5)",
              }}
            >
              [ ENTER THE NETWORK ]
            </button>
          </div>
        )}
      </div>

      <style>{`
        .fi-ready { animation: fiRise .7s ease both; }
        .fi-enter:hover { background: #e02444; }
        .fi-enter:focus-visible { outline: 2px solid var(--secondary); outline-offset: 3px; }
        @keyframes fiRise {
          from { opacity: 0; transform: translateY(8px); }
          to   { opacity: 1; transform: none; }
        }
        @media (prefers-reduced-motion: reduce) {
          .fi-ready { animation: none; }
        }
      `}</style>
    </div>
  );
}

function pad(n: number): string {
  return String(n).padStart(3, "0");
}