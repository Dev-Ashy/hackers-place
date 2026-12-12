"use client";

// ============================================================================
// CYBER ARENA OS — Registry Editor (Windows)
// ============================================================================
// A visually authentic simulated registry hive. Browsing only — everything is
// static simulation data, safe to explore.
// ============================================================================

import { useMemo, useState } from "react";
import { useEffectiveEnvironment } from "@/lib/os/store";
import { PanelBox, AppHeader } from "./parts";
import { OSIcon } from "@/lib/os/icons";
import type { AppProps } from "@/lib/os/apps";

interface RegKey {
  name: string;
  children?: RegKey[];
  values?: { name: string; type: string; data: string }[];
}

const REGISTRY: RegKey[] = [
  {
    name: "HKEY_LOCAL_MACHINE",
    children: [
      {
        name: "SOFTWARE",
        children: [
          {
            name: "Microsoft",
            children: [
              { name: "Windows NT", children: [{ name: "CurrentVersion", values: [
                { name: "ProductName", type: "REG_SZ", data: "Microsoft Windows 10 Pro" },
                { name: "CurrentBuild", type: "REG_SZ", data: "19045" },
                { name: "ReleaseId", type: "REG_SZ", data: "2009" },
              ]}]},
              { name: "Windows Defender", values: [{ name: "DisableAntiSpyware", type: "REG_DWORD", data: "0x00000000 (0)" }] },
            ],
          },
          { name: "Classes", children: [{ name: ".txt", values: [{ name: "(Default)", type: "REG_SZ", data: "txtfile" }] }] },
        ],
      },
      {
        name: "SYSTEM",
        children: [{ name: "CurrentControlSet", children: [{ name: "Services", children: [
          { name: "Tcpip", values: [{ name: "EnableDHCP", type: "REG_DWORD", data: "0x00000001 (1)" }] },
          { name: "RemoteRegistry" },
        ]}]}],
      },
    ],
  },
  {
    name: "HKEY_CURRENT_USER",
    children: [
      {
        name: "Software",
        children: [
          { name: "Microsoft", children: [{ name: "Windows", children: [{ name: "CurrentVersion", children: [{ name: "Explorer", values: [
            { name: "ShellState", type: "REG_BINARY", data: "24 00 00 00 3f 00 00 00" },
          ]}]}]}] },
        ],
      },
      { name: "Environment", values: [{ name: "Path", type: "REG_EXPAND_SZ", data: "C:\\Windows\\system32;C:\\Windows" }] },
      { name: "Control Panel", children: [{ name: "Desktop", values: [{ name: "Wallpaper", type: "REG_SZ", data: "C:\\Windows\\Web\\Wallpaper\\Wallpaper.jpg" }] }] },
    ],
  },
];

export default function RegistryApp(_props: AppProps) {
  const { env, accent } = useEffectiveEnvironment();
  const [selected, setSelected] = useState<string>("HKEY_LOCAL_MACHINE");

  const values = useMemo(() => {
    const parts = selected.split("\\");
    let cur: RegKey[] = REGISTRY;
    let node: RegKey | undefined;
    for (const p of parts) {
      node = cur.find((k) => k.name === p);
      if (!node) return [];
      cur = node.children ?? [];
    }
    return node?.values ?? [];
  }, [selected]);

  const renderTree = (keys: RegKey[], depth: number): React.ReactNode => {
    return keys.map((k) => (
      <div key={`${depth}-${k.name}`}>
        <div
          onClick={() => setSelected(k.name)}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            padding: "3px 8px",
            paddingLeft: 8 + depth * 14,
            cursor: "pointer",
            fontSize: 12.5,
            color: selected === k.name ? "#e6edf3" : "#c9d2dc",
            background: selected === k.name ? `${accent}1f` : "transparent",
            borderRadius: 5,
            whiteSpace: "nowrap",
          }}
        >
          <OSIcon name="folder" size={12} style={{ color: "#f5c518" }} />
          {k.name}
        </div>
        {k.children && renderTree(k.children, depth + 1)}
      </div>
    ));
  };

  return (
    <PanelBox accent={accent} style={{ padding: 0 }}>
      <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 12px", borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
          <OSIcon name="registry" size={14} style={{ color: accent }} />
          <span style={{ fontWeight: 700, color: "#e6edf3" }}>Registry Editor — {env.fullName}</span>
        </div>
        <div style={{ display: "flex", flex: 1, minHeight: 0 }}>
          <div style={{ width: "48%", minWidth: 200, overflow: "auto", borderRight: "1px solid rgba(255,255,255,0.07)", padding: "6px 4px" }}>
            {renderTree(REGISTRY, 0)}
          </div>
          <div style={{ flex: 1, overflow: "auto", padding: 10 }}>
            <div style={{ fontSize: 12, color: "#8b98a8", fontFamily: "'JetBrains Mono', monospace", marginBottom: 8 }}>
              Computer\HKEY_{selected.replace("HKEY_", "")}
            </div>
            <div style={{ display: "flex", padding: "6px 8px", fontSize: 11, fontWeight: 700, color: "#8b98a8", borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
              <span style={{ flex: 1 }}>Name</span>
              <span style={{ width: 110 }}>Type</span>
              <span style={{ width: 220 }}>Data</span>
            </div>
            {values.map((v) => (
              <div key={v.name} style={{ display: "flex", padding: "6px 8px", fontSize: 12, borderBottom: "1px solid rgba(255,255,255,0.04)", color: "#c9d2dc", fontFamily: "'JetBrains Mono', monospace" }}>
                <span style={{ flex: 1 }}>{v.name}</span>
                <span style={{ width: 110, color: "#8b98a8" }}>{v.type}</span>
                <span style={{ width: 220, color: accent, wordBreak: "break-all" }}>{v.data}</span>
              </div>
            ))}
            {values.length === 0 && <div style={{ padding: 12, color: "#3a4553", fontSize: 12 }}>// (Default) key selected — no values</div>}
          </div>
        </div>
      </div>
    </PanelBox>
  );
}
