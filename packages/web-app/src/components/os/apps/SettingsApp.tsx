"use client";

// ============================================================================
// CYBER ARENA OS — Settings app (appearance, environment, themes, about)
// ============================================================================

import { useState } from "react";
import { useEffectiveEnvironment, useSettings } from "@/lib/os/store";
import { WALLPAPERS } from "@/lib/os/wallpapers";
import { TERMINAL_THEME_LIST } from "@/lib/os/themes";
import { useNotify } from "@/lib/os/notify";
import { OSIcon } from "@/lib/os/icons";
import type { AppProps } from "@/lib/os/apps";

type Section = "appearance" | "environment" | "terminal" | "accessibility" | "shortcuts" | "about";

export default function SettingsApp(props: AppProps) {
  const { env, accent } = useEffectiveEnvironment();
  const s = useSettings();
  const toast = useNotify((st) => st.toast);
  const [section, setSection] = useState<Section>(
    (props.appState?.section as Section) ?? "appearance"
  );
  const [wallpaperQuery, setWallpaperQuery] = useState("");

  const wallpapers = WALLPAPERS.filter((w) =>
    w.label.toLowerCase().includes(wallpaperQuery.trim().toLowerCase())
  );

  const sections: { id: Section; label: string; icon: any }[] = [
    { id: "appearance", label: "Appearance", icon: "image" },
    { id: "environment", label: "Environment", icon: "brand-ubuntu" },
    { id: "terminal", label: "Terminal", icon: "terminal" },
    { id: "accessibility", label: "Accessibility", icon: "eye" },
    { id: "shortcuts", label: "Keyboard", icon: "key" },
    { id: "about", label: "About", icon: "about" },
  ];

  return (
    <div style={{ flex: 1, minHeight: 0, display: "flex", background: "#0d1117", color: "#d4dce6", fontSize: 13.5, fontFamily: env.theme.font }}>
      {/* Sidebar */}
      <div style={{ width: 190, flexShrink: 0, borderRight: "1px solid rgba(255,255,255,0.07)", padding: "12px 8px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "0 10px 12px" }}>
          <OSIcon name="settings" size={16} style={{ color: accent }} />
          <span style={{ fontSize: 14, fontWeight: 800, color: "#e6edf3" }}>Settings</span>
        </div>
        {sections.map((sec) => (
          <button
            key={sec.id}
            onClick={() => setSection(sec.id)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 9,
              width: "100%",
              padding: "8px 10px",
              borderRadius: 8,
              background: section === sec.id ? `${accent}1f` : "transparent",
              border: "none",
              color: section === sec.id ? "#e6edf3" : "#9aa7b4",
              fontSize: 12.5,
              fontWeight: 600,
              cursor: "pointer",
              textAlign: "left",
            }}
          >
            <OSIcon name={sec.icon} size={15} style={{ color: section === sec.id ? accent : "#64748b" }} />
            {sec.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div style={{ flex: 1, minWidth: 0, overflow: "auto", padding: "18px 22px" }}>
        {section === "appearance" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 18, maxWidth: 640 }}>
            <h2 style={{ fontSize: 17, fontWeight: 800, color: "#e6edf3" }}>Appearance</h2>

            <div>
              <SectionLabel>Wallpaper</SectionLabel>
              <input
                value={wallpaperQuery}
                onChange={(e) => setWallpaperQuery(e.target.value)}
                placeholder="Search wallpapers…"
                spellCheck={false}
                style={{
                  width: "100%",
                  maxWidth: 320,
                  marginBottom: 8,
                  padding: "7px 12px",
                  borderRadius: 8,
                  border: "1px solid rgba(255,255,255,0.12)",
                  background: "#0a0d12",
                  color: "#e6edf3",
                  fontSize: 12.5,
                  outline: "none",
                }}
              />
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(96px, 1fr))", gap: 8 }}>
                {wallpapers.map((w) => (
                  <button
                    key={w.id}
                    onClick={() => {
                      s.setWallpaper(w.id);
                      toast("success", "Wallpaper changed", w.label);
                    }}
                    title={w.label}
                    style={{
                      padding: 0,
                      borderRadius: 10,
                      overflow: "hidden",
                      border: s.wallpaperId === w.id ? `2px solid ${accent}` : "2px solid rgba(255,255,255,0.08)",
                      cursor: "pointer",
                      background: "#11151c",
                    }}
                  >
                    <div style={{ aspectRatio: "16/10", position: "relative", overflow: "hidden" }}>
                      <svg width="100%" height="100%" preserveAspectRatio="xMidYMid slice" viewBox="0 0 160 100">
                        <w.component width={160} height={100} />
                      </svg>
                      {s.wallpaperId === w.id && (
                        <div style={{ position: "absolute", inset: 0, background: `${accent}33`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <OSIcon name="check" size={18} style={{ color: "#fff" }} />
                        </div>
                      )}
                    </div>
                    <div style={{ fontSize: 10.5, color: "#9aa7b4", padding: "5px 6px", textAlign: "left" }}>{w.label}</div>
                  </button>
                ))}
              </div>
              {wallpapers.length === 0 && (
                <div style={{ fontSize: 12, color: "#5a6675", padding: "10px 0" }}>
                  No wallpapers match “{wallpaperQuery}”.
                </div>
              )}
            </div>

            <div>
              <SectionLabel>Accent color</SectionLabel>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {ACCENT_OPTIONS.map((a) => (
                  <button
                    key={a}
                    onClick={() => {
                      s.setAccent(a);
                      toast("success", "Accent changed", a);
                    }}
                    title={a}
                    style={{
                      width: 30,
                      height: 30,
                      borderRadius: "50%",
                      border: s.accent === a ? "2px solid #fff" : "2px solid rgba(255,255,255,0.1)",
                      background: a,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {s.accent === a && <OSIcon name="check" size={13} style={{ color: "#fff" }} />}
                  </button>
                ))}
              </div>
            </div>

            <Row label="Window animations" desc="Animated open/close transitions.">
              <Toggle on={s.animations} onChange={s.setAnimations} accent={accent} />
            </Row>
            <Row label="Show desktop labels" desc="Display icon labels on the desktop.">
              <Toggle on={s.showLabels} onChange={s.setShowLabels} accent={accent} />
            </Row>
            <Row label="Show desktop icons" desc="Display shortcut icons on the desktop.">
              <Toggle on={s.showDesktopIcons} onChange={s.setShowDesktopIcons} accent={accent} />
            </Row>
            <Row label="Show notifications" desc="Display toast notifications from apps and rooms.">
              <Toggle on={s.notificationsEnabled} onChange={s.setNotificationsEnabled} accent={accent} />
            </Row>
            <Row label="Clock format" desc="How the taskbar clock displays the time.">
              <div style={{ display: "flex", gap: 6 }}>
                <Pill accent={accent} active={s.clockFormat === "24h"} onClick={() => { s.setClockFormat("24h"); toast("info", "Clock format", "24-hour"); }}>24h</Pill>
                <Pill accent={accent} active={s.clockFormat === "12h"} onClick={() => { s.setClockFormat("12h"); toast("info", "Clock format", "12-hour"); }}>12h</Pill>
              </div>
            </Row>
            <Row label="Auto-hide taskbar" desc="Hide the taskbar until the pointer reaches the edge.">
              <Toggle on={s.autoHideTaskbar} onChange={s.setAutoHideTaskbar} accent={accent} />
            </Row>
            <Row label="Show dock" desc="GNOME / Hyprland: bottom launcher dock with app switcher.">
              <Toggle on={s.showDock} onChange={s.setShowDock} accent={accent} />
            </Row>
            <Row label="Reset appearance" desc="Restore environment defaults.">
              <button
                onClick={() => {
                  s.reset();
                  toast("info", "Appearance reset", "Desktop restored to defaults.");
                }}
                style={ghostBtn}
              >
                Reset
              </button>
            </Row>
          </div>
        )}

        {section === "environment" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14, maxWidth: 720 }}>
            <h2 style={{ fontSize: 17, fontWeight: 800, color: "#e6edf3" }}>Environment</h2>
            <p style={{ fontSize: 12.5, color: "#7a8794", marginTop: -8 }}>
              This desktop is running the environment selected when the machine was provisioned.
            </p>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 14,
                padding: 16,
                borderRadius: 14,
                border: `2px solid ${accent}44`,
                background: `${accent}10`,
              }}
            >
              <div style={{ width: 44, height: 44, borderRadius: 12, background: `${accent}1a`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <OSIcon
                  name={env.id === "windows" ? "brand-windows" : env.id === "ubuntu" ? "brand-ubuntu" : env.id === "debian" ? "brand-debian" : env.id === "kali" ? "brand-kali" : env.id === "parrot" ? "brand-parrot" : "brand-arch"}
                  size={24}
                  style={{ color: env.theme.accent }}
                />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14.5, fontWeight: 800, color: "#e6edf3" }}>{env.name}</div>
                <div style={{ fontSize: 12, color: "#7a8794" }}>{env.fullName} · {env.tagline}</div>
              </div>
              <span style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: ".08em", textTransform: "uppercase", color: "#30d158", background: "#30d15814", border: "1px solid #30d15844", borderRadius: 999, padding: "3px 10px" }}>
                Active
              </span>
            </div>
            <div style={{ padding: 14, borderRadius: 12, background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", fontSize: 12.5, color: "#9aa7b4", lineHeight: 1.7 }}>
              The operating system is fixed for the lifetime of this machine. To use a different environment,
              exit the workspace and provision a new machine. Changing the desktop here would break the room,
              terminal and file state that belongs to <strong style={{ color: "#e6edf3" }}>{env.name}</strong>.
            </div>
          </div>
        )}

        {section === "terminal" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14, maxWidth: 720 }}>
            <h2 style={{ fontSize: 17, fontWeight: 800, color: "#e6edf3" }}>Terminal theme</h2>
            <p style={{ fontSize: 12.5, color: "#7a8794", marginTop: -8 }}>
              The xterm.js palette used by the Terminal app. Applies to new terminal output.
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: 10 }}>
              {TERMINAL_THEME_LIST.map((t) => (
                <button
                  key={t.name}
                  onClick={() => {
                    s.setTerminalTheme(t.name);
                    toast("success", "Terminal theme changed", t.label);
                  }}
                  title={t.label}
                  style={{
                    padding: 10,
                    borderRadius: 10,
                    border: s.terminalTheme === t.name ? `2px solid ${accent}` : "2px solid rgba(255,255,255,0.08)",
                    background: t.background,
                    cursor: "pointer",
                    textAlign: "left",
                  }}
                >
                  <div style={{ display: "flex", gap: 3, marginBottom: 8 }}>
                    {[t.red, t.green, t.yellow, t.blue, t.magenta, t.cyan].map((c, i) => (
                      <span key={i} style={{ width: 12, height: 12, borderRadius: 3, background: c }} />
                    ))}
                  </div>
                  <span style={{ color: t.foreground, fontSize: 11.5, fontWeight: 700, fontFamily: env.theme.monoFont }}>{t.label}</span>
                  <div style={{ color: t.brightBlack || "#666", fontSize: 10, fontFamily: env.theme.monoFont, marginTop: 3 }}>$ whoami</div>
                </button>
              ))}
            </div>

            <Row label="Font size" desc="Base font size for the terminal.">
              <div style={{ display: "flex", gap: 6 }}>
                {[12, 13, 14, 15].map((n) => (
                  <Pill accent={accent} key={n} active={s.terminalFontSize === n} onClick={() => s.setTerminalFontSize(n)}>{n}px</Pill>
                ))}
              </div>
            </Row>
            <Row label="Cursor style" desc="How the terminal caret is drawn.">
              <div style={{ display: "flex", gap: 6 }}>
                {(["block", "underline", "bar"] as const).map((c) => (
                  <Pill accent={accent} key={c} active={s.cursorStyle === c} onClick={() => s.setCursorStyle(c)}>{c}</Pill>
                ))}
              </div>
            </Row>
            <Row label="Show banner" desc="Print the environment banner when the terminal opens.">
              <Toggle on={s.terminalBanner} onChange={s.setTerminalBanner} accent={accent} />
            </Row>
            <Row label="Terminal greeting" desc="Optional line printed under the banner (e.g. a motto or hint).">
              <input
                value={s.terminalGreeting}
                onChange={(e) => s.setTerminalGreeting(e.target.value)}
                placeholder={"e.g. \"We've always done it this way.\""}
                spellCheck={false}
                style={{
                  width: 260,
                  maxWidth: "50vw",
                  padding: "7px 10px",
                  borderRadius: 8,
                  border: "1px solid rgba(255,255,255,0.12)",
                  background: "#0a0d12",
                  color: "#e6edf3",
                  fontSize: 12.5,
                  outline: "none",
                  fontFamily: env.theme.monoFont,
                }}
              />
            </Row>
          </div>
        )}

        {section === "accessibility" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 8, maxWidth: 620 }}>
            <h2 style={{ fontSize: 17, fontWeight: 800, color: "#e6edf3" }}>Accessibility</h2>
            <Row label="Reduced motion" desc="Minimize animations across the desktop.">
              <Toggle on={s.reduceMotion} onChange={s.setReduceMotion} accent={accent} />
            </Row>
            <Row label="Lock screen on start" desc="Show the lock screen after boot.">
              <Toggle on={s.lockScreen} onChange={s.setLockScreen} accent={accent} />
            </Row>
          </div>
        )}

        {section === "shortcuts" && (
          <div style={{ maxWidth: 640 }}>
            <h2 style={{ fontSize: 17, fontWeight: 800, color: "#e6edf3" }}>Keyboard shortcuts</h2>
            <p style={{ fontSize: 12.5, color: "#7a8794", marginTop: -8, marginBottom: 10 }}>
              Global shortcuts for the {env.name} desktop. The Windows environment also maps Win-key bindings.
            </p>
            {(
              [
                ["Alt + Tab", "Cycle open windows"],
                ["Alt + F4", "Close focused window"],
                ["Ctrl + Shift + T", "Open Terminal"],
                ["Ctrl + Shift + E", "Open Files"],
                ["Ctrl + Shift + F", "Open Find Files"],
                ["Ctrl + Shift + K", "Open Settings"],
                ["Ctrl + Shift + I", "Open System Monitor"],
                ["Ctrl + Shift + N", "Open Notepad"],
                ["Ctrl + Shift + R", "Open Remote"],
                ["Ctrl + Alt + L", "Lock screen"],
                ["Ctrl + Shift + Q", "Show command center"],
                ...(env.id === "windows"
                  ? ([["Win + 1..9", "Open pinned taskbar apps"], ["Win + D", "Show desktop"], ["Win + E", "Open Files"], ["Win + L", "Lock screen"]] as [string, string][])
                  : [["Super + 1..9", "Open pinned taskbar apps"], ["Super + D", "Show desktop"], ["Super + T", "Open Terminal"]] as [string, string][])
              ] as [string, string][]
            ).map(([k, v]) => (
              <div key={k} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "9px 0", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                <span style={{ fontSize: 12, color: "#9aa7b4" }}>{v}</span>
                <kbd style={{ fontFamily: env.theme.monoFont, fontSize: 11.5, background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)", borderBottomWidth: 2, padding: "3px 8px", borderRadius: 6, color: "#e6edf3" }}>{k}</kbd>
              </div>
            ))}
          </div>
        )}

        {section === "about" && (
          <div style={{ maxWidth: 560 }}>
            <h2 style={{ fontSize: 17, fontWeight: 800, color: "#e6edf3" }}>About this workspace</h2>
            <div style={{ marginTop: 14, padding: 16, borderRadius: 12, background: "#11151c", border: "1px solid rgba(255,255,255,0.07)", fontSize: 12.5, lineHeight: 1.7, color: "#9aa7b4" }}>
              <p>
                This desktop is a <strong style={{ color: "#e6edf3" }}>fully simulated environment</strong> powered by the
                F Society engine. No virtual machines are running — every command, file, service, and network
                behaves like the real thing but lives entirely in simulation data.
              </p>
              <p style={{ marginTop: 8 }}>
                Current environment: <strong style={{ color: accent }}>{env.name}</strong> · Terminal theme:{" "}
                {s.terminalTheme} · Terminal renders with xterm.js.
              </p>
              <p style={{ marginTop: 8, color: "#5a6675" }}>
                F Society OS · v0.1 · Next.js + React + Zustand + framer-motion
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const ACCENT_OPTIONS = [
  "#74e930", "#00d9ff", "#4cc2ff", "#a855f7", "#ff9f0a",
  "#f5c518", "#ef4444", "#14b8a6", "#30d158", "#ff6b9d",
];

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ fontSize: 10.5, fontWeight: 700, textTransform: "uppercase", letterSpacing: ".07em", color: "#5a6675", marginBottom: 8 }}>
      {children}
    </div>
  );
}

function Row({ label, desc, children }: { label: string; desc: string; children: React.ReactNode }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, padding: "11px 0", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
      <div>
        <div style={{ fontWeight: 700, color: "#e6edf3", fontSize: 13.5 }}>{label}</div>
        <div style={{ color: "#7a8794", fontSize: 12 }}>{desc}</div>
      </div>
      {children}
    </div>
  );
}

function Pill({ active, onClick, accent, children }: { active: boolean; onClick: () => void; accent: string; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: "6px 12px",
        borderRadius: 8,
        border: active ? `1.5px solid ${accent}` : "1.5px solid rgba(255,255,255,0.12)",
        background: active ? `${accent}14` : "rgba(255,255,255,0.04)",
        color: active ? accent : "#c9d2dc",
        fontSize: 12,
        fontWeight: 700,
        cursor: "pointer",
        fontFamily: "'JetBrains Mono', monospace",
      }}
    >
      {children}
    </button>
  );
}

function Toggle({ on, onChange, accent }: { on: boolean; onChange: (v: boolean) => void; accent: string }) {
  return (
    <button
      onClick={() => onChange(!on)}
      style={{
        width: 40,
        height: 22,
        borderRadius: 999,
        border: "none",
        background: on ? accent : "rgba(255,255,255,0.12)",
        position: "relative",
        cursor: "pointer",
        transition: "background .2s",
        flexShrink: 0,
      }}
    >
      <span
        style={{
          position: "absolute",
          top: 2,
          left: on ? 20 : 2,
          width: 18,
          height: 18,
          borderRadius: "50%",
          background: "#fff",
          transition: "left .2s",
        }}
      />
    </button>
  );
}

const ghostBtn: React.CSSProperties = {
  padding: "7px 14px",
  borderRadius: 8,
  background: "rgba(255,255,255,0.05)",
  border: "1px solid rgba(255,255,255,0.1)",
  color: "#e6edf3",
  cursor: "pointer",
  fontWeight: 600,
  fontSize: 12.5,
};
