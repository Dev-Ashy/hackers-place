"use client";

// ============================================================================
// CYBER ARENA OS — System Monitor
// ============================================================================
// Deterministic simulated metrics (CPU, memory, disk, network) plus a live
// process table. Everything derives from engine snapshot + seeded oscillators —
// real host CPU/RAM are never read.
// ============================================================================

import { useEffect, useMemo, useState } from "react";
import { useEffectiveEnvironment } from "@/lib/os/store";
import { useSession } from "@/lib/os/session";
import { useWindowManager } from "@/lib/os/wm";
import { computeMetrics, formatUptime, seededRandom } from "@/lib/os/simstate";
import { PanelBox, AppHeader } from "./parts";
import type { AppProps } from "@/lib/os/apps";

export default function SystemMonitorApp(_props: AppProps) {
  const { env, accent } = useEffectiveEnvironment();
  const snapshot = useSession((s) => s.snapshot);
  const commandLog = useSession((s) => s.commandLog);
  const windowCount = useWindowManager((s) => Object.keys(s.windows).length);

  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const iv = setInterval(() => setNow(Date.now()), 2000);
    return () => clearInterval(iv);
  }, []);

  const startedAt = useMemo(() => {
    const s = session0();
    return s?.startedAt ?? 0;
  }, [commandLog.length]);

  const metrics = useMemo(
    () =>
      computeMetrics(snapshot, {
        windowCount,
        commandCount: commandLog.length,
        uptimeSeconds: startedAt ? Math.floor((now - startedAt) / 1000) : 0,
      }),
    [snapshot, windowCount, commandLog.length, startedAt, now]
  );

  const processes = useMemo(() => {
    const base = [
      { pid: 1, name: env.category === "windows" ? "system" : "init", user: "root", cpu: 0.2, mem: 0.5 },
      { pid: 2, name: env.category === "windows" ? "svchost.exe" : "kthreadd", user: "root", cpu: 0.3, mem: 1.1 },
    ];
    const fromSnapshot = (snapshot?.processes ?? []).map((p: any, i: number) => ({
      pid: p.pid ?? 1000 + i,
      name: p.name,
      user: p.user ?? "root",
      cpu: Math.round(seededRandom(`pc-${p.name}`) * 8 * 10) / 10,
      mem: Math.round(seededRandom(`pm-${p.name}`) * 5 * 10) / 10,
    }));
    return [...base, ...fromSnapshot].slice(0, 12);
  }, [snapshot, env]);

  const gauges = [
    { label: "CPU", value: metrics.cpu, color: "#4cc2ff" },
    { label: "Memory", value: metrics.memory, color: "#a855f7" },
    { label: "Network", value: metrics.network, color: "#30d158" },
    { label: "Disk", value: metrics.disk, color: "#f5c518" },
  ];

  return (
    <PanelBox accent={accent}>
      <AppHeader
        title={env.terminology["system-monitor"] ?? "System Monitor"}
        subtitle={`${snapshot?.hostname ?? "target"} · simulated hardware · uptime ${formatUptime(metrics.uptimeSeconds)}`}
        accent={accent}
        icon="system-monitor"
      />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 12, marginBottom: 18 }}>
        {gauges.map((g) => (
          <div key={g.label} style={{ padding: 14, borderRadius: 12, background: "#11151c", border: "1px solid rgba(255,255,255,0.07)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
              <span style={{ fontSize: 11.5, color: "#9aa7b4", fontWeight: 600 }}>{g.label}</span>
              <span style={{ fontSize: 15, fontWeight: 800, color: g.color }}>{g.value}%</span>
            </div>
            <div style={{ height: 6, borderRadius: 3, background: "rgba(255,255,255,0.07)", overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${g.value}%`, background: g.color, borderRadius: 3, transition: "width .6s", boxShadow: `0 0 8px ${g.color}66` }} />
            </div>
          </div>
        ))}
      </div>

      <div style={{ fontSize: 11, fontWeight: 700, color: "#8b98a8", textTransform: "uppercase", letterSpacing: ".06em", marginBottom: 6 }}>Processes ({processes.length})</div>
      <div style={{ overflow: "auto", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 10 }}>
        <div style={{ display: "flex", padding: "7px 12px", fontSize: 11, fontWeight: 700, color: "#8b98a8", borderBottom: "1px solid rgba(255,255,255,0.07)", background: "rgba(255,255,255,0.02)" }}>
          <span style={{ width: 52 }}>PID</span>
          <span style={{ flex: 1 }}>Name</span>
          <span style={{ width: 60 }}>User</span>
          <span style={{ width: 52, textAlign: "right" }}>CPU%</span>
          <span style={{ width: 52, textAlign: "right" }}>MEM%</span>
        </div>
        {processes.map((p) => (
          <div key={p.pid} style={{ display: "flex", padding: "6px 12px", fontSize: 12, fontFamily: "'JetBrains Mono', monospace", borderBottom: "1px solid rgba(255,255,255,0.04)", color: "#c9d2dc" }}>
            <span style={{ width: 52, color: accent }}>{p.pid}</span>
            <span style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.name}</span>
            <span style={{ width: 60, color: "#8b98a8" }}>{p.user}</span>
            <span style={{ width: 52, textAlign: "right", color: p.cpu > 4 ? "#f5c518" : "#8b98a8" }}>{p.cpu.toFixed(1)}</span>
            <span style={{ width: 52, textAlign: "right", color: "#8b98a8" }}>{p.mem.toFixed(1)}</span>
          </div>
        ))}
      </div>

      <div style={{ marginTop: 12, fontSize: 11, color: "#3a4553", lineHeight: 1.6 }}>
        Metrics are simulated from the current session. RAM: 4 GiB · vCPU: 2 · no real processes are running.
      </div>
    </PanelBox>
  );
}

function session0() {
  // Lazy accessor for the session store's startedAt via commandLog timestamps.
  const log = useSession.getState().commandLog;
  if (log.length === 0) return null;
  return { startedAt: Math.min(...log.map((l) => l.ts)) };
}
