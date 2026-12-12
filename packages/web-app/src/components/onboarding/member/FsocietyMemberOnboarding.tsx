"use client";

// ============================================================================
// F SOCIETY — FsocietyMemberOnboarding
// ============================================================================
// Full-screen cinematic member initialization. Sequence:
//
//   1. COLD BOOT — black screen, F SOCIETY // MEMBER INITIALIZATION.
//   2. QUESTIONS  — per-step: question (left) + live workstation (right); each
//      answer is persisted immediately and stamps the terminal in real time.
//   3. INITIALIZE — final boot sequence + ACCESS GRANTED → ENTER THE NETWORK.
//
// Persistence is per-answer (refresh-safe) through lib/onboarding/member.
// Keyboard: ArrowUp/Down move highlight across options, Enter selects the
// highlighted option, Backspace returns to the previous question. Escape is
// intentionally not wired — the first-run flow keeps members inside the
// network (the platform policy offers no skip on first entry).

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { MEMBER_QUESTIONS } from "@/lib/onboarding/member-questions";
import type { MemberProfile } from "@/lib/onboarding/member";
import {
  completeMemberOnboarding,
  readMemberProfile,
  saveMemberAnswers,
  shouldShowMemberOnboarding,
} from "@/lib/onboarding/member";
import { markOnboardingComplete } from "@/lib/onboarding";
import FSocietyQuestion from "./FSocietyQuestion";
import FsocietyWorkstation from "./FsocietyWorkstation";
import FsocietyInitialization from "./FsocietyInitialization";
import FSMask from "@/components/FSMask";

type Phase = "boot" | "questions" | "init";

/** Short cold-boot sequence shown before the member questions. */
const BOOT_LINES = [
  { label: "ESTABLISHING CONNECTION", status: "OK" },
  { label: "LOADING MEMBER PROTOCOL", status: "OK" },
  { label: "ENCRYPTED CHANNEL", status: "OK" },
  { label: "IDENTITY SYSTEM", status: "WAIT" },
] as const;

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

export default function FsocietyMemberOnboarding() {
  const router = useRouter();
  const { user } = useAuth();
  const [phase, setPhase] = useState<Phase>("boot");
  const [step, setStep] = useState(0); // 0-based index into MEMBER_QUESTIONS
  const [profile, setProfile] = useState<MemberProfile | null>(null);
  const [faded, setFaded] = useState(false);
  const [highlightIdx, setHighlightIdx] = useState<number | null>(null);
  const [bootLines, setBootLines] = useState(0);
  const [bootReady, setBootReady] = useState(false);
  // The selection for the current step, kept in a ref so key handlers and the
  // controlled UI stay in sync without clobbering the persisted profile. A
  // version tick forces a re-render whenever the selection ref changes.
  const selection = useRef<string | null>(null);
  const [selectionTick, setSelectionTick] = useState(0);

  const reduced = useMemo(prefersReducedMotion, []);
  const email = user?.email ?? "";

  const question = MEMBER_QUESTIONS[step];
  const totalSteps = MEMBER_QUESTIONS.length;
  const currentSelection = selection.current;

  // Hydrate persisted profile for this user once auth is ready.
  useEffect(() => {
    if (!email) return;
    if (!shouldShowMemberOnboarding(email)) {
      router.replace("/dashboard");
      return;
    }
    const data = readMemberProfile(email);
    setProfile(data);
    selection.current = (data[question.id] as string | null) ?? null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [email]);

  // Cold boot sequencing: reveal the F SOCIETY network boot lines, then hold
  // on the WELCOME, FRIEND. / [ CONTINUE ] prompt (never auto-advances).
  useEffect(() => {
    if (phase !== "boot") return;
    if (reduced) {
      setBootLines(BOOT_LINES.length);
      setBootReady(true);
      return;
    }
    const timers: ReturnType<typeof setTimeout>[] = [];
    BOOT_LINES.forEach((_, i) => {
      timers.push(setTimeout(() => setBootLines(i + 1), 260 * (i + 1)));
    });
    timers.push(setTimeout(() => setBootReady(true), 260 * BOOT_LINES.length + 320));
    return () => timers.forEach(clearTimeout);
  }, [phase, reduced]);

  // Step-transition breathing fade (subtle, cinematic).
  useEffect(() => {
    if (phase !== "questions") return;
    setFaded(false);
    setHighlightIdx(null);
    const t = setTimeout(() => setFaded(true), 90);
    return () => clearTimeout(t);
  }, [step, phase]);

  const applyAnswer = useCallback(
    (id: string) => {
      selection.current = id;
      setSelectionTick((t) => t + 1);
      const patch: Partial<MemberProfile> = { [question.id]: id } as Partial<
        MemberProfile
      >;
      setProfile((p) => (p ? { ...p, ...patch } : p));
      if (email) saveMemberAnswers(email, patch);
      setHighlightIdx(null);
    },
    [email, question.id]
  );

  const changeStep = useCallback(
    (to: number) => {
      setStep(to);
      const target = MEMBER_QUESTIONS[to];
      const prev = profile as MemberProfile | null;
      selection.current =
        (prev ? (prev[target.id] as string | null) : null) ?? null;
      setSelectionTick((t) => t + 1);
      setHighlightIdx(null);
      setFaded(false);
    },
    [profile]
  );

  const next = useCallback(() => {
    const sel = selection.current;
    if (!sel) return;
    if (step < totalSteps - 1) changeStep(step + 1);
    else setPhase("init");
  }, [step, totalSteps, changeStep]);

  const back = useCallback(() => {
    if (step > 0) changeStep(step - 1);
  }, [step, changeStep]);

  const beginQuestions = useCallback(() => {
    setPhase("questions");
    setFaded(false);
  }, []);

  const enterNetwork = useCallback(() => {
    if (!email) return;
    completeMemberOnboarding(email);
    // Also mark the legacy cinematic complete so it never plays over the
    // dashboard for a member who has now entered the network.
    markOnboardingComplete(email);
    router.replace("/dashboard");
  }, [email, router]);

  // Keyboard navigation (ArrowUp/Down highlight, Enter select, Backspace back).
  useEffect(() => {
    if (phase !== "questions") return;
    const opts = question.options;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        const dir = e.key === "ArrowDown" ? 1 : -1;
        let cur =
          highlightIdx ?? opts.findIndex((o) => o.id === selection.current);
        if (cur < 0) cur = dir === 1 ? -1 : 0;
        const nextIdx = (cur + dir + opts.length) % opts.length;
        setHighlightIdx(nextIdx);
      } else if (e.key === "Enter") {
        const idx = highlightIdx;
        if (idx != null && idx >= 0 && idx < opts.length) {
          e.preventDefault();
          applyAnswer(opts[idx].id);
          // Enter = select + continue.
          if (step < totalSteps - 1) changeStep(step + 1);
          else setPhase("init");
        }
      } else if (e.key === "Backspace") {
        if (step > 0) {
          e.preventDefault();
          back();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, step, question, highlightIdx, back, applyAnswer, changeStep, totalSteps]);

  // Boot phase: Enter/Space advances once the boot lines have settled.
  useEffect(() => {
    if (phase !== "boot" || !bootReady) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        beginQuestions();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, bootReady, beginQuestions]);

  const displayedProfile: MemberProfile =
    profile ??
    ({
      role: null,
      objective: null,
      experienceLevel: null,
      learningInterest: null,
      discoverySource: null,
      completed: false,
      completedAt: null,
      version: 1,
    } as MemberProfile);

  const progressPct = Math.round(
    ((step + (currentSelection ? 1 : 0)) / totalSteps) * 100
  );

  return (
    <div
      data-testid="fs-onboarding"
      data-phase={phase}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 3000,
        overflow: "hidden",
        background: "#050505",
        color: "var(--text-primary)",
        fontFamily: "var(--font-mono)",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Background FX */}
      <div aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <div className="fs-scanlines" style={{ position: "absolute", inset: 0, opacity: 0.45 }} />
        <div className="fs-noise" style={{ position: "absolute", inset: 0, opacity: 0.12 }} />
        <div className="fs-red-glow" style={{ position: "absolute", inset: 0 }} />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(1200px 700px at 80% 30%, rgba(196,30,58,0.10) 0%, transparent 62%)",
          }}
        />
      </div>

      {/* Top chrome: brand + progress */}
      <header
        style={{
          position: "relative",
          zIndex: 2,
          display: "flex",
          alignItems: "center",
          gap: 14,
          padding: "16px 22px",
          borderBottom: "1px solid rgba(255,0,60,0.18)",
          flexShrink: 0,
        }}
      >
        <FSMask size={26} glow alt="" />
        <span style={{ fontSize: 15, fontWeight: 800, letterSpacing: "0.16em", color: "var(--text-primary)" }}>
          F<span className="mono-caps" style={{ color: "var(--primary)" }}>SOCIETY</span>
        </span>
        <span className="mono-caps" style={{ fontSize: 10, color: "var(--text-muted)", marginLeft: 8 }}>
          MEMBER INITIALIZATION
        </span>
        {phase === "questions" && (
          <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 12, minWidth: 180 }}>
            <div style={{ flex: 1, height: 2, background: "var(--bg-inset)", borderRadius: 2, overflow: "hidden" }}>
              <div
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progressPct}
                style={{
                  height: "100%",
                  width: `${progressPct}%`,
                  background: "var(--primary)",
                  boxShadow: "0 0 8px rgba(255,0,60,0.6)",
                  transition: "width .3s ease",
                }}
              />
            </div>
            <span className="mono" style={{ fontSize: 11, color: "var(--primary)" }}>
              {step + 1}/{totalSteps}
            </span>
          </div>
        )}
      </header>

      {/* Body */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          flex: 1,
          overflow: "auto",
          padding: "clamp(20px, 4vw, 44px)",
          opacity: phase === "questions" ? (faded ? 1 : 0) : 1,
          transition: "opacity .26s ease",
          scrollPaddingBottom: 20,
        }}
      >
        {phase === "boot" && (
          <div
            data-testid="fs-boot"
            style={{
              minHeight: "100%",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              textAlign: "center",
            }}
          >
            <div
              style={{
                width: "min(520px, 94vw)",
                padding: "clamp(20px, 4vw, 34px)",
                background: "rgba(0,0,0,0.35)",
                border: "1px solid rgba(255,0,60,0.2)",
                borderRadius: "var(--radius-lg)",
                boxShadow: "0 0 60px rgba(0,0,0,0.7), 0 0 36px rgba(255,0,60,0.12)",
                position: "relative",
                overflow: "hidden",
              }}
            >
              <div className="fs-scanlines" aria-hidden style={{ position: "absolute", inset: 0, opacity: 0.4 }} />
              <div className="fs-noise" aria-hidden style={{ position: "absolute", inset: 0, opacity: 0.12 }} />

              {/* Small mask watermark */}
              <div
                aria-hidden
                style={{
                  position: "absolute",
                  right: 14,
                  top: 14,
                  opacity: 0.3,
                  zIndex: 2,
                  pointerEvents: "none",
                }}
              >
                <FSMask size={26} alt="" />
              </div>

              <div style={{ position: "relative", zIndex: 2 }}>
                <p
                  className="mono-caps"
                  style={{ fontSize: "clamp(11px, 2vw, 13px)", letterSpacing: "0.42em", color: "var(--text-muted)", marginBottom: 12 }}
                >
                  F SOCIETY NETWORK
                </p>
                <div
                  aria-hidden
                  style={{ height: 1, background: "repeating-linear-gradient(to right, rgba(255,0,60,0.4) 0 8px, transparent 8px 16px)", margin: "0 8px 18px 8px" }}
                />

                {/* Boot log */}
                <div style={{ textAlign: "left", minHeight: BOOT_LINES.length * 26, fontFamily: "var(--font-mono)" }} aria-live="polite" role="log">
                  {BOOT_LINES.slice(0, bootLines).map((line, i) => (
                    <div key={line.label} style={{ display: "flex", alignItems: "center", gap: 10, padding: "2px 0", fontSize: "clamp(12px, 2vw, 13.5px)" }}>
                      <span style={{ flex: 1, color: "var(--text-secondary)", letterSpacing: "0.04em" }}>
                        {line.label}...
                      </span>
                      <span
                        style={{
                          fontFamily: "var(--font-mono)",
                          fontWeight: 700,
                          color: line.status === "WAIT" ? "var(--warning)" : "var(--secondary)",
                          letterSpacing: "0.12em",
                        }}
                      >
                        [{line.status}]
                      </span>
                    </div>
                  ))}
                </div>

                {/* Welcome prompt */}
                {bootReady && (
                  <div className="fs-fade-up" style={{ marginTop: 14 }}>
                    <div style={{ height: 1, background: "rgba(255,0,60,0.18)", margin: "6px 0 14px 0" }} />
                    <p className="mono" style={{ fontSize: "clamp(14px, 2.6vw, 18px)", color: "var(--text-primary)", letterSpacing: "0.06em" }}>
                      welcome, friend.
                    </p>
                    <p className="mono-caps" style={{ fontSize: 11, color: "var(--text-muted)", letterSpacing: "0.26em", marginTop: 6, marginBottom: 16 }}>
                      MEMBER INITIALIZATION REQUIRED
                    </p>
                    <button
                      type="button"
                      data-testid="fs-boot-continue"
                      autoFocus
                      onClick={beginQuestions}
                      className="fs-primary-btn"
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 10,
                        padding: "12px 28px",
                        background: "var(--primary)",
                        color: "#fff",
                        border: "none",
                        borderRadius: "var(--radius-md)",
                        fontWeight: 800,
                        fontSize: 14,
                        fontFamily: "var(--font-mono)",
                        letterSpacing: "0.12em",
                        cursor: "pointer",
                        boxShadow: "0 0 22px rgba(255,0,60,0.45)",
                      }}
                    >
                      [ CONTINUE ]
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {phase === "questions" && (
          <div
            className="fs-questions-grid"
            style={{
              gridTemplateColumns: "minmax(0, 1fr) minmax(300px, 460px)",
              gap: "clamp(20px, 4vw, 48px)",
              maxWidth: 1080,
              margin: "0 auto",
              minHeight: "100%",
              alignItems: "start",
            }}
          >
            {/* LEFT: question */}
            <div className="fs-question-col">
              <FSocietyQuestion
                question={question}
                value={currentSelection}
                step={step + 1}
                totalSteps={totalSteps}
                onSelect={applyAnswer}
                onNext={next}
                onBack={back}
              />
            </div>
            {/* RIGHT: workstation (stays visible on mobile) */}
            <div className="fs-workstation-col">
              <FsocietyWorkstation profile={displayedProfile} activeStep={step + 1} />
            </div>
          </div>
        )}

        {phase === "init" && (
          <div style={{ minHeight: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <FsocietyInitialization
              profile={displayedProfile}
              displayName={user?.displayName ?? "friend"}
              onEnter={enterNetwork}
            />
          </div>
        )}
      </div>

      <footer
        style={{
          position: "relative",
          zIndex: 2,
          padding: "12px 22px",
          borderTop: "1px solid rgba(255,0,60,0.12)",
          flexShrink: 0,
          display: "flex",
          justifyContent: "space-between",
          fontSize: 10,
          color: "var(--text-muted)",
          letterSpacing: "0.14em",
        }}
      >
        <span className="mono-caps">F SOCIETY — SIMULATED SECURITY LAB</span>
        <span className="mono-caps">WAIT / ANSWER / DECRYPT</span>
      </footer>

      <style>{`
        .fs-questions-grid { display: grid; }
        .fs-question-col { max-height: calc(100vh - 170px); overflow: auto; padding-right: 6px; }
        .fs-workstation-col { position: sticky; top: 8px; }
        @media (max-width: 900px) {
          .fs-questions-grid { grid-template-columns: 1fr !important; }
          .fs-question-col { max-height: none !important; overflow: visible !important; }
          .fs-workstation-col { position: static !important; margin-top: 24px; order: -1; }
        }
        .fs-primary-btn:hover { background: #e02444; }
        .fs-primary-btn:focus-visible { outline: 2px solid var(--secondary); outline-offset: 3px; }
        .fs-fade-up { animation: fsFadeUp .6s ease both; }
        @keyframes fsFadeUp { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
        .fs-scanlines {
          pointer-events: none;
          background: repeating-linear-gradient(to bottom, transparent 0 2px, rgba(0,0,0,0.32) 2px 3px);
        }
        .fs-noise {
          pointer-events: none;
          background-image: repeating-radial-gradient(circle at 20% 30%, rgba(255,255,255,0.04) 0 1px, transparent 1px 3px);
          animation: fsNoise .6s steps(5) infinite;
          mix-blend-mode: overlay;
        }
        .fs-red-glow { animation: fsRedGlow 5s ease-in-out infinite; }
        .fs-cursor { animation: fsBlink 1.1s steps(2) infinite; }
        @keyframes fsNoise {
          0%, 100% { background-position: 0 0; }
          20% { background-position: -2% 1%; }
          40% { background-position: 2% -1%; }
          60% { background-position: -1% -2%; }
          80% { background-position: 1% 2%; }
        }
        @keyframes fsBlink { 0%, 55% { opacity: 1; } 56%, 100% { opacity: 0; } }
        @keyframes fsRedGlow {
          0%, 100% { box-shadow: inset 0 0 60px rgba(196,30,58,0.06); }
          50% { box-shadow: inset 0 0 90px rgba(196,30,58,0.12); }
        }
        @media (prefers-reduced-motion: reduce) {
          .fs-noise, .fs-cursor, .fs-red-glow { animation: none !important; }
          .fs-fade-up { animation: none !important; }
        }
      `}</style>
    </div>
  );
}