"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useAuth } from "@/lib/auth";
import { getTemplate } from "@/lib/templates";
import { useTheme } from "@/lib/theme";
import { Icon, type IconName } from "@/components/icons";
import DesktopWindow, { type WindowRect } from "./DesktopWindow";
import TerminalApp from "./TerminalApp";
import BrowserApp from "./BrowserApp";
import FilesApp from "./FilesApp";
import NotesApp from "./NotesApp";
import SettingsApp from "./SettingsApp";
import SystemMonitorApp from "./SystemMonitorApp";
import SoftwareApp from "./SoftwareApp";
import TaskPanel from "./TaskPanel";
import { useDesktopStore, WALLPAPERS } from "@/lib/os/desktop";
import { useNotifications } from "@/lib/os/notifications";
import { useClipboard } from "@/lib/os/clipboard";
import { useProcessManager } from "@/lib/os/processes";

type AppId = "terminal" | "browser" | "files" | "notes" | "settings" | "system-monitor" | "software";

interface Win {
  id: AppId;
  rect: WindowRect;
  minimized: boolean;
  maximized: boolean;
}

interface Notification {
  id: number;
  kind: "success" | "info" | "warn" | "error";
  title: string;
  message: string;
}

const APP_DEFS: Record<AppId, { label: string; icon: IconName; color: string }> = {
  terminal: { label: "Terminal", icon: "terminal", color: "#22c55e" },
  browser: { label: "Browser", icon: "browser", color: "#4da3ff" },
  files: { label: "Files", icon: "folder", color: "#f5c518" },
  notes: { label: "Notes", icon: "notepad", color: "#a855f7" },
  settings: { label: "Settings", icon: "settings", color: "#8b98a8" },
  "system-monitor": { label: "System Monitor", icon: "cpu", color: "#22d3ee" },
  software: { label: "Software Center", icon: "tools", color: "#f5c518" },
};

const BOOT_STEPS = [
  "Loading assets…",
  "Initializing filesystem…",
  "Loading services…",
  "Building network topology…",
  "Loading users…",
  "Preparing shell…",
  "Ready.",
];

const DIFF_COLORS: Record<string, string> = {
  easy: "#22c55e",
  medium: "#f59e0b",
  hard: "#f97316",
  insane: "#ef4444",
};

function formatClock() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

function formatElapsed(totalSeconds: number) {
  const m = Math.floor(totalSeconds / 60);
  const s = Math.floor(totalSeconds % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

interface StartMenuItem {
  label: string;
  icon: IconName;
  kind: "app" | "locked" | "command" | "shutdown" | "restart";
  app?: AppId;
  locked?: string;
  command?: string;
}

const START_GROUPS: { title: string; items: StartMenuItem[] }[] = [
  {
    title: "Favorites",
    items: [
      { label: "Terminal", icon: "terminal", kind: "app", app: "terminal" },
      { label: "Browser", icon: "browser", kind: "app", app: "browser" },
      { label: "Files", icon: "folder", kind: "app", app: "files" },
      { label: "Notes", icon: "notepad", kind: "app", app: "notes" },
      { label: "Settings", icon: "settings", kind: "app", app: "settings" },
    ],
  },
  {
    title: "Accessories",
    items: [
      { label: "Notes", icon: "notepad", kind: "app", app: "notes" },
      { label: "Software Center", icon: "tools", kind: "app", app: "software" },
      { label: "Text Editor", icon: "vscode", kind: "locked", locked: "Text Editor" },
    ],
  },
  {
    title: "Development",
    items: [{ label: "VS Code", icon: "vscode", kind: "locked", locked: "VS Code" }],
  },
  {
    title: "Information Gathering",
    items: [
      { label: "Nmap", icon: "terminal", kind: "command", command: "nmap -sV 10.10.20.15" },
      { label: "Wireshark", icon: "search", kind: "locked", locked: "Wireshark" },
    ],
  },
  {
    title: "Web Applications",
    items: [
      { label: "Burp Suite", icon: "burp", kind: "locked", locked: "Burp Suite" },
      { label: "sqlmap", icon: "terminal", kind: "command", command: "sqlmap -u http://10.10.20.15 --batch" },
    ],
  },
  {
    title: "Password Attacks",
    items: [
      { label: "Hydra", icon: "lock", kind: "locked", locked: "Hydra" },
      { label: "John the Ripper", icon: "lock", kind: "locked", locked: "John the Ripper" },
    ],
  },
  {
    title: "Exploitation Tools",
    items: [{ label: "Metasploit", icon: "start", kind: "locked", locked: "Metasploit" }],
  },
  {
    title: "System",
    items: [
      { label: "Terminal", icon: "terminal", kind: "app", app: "terminal" },
      { label: "System Monitor", icon: "cpu", kind: "app", app: "system-monitor" },
      { label: "Settings", icon: "settings", kind: "app", app: "settings" },
      { label: "Restart Workspace", icon: "start", kind: "restart" },
      { label: "Shut Down", icon: "x", kind: "shutdown" },
    ],
  },
];

export default function WorkspaceShell({ slug }: { slug: string }) {
  const router = useRouter();
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const machine = getTemplate(user?.machineId);

  const desktopStore = useDesktopStore();
  const notif = useNotifications();
  const clip = useClipboard();
  const procMgr = useProcessManager();

  const accent = desktopStore.config.accent === "default" ? machine.color : desktopStore.config.accent;
  const activeWallpaper = WALLPAPERS.find((w) => w.id === desktopStore.config.wallpaper)?.css ?? "";
  const desktopBackground = activeWallpaper || machine.wallpaper;

  const [booted, setBooted] = useState(false);
  const [bootIndex, setBootIndex] = useState(0);
  const [runId, setRunId] = useState(0);

  const [sessionId, setSessionId] = useState<string | null>(null);
  const [roomInfo, setRoomInfo] = useState<any>(null);
  const [tasks, setTasks] = useState<any[]>([]);
  const [completedTasks, setCompletedTasks] = useState<string[]>([]);
  const [score, setScore] = useState(0);
  const [connected, setConnected] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [clock, setClock] = useState(formatClock());

  const [windows, setWindows] = useState<Partial<Record<AppId, Win>> | null>(null);
  const [stack, setStack] = useState<AppId[]>([]);
  const [panelOpen, setPanelOpen] = useState(true);
  const [showStart, setShowStart] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [altTab, setAltTab] = useState<{ open: boolean; index: number } | null>(null);
  const [toasts, setToasts] = useState<Notification[]>([]);

  const desktopRef = useRef<HTMLDivElement>(null);
  const [desktopSize, setDesktopSize] = useState({ w: 800, h: 600 });
  const notifyId = useRef(0);
  const completedRef = useRef(false);

  const notify = useCallback(
    (kind: Notification["kind"], title: string, message: string) => {
      const id = ++notifyId.current;
      setToasts((prev) => [...prev.slice(-3), { id, kind, title, message }]);
      notif.push({ kind, title, message });
      setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4500);
    },
    [notif.push]
  );

  // Desktop size tracking
  useEffect(() => {
    const el = desktopRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      setDesktopSize({ w: el.clientWidth, h: el.clientHeight });
    });
    ro.observe(el);
    setDesktopSize({ w: el.clientWidth, h: el.clientHeight });
    return () => ro.disconnect();
  }, []);

  // Clock + timer
  useEffect(() => {
    const t = setInterval(() => setClock(formatClock()), 1000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    const t = setInterval(() => setElapsed((Date.now() - (window as any).__cyberStart) / 1000), 1000);
    return () => clearInterval(t);
  }, [runId]);
  useEffect(() => {
    (window as any).__cyberStart = Date.now();
    setElapsed(0);
  }, [runId]);

  // Boot sequence
  useEffect(() => {
    setBooted(false);
    setBootIndex(0);
    const iv = setInterval(() => {
      setBootIndex((i) => {
        if (i >= BOOT_STEPS.length) {
          clearInterval(iv);
          return i;
        }
        return i + 1;
      });
    }, 340);
    const done = setTimeout(() => setBooted(true), BOOT_STEPS.length * 340 + 450);
    return () => {
      clearInterval(iv);
      clearTimeout(done);
    };
  }, [runId]);

  // Start simulation
  const startSession = useCallback(async () => {
    setSessionId(null);
    setCompletedTasks([]);
    setScore(0);
    setConnected(false);
    completedRef.current = false;
    try {
      const res = await fetch(`/api/rooms/${slug}/start`, { method: "POST" });
      const d = await res.json();
      if (d.sessionId) {
        setSessionId(d.sessionId);
        setRoomInfo(d.room);
        setTasks(d.room?.tasks || []);
        setConnected(true);
        notify("success", "Simulation ready", `${d.room?.machine?.hostname || "target"} is reachable at 10.10.20.15`);
      } else {
        notify("error", "Start failed", d.error || "Unknown error");
      }
    } catch (e: any) {
      notify("error", "Start failed", e.message);
    }
  }, [slug, notify]);

  useEffect(() => {
    startSession();
  }, [runId, startSession]);

  // Auto-open terminal once booted
  useEffect(() => {
    if (!booted) return;
    setWindows({
      terminal: { id: "terminal", rect: { x: 0, y: 0, w: desktopSize.w, h: desktopSize.h }, minimized: false, maximized: true },
    });
    setStack(["terminal"]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [booted]);

  // Room completion
  useEffect(() => {
    if (roomInfo && tasks.length > 0 && completedTasks.length === tasks.length && !completedRef.current) {
      completedRef.current = true;
      notify("success", "Room complete", `All tasks finished. ${roomInfo.points || 0} XP added to your profile.`);
    }
  }, [completedTasks, tasks, roomInfo, notify]);

  const focusWindow = useCallback((id: AppId) => {
    setStack((prev) => [...prev.filter((w) => w !== id), id]);
    setShowStart(false);
  }, []);

  const openWindow = useCallback(
    (id: AppId, opts?: { maximized?: boolean }) => {
      setShowStart(false);
      if (windows && windows[id]) {
        focusWindow(id);
        if (windows[id].minimized) {
          setWindows((prev) => (prev ? { ...prev, [id]: { ...prev[id], minimized: false } } : prev));
        }
        return;
      }
      const n = Object.keys(windows || {}).length;
      const w = desktopSize.w;
      const h = desktopSize.h;
      const size = { w: Math.min(720, w - 80), h: Math.min(500, h - 80) };
      const rect: WindowRect = opts?.maximized
        ? { x: 0, y: 0, w, h }
        : {
            x: Math.min(40 + n * 34, Math.max(0, w - size.w - 16)),
            y: Math.min(30 + n * 26, Math.max(0, h - size.h - 16)),
            w: size.w,
            h: size.h,
          };
      const win: Win = { id, rect, minimized: false, maximized: !!opts?.maximized };
      setWindows((prev) => ({ ...(prev || {}), [id]: win }));
      setStack((prev) => [...prev, id]);
    },
    [windows, desktopSize, focusWindow]
  );

  const closeWindow = useCallback((id: AppId) => {
    setWindows((prev) => {
      if (!prev) return prev;
      const next = { ...prev };
      delete next[id];
      return next;
    });
    setStack((prev) => prev.filter((w) => w !== id));
  }, []);

  const minimizeWindow = useCallback((id: AppId) => {
    setWindows((prev) => (prev ? { ...prev, [id]: { ...prev[id], minimized: true } } : prev));
  }, []);

  const toggleMaximize = useCallback((id: AppId) => {
    setWindows((prev) => {
      if (!prev) return prev;
      const win = prev[id];
      if (!win) return prev;
      const maximized = !win.maximized;
      const rect = maximized ? { x: 0, y: 0, w: desktopSize.w, h: desktopSize.h } : { x: 60, y: 40, w: Math.min(760, desktopSize.w - 80), h: Math.min(520, desktopSize.h - 80) };
      return { ...prev, [id]: { ...win, maximized, rect } };
    });
  }, [desktopSize]);

  const moveWindow = useCallback((id: AppId, rect: WindowRect) => {
    setWindows((prev) => (prev && prev[id] ? { ...prev, [id]: { ...prev[id], rect } } : prev));
  }, []);

  // Alt+Tab window switcher
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Tab" && e.altKey) {
        const order = [...stack].reverse();
        if (order.length < 2) return;
        e.preventDefault();
        setAltTab((prev) => {
          const len = order.length;
          if (!prev) return { open: true, index: 0 };
          const next = (prev.index + (e.shiftKey ? -1 : 1) + len) % len;
          return { open: true, index: next };
        });
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key !== "Alt") return;
      if (altTab) {
        const order = [...stack].reverse();
        const target = order[altTab.index];
        if (target) {
          setStack((prev) => [...prev.filter((w) => w !== target), target]);
        }
        setAltTab(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [stack, altTab]);

  const handleTaskCompleted = useCallback(
    (newTasks: any[], newScore: number) => {
      setCompletedTasks((prev) => [...prev, ...newTasks.map((t: any) => t.id)]);
      setScore(newScore);
      for (const t of newTasks) {
        notify("success", "Objective complete", `${t.title} (+${t.points} XP)`);
      }
    },
    [notify]
  );

  const lockedApp = useCallback(
    (label: string) => {
      notify("warn", `${label} is locked`, "Use the terminal instead.");
      focusWindow("terminal");
    },
    [notify, focusWindow]
  );

  const launchCommand = useCallback(
    (cmd: string) => {
      openWindow("terminal");
      notify("info", "Run this in the terminal", cmd);
    },
    [openWindow, notify]
  );

  const resetWorkspace = () => {
    setWindows(null);
    setStack([]);
    setCompletedTasks([]);
    setScore(0);
    setRunId((r) => r + 1);
    setShowStart(false);
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  const diff = (roomInfo?.difficulty || "easy") as string;
  const diffColor = DIFF_COLORS[diff] ?? "#22c55e";
  const focused = stack[stack.length - 1];

  const desktopIcons: { id: string; label: string; icon: IconName; action: () => void; color: string }[] = [
    { id: "home", label: "Home", icon: "globe", color: "#8b98a8", action: () => router.push("/dashboard") },
    { id: "terminal", label: "Terminal", icon: "terminal", color: accent, action: () => openWindow("terminal") },
    { id: "browser", label: "Browser", icon: "browser", color: "#4da3ff", action: () => openWindow("browser") },
    { id: "files", label: "Files", icon: "folder", color: "#f5c518", action: () => openWindow("files") },
    { id: "notes", label: "Notes", icon: "notepad", color: "#a855f7", action: () => openWindow("notes") },
    { id: "system-monitor", label: "System Monitor", icon: "cpu", color: "#22d3ee", action: () => openWindow("system-monitor") },
    { id: "software", label: "Software Center", icon: "tools", color: "#f5c518", action: () => openWindow("software") },
    { id: "settings", label: "Settings", icon: "settings", color: "#8b98a8", action: () => openWindow("settings") },
    { id: "lessons", label: "Lessons", icon: "shield", color: "#22c55e", action: () => router.push("/rooms") },
  ];

  return (
    <div style={{ height: "calc(100vh - 64px)", display: "flex", flexDirection: "column", background: "#090B10", position: "relative", overflow: "hidden" }}>
      {/* ============ TOP BAR ============ */}
      <div style={{ height: 44, flexShrink: 0, display: "flex", alignItems: "center", gap: "14px", padding: "0 14px", background: "#0d1117", borderBottom: "1px solid #1c2530", zIndex: 100 }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px", minWidth: 0 }}>
          <Icon name="flag" size={16} color="var(--accent)" />
          <span style={{ fontSize: "14px", fontWeight: 800, color: "#e6edf3", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{roomInfo?.name || "Loading room…"}</span>
          {roomInfo && (
            <span style={{ fontSize: "10.5px", fontWeight: 700, textTransform: "uppercase", letterSpacing: ".04em", padding: "2px 8px", borderRadius: 999, color: diffColor, background: `${diffColor}1a`, border: `1px solid ${diffColor}44` }}>
              {diff}
            </span>
          )}
        </div>

        <div style={{ flex: 1 }} />

        {/* Status chips */}
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "7px", padding: "4px 12px", borderRadius: 999, background: "rgba(34,197,94,0.1)", border: "1px solid #22c55e33" }}>
            <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#22c55e", boxShadow: "0 0 0 0 rgba(34,197,94,.6)", animation: "cyberPulse 1.8s infinite" }} />
            <span style={{ fontSize: "11.5px", fontWeight: 700, color: "#22c55e" }}>Simulation Running</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "6px", padding: "4px 12px", borderRadius: 999, background: "rgba(255,255,255,.03)", border: "1px solid #1c2530" }}>
            <Icon name="cpu" size={12} color={connected ? "#22c55e" : "#f5c518"} />
            <span style={{ fontSize: "11.5px", color: connected ? "#9aa7b4" : "#f5c518", fontWeight: 600 }}>{connected ? "Session active" : "Starting…"}</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "6px", padding: "4px 12px", borderRadius: 999, background: "rgba(255,255,255,.03)", border: "1px solid #1c2530" }}>
            <Icon name="spark" size={12} color="#4da3ff" />
            <span className="mono" style={{ fontSize: "11.5px", color: "#9aa7b4" }}>{formatElapsed(elapsed)}</span>
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
          <TopBtn title="Reset simulation" onClick={resetWorkspace} label="Reset" />
          <TopBtn title="Toggle task panel" onClick={() => setPanelOpen((p) => !p)} label={panelOpen ? "Hide tasks" : "Show tasks"} />
          <TopBtn title="Fullscreen" onClick={toggleFullscreen} label="Fullscreen" />
          <button
            onClick={toggleTheme}
            title="Toggle theme"
            style={{ width: 32, height: 32, display: "flex", alignItems: "center", justifyContent: "center", background: "transparent", border: "1px solid #1c2530", borderRadius: 8, color: "#9aa7b4", cursor: "pointer" }}
          >
            <Icon name={theme === "dark" ? "moon" : "sun"} size={15} />
          </button>
          <a href="/profile" title="Profile" style={{ width: 32, height: 32, borderRadius: "50%", background: "linear-gradient(135deg, var(--accent), var(--accent-blue))", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 12, fontWeight: 800, textDecoration: "none" }}>
            {user?.displayName?.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase() || "?"}
          </a>
        </div>
      </div>

      {/* ============ MAIN AREA ============ */}
      <div style={{ flex: 1, minHeight: 0, display: "flex" }}>
        {/* Task panel */}
        <div style={{ width: panelOpen ? 300 : 0, flexShrink: 0, overflow: "hidden", transition: "width .25s ease", position: "relative" }}>
          <TaskPanel slug={slug} roomInfo={roomInfo} machine={machine} tasks={tasks} completedTasks={completedTasks} score={score} onCollapse={() => setPanelOpen(false)} />
        </div>

        {/* Desktop */}
        <div ref={desktopRef} style={{ flex: 1, minWidth: 0, position: "relative", background: desktopBackground, overflow: "hidden" }}>
          {/* Desktop icons */}
          {booted && (
            <div style={{ position: "absolute", top: 14, left: 14, display: "flex", flexDirection: "column", gap: "6px", zIndex: 1 }}>
              {desktopIcons.map((ic) => (
                <button
                  key={ic.id}
                  onDoubleClick={ic.action}
                  onClick={ic.action}
                  title={ic.label}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    width: "auto",
                    padding: "8px 12px",
                    borderRadius: 10,
                    background: "rgba(9,11,16,0.55)",
                    border: "1px solid rgba(255,255,255,0.07)",
                    backdropFilter: "blur(6px)",
                    color: "#dbe4ee",
                    cursor: "pointer",
                    fontSize: "12.5px",
                    fontWeight: 600,
                    textAlign: "left",
                  }}
                >
                  <Icon name={ic.icon} size={18} color={ic.color} />
                  {ic.label}
                </button>
              ))}
            </div>
          )}

          {/* Windows */}
          {windows &&
            stack.map((id) => {
              const win = windows[id];
              if (!win) return null;
              const def = APP_DEFS[id];
              return (
                <DesktopWindow
                  key={id}
                  title={def.label}
                  icon={def.icon}
                  color={accent}
                  rect={win.rect}
                  minimized={win.minimized}
                  maximized={win.maximized}
                  focused={focused === id}
                  z={10 + stack.indexOf(id)}
                  desktopSize={desktopSize}
                  onFocus={() => focusWindow(id)}
                  onMove={(r) => moveWindow(id, r)}
                  onResize={(r) => moveWindow(id, r)}
                  onMinimize={() => minimizeWindow(id)}
                  onMaximize={() => toggleMaximize(id)}
                  onClose={() => closeWindow(id)}
                >
                  {id === "terminal" && (
                    <TerminalApp
                      key={sessionId || "boot"}
                      slug={slug}
                      sessionId={sessionId}
                      machine={machine}
                      connected={connected}
                      onTaskCompleted={handleTaskCompleted}
                      onCopy={clip.copy}
                    />
                  )}
                  {id === "browser" && <BrowserApp roomName={roomInfo?.name || slug} />}
                  {id === "files" && <FilesApp slug={slug} />}
                  {id === "notes" && <NotesApp slug={slug} />}
                  {id === "settings" && (
                    <SettingsApp
                      machine={machine}
                      roomName={roomInfo?.name || slug}
                      wallpaper={desktopStore.config.wallpaper}
                      accent={accent}
                      setWallpaper={desktopStore.setWallpaper}
                      setAccent={desktopStore.setAccent}
                      resetDesktop={desktopStore.reset}
                      notificationCount={notif.items.length}
                      clearNotifications={notif.clear}
                      pushNotification={notif.push}
                    />
                  )}
                  {id === "system-monitor" && (
                    <SystemMonitorApp
                      procs={procMgr.procs}
                      uptime={procMgr.uptime}
                      totalMem={procMgr.totalMem}
                      usedMem={procMgr.usedMem}
                      cpuAvg={procMgr.cpuAvg}
                      hostname={machine.hostname}
                      ip="10.10.20.15"
                    />
                  )}
                  {id === "software" && <SoftwareApp slug={slug} pushNotification={notif.push} />}
                </DesktopWindow>
              );
            })}
        </div>
      </div>

      {/* ============ STATUS BAR ============ */}
      <div style={{ height: 30, flexShrink: 0, display: "flex", alignItems: "center", gap: "16px", padding: "0 12px", background: "#0d1117", borderTop: "1px solid #1c2530", fontSize: "11px", color: "#64748b", zIndex: 100 }}>
        <StatusItem label="IP" value="10.10.20.15" accent />
        <StatusItem label="Hostname" value={roomInfo?.machine?.hostname || "target"} />
        <StatusItem label="Gateway" value="10.10.20.1" />
        <StatusItem label="DNS" value="10.10.20.10" />
        <StatusItem label="Uptime" value={formatElapsed(elapsed)} />
        <div style={{ flex: 1 }} />
        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
          <span style={{ width: 7, height: 7, borderRadius: "50%", background: connected ? "#22c55e" : "#f5c518" }} />
          <span style={{ color: connected ? "#22c55e" : "#f5c518", fontWeight: 600 }}>{connected ? "Connected" : "Connecting…"}</span>
        </div>
        <span className="mono" style={{ color: "#9aa7b4" }}>{clock}</span>
      </div>

      {/* ============ TASKBAR ============ */}
      <div style={{ height: 46, flexShrink: 0, display: "flex", alignItems: "center", gap: "6px", padding: "0 10px", background: "rgba(13,17,23,0.92)", borderTop: "1px solid #1c2530", position: "relative", zIndex: 100 }}>
        <button
          onClick={() => setShowStart((s) => !s)}
          title="Start menu"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            padding: "7px 12px",
            borderRadius: 9,
            border: showStart ? `1px solid ${accent}` : "1px solid #1c2530",
            background: showStart ? `${accent}22` : "transparent",
            color: accent,
            cursor: "pointer",
            fontWeight: 700,
            fontSize: "13px",
          }}
        >
          <Icon name="start" size={18} />
          Start
        </button>

        <div style={{ width: 1, height: 26, background: "#1c2530", margin: "0 6px" }} />

        {(windows ? Object.keys(windows) : []).map((id) => {
          const win = windows![id as AppId];
          const def = APP_DEFS[id as AppId];
          return (
            <button
              key={id}
              onClick={() => {
                if (win.minimized || focused !== id) focusWindow(id as AppId);
                else minimizeWindow(id as AppId);
              }}
              title={def.label}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "7px",
                padding: "6px 12px",
                borderRadius: 8,
                border: "1px solid #1c2530",
                background: focused === id ? `${accent}22` : "rgba(255,255,255,0.03)",
                color: focused === id ? "#e6edf3" : "#8b98a8",
                cursor: "pointer",
                fontSize: "12.5px",
                fontWeight: 600,
              }}
            >
              <Icon name={def.icon} size={15} color={focused === id ? accent : "#64748b"} />
              {def.label}
            </button>
          );
        })}

        <div style={{ flex: 1 }} />

        <div style={{ display: "flex", alignItems: "center", gap: "4px", color: "#64748b" }}>
          <button
            onClick={() => {
              setShowNotifications((s) => !s);
              notif.markAllRead();
            }}
            title="Notifications"
            style={{ ...trayBtn, position: "relative" }}
          >
            <Icon name="bell" size={15} />
            {notif.unread > 0 && (
              <span
                style={{
                  position: "absolute",
                  top: 1,
                  right: 1,
                  minWidth: 15,
                  height: 15,
                  borderRadius: 8,
                  background: "#ef4444",
                  color: "#fff",
                  fontSize: "9px",
                  fontWeight: 800,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "0 3px",
                }}
              >
                {notif.unread}
              </span>
            )}
          </button>
          <button onClick={toggleTheme} title="Theme" style={trayBtn}>
            <Icon name={theme === "dark" ? "moon" : "sun"} size={15} />
          </button>
          <span className="mono" style={{ fontSize: "12px", color: "#9aa7b4", marginLeft: "6px" }}>{clock}</span>
        </div>
      </div>

      {/* ============ NOTIFICATION CENTER ============ */}
      {showNotifications && (
        <>
          <div onClick={() => setShowNotifications(false)} style={{ position: "absolute", inset: 0, zIndex: 150 }} />
          <div
            style={{
              position: "absolute",
              right: 12,
              bottom: 58,
              width: 360,
              maxHeight: "60%",
              display: "flex",
              flexDirection: "column",
              background: "#10141a",
              border: "1px solid #2a3441",
              borderRadius: 14,
              boxShadow: "0 20px 60px rgba(0,0,0,0.7)",
              zIndex: 160,
              overflow: "hidden",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "8px", padding: "12px 14px", borderBottom: "1px solid #1c2530" }}>
              <Icon name="bell" size={15} color={accent} />
              <span style={{ fontSize: "13px", fontWeight: 800, color: "#e6edf3" }}>Notifications</span>
              {notif.unread > 0 && <span style={{ fontSize: "11px", color: "#64748b" }}>({notif.unread} new)</span>}
              <div style={{ flex: 1 }} />
              <button onClick={notif.markAllRead} title="Mark all as read" style={ncBtn}>Read all</button>
              <button onClick={notif.clear} title="Clear all" style={ncBtn}>Clear</button>
            </div>
            <div style={{ overflow: "auto", flex: 1 }}>
              {notif.items.length === 0 && (
                <div style={{ padding: "28px", textAlign: "center", color: "#64748b", fontSize: "12.5px" }}>
                  No notifications yet.
                </div>
              )}
              {notif.items.map((n) => (
                <div
                  key={n.id}
                  style={{
                    display: "flex",
                    gap: "10px",
                    padding: "10px 14px",
                    borderBottom: "1px solid rgba(255,255,255,0.04)",
                    background: n.read ? "transparent" : `${TOAST_COLORS[n.kind]}0d`,
                  }}
                >
                  <span style={{ flexShrink: 0, marginTop: 2 }}>
                    <Icon name={TOAST_ICONS[n.kind]} size={14} color={TOAST_COLORS[n.kind]} />
                  </span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <span style={{ fontSize: "12px", fontWeight: 800, color: "#e6edf3", flex: 1 }}>{n.title}</span>
                      <button
                        onClick={() => notif.dismiss(n.id)}
                        title="Dismiss"
                        style={{
                          background: "transparent",
                          border: "none",
                          color: "#4a5666",
                          cursor: "pointer",
                          fontSize: "13px",
                          lineHeight: 1,
                          padding: "2px",
                        }}
                      >
                        ×
                      </button>
                    </div>
                    <div style={{ fontSize: "12px", color: "#9aa7b4", lineHeight: 1.45, wordBreak: "break-word" }}>{n.message}</div>
                    <div style={{ fontSize: "10px", color: "#4a5666", marginTop: 3 }}>{new Date(n.time).toLocaleString()}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* ============ ALT+TAB SWITCHER ============ */}
      {altTab?.open && (
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            zIndex: 250,
            display: "flex",
            flexDirection: "column",
            gap: "4px",
            padding: "12px",
            background: "rgba(13,17,23,0.94)",
            border: "1px solid #2a3441",
            borderRadius: 14,
            boxShadow: "0 20px 60px rgba(0,0,0,0.7)",
            minWidth: 260,
          }}
        >
          {[...stack]
            .reverse()
            .map((id, i) => {
              const def = APP_DEFS[id];
              const active = i === altTab.index;
              return (
                <div
                  key={id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    padding: "8px 12px",
                    borderRadius: 9,
                    background: active ? `${accent}22` : "transparent",
                    border: active ? `1px solid ${accent}66` : "1px solid transparent",
                    color: active ? "#e6edf3" : "#64748b",
                  }}
                >
                  <Icon name={def.icon} size={16} color={active ? accent : "#64748b"} />
                  <span style={{ fontWeight: 600, fontSize: "12.5px" }}>{def.label}</span>
                </div>
              );
            })}
        </div>
      )}

      {/* ============ START MENU ============ */}
      {showStart && (
        <>
          <div onClick={() => setShowStart(false)} style={{ position: "absolute", inset: 0, zIndex: 150 }} />
          <div
            style={{
              position: "absolute",
              bottom: 108,
              left: 12,
              width: 320,
              maxHeight: "calc(100% - 140px)",
              overflow: "auto",
              background: "#10141a",
              border: "1px solid #2a3441",
              borderRadius: 14,
              boxShadow: "0 24px 70px rgba(0,0,0,0.7)",
              zIndex: 160,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "10px", padding: "14px 16px", borderBottom: "1px solid #1c2530" }}>
              <span style={{ width: 34, height: 34, borderRadius: 9, background: `${accent}22`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Icon name="cpu" size={18} color={accent} />
              </span>
              <div>
                <div style={{ fontSize: "14px", fontWeight: 800, color: "#e6edf3" }}>{machine.name}</div>
                <div style={{ fontSize: "11px", color: "#64748b" }}>Cloned snapshot · {machine.hostname}</div>
              </div>
            </div>
            {START_GROUPS.map((group) => (
              <div key={group.title}>
                <div style={{ padding: "10px 16px 4px", fontSize: "10.5px", fontWeight: 800, textTransform: "uppercase", letterSpacing: ".06em", color: "#64748b" }}>{group.title}</div>
                {group.items.map((item) => (
                  <button
                    key={item.label}
                    onClick={() => {
                      setShowStart(false);
                      if (item.kind === "app" && item.app) openWindow(item.app);
                      else if (item.kind === "locked") lockedApp(item.locked || item.label);
                      else if (item.kind === "command" && item.command) launchCommand(item.command);
                      else if (item.kind === "restart") resetWorkspace();
                      else if (item.kind === "shutdown") notify("warn", "Shut Down unavailable", "This workspace is a simulation — no real machine to power off.");
                    }}
                    style={{
                      width: "100%",
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                      padding: "7px 16px",
                      background: "transparent",
                      border: "none",
                      color: "#dbe4ee",
                      fontSize: "12.5px",
                      cursor: "pointer",
                      textAlign: "left",
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.04)")}
                    onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                  >
                    <Icon name={item.icon} size={15} color={item.kind === "locked" ? "#4a5666" : accent} />
                    <span style={{ flex: 1 }}>{item.label}</span>
                    {item.kind === "locked" && <Icon name="lock" size={12} color="#ef4444" />}
                  </button>
                ))}
              </div>
            ))}
          </div>
        </>
      )}

      {/* ============ NOTIFICATIONS ============ */}
      <div style={{ position: "absolute", top: 52, right: 16, display: "flex", flexDirection: "column", gap: "8px", zIndex: 200 }}>
        {toasts.map((t) => (
          <div
            key={t.id}
            style={{
              width: 300,
              padding: "12px 14px",
              background: "#10141a",
              border: `1px solid ${TOAST_COLORS[t.kind]}55`,
              borderLeft: `3px solid ${TOAST_COLORS[t.kind]}`,
              borderRadius: 10,
              boxShadow: "0 12px 36px rgba(0,0,0,0.55)",
              animation: "cyberToastIn .25s ease",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "2px" }}>
              <Icon name={TOAST_ICONS[t.kind]} size={14} color={TOAST_COLORS[t.kind]} />
              <span style={{ fontSize: "12.5px", fontWeight: 800, color: "#e6edf3" }}>{t.title}</span>
            </div>
            <div style={{ fontSize: "12px", color: "#9aa7b4", lineHeight: 1.45 }}>{t.message}</div>
          </div>
        ))}
      </div>

      {/* ============ BOOT OVERLAY ============ */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "#090B10",
          zIndex: 300,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transition: "opacity .5s ease",
          opacity: booted ? 0 : 1,
          pointerEvents: booted ? "none" : "auto",
        }}
      >
        <div style={{ width: 340, textAlign: "center" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "10px", marginBottom: "26px" }}>
            <Image src="/fsociety/fsociety-mask.png" alt="F Society mask" width={42} height={42} style={{ objectFit: "contain" }} />
            <div style={{ textAlign: "left" }}>
              <div style={{ fontSize: "20px", fontWeight: 800, color: "#e6edf3" }}>F Society</div>
              <div style={{ fontSize: "11px", color: "#64748b" }}>Simulated Lab · {machine.name}</div>
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "6px", textAlign: "left", marginBottom: "18px" }}>
            {BOOT_STEPS.map((step, i) => {
              const reached = bootIndex >= i + 1;
              return (
                <div key={step} style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "13px" }}>
                  <span
                    style={{
                      width: 16,
                      height: 16,
                      borderRadius: "50%",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 10,
                      fontWeight: 800,
                      background: reached ? "#22c55e" : "transparent",
                      border: `1.5px solid ${reached ? "#22c55e" : "#2a3441"}`,
                      color: "#090B10",
                      transition: "all .3s",
                    }}
                  >
                    {reached ? "✓" : ""}
                  </span>
                  <span style={{ color: reached ? "#e6edf3" : "#64748b" }}>{step}</span>
                </div>
              );
            })}
          </div>
          <div style={{ height: 5, background: "#1c2530", borderRadius: 3, overflow: "hidden" }}>
            <div
              style={{
                height: "100%",
                width: `${Math.min(100, (bootIndex / BOOT_STEPS.length) * 100)}%`,
                background: "linear-gradient(90deg, var(--accent), var(--accent-blue))",
                borderRadius: 3,
                transition: "width .3s ease",
              }}
            />
          </div>
          <div className="mono" style={{ marginTop: "10px", fontSize: "11px", color: "#4a5666" }}>
            {bootIndex <= BOOT_STEPS.length ? BOOT_STEPS[Math.min(bootIndex, BOOT_STEPS.length - 1)] : "Ready."}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes cyberPulse { 0%{box-shadow:0 0 0 0 rgba(34,197,94,.6)} 70%{box-shadow:0 0 0 6px rgba(34,197,94,0)} 100%{box-shadow:0 0 0 0 rgba(34,197,94,0)} }
        @keyframes cyberToastIn { from { opacity:0; transform: translateX(16px) } to { opacity:1; transform:none } }
      `}</style>
    </div>
  );
}

const TOAST_COLORS: Record<Notification["kind"], string> = {
  success: "#22c55e",
  info: "#4da3ff",
  warn: "#f5c518",
  error: "#ef4444",
};

const TOAST_ICONS: Record<Notification["kind"], IconName> = {
  success: "check",
  info: "spark",
  warn: "bell",
  error: "x",
};

function TopBtn({ title, onClick, label }: { title: string; onClick: () => void; label: string }) {
  return (
    <button
      onClick={onClick}
      title={title}
      style={{
        padding: "5px 12px",
        borderRadius: 8,
        background: "transparent",
        border: "1px solid #1c2530",
        color: "#9aa7b4",
        fontSize: "12px",
        fontWeight: 600,
        cursor: "pointer",
      }}
    >
      {label}
    </button>
  );
}

function StatusItem({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
      <span>{label}</span>
      <span className="mono" style={{ color: accent ? "#4da3ff" : "#9aa7b4" }}>{value}</span>
    </span>
  );
}

const trayBtn: React.CSSProperties = {
  width: 30,
  height: 30,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  background: "transparent",
  border: "none",
  color: "#64748b",
  cursor: "pointer",
  borderRadius: 7,
};

const ncBtn: React.CSSProperties = {
  padding: "4px 9px",
  borderRadius: 7,
  background: "#161b22",
  border: "1px solid #2a3441",
  color: "#9aa7b4",
  fontSize: "11px",
  fontWeight: 600,
  cursor: "pointer",
};
