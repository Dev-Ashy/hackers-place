"use client";

// ============================================================================
// CYBER ARENA OS — Event Log app (session command history)
// ============================================================================

import { useEffectiveEnvironment } from "@/lib/os/store";
import { useSession } from "@/lib/os/session";
import { OSIcon } from "@/lib/os/icons";
import type { AppProps } from "@/lib/os/apps";

export default function LogsApp(_props: AppProps) {
  const { env, accent } = useEffectiveEnvironment();
  const log = useSession((s) => s.commandLog);
  const booted = useSession((s) => s.booted);
  const connected = useSession((s) => s.connected);

  const rows = [
    ...(booted ? [{ id: "boot", command: "system boot", ts: 0, output: "Workspace booted successfully", isBoot: true }] : []),
    ...log.map((e) => ({ ...e, isBoot: false })),
  ];

  return (
    <div style={{ flex: 1, minHeight: 0, overflow: "auto", background: "#0d1117", padding: 14, fontFamily: env.theme.font }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
        <OSIcon name="logs" size={15} style={{ color: accent }} />
        <span style={{ fontSize: 13.5, fontWeight: 800, color: "#e6edf3" }}>Event Log</span>
        <span style={{ flex: 1 }} />
        <span style={{ fontSize: 11, color: connected ? "#30d158" : "#f5c518", fontWeight: 600 }}>
          {connected ? "● connected" : "○ connecting"}
        </span>
      </div>

      {rows.length === 0 && (
        <div style={{ color: "#5a6675", fontSize: 13, padding: 20, textAlign: "center" }}>
          No commands executed yet. Open the Terminal and run something.
        </div>
      )}

      {rows.map((r: any) => (
        <div
          key={r.id}
          style={{
            display: "flex",
            gap: 12,
            padding: "8px 10px",
            borderRadius: 8,
            background: r.isBoot ? `${accent}0d` : "rgba(255,255,255,0.02)",
            marginBottom: 4,
            borderLeft: `2px solid ${r.error ? "#ef4444" : r.isBoot ? accent : r.tasksCompleted ? "#30d158" : "rgba(255,255,255,0.1)"}`,
          }}
        >
          <span style={{ color: "#4a5666", fontSize: 11, fontFamily: env.theme.monoFont, width: 64, flexShrink: 0, paddingTop: 2 }}>
            {r.isBoot ? "—" : new Date(r.ts).toLocaleTimeString()}
          </span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 12.5, color: r.error ? "#ef4444" : "#dbe4ee", fontWeight: 700, fontFamily: env.theme.monoFont }}>
              $ {r.command}
            </div>
            {r.error && <div style={{ fontSize: 11.5, color: "#ef4444", marginTop: 2 }}>{r.error}</div>}
            {!r.error && r.output && (
              <div style={{ fontSize: 11.5, color: "#7a8794", marginTop: 2, whiteSpace: "pre-wrap", wordBreak: "break-word", maxHeight: 90, overflow: "hidden" }}>
                {r.output.slice(0, 400)}
              </div>
            )}
            {r.tasksCompleted ? (
              <div style={{ fontSize: 11, color: "#30d158", marginTop: 3, fontWeight: 700 }}>
                ✓ {r.tasksCompleted} objective{r.tasksCompleted > 1 ? "s" : ""} completed
              </div>
            ) : null}
          </div>
        </div>
      ))}
    </div>
  );
}
