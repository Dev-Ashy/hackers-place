"use client";

// ============================================================================
// CYBER ARENA OS — Control Panel (Windows)
// ============================================================================

import { useEffectiveEnvironment } from "@/lib/os/store";
import { useSession } from "@/lib/os/session";
import { PanelBox, AppHeader, SectionTitle } from "./parts";
import { OSIcon } from "@/lib/os/icons";
import type { AppProps } from "@/lib/os/apps";

const PANELS = [
  { icon: "hardware", name: "System", desc: "View basic information about your computer" },
  { icon: "network", name: "Network and Internet", desc: "View network status and change settings" },
  { icon: "user", name: "User Accounts", desc: "Manage accounts on this computer" },
  { icon: "shield", name: "Security", desc: "Review security status" },
  { icon: "clock", name: "Clock and Region", desc: "Change date, time, or number formats" },
  { icon: "power", name: "Power Options", desc: "Change energy-saving settings" },
  { icon: "computer", name: "Programs and Features", desc: "Uninstall or change a program" },
  { icon: "settings", name: "Devices and Printers", desc: "View and manage devices" },
];

export default function ControlPanelApp(_props: AppProps) {
  const { env, accent } = useEffectiveEnvironment();
  const primaryIp = useSession((s) => s.snapshot?.primaryIp);
  return (
    <PanelBox accent={accent}>
      <AppHeader title={env.terminology["control-panel"] ?? "Control Panel"} subtitle="Adjust your computer's settings (simulated)" accent={accent} icon="settings" />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 10 }}>
        {PANELS.map((p) => (
          <div key={p.name} style={{ display: "flex", gap: 10, padding: 12, borderRadius: 10, background: "#11151c", border: "1px solid rgba(255,255,255,0.07)", cursor: "pointer" }}>
            <OSIcon name={p.icon as any} size={20} style={{ color: accent }} />
            <div>
              <div style={{ fontWeight: 700, color: "#e6edf3", fontSize: 13 }}>{p.name}</div>
              <div style={{ fontSize: 11, color: "#8b98a8", marginTop: 2 }}>{p.desc}</div>
            </div>
          </div>
        ))}
      </div>
      <SectionTitle accent={accent}>Network connections</SectionTitle>
      <div style={{ fontSize: 12, color: "#8b98a8" }}>
        Ethernet — enabled · IPv4: {primaryIp ?? "10.10.20.20"}
      </div>
    </PanelBox>
  );
}
