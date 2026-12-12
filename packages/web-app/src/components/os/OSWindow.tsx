"use client";

// ============================================================================
// CYBER ARENA OS — Window frame (drag, resize, snap, per-env chrome)
// ============================================================================

import { useCallback, useEffect, useRef, useState } from "react";
import { useEffectiveEnvironment } from "@/lib/os/store";
import { useWindowManager } from "@/lib/os/wm";
import { getAppDef } from "@/lib/os/apps";
import { OSIcon } from "@/lib/os/icons";
import type { WindowRect } from "@/lib/os/types";

const TITLEBAR = 34;
const MIN_W = 320;
const MIN_H = 200;
const SNAP_EDGE = 6;

/** Hyprland-style master-stack layout within the work area (below top bar, above dock). */
function hyprTileRect(idx: number, n: number, sw: number, sh: number): WindowRect {
  const top = 44;
  const bottom = 66;
  const gap = 8;
  const usableH = sh - top - bottom;
  if (n <= 1) {
    return { x: gap, y: top, w: sw - gap * 2, h: usableH };
  }
  const masterW = Math.round(sw * 0.6);
  if (idx === 0) {
    return { x: gap, y: top, w: masterW - gap / 2, h: usableH };
  }
  const slots = n - 1;
  const slotH = Math.round((usableH - gap * (slots - 1)) / slots);
  const row = idx - 1;
  return {
    x: masterW,
    y: top + row * (slotH + gap),
    w: sw - masterW - gap,
    h: slotH,
  };
}

interface OSWindowProps {
  winId: string;
  title: string;
  focused: boolean;
  children: React.ReactNode;
}

export default function OSWindow({ winId, title, focused, children }: OSWindowProps) {
  const { env, accent } = useEffectiveEnvironment();
  const win = useWindowManager((s) => s.windows[winId]);
  const setWorkspace = useWindowManager((s) => s.setWorkspace);
  const order = useWindowManager((s) => s.order);
  const allWindows = useWindowManager((s) => s.windows);
  const activeWorkspace = useWindowManager((s) => s.activeWorkspace);
  const drag = useRef<{ mode: "move" | "resize"; startX: number; startY: number; orig: WindowRect } | null>(null);
  const [snapPreview, setSnapPreview] = useState<"left" | "right" | "full" | null>(null);
  const [glow, setGlow] = useState(false);

  const def = getAppDef(win.appId);
  const windowStyle = env.desktop === "windows-taskbar" ? "fluent" : env.desktop === "hyprland-top" ? "hypr" : "gnome";

  // Hyprland tiling: windows on the active workspace are auto-managed.
  const isHypr = env.desktop === "hyprland-top";
  const hyprVisible = order.filter(
    (id) => allWindows[id] && allWindows[id].workspace === activeWorkspace && !allWindows[id].minimized
  );
  const hyprIdx = isHypr ? hyprVisible.indexOf(winId) : -1;
  const tiled = isHypr && hyprIdx >= 0;

  const screenW = () => window.innerWidth;
  const screenH = () => window.innerHeight;

  const clamp = (x: number, y: number, w: number, h: number): WindowRect => {
    const cw = screenW();
    const ch = screenH();
    const ww = Math.min(Math.max(w, MIN_W), cw);
    const hh = Math.min(Math.max(h, MIN_H), ch);
    const xx = Math.min(Math.max(x, -ww + 120), Math.max(0, cw - 80));
    const yy = Math.min(Math.max(y, 0), Math.max(0, ch - 40));
    return { x: xx, y: yy, w: ww, h: hh };
  };

  const onPointerDown = useCallback(
    (e: React.PointerEvent, mode: "move" | "resize") => {
      if (isHypr) return; // tiling compositor: geometry is managed
      if (win.maximized && mode === "move") return;
      e.preventDefault();
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      drag.current = { mode, startX: e.clientX, startY: e.clientY, orig: { ...win.rect } };
    },
    [win, isHypr]
  );

  const onPointerMove = useCallback(
    (e: React.PointerEvent) => {
      const d = drag.current;
      if (!d) return;
      const dx = e.clientX - d.startX;
      const dy = e.clientY - d.startY;
      if (d.mode === "move") {
        const moved = clamp(d.orig.x + dx, d.orig.y + dy, d.orig.w, d.orig.h);
        const cw = screenW();
        let preview: "left" | "right" | "full" | null = null;
        if (moved.y <= SNAP_EDGE) preview = "full";
        else if (moved.x <= SNAP_EDGE) preview = "left";
        else if (moved.x + moved.w >= cw - SNAP_EDGE) preview = "right";
        setSnapPreview(preview);
        useWindowManager.getState().move(winId, moved);
      } else {
        const resized = clamp(d.orig.x, d.orig.y, d.orig.w + dx, d.orig.h + dy);
        useWindowManager.getState().resize(winId, resized);
      }
    },
    [winId]
  );

  const onPointerUp = useCallback(() => {
    const d = drag.current;
    drag.current = null;
    if (!d || d.mode !== "move" || win.maximized) return;
    const cw = screenW();
    const ch = screenH();
    if (snapPreview === "full") {
      useWindowManager.getState().snap(winId, "full");
    } else if (snapPreview === "left") {
      useWindowManager.getState().snap(winId, "left");
    } else if (snapPreview === "right") {
      useWindowManager.getState().snap(winId, "right");
    } else {
      setWorkspace(win.workspace);
    }
    setSnapPreview(null);
  }, [snapPreview, winId, win.maximized, win.workspace, setWorkspace]);

  const shown: WindowRect = tiled
    ? hyprTileRect(hyprIdx, hyprVisible.length, screenW(), screenH())
    : win.maximized
      ? { x: 0, y: 0, w: screenW(), h: screenH() }
      : win.rect;

  if (win.minimized) return null;

  const isActive = focused || glow;

  // Reset glow when focused changes
  useEffect(() => {
    if (focused) setGlow(false);
  }, [focused]);

  const titlebarStyle: React.CSSProperties =
    windowStyle === "hypr"
      ? {
          background: "rgba(13,16,24,0.92)",
          borderBottom: `1px solid ${focused ? accent + "55" : "rgba(255,255,255,0.08)"}`,
        }
      : windowStyle === "gnome"
      ? { background: "rgba(22,26,34,0.86)", borderBottom: "1px solid rgba(255,255,255,0.07)" }
      : { background: env.theme.titlebarBg, borderBottom: "1px solid rgba(255,255,255,0.06)" };

  const shellStyle: React.CSSProperties =
    windowStyle === "hypr"
      ? {
          borderRadius: 12,
          border: `1px solid ${focused ? accent + "77" : "rgba(255,255,255,0.1)"}`,
          boxShadow: focused
            ? `0 24px 80px rgba(0,0,0,0.7), 0 0 0 1px ${accent}22`
            : "0 14px 40px rgba(0,0,0,0.5)",
        }
      : windowStyle === "gnome"
      ? {
          borderRadius: 11,
          border: `1px solid ${focused ? accent + "66" : "rgba(255,255,255,0.1)"}`,
          boxShadow: focused ? `0 20px 70px rgba(0,0,0,0.65), 0 0 0 1px ${accent}22` : "0 12px 34px rgba(0,0,0,0.45)",
        }
      : {
          borderRadius: 8,
          border: `1px solid ${focused ? accent + "88" : "rgba(255,255,255,0.1)"}`,
          boxShadow: focused ? `0 20px 70px rgba(0,0,0,0.65), 0 0 0 1px ${accent}22` : "0 12px 34px rgba(0,0,0,0.45)",
        };

  return (
    <div
      onPointerDown={() => {
        useWindowManager.getState().focus(winId);
      }}
      style={{
        position: "absolute",
        left: shown.x,
        top: shown.y,
        width: shown.w,
        height: shown.h,
        zIndex: win.z + 10,
        display: "flex",
        flexDirection: "column",
        background: "#0d1117",
        overflow: "hidden",
        ...shellStyle,
      }}
    >
      {/* Title bar */}
      <div
        onPointerDown={(e) => onPointerDown(e, "move")}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onDoubleClick={() => useWindowManager.getState().toggleMaximize(winId)}
        style={{
          height: TITLEBAR,
          flexShrink: 0,
          display: "flex",
          alignItems: "center",
          gap: 8,
          padding: "0 6px 0 12px",
          cursor: win.maximized ? "default" : "grab",
          userSelect: "none",
          touchAction: "none",
          ...titlebarStyle,
        }}
      >
        <OSIcon name={def?.icon ?? "grid"} size={14} style={{ color: def?.color ?? accent }} />
        <span
          style={{
            fontSize: 12.5,
            fontWeight: 600,
            color: focused ? "#e6edf3" : "#8b98a8",
            flex: 1,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            fontFamily: env.theme.font,
          }}
        >
          {title || def?.name}
        </span>
        <div style={{ display: "flex", gap: 3 }} onPointerDown={(e) => e.stopPropagation()}>
          <CtrlBtn label="Minimize" onDown={(e) => e.stopPropagation()} onClick={() => useWindowManager.getState().minimize(winId)}>
            <span style={{ display: "block", width: 10, height: 1.5, background: "#8b98a8", marginTop: 9 }} />
          </CtrlBtn>
          <CtrlBtn
            label={win.maximized ? "Restore" : "Maximize"}
            onDown={(e) => e.stopPropagation()}
            onClick={() => useWindowManager.getState().toggleMaximize(winId)}
          >
            <span style={{ display: "block", width: 9, height: 9, border: "1.5px solid #8b98a8", marginTop: 6 }} />
          </CtrlBtn>
          <CtrlBtn
            label="Close"
            onDown={(e) => e.stopPropagation()}
            onClick={() => useWindowManager.getState().close(winId)}
            danger
          >
            <svg width="10" height="10" viewBox="0 0 10 10">
              <path d="M1 1l8 8M9 1L1 9" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </CtrlBtn>
        </div>
      </div>

      {/* Body */}
      <div style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column", position: "relative" }}>
        {children}
      </div>

      {/* Resize handle */}
      {!win.maximized && !tiled && (
        <div
          onPointerDown={(e) => onPointerDown(e, "resize")}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          style={{
            position: "absolute",
            right: 0,
            bottom: 0,
            width: 18,
            height: 18,
            cursor: "nwse-resize",
            zIndex: 5,
            touchAction: "none",
          }}
        />
      )}

      {/* Snap preview overlay */}
      {snapPreview && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 20,
            background: `${accent}14`,
            border: `1.5px dashed ${accent}aa`,
            borderRadius: 10,
            pointerEvents: "none",
          }}
        />
      )}
    </div>
  );
}

function CtrlBtn({
  children,
  onClick,
  onDown,
  label,
  danger,
}: {
  children: React.ReactNode;
  onClick: () => void;
  onDown?: (e: React.PointerEvent) => void;
  label: string;
  danger?: boolean;
}) {
  const [hover, setHover] = useState(false);
  return (
    <button
      onClick={onClick}
      onPointerDown={onDown}
      title={label}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        width: 32,
        height: 26,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        border: "none",
        borderRadius: 6,
        background: hover ? (danger ? "#e5484d" : "rgba(255,255,255,0.08)") : "transparent",
        cursor: "pointer",
      }}
    >
      {children}
    </button>
  );
}
