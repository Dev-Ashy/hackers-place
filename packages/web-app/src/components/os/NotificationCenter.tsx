"use client";

// ============================================================================
// CYBER ARENA OS — Notification center panel
// ============================================================================

import { useEffect } from "react";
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

interface NotificationCenterProps {
  onClose: () => void;
}

export default function NotificationCenter({ onClose }: NotificationCenterProps) {
  const { env, accent } = useEffectiveEnvironment();
  const items = useNotify((s) => s.center);
  const unread = useNotify((s) => s.unread);
  const dismiss = useNotify((s) => s.dismissCenter);
  const markAllRead = useNotify((s) => s.markAllRead);
  const clearCenter = useNotify((s) => s.clearCenter);
  const isTop = env.taskbarPosition === "top";

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => {
    markAllRead();
  }, [markAllRead]);

  return (
    <>
      <div onClick={onClose} style={{ position: "fixed", inset: 0, zIndex: 798 }} />
      <div
        style={{
          position: "absolute",
          [isTop ? "top" : "bottom"]: 52,
          right: 8,
          width: 340,
          maxHeight: "62%",
          display: "flex",
          flexDirection: "column",
          zIndex: 850,
          background: "rgba(16,20,27,0.96)",
          border: `1px solid ${accent}33`,
          borderRadius: 14,
          boxShadow: "0 24px 80px rgba(0,0,0,0.7)",
          backdropFilter: "blur(24px)",
          WebkitBackdropFilter: "blur(24px)",
          overflow: "hidden",
          fontFamily: env.theme.font,
          animation: "osPanelIn .18s ease",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "12px 14px", borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
          <OSIcon name="bell" size={15} style={{ color: accent }} />
          <span style={{ fontSize: 13, fontWeight: 800, color: "#e6edf3" }}>Notifications</span>
          {unread > 0 && <span style={{ fontSize: 11, color: "#7a8794" }}>({unread} new)</span>}
          <div style={{ flex: 1 }} />
          <button onClick={markAllRead} style={ncBtn}>Read all</button>
          <button
            onClick={() => {
              clearCenter();
            }}
            style={ncBtn}
          >
            Clear
          </button>
        </div>
        <div style={{ overflow: "auto", flex: 1 }}>
          {items.length === 0 && (
            <div style={{ padding: 28, textAlign: "center", color: "#5a6675", fontSize: 12.5 }}>
              No notifications yet.
            </div>
          )}
          {items.map((n) => (
            <div
              key={n.id}
              style={{
                display: "flex",
                gap: 10,
                padding: "10px 14px",
                borderBottom: "1px solid rgba(255,255,255,0.05)",
                background: n.read ? "transparent" : `${KIND_COLOR[n.kind]}10`,
              }}
            >
              <span style={{ flexShrink: 0, marginTop: 2 }}>
                <OSIcon name={KIND_ICON[n.kind]} size={14} style={{ color: KIND_COLOR[n.kind] }} />
              </span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: 12, fontWeight: 800, color: "#e6edf3", flex: 1 }}>{n.title}</span>
                  <button
                    onClick={() => dismiss(n.id)}
                    title="Dismiss"
                    style={{ background: "transparent", border: "none", color: "#4a5666", cursor: "pointer", fontSize: 14, lineHeight: 1, padding: 2 }}
                  >
                    ×
                  </button>
                </div>
                <div style={{ fontSize: 12, color: "#9aa7b4", lineHeight: 1.45, wordBreak: "break-word" }}>{n.message}</div>
                <div style={{ fontSize: 10, color: "#4a5666", marginTop: 3 }}>{new Date(n.time).toLocaleTimeString()}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

const ncBtn: React.CSSProperties = {
  padding: "4px 9px",
  borderRadius: 7,
  background: "rgba(255,255,255,0.05)",
  border: "1px solid rgba(255,255,255,0.09)",
  color: "#9aa7b4",
  fontSize: 11,
  fontWeight: 600,
  cursor: "pointer",
};
