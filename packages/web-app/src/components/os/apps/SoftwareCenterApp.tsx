"use client";

// ============================================================================
// CYBER ARENA OS — Software Center / Package Manager
// ============================================================================
// Lists simulated applications installed on the image (from the engine
// snapshot). "Install/remove" is simulated only — a toast + local UI state.
// ============================================================================

import { useMemo, useState } from "react";
import { useEffectiveEnvironment } from "@/lib/os/store";
import { useSession } from "@/lib/os/session";
import { useNotify } from "@/lib/os/notify";
import { PanelBox, AppHeader } from "./parts";
import { OSIcon } from "@/lib/os/icons";
import { seededRandom } from "@/lib/os/simstate";
import type { AppProps } from "@/lib/os/apps";

interface Pkg {
  name: string;
  version: string;
  size: string;
  description: string;
  installed: boolean;
}

const DESCRIPTIONS: Record<string, string> = {
  bash: "GNU Bourne Again SHell",
  coreutils: "GNU core utilities",
  vim: "Vi IMproved - enhanced text editor",
  nano: "Small, friendly text editor",
  curl: "Command line tool for transferring data with URL syntax",
  wget: "GNU Wget - retrieve files from the web",
  python3: "Python 3 interpreter",
  gcc: "GNU C compiler",
  nmap: "Network exploration tool and security scanner",
  gobuster: "Directory/file & DNS busting tool",
  netcat: "TCP/IP swiss army knife",
  wireshark: "Network traffic analyzer",
  burpsuite: "Web vulnerability scanner",
  sqlmap: "Automatic SQL injection tool",
  hydra: "Online password cracking tool",
  john: "John the Ripper password cracker",
  metasploit: "Penetration testing framework",
  openssh: "OpenSSH client and server",
};

const MANUAL: Pkg[] = [
  { name: "firefox-esr", version: "115.0.2", size: "82 MB", description: "Mozilla Firefox ESR web browser", installed: true },
  { name: "git", version: "2.43.0", size: "18 MB", description: "Fast, scalable, distributed revision control system", installed: true },
  { name: "htop", version: "3.3.0", size: "1.1 MB", description: "Interactive process viewer", installed: true },
  { name: "tree", version: "2.1.0", size: "88 KB", description: "List contents of directories in a tree-like format", installed: false },
];

export default function SoftwareCenterApp(_props: AppProps) {
  const { env, accent } = useEffectiveEnvironment();
  const snapshot = useSession((s) => s.snapshot);
  const toast = useNotify((s) => s.toast);
  const [installed, setInstalled] = useState<Record<string, boolean>>({});

  const pkgs: Pkg[] = useMemo(() => {
    const fromSnapshot = (snapshot?.installedApps ?? []).map((app: string) => {
      const seed = seededRandom(app);
      const version =
        app === "bash" ? "5.2.21" : app === "curl" ? "7.88.1" : app === "nmap" ? "7.94" : `${Math.floor(seed * 90) + 1}.${Math.floor(seed * 20)}.${Math.floor(seed * 9)}`;
      return {
        name: app,
        version,
        size: `${(seed * 90 + 1).toFixed(1)} MB`,
        description: DESCRIPTIONS[app] ?? `${app} (simulated package)`,
        installed: installed[app] !== undefined ? installed[app] : true,
      };
    });
    return [...fromSnapshot, ...MANUAL.map((m) => ({ ...m, installed: installed[m.name] !== undefined ? installed[m.name] : m.installed }))];
  }, [snapshot, installed]);

  const toggle = (p: Pkg) => {
    setInstalled((prev) => ({ ...prev, [p.name]: !(prev[p.name] ?? p.installed) }));
    toast("info", p.installed ? "Removing" : "Installing", `${p.name} ${p.installed ? "removed" : "installed"} (simulated)`);
  };

  return (
    <PanelBox accent={accent}>
      <AppHeader title={env.terminology["software-center"] ?? "Software Center"} subtitle={`Simulated package catalog on ${snapshot?.hostname ?? "target"}`} accent={accent} icon="app-grid" />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 10 }}>
        {pkgs.map((p) => (
          <div key={p.name} style={{ padding: 12, borderRadius: 12, background: "#11151c", border: "1px solid rgba(255,255,255,0.07)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
              <OSIcon name="package" size={20} style={{ color: p.installed ? accent : "#3a4553" }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 700, color: "#e6edf3", fontSize: 13.5, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.name}</div>
                <div style={{ fontSize: 10.5, color: "#5a6675", fontFamily: "'JetBrains Mono', monospace" }}>v{p.version} · {p.size}</div>
              </div>
              <span
                style={{
                  fontSize: 10,
                  fontWeight: 800,
                  padding: "2px 6px",
                  borderRadius: 5,
                  color: p.installed ? "#30d158" : "#8b98a8",
                  background: p.installed ? "rgba(48,209,88,0.12)" : "rgba(255,255,255,0.05)",
                }}
              >
                {p.installed ? "installed" : "available"}
              </span>
            </div>
            <div style={{ fontSize: 11.5, color: "#8b98a8", lineHeight: 1.45, minHeight: 30 }}>{p.description}</div>
            <button
              onClick={() => toggle(p)}
              style={{
                marginTop: 8,
                width: "100%",
                padding: "6px 0",
                borderRadius: 7,
                border: p.installed ? "1px solid rgba(239,68,68,0.4)" : `1px solid ${accent}66`,
                background: p.installed ? "rgba(239,68,68,0.08)" : `${accent}18`,
                color: p.installed ? "#ef4444" : "#e6edf3",
                cursor: "pointer",
                fontSize: 12,
                fontWeight: 600,
              }}
            >
              {p.installed ? "Remove" : "Install"}
            </button>
          </div>
        ))}
      </div>
    </PanelBox>
  );
}
