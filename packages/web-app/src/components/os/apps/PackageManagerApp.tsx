"use client";

// ============================================================================
// CYBER ARENA OS — Package Manager (apt/pacman-style)
// ============================================================================

import { useState } from "react";
import { useEffectiveEnvironment } from "@/lib/os/store";
import { useSession } from "@/lib/os/session";
import { useNotify } from "@/lib/os/notify";
import { PanelBox, AppHeader, StatusDot } from "./parts";
import { OSIcon } from "@/lib/os/icons";
import type { AppProps } from "@/lib/os/apps";

export default function PackageManagerApp(_props: AppProps) {
  const { env, accent } = useEffectiveEnvironment();
  const snapshot = useSession((s) => s.snapshot);
  const toast = useNotify((s) => s.toast);
  const [log, setLog] = useState<string[]>([`Reading package lists... Done`, `${snapshot?.installedApps?.length ?? 0} packages can be upgraded.`]);

  const run = (label: string, out: string) => {
    toast("info", "Package manager", label);
    setLog((l) => [...l, `$ ${label}`, out]);
  };

  return (
    <PanelBox accent={accent}>
      <AppHeader
        title={env.terminology["package-manager"] ?? "Package Manager"}
        subtitle={env.id === "arch" ? "pacman (simulated)" : "apt (simulated)"}
        accent={accent}
        icon="package"
      />
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
        <Action onClick={() => run("apt update", "Hit:1 http://deb.debian.org bookworm InRelease\nReading package lists... Done")}>Update</Action>
        <Action onClick={() => run("apt upgrade -y", "Upgrading 2 packages...\nSetting up libc6 (2.36-9+deb12u7)...")}>Upgrade</Action>
        <Action onClick={() => run("apt autoremove", "0 upgraded, 0 newly installed, 2 to remove")}>Clean</Action>
        {env.id === "arch" && <Action onClick={() => run("pacman -Syu", ":: Synchronizing package databases...\nwarning: netcat is up to date")}>Sync</Action>}
      </div>

      <div style={{ overflow: "auto", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 10 }}>
        <div style={{ display: "flex", padding: "8px 12px", fontSize: 11, fontWeight: 700, color: "#8b98a8", borderBottom: "1px solid rgba(255,255,255,0.07)", background: "rgba(255,255,255,0.02)" }}>
          <span style={{ width: 90 }}>Package</span>
          <span style={{ flex: 1 }}>Version</span>
          <span style={{ width: 90 }}>Size</span>
          <span style={{ width: 90 }}>Status</span>
        </div>
        {(snapshot?.installedApps ?? []).slice(0, 40).map((app: string, i: number) => (
          <div key={app} style={{ display: "flex", padding: "7px 12px", fontSize: 12.5, fontFamily: "'JetBrains Mono', monospace", borderBottom: "1px solid rgba(255,255,255,0.04)", color: "#c9d2dc" }}>
            <span style={{ width: 90, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{app}</span>
            <span style={{ flex: 1, color: "#8b98a8" }}>{`${(i * 3) % 9}.${(i * 7) % 31}`}</span>
            <span style={{ width: 90, color: "#8b98a8" }}>{(i * 4.2 + 1).toFixed(1)} MB</span>
            <span style={{ width: 90 }}>
              <StatusDot on color="#30d158" /> <span style={{ color: "#30d158" }}>install</span>
            </span>
          </div>
        ))}
      </div>

      <div style={{ marginTop: 10, padding: 10, borderRadius: 8, background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", fontFamily: "'JetBrains Mono', monospace", fontSize: 11.5, color: "#5a6675", whiteSpace: "pre-wrap", maxHeight: 150, overflow: "auto" }}>
        {log.join("\n")}
      </div>
    </PanelBox>
  );
}

function Action({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: "6px 12px",
        borderRadius: 8,
        background: "rgba(255,255,255,0.05)",
        border: "1px solid rgba(255,255,255,0.12)",
        color: "#e6edf3",
        fontSize: 12,
        fontWeight: 600,
        cursor: "pointer",
      }}
    >
      {children}
    </button>
  );
}
