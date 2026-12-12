"use client";

// ============================================================================
// CYBER ARENA OS — Dock (GNOME / Wayland style)
// ============================================================================
// Bottom, centered launcher + running-app switcher with magnification on
// hover. Pinned apps come from env.dockApps; running apps beyond the pins are
// appended on the right. Clicking focuses / opens / minimizes per app.
// ============================================================================

import { useRef, useState } from "react";
import { useEffectiveEnvironment } from "@/lib/os/store";
import { useWindowManager } from "@/lib/os/wm";
import { getAppDef } from "@/lib/os/apps";
import { OSIcon } from "@/lib/os/icons";

interface DockProps {
  onOpenLauncher: () => void;
  launcherOpen: boolean;
}

export default function Dock({ onOpenLauncher, launcherOpen }: DockProps) {
  const { env, accent } = useEffectiveEnvironment();
  const windows = useWindowManager((s) => s.windows);
  const order = useWindowManager((s) => s.order);
  const focusedId = useWindowManager((s) => s.focusedId);
  const activeWorkspace = useWindowManager((s) => s.activeWorkspace);
  const open = useWindowManager((s) => s.open);
  const focus = useWindowManager((s) => s.focus);
  const minimize = useWindowManager((s) => s.minimize);
  const [hoverId, setHoverId] = useState<string | null>(null);

  const running = order.map((id) => windows[id]).filter(Boolean);
  const pinnedIds = env.dockApps ?? [];
  const pinnedApps = pinnedIds.map((id) => getAppDef(id)).filter(Boolean);

  // Running apps on this workspace that aren't pinned yet (shown dimmed after pins).
  const extras = running
    .filter((w) => w.workspace === activeWorkspace && !pinnedIds.includes(w.appId))
    .filter((w, i, arr) => arr.findIndex((x) => x.appId === w.appId) === i)
    .map((w) => getAppDef(w.appId))
    .filter(Boolean);

  const clickApp = (def: { id: string }) => {
    const wins = running.filter((w) => w.appId === def.id && w.workspace === activeWorkspace);
    const win = wins[wins.length - 1];
    if (win) {
      if (win.minimized) focus(win.winId);
      else if (focusedId === win.winId) minimize(win.winId);
      else focus(win.winId);
    } else {
      open(def.id);
    }
  };

  const isRunning = (appId: string) =>
    running.some((w) => w.appId === appId && w.workspace === activeWorkspace);

  return (
    <div
      style={{
        position: "absolute",
        bottom: 10,
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 820,
        display: "flex",
        alignItems: "flex-end",
        gap: 4,
        padding: "7px 10px",
        borderRadius: 18,
        background: "rgba(16,20,28,0.78)",
        backdropFilter: "blur(22px)",
        WebkitBackdropFilter: "blur(22px)",
        border: `1px solid ${accent}22`,
        boxShadow: "0 14px 40px rgba(0,0,0,0.55)",
        fontFamily: env.theme.font,
        maxWidth: "max-content",
      }}
    >
      {pinnedApps.map((def) => (
        <DockItem
          key={`pin-${def.id}`}
          def={def}
          hoverKey={def.id}
          hovered={hoverId === def.id}
          running={isRunning(def.id)}
focused={focusedId !== null && running.some((w) => w.appId === def.id && w.winId === focusedId && w.workspace === activeWorkspace)}
              onHover={setHoverId}
          onLeave={() => setHoverId(null)}
          onClick={() => clickApp(def)}
          label={env.terminology[def.id] ?? def.name}
        />
      ))}

      {extras.length > 0 && (
        <>
          <div style={{ width: 1, alignSelf: "stretch", margin: "6px 6px", background: "rgba(255,255,255,0.12)" }} />
          {extras.map((def) => (
            <DockItem
              key={`run-${def.id}`}
              def={def}
              hoverKey={def.id + "-run"}
              hovered={hoverId === def.id + "-run"}
              running
focused={focusedId !== null && running.some((w) => w.appId === def.id && w.winId === focusedId && w.workspace === activeWorkspace)}
          onHover={setHoverId}
              onLeave={() => setHoverId(null)}
              onClick={() => clickApp(def)}
              label={env.terminology[def.id] ?? def.name}
            />
          ))}
        </>
      )}

      {/* Launcher / grid button */}
      <button
        onClick={onOpenLauncher}
        title={env.launcher === "overview" ? "Activities" : "App grid"}
        style={{
          width: 44,
          height: 44,
          marginLeft: 8,
          borderRadius: "50%",
          border: launcherOpen ? `1.5px solid ${accent}` : "1.5px solid rgba(255,255,255,0.16)",
          background: launcherOpen ? `${accent}2b` : "rgba(255,255,255,0.06)",
          color: "#c9d2dc",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transition: "transform .14s ease, background .14s ease",
        }}
        onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.14)")}
        onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
      >
        <OSIcon name={env.launcher === "overview" ? "app-grid" : "grid"} size={19} />
      </button>
    </div>
  );
}

function DockItem({
  def,
  hoverKey,
  hovered,
  running,
  focused,
  onHover,
  onLeave,
  onClick,
  label,
}: {
  def: any;
  hoverKey: string;
  hovered: boolean;
  running: boolean;
  focused: boolean;
  onHover: (id: string) => void;
  onLeave: () => void;
  onClick: () => void;
  label: string;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const scale = hovered ? 1.32 : 1;
  const [showTip, setShowTip] = useState(false);

  return (
    <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center" }}>
      {showTip && (
        <div
          style={{
            position: "absolute",
            bottom: 58,
            padding: "5px 11px",
            borderRadius: 7,
            background: "rgba(14,17,24,0.96)",
            border: "1px solid rgba(255,255,255,0.1)",
            color: "#e6edf3",
            fontSize: 11.5,
            whiteSpace: "nowrap",
            boxShadow: "0 8px 24px rgba(0,0,0,0.5)",
            pointerEvents: "none",
            zIndex: 10,
          }}
        >
          {label}
        </div>
      )}
      <button
        ref={ref}
        onClick={onClick}
        onPointerEnter={() => {
          onHover(hoverKey);
          setShowTip(true);
        }}
        onPointerLeave={() => {
          onLeave();
          setShowTip(false);
        }}
        title={label}
        style={{
          position: "relative",
          width: 46,
          height: 46,
          borderRadius: 14,
          border: "none",
          background: "transparent",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transform: `scale(${scale})`,
          transition: "transform .16s cubic-bezier(.2,.9,.3,1.4)",
        }}
      >
        <OSIcon
          name={def.icon}
          size={hovered ? 28 : 24}
          style={{ color: running || hovered ? def.color : "rgba(220,228,235,0.75)", transition: "color .15s" }}
        />
        <span
          style={{
            position: "absolute",
            bottom: 1,
            left: "50%",
            transform: "translateX(-50%)",
            width: 6,
            height: 3,
            borderRadius: 2,
            background: focused ? def.color : running ? "rgba(255,255,255,0.45)" : "transparent",
          }}
        />
      </button>
    </div>
  );
}