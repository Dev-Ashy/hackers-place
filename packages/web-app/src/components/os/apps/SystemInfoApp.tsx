"use client";

// ============================================================================
// CYBER ARENA OS — System Info app (environment-accurate)
// ============================================================================
// Reports the OS identity of the selected environment: distribution, kernel,
// desktop environment, shell and hardware. The values are deterministic and
// match the simulated machine the learner is inside — no generic placeholder.
// ============================================================================

import { useEffectiveEnvironment } from "@/lib/os/store";
import { useSession } from "@/lib/os/session";
import { OSIcon } from "@/lib/os/icons";
import type { AppProps } from "@/lib/os/apps";
import type { EnvironmentId } from "@/lib/os/types";

interface EnvIdentity {
  os: string;
  kernel: string;
  desktop: string;
  shell: string;
  build: string;
}

const ENV_IDENTITY: Record<EnvironmentId, EnvIdentity> = {
  windows: {
    os: "Microsoft Windows 11 Pro",
    kernel: "10.0.26100",
    desktop: "Windows Shell (explorer.exe)",
    shell: "PowerShell 7 / Command Prompt",
    build: "26100.3037",
  },
  ubuntu: {
    os: "Ubuntu 24.04 LTS (Noble Numbat)",
    kernel: "6.8.0-58-generic",
    desktop: "GNOME Shell 46",
    shell: "bash",
    build: "24.04",
  },
  debian: {
    os: "Debian GNU/Linux 12 (Bookworm)",
    kernel: "6.1.0-28-amd64",
    desktop: "GNOME Shell 43",
    shell: "bash",
    build: "12",
  },
  kali: {
    os: "Kali GNU/Linux 2026.1",
    kernel: "6.9.0-kali3-amd64",
    desktop: "GNOME Shell (Xfce fallback)",
    shell: "bash",
    build: "2026.1",
  },
  parrot: {
    os: "Parrot OS Security (6.1 LTS)",
    kernel: "6.6.0-parrot-amd64",
    desktop: "MATE Desktop",
    shell: "bash",
    build: "6.1",
  },
  arch: {
    os: "Arch Linux (rolling)",
    kernel: "6.10.0-arch1-1",
    desktop: "Hyprland (Wayland)",
    shell: "zsh",
    build: "rolling",
  },
};

export default function SystemInfoApp(_props: AppProps) {
  const { env, accent } = useEffectiveEnvironment();
  const roomInfo = useSession((s) => s.roomInfo);
  const sessionId = useSession((s) => s.sessionId);
  const connected = useSession((s) => s.connected);
  const snapshot = useSession((s) => s.snapshot);
  const identity = ENV_IDENTITY[env.id];

  const host = snapshot?.hostname || roomInfo?.machine?.hostname || env.fullName.toLowerCase().replace(/\s+/g, "-") || "target";
  const ip = snapshot?.primaryIp || "10.10.20.15";
  const primaryIface = (snapshot?.interfaces ?? []).find((i: any) => i.ip === ip) ?? (snapshot?.interfaces ?? [])[0];
  const gateway = primaryIface?.gateway || "10.10.20.1";
  const osIcon =
    env.id === "windows" ? "brand-windows" : env.id === "kali" ? "brand-kali" : env.id === "debian" ? "brand-debian" : env.id === "parrot" ? "brand-parrot" : env.id === "arch" ? "brand-arch" : "brand-ubuntu";

  const rows: { label: string; value: string; icon: any }[] = [
    { label: "Hostname", value: host, icon: "hardware" },
    { label: "User", value: snapshot?.currentUser ?? "student", icon: "user" },
    { label: "Operating system", value: identity.os, icon: osIcon },
    { label: "Kernel", value: identity.kernel, icon: "chip" },
    { label: "Desktop environment", value: identity.desktop, icon: "app-grid" },
    { label: "Default shell", value: identity.shell, icon: "terminal" },
    { label: "IP address", value: `${ip}/24`, icon: "network" },
    { label: "Gateway", value: gateway, icon: "network" },
    { label: "DNS", value: "10.10.20.10", icon: "search" },
    { label: "Build", value: identity.build, icon: "about" },
    { label: "Session", value: sessionId ? sessionId.slice(0, 18) + "…" : "none", icon: "key" },
    { label: "Engine", value: connected ? "connected" : "idle", icon: "shield" },
  ];

  return (
    <div style={{ flex: 1, minHeight: 0, overflow: "auto", padding: 18, background: "#0d1117", fontFamily: env.theme.font }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 18 }}>
        <div style={{ width: 44, height: 44, borderRadius: 12, background: `${accent}1a`, border: `1px solid ${accent}44`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <OSIcon name="system-info" size={22} style={{ color: accent }} />
        </div>
        <div>
          <div style={{ fontSize: 16, fontWeight: 800, color: "#e6edf3" }}>System Information</div>
          <div style={{ fontSize: 11.5, color: "#7a8794" }}>{identity.os}</div>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
        {rows.map((r) => (
          <div
            key={r.label}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: "9px 12px",
              borderRadius: 8,
              background: "rgba(255,255,255,0.02)",
              borderBottom: "1px solid rgba(255,255,255,0.05)",
            }}
          >
            <OSIcon name={r.icon} size={15} style={{ color: "#64748b" }} />
            <span style={{ width: 150, fontSize: 12, color: "#7a8794", fontWeight: 600 }}>{r.label}</span>
            <span style={{ fontSize: 12.5, color: "#dbe4ee", fontFamily: env.theme.monoFont, wordBreak: "break-all" }}>{r.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
