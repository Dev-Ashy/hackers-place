interface StatusLightProps {
  color?: string;
  size?: number;
  pulse?: boolean;
  ring?: boolean;
}

/** Active status light with optional glow pulse / radar ring. */
export default function StatusLight({ color = "var(--primary)", size = 8, pulse, ring }: StatusLightProps) {
  return (
    <span
      style={{
        position: "relative",
        width: size,
        height: size,
        display: "inline-flex",
        flexShrink: 0,
      }}
    >
      {ring && (
        <span
          className="status-ring"
          style={{ position: "absolute", inset: 0 }}
          aria-hidden
        />
      )}
      <span
        className={pulse ? "pulse-dot" : undefined}
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: "50%",
          background: color,
        }}
      />
    </span>
  );
}
