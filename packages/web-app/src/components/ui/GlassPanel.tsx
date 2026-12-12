import React from "react";

interface GlassPanelProps {
  children: React.ReactNode;
  active?: boolean;
  hover?: boolean;
  corners?: boolean;
  accent?: string;
  style?: React.CSSProperties;
  onClick?: () => void;
  className?: string;
}

/**
 * Stitch glassmorphism panel. `accent` draws a 2px top border
 * (data-card pattern). `corners` adds bracket corner accents.
 */
export default function GlassPanel({
  children,
  active,
  hover,
  corners,
  accent,
  style,
  onClick,
  className = "",
}: GlassPanelProps) {
  const base = active ? "glass-panel-active" : "glass-panel";
  const cls = [base, hover ? "glass-hover" : "", corners ? "corner-accent" : "", className].join(" ").trim();
  return (
    <div
      className={cls}
      onClick={onClick}
      style={{
        borderRadius: "var(--radius-lg)",
        borderTop: accent ? `2px solid ${accent}` : undefined,
        ...style,
      }}
    >
      {children}
    </div>
  );
}
