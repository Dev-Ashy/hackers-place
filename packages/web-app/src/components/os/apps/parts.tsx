"use client";

// ============================================================================
// CYBER ARENA OS — Shared app UI primitives
// ============================================================================

import type { ReactNode, CSSProperties } from "react";
import { OSIcon } from "@/lib/os/icons";

export function PanelBox({
  children,
  accent,
  style,
}: {
  children: ReactNode;
  accent: string;
  style?: CSSProperties;
}) {
  return (
    <div
      style={{
        flex: 1,
        minHeight: 0,
        overflow: "auto",
        padding: 16,
        background: "#0d1117",
        color: "#d4dce6",
        fontSize: 13,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

export function SectionTitle({ children, accent }: { children: ReactNode; accent: string }) {
  return (
    <h3
      style={{
        fontSize: 11,
        fontWeight: 800,
        textTransform: "uppercase",
        letterSpacing: ".08em",
        color: accent,
        margin: "14px 0 8px",
      }}
    >
      {children}
    </h3>
  );
}

export function InfoRow({ label, value, mono }: { label: string; value: ReactNode; mono?: boolean }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", gap: 12, padding: "6px 0", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
      <span style={{ color: "#8b98a8" }}>{label}</span>
      <span
        style={{
          color: "#e6edf3",
          fontFamily: mono ? "'JetBrains Mono', monospace" : undefined,
          textAlign: "right",
          wordBreak: "break-all",
        }}
      >
        {value}
      </span>
    </div>
  );
}

export function StatusDot({ on, color }: { on: boolean; color?: string }) {
  return (
    <span
      style={{
        display: "inline-block",
        width: 8,
        height: 8,
        borderRadius: "50%",
        background: on ? color ?? "#30d158" : "rgba(255,255,255,0.18)",
        boxShadow: on ? `0 0 6px ${color ?? "#30d158"}88` : "none",
        marginRight: 6,
      }}
    />
  );
}

export function EmptyState({ icon, text }: { icon: any; text: string }) {
  return (
    <div style={{ color: "#3a4553", fontSize: 12.5, textAlign: "center", padding: "32px 0", display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
      <OSIcon name={icon} size={22} style={{ color: "#3a4553" }} />
      {text}
    </div>
  );
}

export function AppHeader({ title, subtitle, accent, icon }: { title: string; subtitle?: string; accent: string; icon: any }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <OSIcon name={icon} size={16} style={{ color: accent }} />
        <h2 style={{ fontSize: 16, fontWeight: 800, color: "#e6edf3", margin: 0 }}>{title}</h2>
      </div>
      {subtitle && <div style={{ fontSize: 11.5, color: "#5a6675", marginTop: 3 }}>{subtitle}</div>}
    </div>
  );
}
