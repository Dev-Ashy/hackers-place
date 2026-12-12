"use client";

// ============================================================================
// CYBER ARENA OS — Toast notifications
// ============================================================================

import { useEffectiveEnvironment } from "@/lib/os/store";
import { useNotify } from "@/lib/os/notify";
import { OSIcon, type IconName } from "@/lib/os/icons";
import type { OSNotificationKind } from "@/lib/os/types";

const KIND_COLOR: Record<OSNotificationKind, string> = {
  success: "#30d158",
  info: "#4cc2ff",
  warn: "#f5c518",
  error: "#ef4444",
};

const KIND_ICON: Record<OSNotificationKind, IconName> = {
  success: "check",
  info: "bell",
  warn: "bell",
  error: "close",
};

export default function Toasts() {
  const { env } = useEffectiveEnvironment();
  const toasts = useNotify((s) => s.toasts);
  const dismiss = useNotify((s) => s.dismissToast);

  if (toasts.length === 0) return null;

  return (
    <div
      style={{
        position: "absolute",
        top: env.taskbarPosition === "top" ? 54 : 14,
        right: 14,
        display: "flex",
        flexDirection: "column",
        gap: 8,
        zIndex: 950,
        pointerEvents: "none",
      }}
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          onClick={() => dismiss(t.id)}
          style={{
            pointerEvents: "auto",
            width: 300,
            padding: "12px 14px",
            background: "rgba(16,20,27,0.96)",
            border: `1px solid ${KIND_COLOR[t.kind]}55`,
            borderLeft: `3px solid ${KIND_COLOR[t.kind]}`,
            borderRadius: 10,
            boxShadow: "0 12px 36px rgba(0,0,0,0.55)",
            cursor: "pointer",
            fontFamily: env.theme.font,
            animation: "osToastIn .25s ease",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 2 }}>
            <OSIcon name={KIND_ICON[t.kind]} size={14} style={{ color: KIND_COLOR[t.kind] }} />
            <span style={{ fontSize: 12.5, fontWeight: 800, color: "#e6edf3" }}>{t.title}</span>
          </div>
          <div style={{ fontSize: 12, color: "#9aa7b4", lineHeight: 1.45 }}>{t.message}</div>
        </div>
      ))}
      <style>{`
        @keyframes osToastIn { from { opacity: 0; transform: translateX(16px); } to { opacity: 1; transform: none; } }
      `}</style>
    </div>
  );
}
