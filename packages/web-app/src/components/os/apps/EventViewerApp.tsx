"use client";

// ============================================================================
// CYBER ARENA OS — Event Viewer (Windows)
// ============================================================================
// Maps the live session command log + boot events into a Windows-style event
// log. All events are simulation-only.
// ============================================================================

import { useMemo } from "react";
import { useEffectiveEnvironment } from "@/lib/os/store";
import { useSession } from "@/lib/os/session";
import { PanelBox, AppHeader } from "./parts";
import { OSIcon } from "@/lib/os/icons";
import type { AppProps } from "@/lib/os/apps";

const SEVERITY: Record<string, { color: string; label: string }> = {
  Info: { color: "#4cc2ff", label: "Info" },
  Warning: { color: "#f5c518", label: "Warning" },
  Error: { color: "#ef4444", label: "Error" },
  Success: { color: "#30d158", label: "Success" },
};

export default function EventViewerApp(_props: AppProps) {
  const { env, accent } = useEffectiveEnvironment();
  const commandLog = useSession((s) => s.commandLog);

  const events = useMemo(() => {
    const boot = [
      { id: "boot-1", level: "Info", source: "Kernel", time: new Date().toLocaleString(), message: "Microsoft Windows kernel boot completed" },
      { id: "boot-2", level: "Info", source: "Service Control Manager", time: new Date().toLocaleString(), message: "The Server service entered the running state" },
    ];
    const cmdEvents = commandLog.map((c, i) => {
      const level = c.error ? "Error" : c.output?.includes("flag") || c.tasksCompleted ? "Success" : "Info";
      return {
        id: `cmd-${i}`,
        level,
        source: "CommandExecution",
        time: new Date(c.ts).toLocaleString(),
        message: `User executed: ${c.command}${c.error ? ` — ${c.error}` : ""}`,
      };
    });
    return [...boot, ...cmdEvents];
  }, [commandLog]);

  return (
    <PanelBox accent={accent}>
      <AppHeader title={env.terminology["event-viewer"] ?? "Event Viewer"} subtitle={`${events.length} events · simulated log`} accent={accent} icon="logs" />
      <div style={{ overflow: "auto", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 10 }}>
        <div style={{ display: "flex", padding: "8px 12px", fontSize: 11, fontWeight: 700, color: "#8b98a8", borderBottom: "1px solid rgba(255,255,255,0.07)", background: "rgba(255,255,255,0.02)" }}>
          <span style={{ width: 90 }}>Level</span>
          <span style={{ width: 120 }}>Source</span>
          <span style={{ width: 150 }}>Time</span>
          <span style={{ flex: 1 }}>Message</span>
        </div>
        {events.map((e) => {
          const s = SEVERITY[e.level] ?? SEVERITY.Info;
          return (
            <div key={e.id} style={{ display: "flex", padding: "7px 12px", fontSize: 12, borderBottom: "1px solid rgba(255,255,255,0.04)", color: "#c9d2dc", alignItems: "center" }}>
              <span style={{ width: 90, color: s.color, fontWeight: 700 }}>{e.level}</span>
              <span style={{ width: 120, color: "#8b98a8" }}>{e.source}</span>
              <span style={{ width: 150, color: "#8b98a8", fontSize: 11 }}>{e.time}</span>
              <span style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={e.message}>{e.message}</span>
            </div>
          );
        })}
      </div>
    </PanelBox>
  );
}
