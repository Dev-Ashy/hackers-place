interface BadgeProps {
  children: React.ReactNode;
  color?: string;
  outline?: boolean;
  style?: React.CSSProperties;
}

/** Mono-caps technical capsule label. */
export default function Badge({ children, color = "var(--primary)", outline, style }: BadgeProps) {
  return (
    <span
      className="mono-caps"
      style={{
        fontSize: "10.5px",
        padding: "3px 10px",
        borderRadius: "var(--radius-full)",
        color,
        background: outline ? "transparent" : `color-mix(in srgb, ${color} 14%, transparent)`,
        border: `1px solid ${outline ? color : `color-mix(in srgb, ${color} 45%, transparent)`}`,
        whiteSpace: "nowrap",
        ...style,
      }}
    >
      {children}
    </span>
  );
}
