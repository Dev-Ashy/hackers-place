"use client";

// ============================================================================
// CYBER ARENA OS — Device Manager (Windows)
// ============================================================================

import { useEffectiveEnvironment } from "@/lib/os/store";
import { useSession } from "@/lib/os/session";
import { PanelBox, AppHeader, StatusDot } from "./parts";
import { OSIcon } from "@/lib/os/icons";
import type { AppProps } from "@/lib/os/apps";

const DEVICES = [
  { icon: "chip", name: "Processor", detail: "Intel(R) Core(TM) i5-11400 @ 2.60GHz" },
  { icon: "hardware", name: "System devices", detail: "ACPI · PCI Express root" },
  { icon: "disk", name: "Disk drives", detail: "NVMe SSD 512GB" },
  { icon: "network", name: "Network adapters", detail: "Ethernet 10/100/1000" },
  { icon: "globe", name: "Display adapters", detail: "Microsoft Basic Display (simulated)" },
  { icon: "battery", name: "Batteries", detail: "Microsoft ACPI-Compliant Control Method Battery" },
  { icon: "user", name: "Human Interface Devices", detail: "Keyboard · HID-compliant mouse" },
];

export default function DeviceManagerApp(_props: AppProps) {
  const { env, accent } = useEffectiveEnvironment();
  const snapshot = useSession((s) => s.snapshot);
  return (
    <PanelBox accent={accent}>
      <AppHeader title={env.terminology["device-manager"] ?? "Device Manager"} subtitle={`Devices on ${snapshot?.hostname ?? "this computer"}`} accent={accent} icon="device" />
      {DEVICES.map((d) => (
        <div key={d.name} style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 12px", borderRadius: 8, background: "#11151c", border: "1px solid rgba(255,255,255,0.07)", marginBottom: 6 }}>
          <StatusDot on color="#30d158" />
          <OSIcon name={d.icon as any} size={16} style={{ color: accent }} />
          <div>
            <div style={{ fontWeight: 700, color: "#e6edf3", fontSize: 13 }}>{d.name}</div>
            <div style={{ fontSize: 11, color: "#8b98a8" }}>{d.detail}</div>
          </div>
          <span style={{ marginLeft: "auto", fontSize: 11, color: "#30d158" }}>Working properly</span>
        </div>
      ))}
    </PanelBox>
  );
}
