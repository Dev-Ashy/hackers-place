"use client";

import { useCallback, useRef } from "react";
import { Icon, type IconName } from "@/components/icons";

export interface WindowRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface DesktopWindowProps {
  title: string;
  icon: IconName;
  color: string;
  rect: WindowRect;
  minimized: boolean;
  maximized: boolean;
  focused: boolean;
  z: number;
  desktopSize: { w: number; h: number };
  onFocus: () => void;
  onMove: (r: WindowRect) => void;
  onResize: (r: WindowRect) => void;
  onMinimize: () => void;
  onMaximize: () => void;
  onClose: () => void;
  children: React.ReactNode;
}

const TITLEBAR = 36;
const MIN_W = 320;
const MIN_H = 200;

export default function DesktopWindow({
  title,
  icon,
  color,
  rect,
  minimized,
  maximized,
  focused,
  z,
  desktopSize,
  onFocus,
  onMove,
  onResize,
  onMinimize,
  onMaximize,
  onClose,
  children,
}: DesktopWindowProps) {
  const drag = useRef<{ mode: "move" | "resize"; startX: number; startY: number; orig: WindowRect; cur: WindowRect } | null>(null);

  const clamp = (x: number, y: number, w: number, h: number): WindowRect => {
    const cw = desktopSize.w || window.innerWidth;
    const ch = desktopSize.h || window.innerHeight;
    const ww = Math.min(Math.max(w, MIN_W), cw);
    const hh = Math.min(Math.max(h, MIN_H), ch);
    const xx = Math.min(Math.max(x, -ww + 120), Math.max(0, cw - 80));
    const yy = Math.min(Math.max(y, 0), Math.max(0, ch - 40));
    return { x: xx, y: yy, w: ww, h: hh };
  };

  const onPointerDown = useCallback(
    (e: React.PointerEvent, mode: "move" | "resize") => {
      if (maximized && mode === "move") return;
      e.preventDefault();
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      drag.current = { mode, startX: e.clientX, startY: e.clientY, orig: { ...rect }, cur: { ...rect } };
    },
    [maximized, rect]
  );

  const onPointerMove = useCallback(
    (e: React.PointerEvent) => {
      const d = drag.current;
      if (!d) return;
      const dx = e.clientX - d.startX;
      const dy = e.clientY - d.startY;
      if (d.mode === "move") {
        const moved = clamp(d.orig.x + dx, d.orig.y + dy, d.orig.w, d.orig.h);
        d.cur = moved;
        onMove(moved);
      } else {
        const resized = clamp(d.orig.x, d.orig.y, d.orig.w + dx, d.orig.h + dy);
        d.cur = resized;
        onResize(resized);
      }
    },
    [onMove, onResize]
  );

  const onPointerUp = useCallback(() => {
    const d = drag.current;
    drag.current = null;
    if (!d || d.mode !== "move" || maximized) return;
    const cur = d.cur;
    if (cur.y <= 4) {
      onMaximize();
    } else if (cur.x <= 4) {
      onMove({ x: 0, y: 0, w: desktopSize.w / 2, h: desktopSize.h });
    } else if (cur.x + cur.w >= desktopSize.w - 4) {
      onMove({ x: desktopSize.w / 2, y: 0, w: desktopSize.w / 2, h: desktopSize.h });
    }
  }, [maximized, desktopSize, onMove, onMaximize]);

  if (minimized) return null;

  const maxRect = { x: 0, y: 0, w: desktopSize.w, h: desktopSize.h };

  const shown = maximized ? maxRect : rect;

  return (
    <div
      onPointerDown={onFocus}
      style={{
        position: "absolute",
        left: shown.x,
        top: shown.y,
        width: shown.w,
        height: shown.h,
        zIndex: z,
        display: "flex",
        flexDirection: "column",
        background: "#0a0d12",
        border: focused ? `1px solid ${color}66` : "1px solid #2a3441",
        borderRadius: "10px",
        boxShadow: focused
          ? `0 18px 60px rgba(0,0,0,0.65), 0 0 0 1px ${color}22`
          : "0 10px 30px rgba(0,0,0,0.45)",
        overflow: "hidden",
        transition: "border-color .15s, box-shadow .15s",
      }}
    >
      {/* Title bar */}
      <div
        onPointerDown={(e) => onPointerDown(e, "move")}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onDoubleClick={onMaximize}
        style={{
          height: TITLEBAR,
          flexShrink: 0,
          display: "flex",
          alignItems: "center",
          gap: "8px",
          padding: "0 6px 0 12px",
          background: focused ? "rgba(255,255,255,0.04)" : "rgba(255,255,255,0.02)",
          borderBottom: "1px solid #1c2530",
          cursor: maximized ? "default" : "grab",
          userSelect: "none",
          touchAction: "none",
        }}
      >
        <Icon name={icon} size={15} color={color} />
        <span style={{ fontSize: "12.5px", fontWeight: 600, color: "#dbe4ee", flex: 1, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          {title}
        </span>
        <div style={{ display: "flex", gap: "4px" }} onPointerDown={(e) => e.stopPropagation()}>
          <button
            onClick={onMinimize}
            title="Minimize"
            style={ctrlBtn}
            onPointerDown={(e) => e.stopPropagation()}
          >
            <span style={{ display: "block", width: 10, height: 1.5, background: "#8b98a8", marginTop: 9 }} />
          </button>
          <button
            onClick={onMaximize}
            title={maximized ? "Restore" : "Maximize"}
            style={ctrlBtn}
            onPointerDown={(e) => e.stopPropagation()}
          >
            <span style={{ display: "block", width: 9, height: 9, border: "1.5px solid #8b98a8", marginTop: 6 }} />
          </button>
          <button
            onClick={onClose}
            title="Close"
            style={{ ...ctrlBtn, ...{ background: "transparent" } }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "#e5484d";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "transparent";
            }}
            onPointerDown={(e) => e.stopPropagation()}
          >
            <svg width="10" height="10" viewBox="0 0 10 10">
              <path d="M1 1l8 8M9 1L1 9" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      </div>

      {/* Body */}
      <div style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column", position: "relative" }}>
        {children}
      </div>

      {/* Resize handle */}
      {!maximized && (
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
    </div>
  );
}

const ctrlBtn: React.CSSProperties = {
  width: 30,
  height: 26,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  border: "none",
  borderRadius: 6,
  background: "transparent",
  cursor: "pointer",
};
