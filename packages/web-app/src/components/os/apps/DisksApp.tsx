"use client";

// ============================================================================
// CYBER ARENA OS — Disks app (Linux)
// ============================================================================

import { useMemo } from "react";
import { useEffectiveEnvironment } from "@/lib/os/store";
import { useSession } from "@/lib/os/session";
import { PanelBox, AppHeader, SectionTitle } from "./parts";
import { seededRandom } from "@/lib/os/simstate";
import type { AppProps } from "@/lib/os/apps";

export default function DisksApp(_props: AppProps) {
  const { env, accent } = useEffectiveEnvironment();
  const snapshot = useSession((s) => s.snapshot);

  const disks = useMemo(() => {
    const seed = (name: string) => seededRandom(`disk-${name}`);
    return [
      { device: "/dev/sda1", mount: "/", fs: "ext4", size: 50, used: 20 + Math.round(seed("sda1") * 18) },
      { device: "/dev/sda2", mount: "/home", fs: "ext4", size: 60, used: 10 + Math.round(seed("sda2") * 25) },
      { device: "/dev/sdb1", mount: "/mnt/data", fs: "xfs", size: 100, used: 5 + Math.round(seed("sdb1") * 10) },
    ];
  }, []);

  const totalSize = disks.reduce((a, d) => a + d.size, 0);
  const totalUsed = disks.reduce((a, d) => a + d.used, 0);

  return (
    <PanelBox accent={accent}>
      <AppHeader title={env.terminology.disks ?? "Disks"} subtitle={`${disks.length} simulated block devices · ${snapshot?.hostname ?? "target"}`} accent={accent} icon="disk" />
      <SectionTitle accent={accent}>Storage</SectionTitle>
      {disks.map((d) => (
        <div key={d.device} style={{ padding: 12, borderRadius: 12, background: "#11151c", border: "1px solid rgba(255,255,255,0.07)", marginBottom: 10 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
            <span style={{ fontWeight: 700, color: "#e6edf3", fontFamily: "'JetBrains Mono', monospace" }}>{d.device}</span>
            <span style={{ fontSize: 12, color: "#8b98a8", fontFamily: "'JetBrains Mono', monospace" }}>{d.mount} · {d.fs}</span>
          </div>
          <div style={{ height: 8, borderRadius: 4, background: "rgba(255,255,255,0.07)", overflow: "hidden", marginBottom: 6 }}>
            <div style={{ height: "100%", width: `${(d.used / d.size) * 100}%`, background: d.used / d.size > 0.8 ? "#ef4444" : accent, borderRadius: 4 }} />
          </div>
          <div style={{ fontSize: 11.5, color: "#8b98a8", fontFamily: "'JetBrains Mono', monospace" }}>{d.used} GB used of {d.size} GB</div>
        </div>
      ))}
      <div style={{ fontSize: 12, color: "#8b98a8" }}>
        Total: <strong style={{ color: "#e6edf3" }}>{totalUsed}</strong>/{totalSize} GB · simulated disk metrics, no real storage is accessed.
      </div>
    </PanelBox>
  );
}
