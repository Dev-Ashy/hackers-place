"use client";

// ============================================================================
// CYBER ARENA OS — Processes app
// ============================================================================
// Deterministic list of simulated processes. Derived from the engine snapshot
// (running services + tool processes) plus a stable kernel baseline. Every
// process is simulation-only.
// ============================================================================

import { useMemo } from "react";
import { useEffectiveEnvironment } from "@/lib/os/store";
import { useSession } from "@/lib/os/session";
import { seededRandom } from "@/lib/os/simstate";
import { PanelBox, AppHeader, EmptyState } from "./parts";
import type { AppProps } from "@/lib/os/apps";

interface Proc {
  pid: number;
  name: string;
  user: string;
  cpu: number;
  mem: number;
  cmd: string;
}

export default function ProcessesApp(_props: AppProps) {
  const { env, accent } = useEffectiveEnvironment();
  const snapshot = useSession((s) => s.snapshot);

  const processes: Proc[] = useMemo(() => {
    const base: Proc[] = [
      { pid: 1, name: env.category === "windows" ? "system" : "init", user: "root", cpu: 0.2, mem: 0.4, cmd: env.category === "windows" ? "NT Kernel & System" : "/sbin/init" },
      { pid: 2, name: "kthreadd", user: "root", cpu: 0.1, mem: 0.1, cmd: "[kthreadd]" },
      { pid: 3, name: "dbus-daemon", user: "dbus", cpu: 0.3, mem: 1.2, cmd: "/usr/bin/dbus-daemon --system" },
    ];
    const fromServices = (snapshot?.processes ?? []).map((p: any, i: number) => ({
      pid: p.pid ?? 1000 + i,
      name: p.name,
      user: p.user ?? "root",
      cpu: Math.round(seededRandom(`cpu-${p.name}`) * 9 * 10) / 10,
      mem: Math.round(seededRandom(`mem-${p.name}`) * 6 * 10) / 10,
      cmd: p.command ?? `/usr/sbin/${p.name}`,
    }));
    const gui =
      env.id === "windows"
        ? { pid: 4, name: "explorer.exe", user: "student", cpu: 1.4, mem: 42, cmd: "C:\\Windows\\explorer.exe" }
        : { pid: 5, name: "gnome-shell", user: "student", cpu: 2.1, mem: 38, cmd: "/usr/bin/gnome-shell" };
    return [...base, gui, ...fromServices];
  }, [snapshot, env]);

  return (
    <PanelBox accent={accent}>
      <AppHeader
        title={env.terminology.processes ?? "Processes"}
        subtitle={`${processes.length} simulated processes on ${snapshot?.hostname ?? "target"}`}
        accent={accent}
        icon="process"
      />
      <div style={{ overflow: "auto", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 10 }}>
        <div style={{ display: "flex", padding: "8px 12px", fontSize: 11, fontWeight: 700, color: "#8b98a8", borderBottom: "1px solid rgba(255,255,255,0.07)", background: "rgba(255,255,255,0.02)" }}>
          <span style={{ width: 64 }}>PID</span>
          <span style={{ flex: 1 }}>Name</span>
          <span style={{ width: 64 }}>User</span>
          <span style={{ width: 56, textAlign: "right" }}>CPU%</span>
          <span style={{ width: 56, textAlign: "right" }}>MEM%</span>
        </div>
        {processes.map((p) => (
          <div key={p.pid} style={{ display: "flex", padding: "7px 12px", fontSize: 12.5, fontFamily: "'JetBrains Mono', monospace", borderBottom: "1px solid rgba(255,255,255,0.04)", color: "#c9d2dc" }} title={p.cmd}>
            <span style={{ width: 64, color: accent }}>{p.pid}</span>
            <span style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.name}</span>
            <span style={{ width: 64, color: "#8b98a8" }}>{p.user}</span>
            <span style={{ width: 56, textAlign: "right", color: p.cpu > 5 ? "#f5c518" : "#8b98a8" }}>{p.cpu.toFixed(1)}</span>
            <span style={{ width: 56, textAlign: "right", color: "#8b98a8" }}>{p.mem.toFixed(1)}</span>
          </div>
        ))}
      </div>
      {processes.length === 0 && <EmptyState icon="process" text="No processes reported." />}
      <div style={{ marginTop: 10, fontSize: 11, color: "#3a4553" }}>
        Process state is simulated and derived from the engine. Real processes on your machine are never shown.
      </div>
    </PanelBox>
  );
}
