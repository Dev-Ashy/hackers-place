"use client";

// ============================================================================
// F SOCIETY — FSocietyAnswerCard
// ============================================================================
// A selectable card used in every question step. Selected cards get a red ring,
// a soft glow and a corner check. Keyboard-navigable (role=radio).

import { Icon, type IconName } from "@/components/icons";

interface FSocietyAnswerCardProps {
  iconToken: string;
  label: string;
  subtitle?: string;
  selected: boolean;
  onSelect: () => void;
}

/** Map the content-layer icon tokens onto the app's icon set. */
function resolveIcon(token: string): IconName {
  switch (token) {
    case "graduation":
    case "notepad":
      return "notepad";
    case "cpu":
    case "colleague":
      return "cpu";
    case "shield":
      return "shield";
    case "scan":
      return "scan";
    case "arrow":
      return "arrow";
    case "spark":
    case "ai":
      return "spark";
    case "user":
    case "friends":
      return "user";
    case "terminal":
      return "terminal";
    case "target-crosshair":
      return "flag";
    case "tools":
      return "tools";
    case "browser":
    case "web-security":
      return "browser";
    case "gauge":
      return "gauge";
    case "eye":
      return "eye";
    case "globe":
    case "forums":
      return "globe";
    case "search":
    case "orange-search":
      return "search";
    case "lock":
      return "lock";
    case "window":
      return "download";
    case "flag":
    case "ctf":
      return "flag";
    case "share":
      return "globe";
    case "play":
    case "youtube":
      return "play";
    case "refresh":
      return "refresh";
    default:
      return "check";
  }
}

export default function FSocietyAnswerCard({
  iconToken,
  label,
  subtitle,
  selected,
  onSelect,
}: FSocietyAnswerCardProps) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 14,
        width: "100%",
        textAlign: "left",
        padding: "13px 16px",
        borderRadius: "var(--radius-md)",
        cursor: "pointer",
        background: selected
          ? "rgba(196,30,58,0.12)"
          : "var(--glass-bg)",
        border: selected
          ? "1px solid var(--primary)"
          : "1px solid var(--border)",
        color: "var(--text-primary)",
        fontFamily: "var(--font-mono)",
        transition:
          "border-color .18s ease, background .18s ease, box-shadow .18s ease",
        boxShadow: selected ? "0 0 22px rgba(255,0,60,0.18)" : "none",
        outline: "none",
        fontSize: 13,
      }}
    >
      <span
        aria-hidden
        style={{
          width: 38,
          height: 38,
          flexShrink: 0,
          borderRadius: 10,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: selected ? "var(--secondary)" : "var(--text-muted)",
          background: selected
            ? "rgba(196,30,58,0.18)"
            : "rgba(255,255,255,0.03)",
          border: selected
            ? "1px solid rgba(255,0,60,0.35)"
            : "1px solid var(--border)",
        }}
      >
        <Icon name={resolveIcon(iconToken)} size={20} />
      </span>

      <span style={{ flex: 1, minWidth: 0 }}>
        <span
          style={{
            display: "block",
            fontSize: 14,
            fontWeight: 700,
            letterSpacing: "0.02em",
            color: selected ? "var(--secondary)" : "var(--text-primary)",
          }}
        >
          {label}
        </span>
        {subtitle && (
          <span
            style={{
              display: "block",
              fontSize: 11.5,
              color: "var(--text-muted)",
              marginTop: 3,
            }}
          >
            {subtitle}
          </span>
        )}
      </span>

      <span
        aria-hidden
        style={{
          width: 20,
          height: 20,
          flexShrink: 0,
          borderRadius: "50%",
          border: selected
            ? "1px solid var(--primary)"
            : "1px solid var(--border)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: selected ? "var(--primary)" : "transparent",
          color: "#fff",
          transition: "all .15s ease",
        }}
      >
        {selected && <Icon name="check" size={12} />}
      </span>

      <style>{`
        button[role="radio"]:focus-visible {
          border-color: var(--primary);
          box-shadow: 0 0 0 2px rgba(255,0,60,0.35);
        }
        @media (prefers-reduced-motion: reduce) {
          button[role="radio"] { transition: none !important; }
        }
      `}</style>
    </button>
  );
}