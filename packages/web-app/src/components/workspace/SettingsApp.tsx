"use client";

import { Icon } from "@/components/icons";
import { useTheme } from "@/lib/theme";
import type { MachineTemplate } from "@/lib/templates";
import { ACCENTS, WALLPAPERS } from "@/lib/os/desktop";
import type { OSNotificationKind } from "@/lib/os/notifications";

interface SettingsAppProps {
  machine: MachineTemplate;
  roomName: string;
  wallpaper: string;
  accent: string;
  setWallpaper: (w: string) => void;
  setAccent: (a: string) => void;
  resetDesktop: () => void;
  notificationCount: number;
  clearNotifications: () => void;
  pushNotification: (n: { kind: OSNotificationKind; title: string; message: string }) => void;
}

export default function SettingsApp({
  machine,
  roomName,
  wallpaper,
  accent,
  setWallpaper,
  setAccent,
  resetDesktop,
  notificationCount,
  clearNotifications,
  pushNotification,
}: SettingsAppProps) {
  const { theme, toggleTheme } = useTheme();

  return (
    <div style={{ flex: 1, minHeight: 0, overflow: "auto", padding: "20px 24px", background: "#0d1117", color: "#d4dce6", fontSize: "13.5px" }}>
      <h2 style={{ fontSize: "18px", fontWeight: 800, color: "#e6edf3", marginBottom: "18px" }}>System Settings</h2>

      <div style={{ display: "flex", flexDirection: "column", gap: "14px", maxWidth: 640 }}>
        <Section title="Appearance" desc="Personalize the desktop. Changes apply instantly and are saved.">
          <Row label="Theme" desc="Switch between dark and light workspace themes.">
            <button
              onClick={() => {
                toggleTheme();
                pushNotification({
                  kind: "info",
                  title: "Theme changed",
                  message: theme === "dark" ? "Light mode enabled." : "Dark mode enabled.",
                });
              }}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                padding: "8px 14px",
                borderRadius: "8px",
                background: "#161b22",
                border: "1px solid #2a3441",
                color: "#e6edf3",
                cursor: "pointer",
                fontWeight: 600,
                fontSize: "13px",
              }}
            >
              <Icon name={theme === "dark" ? "moon" : "sun"} size={15} color={accent} />
              {theme === "dark" ? "Dark" : "Light"}
            </button>
          </Row>

          <Row label="Wallpaper" desc="Choose a desktop background.">
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", justifyContent: "flex-end", maxWidth: 340 }}>
              {WALLPAPERS.map((w) => (
                <button
                  key={w.id}
                  onClick={() => setWallpaper(w.id)}
                  title={w.label}
                  style={{
                    width: 58,
                    height: 38,
                    borderRadius: 8,
                    border: wallpaper === w.id ? `2px solid ${accent}` : "2px solid #2a3441",
                    background: w.css || "linear-gradient(135deg, #1c2530, #0a0d12)",
                    cursor: "pointer",
                    position: "relative",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {wallpaper === w.id && <Icon name="check" size={14} color="#fff" strokeWidth={3} />}
                </button>
              ))}
            </div>
          </Row>

          <Row label="Accent color" desc="Highlights, focus borders and the Start menu.">
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", justifyContent: "flex-end", maxWidth: 320 }}>
              {ACCENTS.map((a) => (
                <button
                  key={a.id}
                  onClick={() => setAccent(a.id)}
                  title={a.label}
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: "50%",
                    border: accent === a.id ? "2px solid #fff" : "2px solid #2a3441",
                    background: a.color || "linear-gradient(135deg, var(--accent), var(--accent-blue))",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {accent === a.id && <Icon name="check" size={13} color="#fff" strokeWidth={3} />}
                </button>
              ))}
            </div>
          </Row>

          <Row label="Reset desktop" desc="Restore the template wallpaper and accent.">
            <button
              onClick={resetDesktop}
              style={{
                padding: "7px 14px",
                borderRadius: "8px",
                background: "#161b22",
                border: "1px solid #2a3441",
                color: "#e6edf3",
                cursor: "pointer",
                fontWeight: 600,
                fontSize: "12.5px",
              }}
            >
              Reset
            </button>
          </Row>
        </Section>

        <Section title="Notifications" desc="Notifications are kept in the tray and persist across sessions.">
          <Row label="Notification history" desc={`${notificationCount} notification${notificationCount === 1 ? "" : "s"} stored on this device.`}>
            <button
              onClick={() => {
                clearNotifications();
                pushNotification({ kind: "info", title: "Notifications cleared", message: "Notification history was emptied." });
              }}
              disabled={notificationCount === 0}
              style={{
                padding: "7px 14px",
                borderRadius: "8px",
                background: "#161b22",
                border: "1px solid #2a3441",
                color: "#e6edf3",
                cursor: notificationCount === 0 ? "default" : "pointer",
                fontWeight: 600,
                fontSize: "12.5px",
                opacity: notificationCount === 0 ? 0.5 : 1,
              }}
            >
              Clear all
            </button>
          </Row>
        </Section>

        <Section title="Machine" desc="The snapshot cloned for this workspace.">
          <Row label="Machine template" desc="Simulated host details.">
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <span style={{ width: 28, height: 28, borderRadius: 8, background: `${machine.color}22`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Icon name="cpu" size={15} color={machine.color} />
              </span>
              <span style={{ fontWeight: 600, color: "#e6edf3" }}>{machine.name}</span>
              <span style={{ color: "#64748b" }}>{machine.hostname}</span>
            </div>
          </Row>
          <Row label="Room" desc="Currently loaded simulation.">
            <span style={{ color: "#e6edf3", fontWeight: 600 }}>{roomName}</span>
          </Row>
        </Section>

        <div
          style={{
            marginTop: "8px",
            padding: "12px 14px",
            border: "1px solid #2a3441",
            borderRadius: "10px",
            background: "#11151c",
            fontSize: "12px",
            color: "#64748b",
            lineHeight: 1.6,
          }}
        >
          This workspace is a fully simulated environment powered by the F Society engine. No virtual
          machines are running — every command, file, service, and network behaves like the real thing but
          lives entirely in simulation data.
        </div>
      </div>
    </div>
  );
}

function Section({ title, desc, children }: { title: string; desc: string; children: React.ReactNode }) {
  return (
    <div>
      <div style={{ fontWeight: 800, color: "#e6edf3", fontSize: "14px", marginBottom: "2px" }}>{title}</div>
      <div style={{ fontSize: "12px", color: "#64748b", marginBottom: "6px" }}>{desc}</div>
      {children}
    </div>
  );
}

function Row({ label, desc, children }: { label: string; desc: string; children: React.ReactNode }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "16px", padding: "12px 0", borderBottom: "1px solid #1c2530" }}>
      <div style={{ minWidth: 0 }}>
        <div style={{ fontWeight: 700, color: "#e6edf3" }}>{label}</div>
        <div style={{ color: "#64748b", fontSize: "12px" }}>{desc}</div>
      </div>
      {children}
    </div>
  );
}
