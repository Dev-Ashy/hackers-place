"use client";

// ============================================================================
// F SOCIETY — FsocietyTerminal
// ============================================================================
// The live identity readout on the workstation screen. It behaves like a field
// terminal that stamps each confirmed answer into the member's record, oldest
// first, and never feels decorative: every answer visibly changes the screen.
// Only the newly stamped row types in (fast, subtle); reduced-motion disables
// typing.

import { useEffect, useRef, useState } from "react";
import type { MemberProfile } from "@/lib/onboarding/member";
import { terminalFor } from "@/lib/onboarding/member-questions";

interface FsocietyTerminalProps {
  profile: MemberProfile;
  /** 1-based index of the question the user is currently answering. */
  activeStep: number;
}

const FIELDS = [
  { row: "ROLE", field: "role" as const },
  { row: "OBJECTIVE", field: "objective" as const },
  { row: "EXPERIENCE", field: "experienceLevel" as const },
  { row: "PATH", field: "learningInterest" as const },
  { row: "SOURCE", field: "discoverySource" as const },
];

/** Occasional ambient system line shown under the rows. */
const SYS_LINES = [
  "> recording identity frame…",
  "> cross-referencing member index…",
  "> applying training calibration…",
  "> updating member record…",
  "> synchronizing with network…",
];

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

export default function FsocietyTerminal({ profile, activeStep }: FsocietyTerminalProps) {
  const reduced = typeof window !== "undefined" ? prefersReducedMotion() : false;
  const filledCount = FIELDS.filter((r) => profile[r.field] !== null).length;
  const seenCount = useRef(filledCount);
  const [revealed, setRevealed] = useState(filledCount);
  // A short "processing…" flash right after an answer lands.
  const [processing, setProcessing] = useState<string | null>(null);

  // When a NEW row is stamped, type it in and flash a system line.
  useEffect(() => {
    if (reduced) {
      seenCount.current = filledCount;
      setRevealed(filledCount);
      return;
    }
    const prevSeen = seenCount.current;
    if (filledCount > prevSeen) {
      setRevealed(filledCount - 1);
      setProcessing(SYS_LINES[(filledCount - 1) % SYS_LINES.length]);
    }
    const iv = setInterval(() => {
      setRevealed((n) => {
        if (n >= filledCount - 1) {
          clearInterval(iv);
          seenCount.current = filledCount;
          setProcessing(null);
          return n;
        }
        return n + 1;
      });
    }, 150);
    return () => clearInterval(iv);
  }, [filledCount]);

  return (
    <div
      aria-live="polite"
      role="log"
      style={{
        fontFamily: "var(--font-mono)",
        fontSize: "clamp(10.5px, 1.4vw, 13px)",
        lineHeight: 1.5,
        color: "var(--text-secondary)",
        whiteSpace: "pre-wrap",
        wordBreak: "break-word",
      }}
    >
      {/* Terminal frame header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          paddingBottom: 5,
          borderBottom: "1px solid rgba(255,0,60,0.18)",
          marginBottom: 8,
        }}
      >
        <span style={{ color: "var(--primary)", fontWeight: 700, letterSpacing: "0.06em" }}>
          F SOCIETY // MEMBER TERMINAL
        </span>
        <span className="mono" style={{ color: "var(--text-muted)", fontSize: "0.82em" }}>
          [SYS-01]
        </span>
      </div>

      <div style={{ color: "var(--secondary)", fontWeight: 600 }}>HELLO, FRIEND.</div>
      <div style={{ height: 6 }} />

      {/* Identity rows */}
      {FIELDS.map((f, i) => {
        const value = profile[f.field];
        const filled = value !== null;
        const justTyping = filled && i > revealed && i < filledCount;
        return (
          <div
            key={f.field}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              opacity: filled && !justTyping ? 1 : filled ? 0.35 : 0.55,
              transition: "opacity 0.3s ease",
              whiteSpace: "nowrap",
            }}
          >
            <span style={{ width: 96, flexShrink: 0, color: "var(--text-muted)" }}>{f.row}</span>
            {filled ? (
              <span style={{ color: "var(--primary)", fontWeight: 700 }}>
                {":: "}
                {terminalFor(value)}
                {"\u00a0\u2713"}
              </span>
            ) : (
              <span style={{ color: "rgba(153,153,153,0.45)" }}>
                :: {i + 1 <= activeStep ? "waiting for input…" : "pending"}
              </span>
            )}
          </div>
        );
      })}

      {/* Ambient system line */}
      {processing && !reduced && (
        <div style={{ color: "rgba(196,30,58,0.65)", marginTop: 6 }}>{processing}</div>
      )}

      {/* Network status */}
      <div
        style={{
          marginTop: 8,
          paddingTop: 5,
          borderTop: "1px solid rgba(255,0,60,0.14)",
          display: "flex",
          alignItems: "center",
          gap: 6,
        }}
      >
        <span style={{ color: "var(--text-muted)" }}>NETWORK STATUS</span>
        <span style={{ color: processing ? "var(--secondary)" : "var(--primary)" }}>
          {":: "}
          {processing ? "PROCESSING" : activeStep >= FIELDS.length ? "READY" : "INITIALIZING"}
        </span>
        <i
          aria-hidden
          style={{
            width: 6,
            height: 6,
            borderRadius: "50%",
            background: "var(--primary)",
            boxShadow: "0 0 8px rgba(255,0,60,0.8)",
            marginLeft: "auto",
            animation: reduced ? "none" : "fsBlink 1s steps(2) infinite",
          }}
        />
      </div>

      <span className="fs-cursor" style={{ marginTop: 4, display: "inline-block", color: "var(--secondary)" }}>
        &gt;_
      </span>
    </div>
  );
}