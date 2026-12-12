"use client";

// ============================================================================
// CYBER ARENA OS — Desktop shell (icons, windows, taskbar, gestures)
// ============================================================================

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useEffectiveEnvironment, useSettings } from "@/lib/os/store";
import { useWindowManager } from "@/lib/os/wm";
import { useSession } from "@/lib/os/session";
import { useNotify } from "@/lib/os/notify";
import { getAppDef } from "@/lib/os/apps";
import { OSIcon } from "@/lib/os/icons";
import { useAuth } from "@/lib/auth";
import Wallpaper from "./Wallpaper";
import OSWindow from "./OSWindow";
import Taskbar from "./Taskbar";
import Toasts from "./Toasts";
import type { DesktopIcon } from "@/lib/os/types";

interface DesktopProps {
  slug: string;
  onLock: () => void;
  onExit: () => void;
  /** Free-play (demo) mode: show the FREE PLAY indicator, Reset + Explore controls. */
  demo?: boolean;
  onReset?: () => void;
}

interface Rect { x1: number; y1: number; x2: number; y2: number }

export default function Desktop({ slug, onLock, onExit, demo = false, onReset }: DesktopProps) {
  const { env, accent } = useEffectiveEnvironment();
  const showLabels = useSettings((s) => s.showLabels);
  const showDesktopIcons = useSettings((s) => s.showDesktopIcons);
  const router = useRouter();
  const { user } = useAuth();
  const windows = useWindowManager((s) => s.windows);
  const order = useWindowManager((s) => s.order);
  const focusedId = useWindowManager((s) => s.focusedId);
  const activeWorkspace = useWindowManager((s) => s.activeWorkspace);
  const workspaces = useWindowManager((s) => s.workspaces);
  const open = useWindowManager((s) => s.open);
  const setAppState = useWindowManager((s) => s.setAppState);
  const selectIcon = useWindowManager((s) => s.selectIcon);
  const clearSelection = useWindowManager((s) => s.clearSelection);
  const roomInfo = useSession((s) => s.roomInfo);
  const toast = useNotify((s) => s.toast);

  const [showExplore, setShowExplore] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const desktopRef = useRef<HTMLDivElement>(null);
  const [marquee, setMarquee] = useState<Rect | null>(null);
  const marqueeStart = useRef<{ x: number; y: number } | null>(null);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(null);

  const isTop = env.taskbarPosition === "top";

  const exploreItems = useMemo(() => {
    const items: { icon: any; label: string; action: () => void }[] = [
      { icon: "terminal", label: "Open Terminal", action: () => open("terminal") },
      { icon: "folder", label: "Open Files", action: () => open("files") },
      { icon: "browser", label: "Open Browser", action: () => open("browser") },
      { icon: "gauge", label: "Open System Monitor", action: () => open("system-monitor") },
      { icon: "star", label: "Open Objectives", action: () => open("objectives") },
    ];
    if (env.category === "linux") {
      items.push({
        icon: "search",
        label: "Read the welcome note",
        action: async () => {
          const r = await useSession.getState().exec("cat ~/notes.txt");
          toast("info", "~/notes.txt", r?.output?.trim() || "(empty)");
        },
      });
      items.push({
        icon: "tools",
        label: "List the home directory",
        action: async () => {
          const r = await useSession.getState().exec("ls ~");
          toast("info", "/home/student", r?.output?.trim() || "(empty)");
        },
      });
    }
    return items;
  }, [open, toast, env.category]);

  const icons: DesktopIcon[] = useMemo(() => {
    const base: DesktopIcon[] = [
      { id: "home", label: "Home", icon: "home", href: "/dashboard", x: 18, y: 18 },
      { id: "terminal", label: "Terminal", icon: "terminal", appId: "terminal", x: 18, y: 112 },
      { id: "files", label: "Files", icon: "files", appId: "files", x: 18, y: 206 },
      { id: "browser", label: "Browser", icon: "browser", appId: "browser", x: 18, y: 300 },
      { id: "objectives", label: "Objectives", icon: "star", appId: "objectives", x: 18, y: 394 },
    ];
    return base;
  }, []);

  const selectedIcons = useWindowManager((s) => s.selectedIcons);

  const onDesktopPointerDown = useCallback(
    (e: React.PointerEvent) => {
      if (e.target !== e.currentTarget) return;
      clearSelection();
      setContextMenu(null);
      marqueeStart.current = { x: e.clientX, y: e.clientY };
      setMarquee({ x1: e.clientX, y1: e.clientY, x2: e.clientX, y2: e.clientY });
    },
    [clearSelection]
  );

  const onDesktopPointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!marqueeStart.current) return;
      setMarquee({
        x1: marqueeStart.current.x,
        y1: marqueeStart.current.y,
        x2: e.clientX,
        y2: e.clientY,
      });
    },
    []
  );

  const onDesktopPointerUp = useCallback(() => {
    marqueeStart.current = null;
    setMarquee(null);
  }, []);

  // Alt+Tab
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Tab" && e.altKey) {
        e.preventDefault();
        useWindowManager.getState().cycleAltTab(e.shiftKey ? -1 : 1);
        return;
      }
      // Close focused window: Alt+F4
      if (e.altKey && e.key === "F4") {
        e.preventDefault();
        const wm = useWindowManager.getState();
        if (wm.focusedId) wm.close(wm.focusedId);
        return;
      }
      // Application launcher: Super+Space / Super+A (GNOME app grid)
      if (e.metaKey && !e.ctrlKey && !e.altKey && (e.key === " " || e.key.toLowerCase() === "a")) {
        e.preventDefault();
        useWindowManager.getState().toggleLauncher();
        return;
      }
      // Lock: Win+L (Windows) or Ctrl+Alt+L (Linux desktops)
      if (e.key.toLowerCase() === "l" && (e.metaKey || (e.ctrlKey && e.altKey && !e.metaKey))) {
        e.preventDefault();
        onLock();
        return;
      }
      if (e.ctrlKey && !e.altKey && !e.metaKey) {
        if (e.key.toLowerCase() === "t") {
          e.preventDefault();
          useWindowManager.getState().open("terminal");
          return;
        }
        if (e.key.toLowerCase() === "e") {
          e.preventDefault();
          useWindowManager.getState().open("files");
          return;
        }
        if (e.key.toLowerCase() === "f") {
          e.preventDefault();
          useWindowManager.getState().open("files", { appState: { searchMode: true } });
          return;
        }
        if (e.key.toLowerCase() === "k") {
          e.preventDefault();
          useWindowManager.getState().open("settings");
          return;
        }
        if (e.key.toLowerCase() === "i") {
          e.preventDefault();
          useWindowManager.getState().open("system-monitor");
          return;
        }
        if (e.key.toLowerCase() === "n") {
          e.preventDefault();
          useWindowManager.getState().open("notes");
          return;
        }
        if (e.key.toLowerCase() === "r") {
          e.preventDefault();
          useWindowManager.getState().open("browser");
          return;
        }
        if (e.key.toLowerCase() === "q") {
          e.preventDefault();
          useWindowManager.getState().open("system-info");
          return;
        }
      }
      if (e.key.toLowerCase() === "d" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        useWindowManager.getState().minimizeAll();
        return;
      }
      if ((e.metaKey || e.ctrlKey) && !e.altKey) {
        const n = parseInt(e.key, 10);
        if (n >= 1 && n <= 9) {
          e.preventDefault();
          const appIds = env.dockApps ?? [];
          useWindowManager.getState().launchPinned(n - 1, appIds);
        }
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === "Alt") {
        useWindowManager.getState().commitAltTab();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [onLock, env.dockApps]);

  // Desktop icons in the active workspace
  const workspaceWindows = order.map((id) => windows[id]).filter((w) => w && w.workspace === activeWorkspace);

  const renderApp = (winId: string) => {
    const win = windows[winId];
    const def = getAppDef(win.appId);
    if (!def) return null;
    const Cmp = def.component;
    return (
      <Suspense
        fallback={
          <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", background: "#0d1117", color: "#5a6675", fontSize: 12.5 }}>
            Loading {def.name}…
          </div>
        }
      >
        <Cmp
          slug={slug}
          winId={winId}
          appId={win.appId}
          appState={win.appState}
          setAppState={(st) => setAppState(winId, st)}
        />
      </Suspense>
    );
  };

  const altTabIndex = useWindowManager((s) => s.altTabIndex);

  return (
    <div
      ref={desktopRef}
      onPointerDown={onDesktopPointerDown}
      onPointerMove={onDesktopPointerMove}
      onPointerUp={onDesktopPointerUp}
      onContextMenu={(e) => {
        if (e.target === e.currentTarget) {
          e.preventDefault();
          setContextMenu({ x: e.clientX, y: e.clientY });
        }
      }}
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        userSelect: "none",
        fontFamily: env.theme.font,
        cursor: "default",
      }}
    >
      <Wallpaper />

      {/* Desktop icons */}
      {showDesktopIcons && (
      <div style={{ position: "absolute", top: 12, left: 12, zIndex: 2, display: "flex", flexDirection: "column", gap: 2 }}>
        {icons.map((ic) => {
          const sel = selectedIcons.includes(ic.id);
          return (
            <button
              key={ic.id}
              onPointerDown={(e) => {
                e.stopPropagation();
                selectIcon(ic.id, e.ctrlKey || e.metaKey);
              }}
              onDoubleClick={() => {
                if (ic.appId) open(ic.appId);
                else if (ic.href) router.push(ic.href);
              }}
              onContextMenu={(e) => {
                e.preventDefault();
                e.stopPropagation();
                selectIcon(ic.id, false);
                setContextMenu({ x: e.clientX, y: e.clientY });
              }}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 4,
                width: 86,
                padding: "8px 4px",
                borderRadius: 8,
                background: sel ? `${accent}22` : "transparent",
                border: sel ? `1px solid ${accent}66` : "1px solid transparent",
                cursor: "pointer",
              }}
            >
              <OSIcon
                name={ic.icon as any}
                size={34}
                style={{
                  color: sel ? accent : "#dbe4ee",
                  filter: "drop-shadow(0 2px 6px rgba(0,0,0,0.5))",
                }}
              />
              <span
                style={{
                  fontSize: 11,
                  color: "#eef2f6",
                  textShadow: "0 1px 3px rgba(0,0,0,0.8)",
                  fontWeight: 600,
                  textAlign: "center",
                  lineHeight: 1.25,
                  opacity: showLabels ? 1 : 0.9,
                }}
              >
                {showLabels ? ic.label : "\u00A0"}
              </span>
            </button>
          );
        })}
      </div>
      )}

      {/* Windows */}
      {workspaceWindows.map((win) => (
        <OSWindow
          key={win.winId}
          winId={win.winId}
          title={win.title || getAppDef(win.appId)?.name || ""}
          focused={focusedId === win.winId}
        >
          {renderApp(win.winId)}
        </OSWindow>
      ))}

      {/* Taskbar */}
      <Taskbar onLock={onLock} onExit={onExit} />

      {/* Toasts */}
      <Toasts />

      {/* Marquee selection */}
      {marquee && (
        <div
          style={{
            position: "absolute",
            left: Math.min(marquee.x1, marquee.x2),
            top: Math.min(marquee.y1, marquee.y2),
            width: Math.abs(marquee.x2 - marquee.x1),
            height: Math.abs(marquee.y2 - marquee.y1),
            background: `${accent}18`,
            border: `1px solid ${accent}99`,
            zIndex: 900,
            pointerEvents: "none",
          }}
        />
      )}

      {/* Context menu */}
      {contextMenu && (
        <>
          <div
            style={{ position: "fixed", inset: 0, zIndex: 880 }}
            onPointerDown={() => setContextMenu(null)}
            onContextMenu={(e) => {
              e.preventDefault();
              setContextMenu(null);
            }}
          />
          <div
            style={{
              position: "fixed",
              left: contextMenu.x,
              top: contextMenu.y,
              zIndex: 890,
              background: "rgba(18,22,30,0.97)",
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: 10,
              boxShadow: "0 16px 50px rgba(0,0,0,0.6)",
              padding: 4,
              minWidth: 190,
              fontFamily: env.theme.font,
              animation: "osPanelIn .12s ease",
            }}
          >
            <CtxItem
              label="Open Terminal"
              icon="terminal"
              onClick={() => {
                setContextMenu(null);
                open("terminal");
              }}
            />
            <CtxItem
              label="New Window"
              icon="plus"
              onClick={() => {
                setContextMenu(null);
                const n = order.length;
                open("files", {
                  rect: { x: 80 + n * 26, y: 60 + n * 22, w: 720, h: 480 },
                });
              }}
            />
            <div style={{ height: 1, background: "rgba(255,255,255,0.08)", margin: "4px 6px" }} />
            <CtxItem
              label="Refresh"
              icon="refresh"
              onClick={() => setContextMenu(null)}
            />
            <CtxItem
              label={env.launcher === "start" ? "Open Start" : env.launcher === "tiling" ? "Open App Launcher" : "Open Activities"}
              icon="grid"
              onClick={() => {
                setContextMenu(null);
                useWindowManager.getState().toggleLauncher();
              }}
            />
            <div style={{ height: 1, background: "rgba(255,255,255,0.08)", margin: "4px 6px" }} />
            <CtxItem
              label="Change wallpaper"
              icon="image"
              onClick={() => {
                setContextMenu(null);
                open("settings", { appState: { section: "appearance" } });
              }}
            />
            <div style={{ height: 1, background: "rgba(255,255,255,0.08)", margin: "4px 6px" }} />
            <CtxItem
              label="Missions"
              icon="globe"
              onClick={() => {
                setContextMenu(null);
                router.push("/rooms");
              }}
            />
            <CtxItem
              label="Settings"
              icon="settings"
              onClick={() => {
                setContextMenu(null);
                open("settings");
              }}
            />
            <div style={{ height: 1, background: "rgba(255,255,255,0.08)", margin: "4px 6px" }} />
            <CtxItem
              label="Lock desktop"
              icon="lock"
              onClick={() => {
                setContextMenu(null);
                onLock();
              }}
            />
            <CtxItem
              label="Exit workspace"
              icon="exit"
              onClick={() => {
                setContextMenu(null);
                onExit();
              }}
            />
          </div>
        </>
      )}

      {/* Workspace switcher (bottom-right dots) */}
      {env.desktop !== "hyprland-top" && (
        <div
          style={{
            position: "absolute",
            [isTop ? "top" : "bottom"]: 54,
            right: 12,
            zIndex: 60,
            display: "flex",
            gap: 5,
            padding: "6px 9px",
            borderRadius: 999,
            background: "rgba(10,13,18,0.5)",
            backdropFilter: "blur(8px)",
            border: "1px solid rgba(255,255,255,0.08)",
          }}
        >
          {workspaces.slice(0, 4).map((ws) => (
            <button
              key={ws.id}
              onClick={() => useWindowManager.getState().setWorkspace(ws.id)}
              title={ws.label}
              style={{
                width: 7,
                height: 7,
                borderRadius: "50%",
                border: "none",
                background: activeWorkspace === ws.id ? accent : "rgba(255,255,255,0.22)",
                cursor: "pointer",
                padding: 0,
              }}
            />
          ))}
        </div>
      )}

      {/* Alt+Tab overlay */}
      {altTabIndex !== null && (
        <AltTabOverlay order={order} windows={windows} altTabIndex={altTabIndex} accent={accent} />
      )}

      {/* Vignette hint at bottom with sim status */}
      <div
        style={{
          position: "absolute",
          bottom: isTop ? 8 : 54,
          left: 12,
          zIndex: 1,
          display: "flex",
          alignItems: "center",
          gap: 8,
          padding: "5px 10px",
          borderRadius: 8,
          background: "rgba(10,13,18,0.45)",
          backdropFilter: "blur(6px)",
          border: "1px solid rgba(255,255,255,0.06)",
          color: "rgba(220,228,235,0.75)",
          fontSize: 10.5,
          fontFamily: env.theme.monoFont,
        }}
      >
        <span
          style={{
            width: 7,
            height: 7,
            borderRadius: "50%",
            background: demo ? "#ffc13d" : "#30d158",
            boxShadow: demo ? "0 0 6px #ffc13daa" : "0 0 6px #30d158aa",
          }}
        />
        {demo ? "FREE PLAY · SIMULATION" : `SIM · ${roomInfo?.name || "workspace"}`}
      </div>

      {/* Free-play controls: Explore panel + Reset simulation */}
      {demo && (
        <div
          style={{
            position: "absolute",
            right: 12,
            bottom: isTop ? "auto" : 12,
            top: isTop ? 12 : "auto",
            zIndex: 70,
            display: "flex",
            flexDirection: "column",
            gap: 8,
            alignItems: "flex-end",
          }}
        >
          {confirmReset ? (
            <div
              style={{
                width: 250,
                background: "rgba(18,22,30,0.97)",
                border: "1px solid rgba(255,122,69,0.4)",
                borderRadius: 12,
                boxShadow: "0 16px 50px rgba(0,0,0,0.6)",
                padding: 14,
                animation: "osPanelIn .12s ease",
              }}
            >
              <div style={{ fontSize: 13, fontWeight: 800, color: "#ff7a45" }}>Reset Simulation?</div>
              <p style={{ fontSize: 12, color: "#8b98a8", margin: "6px 0 12px", lineHeight: 1.45 }}>
                The machine will be wiped and rebooted. Everything you changed will be lost.
              </p>
              <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
                <button
                  onClick={() => setConfirmReset(false)}
                  style={{
                    padding: "6px 14px",
                    borderRadius: 8,
                    border: "1px solid rgba(255,255,255,0.15)",
                    background: "transparent",
                    color: "#c9d2dc",
                    fontSize: 12,
                    cursor: "pointer",
                  }}
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    setConfirmReset(false);
                    onReset?.();
                  }}
                  style={{
                    padding: "6px 14px",
                    borderRadius: 8,
                    border: "none",
                    background: "#ff7a45",
                    color: "#0a0d12",
                    fontSize: 12,
                    fontWeight: 800,
                    cursor: "pointer",
                  }}
                >
                  Reset
                </button>
              </div>
            </div>
          ) : showExplore ? (
            <div
              style={{
                width: 260,
                background: "rgba(18,22,30,0.97)",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: 12,
                boxShadow: "0 16px 50px rgba(0,0,0,0.6)",
                padding: 8,
                animation: "osPanelIn .12s ease",
              }}
            >
              <div
                style={{
                  padding: "6px 10px 8px",
                  fontSize: 11,
                  fontWeight: 800,
                  textTransform: "uppercase",
                  letterSpacing: ".06em",
                  color: "#ffc13d",
                }}
              >
                Explore the machine
              </div>
              {exploreItems.map((item) => (
                <button
                  key={item.label}
                  onClick={() => {
                    item.action();
                    setShowExplore(false);
                  }}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    width: "100%",
                    padding: "7px 10px",
                    background: "transparent",
                    border: "none",
                    borderRadius: 8,
                    color: "#dbe4ee",
                    fontSize: 12.5,
                    cursor: "pointer",
                    textAlign: "left",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.06)")}
                  onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                >
                  <OSIcon name={item.icon} size={15} style={{ color: "#9aa7b4" }} />
                  {item.label}
                </button>
              ))}
            </div>
          ) : null}

          <div style={{ display: "flex", gap: 8 }}>
            <button
              onClick={() => {
                setShowExplore((v) => !v);
                setConfirmReset(false);
              }}
              title="Explore the machine"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 7,
                padding: "7px 12px",
                borderRadius: 9,
                background: "rgba(255,193,61,0.12)",
                border: "1px solid rgba(255,193,61,0.35)",
                color: "#ffc13d",
                fontSize: 12,
                fontWeight: 700,
                cursor: "pointer",
                fontFamily: env.theme.monoFont,
              }}
            >
              <OSIcon name="grid" size={14} />
              EXPLORE
            </button>
            <button
              onClick={() => {
                setConfirmReset((v) => !v);
                setShowExplore(false);
              }}
              title="Reset the simulation"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 7,
                padding: "7px 12px",
                borderRadius: 9,
                background: "rgba(255,122,69,0.1)",
                border: "1px solid rgba(255,122,69,0.35)",
                color: "#ff7a45",
                fontSize: 12,
                fontWeight: 700,
                cursor: "pointer",
                fontFamily: env.theme.monoFont,
              }}
            >
              <OSIcon name="refresh" size={14} />
              RESET
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function AltTabOverlay({
  order,
  windows,
  altTabIndex,
  accent,
}: {
  order: string[];
  windows: Record<string, any>;
  altTabIndex: number;
  accent: string;
}) {
  const visible = order.map((id) => windows[id]).filter((w) => w && !w.minimized);
  return (
    <div
      style={{
        position: "absolute",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
        zIndex: 1000,
        display: "flex",
        flexDirection: "column",
        gap: 4,
        padding: 12,
        background: "rgba(13,17,23,0.94)",
        border: "1px solid rgba(255,255,255,0.12)",
        borderRadius: 14,
        boxShadow: "0 20px 60px rgba(0,0,0,0.7)",
        minWidth: 240,
      }}
    >
      {visible.map((win, i) => {
        const def = getAppDef(win.appId);
        const active = i === altTabIndex;
        return (
          <div
            key={win.winId}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "8px 12px",
              borderRadius: 9,
              background: active ? `${accent}22` : "transparent",
              border: active ? `1px solid ${accent}66` : "1px solid transparent",
              color: active ? "#e6edf3" : "#64748b",
            }}
          >
            <OSIcon name={def?.icon ?? "grid"} size={16} style={{ color: active ? accent : "#64748b" }} />
            <span style={{ fontWeight: 600, fontSize: 12.5 }}>{win.title || def?.name}</span>
          </div>
        );
      })}
    </div>
  );
}

function CtxItem({ label, icon, onClick }: { label: string; icon: any; onClick: () => void }) {
  const [hover, setHover] = useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        width: "100%",
        padding: "7px 10px",
        background: hover ? "rgba(255,255,255,0.06)" : "transparent",
        border: "none",
        borderRadius: 7,
        color: "#dbe4ee",
        fontSize: 12.5,
        cursor: "pointer",
        textAlign: "left",
      }}
    >
      <OSIcon name={icon} size={15} style={{ color: "#9aa7b4" }} />
      {label}
    </button>
  );
}
