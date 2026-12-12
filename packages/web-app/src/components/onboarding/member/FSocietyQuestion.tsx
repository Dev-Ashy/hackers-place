"use client";

// ============================================================================
// F SOCIETY — FSocietyQuestion
// ============================================================================
// Left panel of a member initialization step: step header, the question text,
// the answer option grid, and BACK / NEXT controls. `value` may be null. The
// keyboard handler lives in the orchestrator; this panel is presentational.

import { useId } from "react";
import type { AnswerOption, MemberQuestion } from "@/lib/onboarding/member-questions";
import FSocietyAnswerCard from "./FSocietyAnswerCard";

interface FSocietyQuestionProps {
  question: MemberQuestion;
  /** Current selected answer id (or null). */
  value: string | null;
  /** 1-based step number. */
  step: number;
  totalSteps: number;
  onSelect: (id: string) => void;
  onNext: () => void;
  onBack: () => void;
}

export default function FSocietyQuestion({
  question,
  value,
  step,
  totalSteps,
  onSelect,
  onNext,
  onBack,
}: FSocietyQuestionProps) {
  const headingId = useId();
  const canNext = value !== null;

  return (
    <div
      data-testid="fs-question"
      style={{ display: "flex", flexDirection: "column", flex: 1, minWidth: 0 }}
    >
      {/* Step header */}
      <div style={{ marginBottom: 18 }}>
        <p
          className="mono-caps"
          style={{
            color: "var(--primary)",
            fontSize: 10.5,
            letterSpacing: "0.22em",
            marginBottom: 6,
            fontFamily: "var(--font-mono)",
          }}
        >
          {question.prompt}
        </p>
        <p className="mono" style={{ color: "var(--text-muted)", fontSize: 11 }}>
          STEP {step}/{totalSteps} — IDENTITY FRAME {String(step).padStart(3, "0")}
        </p>
        <h2
          id={headingId}
          style={{
            fontSize: "clamp(22px, 3vw, 30px)",
            fontWeight: 800,
            lineHeight: 1.15,
            color: "var(--text-primary)",
            marginTop: 10,
            letterSpacing: "0.02em",
          }}
        >
          {question.title}
        </h2>
        {question.subtitle && (
          <p className="mono" style={{ color: "var(--text-muted)", fontSize: 12.5, marginTop: 8 }}>
            {question.subtitle}
          </p>
        )}
      </div>

      {/* Options */}
      <fieldset
        role="radiogroup"
        aria-labelledby={headingId}
        style={{
          border: "none",
          margin: 0,
          padding: 0,
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 230px), 1fr))",
          gap: 10,
          flex: 1,
          alignContent: "start",
        }}
      >
        {question.options.map((opt: AnswerOption) => (
          <FSocietyAnswerCard
            key={opt.id}
            iconToken={opt.icon}
            label={opt.label}
            subtitle={opt.subtitle}
            selected={value === opt.id}
            onSelect={() => onSelect(opt.id)}
          />
        ))}
      </fieldset>

      {/* Navigation */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          gap: 10,
          marginTop: 20,
        }}
      >
        <button
          type="button"
          onClick={onBack}
          disabled={step === 1}
          className="fs-nav-btn fs-nav-back"
          aria-label={`Back to question ${step - 1}`}
          style={step === 1 ? { visibility: "hidden" } : undefined}
        >
          {`< BACK`}
        </button>
        <button
          type="button"
          onClick={onNext}
          disabled={!canNext}
          data-testid="fs-next"
          className="fs-nav-btn fs-nav-next"
        >
          {step === totalSteps ? "FINALIZE›" : "NEXT ›"}
        </button>
      </div>

      <style>{`
        .mono-caps { font-family: var(--font-mono); text-transform: uppercase; letter-spacing: 0.08em; }
        .fs-nav-btn {
          padding: 11px 22px;
          min-width: 96px;
          border-radius: var(--radius-md);
          font-family: var(--font-mono);
          font-size: 12.5px;
          letter-spacing: 0.14em;
          cursor: pointer;
          color: var(--secondary);
          background: transparent;
          border: 1px solid var(--border);
          transition: all .15s ease;
        }
        .fs-nav-btn:hover:not(:disabled) { border-color: var(--primary); color: var(--primary); box-shadow: 0 0 14px rgba(255,0,60,0.2); }
        .fs-nav-btn:focus-visible { outline: 2px solid var(--primary); outline-offset: 2px; }
        .fs-nav-next:not(:disabled) { border-color: var(--primary); background: var(--primary); color: #fff; box-shadow: 0 0 18px rgba(255,0,60,0.35); }
        .fs-nav-next:disabled { opacity: 0.45; cursor: not-allowed; }
        .fs-nav-back:disabled { opacity: 0; cursor: default; }
        @media (prefers-reduced-motion: reduce) { .fs-nav-btn { transition: none; } }
      `}</style>
    </div>
  );
}