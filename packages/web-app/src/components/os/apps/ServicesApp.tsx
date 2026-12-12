"use client";

// ============================================================================
// CYBER ARENA OS — Services app
// ============================================================================

import { useMemo, useState } from "react";
import { useEffectiveEnvironment } from "@/lib/os/store";
import { useSession } from "@/lib/os/session";
import { useNotify } from "@/lib/os/notify";
import { PanelBox, AppHeader, StatusDot } from "./parts";
import type { AppProps } from "@/lib/os/apps";

export default function ServicesApp(_props: AppProps) {
  const { env, accent } = useEffectiveEnvironment();
  const snapshot = useSession((s) => s.snapshot);
  const toast = useNotify((s) => s.toast);
  const [overrides, setOverrides] = useState<Record<string, string>>({});

  const services = useMemo(() => {
    return (snapshot?.services ?? []).map((s: any) => ({
      name: s.name,
      displayName: s.displayName ?? s.name,
      version: s.version,
      port: s.port,
      protocol: s.protocol,
      state: (overrides[s.name] as string) ?? s.state,
      banner: s.banner,
    }));
  }, [snapshot, overrides]);

  const toggle = (name: string) => {
    setOverrides((prev) => {
      const cur = prev[name] ?? services.find((s) => s.name === name)?.state;
      const next = cur === "listening" ? "stopped" : "listening";
      toast("info", "Service state", `${name} → ${next} (simulated)`);
      return { ...prev, [name]: next };
    });
  };

  return (
    <PanelBox accent={accent}>
      <AppHeader
        title={env.terminology.services ?? "Services"}
        subtitle={`${services.filter((s: any) => s.state === "listening").length} running on ${snapshot?.hostname ?? "target"}`}
        accent={accent}
        icon="service"
      />
      {services.length === 0 && (
        <div style={{ color: "#3a4553", fontSize: 12.5 }}>No services reported by the engine.</div>
      )}
      {services.map((s: any) => (
        <div key={s.name} style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 12px", borderRadius: 10, background: "#11151c", border: "1px solid rgba(255,255,255,0.07)", marginBottom: 8 }}>
          <StatusDot on={s.state === "listening"} color="#30d158" />
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, color: "#e6edf3" }}>{s.displayName}</div>
            <div style={{ fontSize: 11.5, color: "#8b98a8", fontFamily: "'JetBrains Mono', monospace" }}>
              {s.name} · v{s.version} · port {s.port}/{s.protocol}
            </div>
          </div>
          <span
            style={{
              fontSize: 11,
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: ".04em",
              padding: "3px 8px",
              borderRadius: 6,
              color: s.state === "listening" ? "#30d158" : "#ef4444",
              background: s.state === "listening" ? "rgba(48,209,88,0.12)" : "rgba(239,68,68,0.12)",
            }}
          >
            {s.state}
          </span>
          <button
            onClick={() => toggle(s.name)}
            style={{
              padding: "5px 10px",
              borderRadius: 7,
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(255,255,255,0.1)",
              color: "#e6edf3",
              cursor: "pointer",
              fontSize: 11.5,
              fontWeight: 600,
            }}
          >
            {s.state === "listening" ? "Stop" : "Start"}
          </button>
        </div>
      ))}
    </PanelBox>
  );
}
