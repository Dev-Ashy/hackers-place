"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Icon } from "@/components/icons";
import type { OSNotificationKind } from "@/lib/os/notifications";

interface PackageEntry {
  name: string;
  version: string;
  desc: string;
  size: string;
  section: string;
}

const CATALOG: PackageEntry[] = [
  { name: "nmap", version: "7.94", desc: "Network discovery and security auditing", size: "5.8 MB", section: "Information Gathering" },
  { name: "curl", version: "8.5.0", desc: "Transfer data with URLs", size: "1.2 MB", section: "Networking" },
  { name: "netcat-openbsd", version: "1.226", desc: "TCP/IP swiss army knife", size: "180 KB", section: "Networking" },
  { name: "gobuster", version: "3.6.0", desc: "Directory and file brute forcer", size: "6.4 MB", section: "Information Gathering" },
  { name: "sqlmap", version: "1.8.0", desc: "Automatic SQL injection tool", size: "3.1 MB", section: "Web Applications" },
  { name: "hydra", version: "9.5", desc: "Parallelized login cracker", size: "2.6 MB", section: "Password Attacks" },
  { name: "john", version: "1.9.0", desc: "Password cracking tool", size: "9.8 MB", section: "Password Attacks" },
  { name: "metasploit-framework", version: "6.4", desc: "Exploitation framework", size: "412 MB", section: "Exploitation Tools" },
  { name: "python3", version: "3.11.9", desc: "Interactive high-level language", size: "18.2 MB", section: "Development" },
  { name: "vim", version: "9.1", desc: "Text editor", size: "4.7 MB", section: "Editors" },
  { name: "tmux", version: "3.4", desc: "Terminal multiplexer", size: "890 KB", section: "Terminals" },
  { name: "jq", version: "1.7.1", desc: "Command-line JSON processor", size: "320 KB", section: "Utilities" },
];

interface SoftwareAppProps {
  slug: string;
  pushNotification: (n: { kind: OSNotificationKind; title: string; message: string }) => void;
}

export default function SoftwareApp({ slug, pushNotification }: SoftwareAppProps) {
  const [installed, setInstalled] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [section, setSection] = useState("all");
  const [tab, setTab] = useState<"installed" | "available" | "all">("installed");
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    fetch(`/api/rooms/${slug}/filesystem`)
      .then((r) => r.json())
      .then((d) => {
        if (alive) setInstalled(Array.isArray(d?.machine?.installedApps) ? d.machine.installedApps : []);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [slug]);

  const toggle = useCallback(
    (pkg: PackageEntry) => {
      const on = installed.includes(pkg.name);
      setBusy(pkg.name);
      setTimeout(() => {
        setBusy(null);
        setInstalled((prev) => (on ? prev.filter((p) => p !== pkg.name) : [...prev, pkg.name]));
        pushNotification({
          kind: "success",
          title: on ? "Package removed" : "Package installed",
          message: `${pkg.name} ${on ? "was removed from" : "was installed on"} the target machine (simulated).`,
        });
      }, 450);
    },
    [installed, pushNotification]
  );

  const sections = useMemo(() => ["all", ...Array.from(new Set(CATALOG.map((p) => p.section)))], []);

  const shown = CATALOG.filter((p) => p.name.toLowerCase().includes(query.toLowerCase()))
    .filter((p) => section === "all" || p.section === section)
    .filter((p) => (tab === "installed" ? installed.includes(p.name) : tab === "available" ? !installed.includes(p.name) : true));

  const installedCount = CATALOG.filter((p) => installed.includes(p.name)).length;

  return (
    <div style={{ flex: 1, minHeight: 0, overflow: "auto", background: "#0d1117", color: "#d4dce6", fontSize: "13px", padding: "18px 20px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "6px" }}>
        <h2 style={{ fontSize: "17px", fontWeight: 800, color: "#e6edf3" }}>Software Center</h2>
        <span style={{ fontSize: "11.5px", color: "#64748b" }}>{installedCount} of {CATALOG.length} packages installed</span>
      </div>
      <div style={{ fontSize: "12px", color: "#64748b", marginBottom: "16px" }}>
        Install or remove packages on the simulated target machine. Changes update the OS package store.
      </div>

      {/* Tabs + search */}
      <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px", flexWrap: "wrap" }}>
        <div style={{ display: "flex", gap: "4px", border: "1px solid #2a3441", borderRadius: "9px", padding: "3px", background: "#11151c" }}>
          {(["installed", "available", "all"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              style={{
                padding: "5px 12px",
                borderRadius: "7px",
                border: "none",
                background: tab === t ? "#1c2530" : "transparent",
                color: tab === t ? "#e6edf3" : "#64748b",
                fontSize: "12px",
                fontWeight: 700,
                cursor: "pointer",
                textTransform: "uppercase",
              }}
            >
              {t}
            </button>
          ))}
        </div>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search packages…"
          spellCheck={false}
          style={{
            flex: 1,
            minWidth: 140,
            maxWidth: 220,
            background: "#161b22",
            border: "1px solid #2a3441",
            borderRadius: "8px",
            padding: "6px 10px",
            color: "#e6edf3",
            fontSize: "12.5px",
            outline: "none",
          }}
        />
        <select
          value={section}
          onChange={(e) => setSection(e.target.value)}
          style={{
            background: "#161b22",
            border: "1px solid #2a3441",
            borderRadius: "8px",
            padding: "6px 8px",
            color: "#d4dce6",
            fontSize: "12px",
            outline: "none",
          }}
        >
          {sections.map((s) => (
            <option key={s} value={s}>{s === "all" ? "All sections" : s}</option>
          ))}
        </select>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
        {shown.map((pkg) => {
          const on = installed.includes(pkg.name);
          return (
            <div
              key={pkg.name}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                padding: "11px 14px",
                border: "1px solid #1c2530",
                borderRadius: "10px",
                background: "#11151c",
              }}
            >
              <span style={{ width: 34, height: 34, borderRadius: 9, background: `${on ? "#22c55e" : "#1c2530"}22`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <Icon name="tools" size={16} color={on ? "#22c55e" : "#64748b"} />
              </span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <span className="mono" style={{ fontWeight: 700, color: "#e6edf3" }}>{pkg.name}</span>
                  <span className="mono" style={{ fontSize: "11px", color: "#64748b" }}>{pkg.version}</span>
                  {on && <span style={{ fontSize: "10px", fontWeight: 800, textTransform: "uppercase", color: "#22c55e", background: "#22c55e1a", padding: "1px 7px", borderRadius: 999 }}>Installed</span>}
                </div>
                <div style={{ fontSize: "12px", color: "#9aa7b4", marginTop: 2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{pkg.desc}</div>
                <div style={{ fontSize: "10.5px", color: "#4a5666", marginTop: 2 }}>{pkg.section} · {pkg.size}</div>
              </div>
              <button
                onClick={() => toggle(pkg)}
                disabled={busy === pkg.name}
                style={{
                  flexShrink: 0,
                  padding: "6px 14px",
                  borderRadius: "8px",
                  border: on ? "1px solid #ef444466" : "1px solid #22c55e55",
                  background: on ? "#ef444415" : "#22c55e15",
                  color: on ? "#ef4444" : "#22c55e",
                  fontWeight: 700,
                  fontSize: "12px",
                  cursor: "pointer",
                }}
              >
                {busy === pkg.name ? "…" : on ? "Remove" : "Install"}
              </button>
            </div>
          );
        })}
        {shown.length === 0 && (
          <div style={{ padding: "22px", textAlign: "center", color: "#64748b" }}>No packages match this view.</div>
        )}
      </div>
    </div>
  );
}
