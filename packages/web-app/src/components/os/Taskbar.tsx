"use client";

// ============================================================================
// CYBER ARENA OS — Taskbar (per-desktop)
// ============================================================================
// win11 (windows-taskbar)  → classic Win11 bottom bar: Start button, search
//                            pill, centered pinned/running apps, tray, clock.
// gnome  (gnome-top)       → top "Activities" bar + bottom Dock.
// hypr   (hyprland-top)    → top Waybar-style bar (pager + title + tray) +
//                            bottom Dock.
//
// Launcher + notification overlay state is lifted to Taskbar so the top bar
// and the dock always open exactly one launcher. Windows keeps its own.
// ============================================================================

import { useEffect, useState } from "react";
import { useEffectiveEnvironment, useSettings } from "@/lib/os/store";
import { useWindowManager } from "@/lib/os/wm";
import { useNotify } from "@/lib/os/notify";
import { getAppDef } from "@/lib/os/apps";
import { OSIcon } from "@/lib/os/icons";
import Launcher from "./launchers/Launcher";
import NotificationCenter from "./NotificationCenter";
import Tray from "./Tray";
import Dock from "./Dock";

interface TaskbarProps {
  onLock: () => void;
  onExit: () => void;
}

export default function Taskbar({ onLock, onExit }: TaskbarProps) {
  const { env } = useEffectiveEnvironment();

  // Global launcher hotkey (Super+Space) + Esc dismissal across desktops.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.altKey) && e.key.toLowerCase() === " ") {
        e.preventDefault();
        useWindowManager.getState().toggleLauncher();
      } else if (e.key === "Escape") {
        useWindowManager.getState().setLauncher(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (env.desktop !== "windows-taskbar") {
    return <TopBarDesktop onLock={onLock} onExit={onExit} />;
  }
  return <WindowsTaskbar onLock={onLock} onExit={onExit} />;
}

// ---------------------------------------------------------------------------
// GNOME + Hyprland: shared top-bar + dock + overlay state
// ---------------------------------------------------------------------------

function TopBarDesktop({ onLock, onExit }: TaskbarProps) {
  const { env } = useEffectiveEnvironment();
  const launcherOpen = useWindowManager((s) => s.launcherOpen);
  const [showNotif, setShowNotif] = useState(false);

  const openLauncher = () => {
    useWindowManager.getState().toggleLauncher();
    setShowNotif(false);
  };
  const openNotif = () => {
    setShowNotif((v) => !v);
    useWindowManager.getState().setLauncher(false);
  };

  const barProps = {
    launcherOpen,
    showNotif,
    openLauncher,
    openNotif,
    onLock,
    onExit,
  };

  return (
    <>
      {env.desktop === "hyprland-top" ? <HyprlandTopBar {...barProps} /> : <GnomeTopBar {...barProps} />}
      <BottomDock onOpenLauncher={openLauncher} launcherOpen={launcherOpen} />
      {launcherOpen && <Launcher onClose={() => useWindowManager.getState().setLauncher(false)} onLock={onLock} onExit={onExit} />}
      {showNotif && <NotificationCenter onClose={() => setShowNotif(false)} />}
    </>
  );
}

function BottomDock({ onOpenLauncher, launcherOpen }: { onOpenLauncher: () => void; launcherOpen: boolean }) {
  const showDock = useSettings((s) => s.showDock);
  if (!showDock) return null;
  return <Dock onOpenLauncher={onOpenLauncher} launcherOpen={launcherOpen} />;
}

// ---------------------------------------------------------------------------
// GNOME top bar
// ---------------------------------------------------------------------------

function GnomeTopBar({
  launcherOpen,
  showNotif,
  openLauncher,
  openNotif,
  onLock,
  onExit,
}: {
  launcherOpen: boolean;
  showNotif: boolean;
  openLauncher: () => void;
  openNotif: () => void;
  onLock: () => void;
  onExit: () => void;
}) {
  const { env, accent } = useEffectiveEnvironment();
  const [showTray, setShowTray] = useState(false);
  const unread = useNotify((s) => s.unread);
  const showLabels = useSettings((s) => s.showLabels);

  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        height: 38,
        zIndex: 820,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        padding: "0 10px",
        background: "rgba(12,15,21,0.85)",
        backdropFilter: "blur(18px)",
        WebkitBackdropFilter: "blur(18px)",
        borderBottom: `1px solid ${accent}22`,
        fontFamily: env.theme.font,
      }}
    >
      <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 8 }}>
        <TopButton
          accent={accent}
          active={launcherOpen}
          onClick={openLauncher}
          title="Activities"
        >
          <OSIcon name="app-grid" size={12} style={{ color: "#c9d2dc" }} />
          <span style={{ fontSize: 11.5 }}>Activities</span>
        </TopButton>
      </div>

      <button
        onClick={openLauncher}
        style={{ background: "transparent", border: "none", cursor: "pointer", color: "#dbe4ee", fontFamily: env.theme.font, lineHeight: 1.3 }}
        title="Date & time"
      >
        <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: ".02em", textAlign: "center" }}>
          <ClockLine date />
        </div>
      </button>

      <SideRight>
        {showLabels && (
          <span style={{ fontSize: 12, color: "#c9d2dc", marginRight: 4 }}>{env.name}</span>
        )}
        <TopButton accent={accent} active={showNotif || showTray} onClick={openNotif} title="Notifications">
          <OSIcon name="bell" size={13} style={{ color: "#9aa7b4" }} />
          {unread > 0 && <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#ef4444", position: "absolute", top: 3, right: 3 }} />}
        </TopButton>
        <Tray open={showTray} onToggle={() => { setShowTray((v) => !v); }} onLock={onLock} onExit={onExit} />
      </SideRight>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Hyprland (Waybar-style) top bar
// ---------------------------------------------------------------------------

function HyprlandTopBar({
  launcherOpen,
  showNotif,
  openLauncher,
  openNotif,
  onLock,
  onExit,
}: {
  launcherOpen: boolean;
  showNotif: boolean;
  openLauncher: () => void;
  openNotif: () => void;
  onLock: () => void;
  onExit: () => void;
}) {
  const { env, accent } = useEffectiveEnvironment();
  const [showTray, setShowTray] = useState(false);
  const order = useWindowManager((s) => s.order);
  const windows = useWindowManager((s) => s.windows);
  const focusedId = useWindowManager((s) => s.focusedId);
  const activeWorkspace = useWindowManager((s) => s.activeWorkspace);
  const workspaces = useWindowManager((s) => s.workspaces);
  const setWorkspace = useWindowManager((s) => s.setWorkspace);
  const unread = useNotify((s) => s.unread);

  const focusedWin = focusedId ? windows[focusedId] : null;

  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        height: 38,
        zIndex: 820,
        display: "flex",
        alignItems: "center",
        gap: 10,
        padding: "0 10px",
        background: "rgba(12,15,21,0.88)",
        backdropFilter: "blur(18px)",
        WebkitBackdropFilter: "blur(18px)",
        borderBottom: `1px solid ${accent}22`,
        fontFamily: env.theme.font,
      }}
    >
      {/* Launcher */}
      <TopButton accent={accent} active={launcherOpen} onClick={openLauncher} title="App launcher">
        <OSIcon name="grid" size={13} style={{ color: accent }} />
      </TopButton>

      {/* Workspace pager */}
      <div style={{ display: "flex", alignItems: "center", gap: 3, padding: "3px 6px", borderRadius: 8, background: "rgba(255,255,255,0.05)" }}>
        {workspaces.slice(0, 4).map((ws) => (
          <button
            key={ws.id}
            onClick={() => setWorkspace(ws.id)}
            title={ws.label}
            style={{
              border: "none",
              padding: 0,
              cursor: "pointer",
              borderRadius: 4,
              background: activeWorkspace === ws.id ? accent : "rgba(255,255,255,0.18)",
              color: activeWorkspace === ws.id ? "#0a0d12" : "transparent",
              width: 18,
              height: 16,
              fontSize: 9.5,
              fontWeight: 800,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {ws.id + 1}
          </button>
        ))}
      </div>

      {/* Focused window title */}
      <div
        style={{
          flex: 1,
          overflow: "hidden",
          color: "#c9d2dc",
          fontSize: 12.5,
          fontWeight: 600,
          whiteSpace: "nowrap",
          textOverflow: "ellipsis",
          textAlign: "center",
        }}
      >
        {focusedWin ? (focusedWin.title || getAppDef(focusedWin.appId)?.name || "…") : env.name}
      </div>

      <SideRight>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", marginRight: 8 }}>
          <ClockLine />
        </div>
        <TopButton accent={accent} active={showNotif} onClick={openNotif} title="Notifications">
          <OSIcon name="bell" size={13} style={{ color: "#9aa7b4" }} />
          {unread > 0 && <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#ef4444", position: "absolute", top: 3, right: 3 }} />}
        </TopButton>
        <Tray open={showTray} onToggle={() => { setShowTray((v) => !v); }} onLock={onLock} onExit={onExit} />
      </SideRight>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Windows 11 taskbar
// ---------------------------------------------------------------------------

function WindowsTaskbar({ onLock, onExit }: TaskbarProps) {
  const { env, accent } = useEffectiveEnvironment();
  const windows = useWindowManager((s) => s.windows);
  const order = useWindowManager((s) => s.order);
  const focusedId = useWindowManager((s) => s.focusedId);
  const open = useWindowManager((s) => s.open);
  const focus = useWindowManager((s) => s.focus);
  const minimize = useWindowManager((s) => s.minimize);
  const activeWorkspace = useWindowManager((s) => s.activeWorkspace);
  const unread = useNotify((s) => s.unread);
  const autoHide = useSettings((s) => s.autoHideTaskbar);
  const launcherOpen = useWindowManager((s) => s.launcherOpen);

  const [showNotif, setShowNotif] = useState(false);
  const [showTray, setShowTray] = useState(false);
  const [hidden, setHidden] = useState(autoHide);

  useEffect(() => {
    if (!autoHide) {
      setHidden(false);
      return;
    }
    const onMove = (e: MouseEvent) => {
      setHidden(e.clientY > window.innerHeight - 6);
    };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, [autoHide]);

  const running = order.map((id) => windows[id]).filter(Boolean);
  const pinned = (env.dockApps ?? []).map((appId) => getAppDef(appId)).filter(Boolean);
  const findRunning = (appId: string) =>
    running.find((w) => w.appId === appId && w.workspace === activeWorkspace);

  const toggle = (def: any, win: any) => {
    if (win) {
      if (win.minimized) focus(win.winId);
      else if (focusedId === win.winId) minimize(win.winId);
      else focus(win.winId);
    } else {
      open(def.id);
    }
  };

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        height: 46,
        zIndex: 820,
        display: "flex",
        alignItems: "center",
        gap: 4,
        padding: "0 8px",
        background: env.theme.taskbarBg,
        backdropFilter: "blur(18px)",
        WebkitBackdropFilter: "blur(18px)",
        borderTop: `1px solid ${accent}33`,
        fontFamily: env.theme.font,
        transform: hidden ? "translateY(52px)" : "translateY(0)",
        opacity: hidden ? 0 : 1,
        transition: "transform .22s ease, opacity .18s ease",
      }}
    >
      <button
        onClick={() => {
          useWindowManager.getState().toggleLauncher();
          setShowNotif(false);
          setShowTray(false);
        }}
        title="Start menu"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: 38,
          height: 36,
          borderRadius: 8,
          border: launcherOpen ? `1px solid ${accent}66` : "1px solid rgba(255,255,255,0.1)",
          background: launcherOpen ? `${accent}1f` : "transparent",
          color: accent,
          cursor: "pointer",
        }}
      >
        <OSIcon name="brand-windows" size={20} />
      </button>

      <button
        onClick={() => {
          useWindowManager.getState().setLauncher(true);
          setShowNotif(false);
          setShowTray(false);
        }}
        title="Search"
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          height: 32,
          padding: "0 14px",
          borderRadius: 14,
          border: "1px solid rgba(255,255,255,0.1)",
          background: "rgba(255,255,255,0.05)",
          color: "#8b98a8",
          fontSize: 11.5,
          cursor: "pointer",
          maxWidth: 150,
        }}
      >
        <OSIcon name="search" size={12} />
        Search
      </button>

      <div style={{ flex: 1 }} />

      {/* Pinned + running (centered block) */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 2,
          flexShrink: 1,
          overflow: "hidden",
          marginLeft: 10,
        }}
      >
        {pinned.map((def) => {
          const win = findRunning(def.id);
          const isFocused = win && focusedId === win.winId;
          const isRunning = !!win && !win.minimized;
          const label = env.terminology[def.id] ?? def.name;
          return (
            <button
              key={`pin-${def.id}`}
              onClick={() => toggle(def, win)}
              title={label}
              style={{
                position: "relative",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 38,
                height: 36,
                borderRadius: 6,
                border: "1px solid transparent",
                background: isFocused ? "rgba(255,255,255,0.09)" : "transparent",
                cursor: "pointer",
              }}
            >
              <OSIcon name={def.icon} size={isFocused ? 19 : 17} style={{ color: isRunning ? def.color : "#9aa7b4" }} />
              <span
                style={{
                  position: "absolute",
                  bottom: 2,
                  left: "50%",
                  transform: "translateX(-50%)",
                  width: 5,
                  height: 3,
                  borderRadius: 2,
                  background: isRunning ? def.color : "transparent",
                  transition: "width .2s",
                }}
              />
            </button>
          );
        })}

        {running
          .filter((w) => !(env.dockApps ?? []).includes(w.appId))
          .map((win) => {
            const def = getAppDef(win.appId);
            if (!def) return null;
            const isFocused = focusedId === win.winId;
            return (
              <button
                key={win.winId}
                onClick={() => {
                  if (win.minimized) focus(win.winId);
                  else if (isFocused) minimize(win.winId);
                  else focus(win.winId);
                }}
                title={def.name}
                style={{
                  position: "relative",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: 38,
                  height: 36,
                  borderRadius: 6,
                  border: "1px solid transparent",
                  background: isFocused ? "rgba(255,255,255,0.09)" : "transparent",
                  cursor: "pointer",
                }}
              >
                <OSIcon name={def.icon} size={18} style={{ color: isFocused ? def.color : "#9aa7b4" }} />
                <span
                  style={{
                    position: "absolute",
                    bottom: 2,
                    left: "50%",
                    transform: "translateX(-50%)",
                    width: isFocused ? 14 : 5,
                    height: 3,
                    borderRadius: 2,
                    background: isFocused ? def.color : "rgba(255,255,255,0.3)",
                    transition: "width .2s",
                  }}
                />
              </button>
            );
          })}
      </div>

      <div style={{ flex: 1 }} />

      <Tray
        open={showTray}
        onToggle={() => {
          setShowTray((s) => !s);
          setShowNotif(false);
          useWindowManager.getState().setLauncher(false);
        }}
        onLock={onLock}
        onExit={onExit}
      />

      <button
        onClick={() => {
          setShowNotif((s) => !s);
          useWindowManager.getState().setLauncher(false);
          setShowTray(false);
        }}
        title="Notifications"
        style={{
          position: "relative",
          width: 36,
          height: 36,
          borderRadius: 6,
          border: "1px solid transparent",
          background: showNotif ? "rgba(255,255,255,0.09)" : "transparent",
          color: "#9aa7b4",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <OSIcon name="bell" size={16} />
        {unread > 0 && (
          <span
            style={{
              position: "absolute",
              top: 2,
              right: 2,
              minWidth: 15,
              height: 15,
              borderRadius: 8,
              background: "#ef4444",
              color: "#fff",
              fontSize: 9,
              fontWeight: 800,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "0 3px",
            }}
          >
            {unread > 99 ? "99+" : unread}
          </span>
        )}
      </button>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-end",
          padding: "0 10px 0 4px",
          color: "#e6edf3",
          fontFamily: env.theme.monoFont,
          userSelect: "none",
        }}
      >
        <ClockLine />
      </div>

      {launcherOpen && <Launcher onClose={() => useWindowManager.getState().setLauncher(false)} onLock={onLock} onExit={onExit} />}
      {showNotif && <NotificationCenter onClose={() => setShowNotif(false)} />}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Shared bits
// ---------------------------------------------------------------------------

function ClockLine({ date = false }: { date?: boolean }) {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const iv = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(iv);
  }, []);
  if (date) {
    return (
      <div style={{ textAlign: "center", fontSize: 11.5, lineHeight: 1.4, color: "#dbe4ee", whiteSpace: "nowrap" }}>
        {now.toLocaleDateString([], { month: "short", day: "numeric" })}&nbsp;&middot;&nbsp;
        {now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
      </div>
    );
  }
  return (
    <div style={{ textAlign: "right", fontSize: 11, lineHeight: 1.35, color: "#dbe4ee" }}>
      {now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
      <br />
      <span style={{ fontSize: 10, color: "#7a8794" }}>
        {now.toLocaleDateString([], { month: "short", day: "numeric" })}
      </span>
    </div>
  );
}

function TopButton({
  children,
  active,
  onClick,
  title,
  accent,
}: {
  children: React.ReactNode;
  active?: boolean;
  onClick: () => void;
  title: string;
  accent: string;
}) {
  return (
    <button
      onClick={onClick}
      title={title}
      style={{
        position: "relative",
        display: "flex",
        alignItems: "center",
        gap: 7,
        height: 30,
        padding: "0 12px",
        borderRadius: 8,
        border: active ? `1px solid ${accent}66` : "1px solid transparent",
        background: active ? "rgba(255,255,255,0.1)" : "transparent",
        color: "#c9d2dc",
        fontSize: 12,
        cursor: "pointer",
      }}
    >
      {children}
    </button>
  );
}

function SideRight({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 4, justifyContent: "flex-end" }}>
      {children}
    </div>
  );
}