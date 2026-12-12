"use client";

// ============================================================================
// CYBER ARENA OS — About app
// ============================================================================

import { useEffectiveEnvironment } from "@/lib/os/store";
import { useSession } from "@/lib/os/session";
import { OSIcon } from "@/lib/os/icons";
import type { AppProps } from "@/lib/os/apps";

export default function AboutApp(_props: AppProps) {
  const { env, accent } = useEffectiveEnvironment();
  const roomInfo = useSession((s) => s.roomInfo);
  const completedTaskIds = useSession((s) => s.completedTaskIds);
  const score = useSession((s) => s.score);
  const tasks = useSession((s) => s.tasks);

  return (
    <div style={{ flex: 1, minHeight: 0, overflow: "auto", padding: 20, background: "#0d1117", fontFamily: env.theme.font, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center" }}>
      <div style={{ width: 72, height: 72, borderRadius: 18, background: `${accent}1a`, border: `1px solid ${accent}55`, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 14, boxShadow: `0 0 40px ${accent}22` }}>
        <OSIcon name="about" size={34} style={{ color: accent }} />
      </div>
      <div style={{ fontSize: 20, fontWeight: 800, color: "#e6edf3" }}>F Society Workspace</div>
      <div style={{ fontSize: 12.5, color: "#7a8794", marginTop: 4, maxWidth: 380, lineHeight: 1.6 }}>
        A fully simulated desktop environment for learning offensive security. Every command, file and
        service runs inside the simulation engine — nothing on this machine is real.
      </div>

      <div style={{ marginTop: 20, display: "flex", gap: 10 }}>
        <Stat label="Environment" value={env.name} color={accent} />
        <Stat label="Room" value={roomInfo?.name || "—"} color="#4cc2ff" />
        <Stat label="Objectives" value={`${completedTaskIds.length}/${tasks.length}`} color="#30d158" />
        <Stat label="Score" value={`${score} pts`} color="#f5c518" />
      </div>

      <div style={{ marginTop: 20, fontSize: 11, color: "#5a6675" }}>
        F Society OS · v0.1 · © {new Date().getFullYear()} F Society
      </div>
    </div>
  );
}

function Stat({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div style={{ padding: "10px 14px", borderRadius: 10, background: "#11151c", border: "1px solid rgba(255,255,255,0.07)", minWidth: 90 }}>
      <div style={{ fontSize: 15, fontWeight: 800, color }}>{value}</div>
      <div style={{ fontSize: 10.5, color: "#7a8794", textTransform: "uppercase", letterSpacing: ".05em" }}>{label}</div>
    </div>
  );
}
