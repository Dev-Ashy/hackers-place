"use client";

// ============================================================================
// CYBER ARENA — Free Play machine launcher (/workspace)
// ============================================================================
// Pick one of the six simulated desktop machines and boot it. Every machine
// is fully simulated and isolated — nothing here can touch the real host.

import { useRouter } from "next/navigation";
import { ENVIRONMENT_LIST, type EnvironmentDef } from "@/lib/os/environments";
import { Icon, type IconName } from "@/components/icons";

const TOOL_LABELS: Record<string, string[]> = {
  windows: ["cmd", "powershell", "explorer", "notepad", "regedit"],
  ubuntu: ["bash", "vim", "curl", "wget", "python3", "gcc"],
  debian: ["bash", "nano", "curl", "wget", "python3"],
  kali: ["nmap", "gobuster", "netcat", "sqlmap", "hydra", "john"],
  parrot: ["nmap", "gobuster", "wireshark", "sqlmap"],
  arch: ["bash", "vim", "curl", "hyprland"],
};

const MACHINE_ICONS: Record<string, IconName> = {
  windows: "notepad",
  ubuntu: "terminal",
  debian: "terminal",
  kali: "tools",
  parrot: "shield",
  arch: "cpu",
};

const CATEGORY_COLORS: Record<string, string> = {
  windows: "#0ea5e9",
  linux: "#8b5cf6",
};

export default function WorkspaceLauncher() {
  const router = useRouter();

  return (
    <div style={{ maxWidth: 1120, margin: "0 auto", padding: "40px 24px 64px" }}>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <p className="mono-caps" style={{ color: "var(--secondary)", marginBottom: 6 }}>
          FREE PLAY · FULLY SIMULATED
        </p>
        <h1 style={{ fontSize: 32, fontWeight: 800, letterSpacing: "-0.5px" }}>
          Choose Your Machine
        </h1>
        <p style={{ color: "var(--text-secondary)", fontSize: 14, marginTop: 6, maxWidth: 720 }}>
          Boot a realistic attack workstation and explore freely — there are no objectives, no
          scoring, and no limits. Everything you do happens inside an isolated simulation on{" "}
          <span className="mono" style={{ color: "var(--primary)" }}>cyberlab</span> (user{" "}
          <span className="mono" style={{ color: "var(--primary)" }}>student</span>).
        </p>
      </div>

      {/* Safety notice */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 14,
          background: "rgba(196,30,58,0.06)",
          border: "1px solid rgba(255,0,60,0.26)",
          borderRadius: "var(--radius-md)",
          padding: "14px 18px",
          marginBottom: 28,
          flexWrap: "wrap",
        }}
      >
        <span
          style={{
            width: 34,
            height: 34,
            borderRadius: 9,
            background: "rgba(196,30,58,0.14)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "var(--primary)",
            flexShrink: 0,
          }}
        >
          <Icon name="shield" size={17} />
        </span>
        <p style={{ fontSize: 13, color: "var(--text-secondary)", flex: 1, minWidth: 240 }}>
          <span style={{ color: "var(--text-primary)", fontWeight: 700 }}>100% sandboxed.</span>{" "}
          You are running in a virtual machine simulated in your browser. Reset it any time from
          the desktop — your real computer is never touched.
        </p>
      </div>

      {/* Machine grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
          gap: 18,
        }}
      >
        {ENVIRONMENT_LIST.map((env) => {
          const color = CATEGORY_COLORS[env.category] ?? "#8b5cf6";
          const tools = TOOL_LABELS[env.id] ?? [];
          return (
            <MachineCard
              key={env.id}
              env={env}
              color={color}
              icon={MACHINE_ICONS[env.id] ?? "terminal"}
              tools={tools}
              onStart={() => router.push(`/workspace/${env.id}`)}
            />
          );
        })}
      </div>
    </div>
  );
}

function MachineCard({
  env,
  color,
  icon,
  tools,
  onStart,
}: {
  env: EnvironmentDef;
  color: string;
  icon: IconName;
  tools: string[];
  onStart: () => void;
}) {
  return (
    <div
      className="glass-panel"
      style={{
        borderRadius: "var(--radius-lg)",
        overflow: "hidden",
        borderTop: `2px solid ${color}`,
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div style={{ padding: 20, display: "flex", alignItems: "center", gap: 16 }}>
        <div
          style={{
            width: 52,
            height: 52,
            borderRadius: 13,
            background: `color-mix(in srgb, ${color} 14%, transparent)`,
            border: `1px solid color-mix(in srgb, ${color} 30%, transparent)`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <Icon name={icon} size={25} color={color} />
        </div>
        <div style={{ minWidth: 0 }}>
          <div className="mono-caps" style={{ fontSize: 10, color, marginBottom: 2 }}>
            {env.category.toUpperCase()}
          </div>
          <h3 style={{ fontSize: 18, fontWeight: 800 }}>{env.name}</h3>
          <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 1 }}>
            {env.tagline}
          </div>
        </div>
      </div>

      <div style={{ padding: "0 20px 16px", flex: 1 }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 4 }}>
          {tools.slice(0, 6).map((t) => (
            <span
              key={t}
              className="mono-caps"
              style={{
                fontSize: 10,
                color: "var(--text-secondary)",
                background: "var(--bg-inset)",
                border: "1px solid var(--border)",
                borderRadius: 6,
                padding: "2px 8px",
              }}
            >
              {t}
            </span>
          ))}
        </div>
      </div>

      <div style={{ padding: "0 20px 20px" }}>
        <button
          onClick={onStart}
          style={{
            width: "100%",
            padding: "11px 0",
            borderRadius: "var(--radius-md)",
            background: color,
            border: "none",
            color: "#061000",
            fontWeight: 700,
            fontSize: 14,
            fontFamily: "var(--font-mono)",
            letterSpacing: "0.05em",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            boxShadow: `0 0 20px color-mix(in srgb, ${color} 35%, transparent)`,
          }}
        >
          <Icon name="play" size={15} color="#061000" />
          BOOT {env.name.toUpperCase()}
        </button>
      </div>
    </div>
  );
}
