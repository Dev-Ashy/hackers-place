"use client";

import FSMask from "./FSMask";

interface FSocietyLogoProps {
  size?: number;
  maskSize?: number;
  showTagline?: boolean;
  className?: string;
}

/**
 * The F SOCIETY brand lockup: mask mark + wordmark.
 * Used in the nav, hero, loading screens and member sections.
 */
export default function FSocietyLogo({
  size = 34,
  maskSize = 30,
  showTagline = false,
  className = "",
}: FSocietyLogoProps) {
  return (
    <span
      className={className}
      style={{ display: "inline-flex", alignItems: "center", gap: 10, flexShrink: 0 }}
    >
      <FSMask size={maskSize} glow />
      <span style={{ display: "flex", flexDirection: "column", lineHeight: 1.05 }}>
        <span
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: size,
            fontWeight: 800,
            letterSpacing: "0.06em",
            color: "var(--text-primary)",
            textShadow: "0 0 12px rgba(255,0,60,0.35)",
          }}
        >
          F<span style={{ color: "var(--primary)" }}>SOCIETY</span>
        </span>
        {showTagline && (
          <span
            className="mono-caps"
            style={{ fontSize: 8.5, color: "var(--text-muted)", letterSpacing: "0.34em", marginTop: 2 }}
          >
            WE ARE F SOCIETY
          </span>
        )}
      </span>
    </span>
  );
}
