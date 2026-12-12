"use client";

// ============================================================================
// CYBER ARENA OS — Network app
// ============================================================================
// Displays the simulated machine's network state: interfaces, routes, DNS,
// open ports and active connections. Values come from the engine snapshot —
// never from the real host network.
// ============================================================================

import { useMemo } from "react";
import { useEffectiveEnvironment } from "@/lib/os/store";
import { useSession } from "@/lib/os/session";
import { buildNetworkInfo } from "@/lib/os/simstate";
import { PanelBox, AppHeader, InfoRow, StatusDot, SectionTitle } from "./parts";
import { OSIcon } from "@/lib/os/icons";
import type { AppProps } from "@/lib/os/apps";

export default function NetworkApp(_props: AppProps) {
  const { env, accent } = useEffectiveEnvironment();
  const snapshot = useSession((s) => s.snapshot);
  const net = useMemo(() => buildNetworkInfo(snapshot, env), [snapshot, env]);

  return (
    <PanelBox accent={accent}>
      <AppHeader title={env.terminology.network ?? "Network"} subtitle={`${net.hostname} · ${net.hostIp}`} accent={accent} icon="network" />

      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 6 }}>
        <div style={{ flex: "1 1 160px", padding: "10px 12px", borderRadius: 10, background: "#11151c", border: "1px solid rgba(255,255,255,0.07)" }}>
          <div style={{ fontSize: 10.5, color: "#5a6675", textTransform: "uppercase", letterSpacing: ".06em" }}>Hostname</div>
          <div style={{ fontSize: 15, fontWeight: 800, color: "#e6edf3", fontFamily: "'JetBrains Mono', monospace", marginTop: 4 }}>{net.hostname}</div>
        </div>
        <div style={{ flex: "1 1 160px", padding: "10px 12px", borderRadius: 10, background: "#11151c", border: "1px solid rgba(255,255,255,0.07)" }}>
          <div style={{ fontSize: 10.5, color: "#5a6675", textTransform: "uppercase", letterSpacing: ".06em" }}>IP address</div>
          <div style={{ fontSize: 15, fontWeight: 800, color: accent, fontFamily: "'JetBrains Mono', monospace", marginTop: 4 }}>{net.hostIp}</div>
        </div>
        <div style={{ flex: "1 1 160px", padding: "10px 12px", borderRadius: 10, background: "#11151c", border: "1px solid rgba(255,255,255,0.07)" }}>
          <div style={{ fontSize: 10.5, color: "#5a6675", textTransform: "uppercase", letterSpacing: ".06em" }}>Open ports</div>
          <div style={{ fontSize: 15, fontWeight: 800, color: "#30d158", fontFamily: "'JetBrains Mono', monospace", marginTop: 4 }}>{net.openPorts.length}</div>
        </div>
      </div>

      <SectionTitle accent={accent}>Interfaces</SectionTitle>
      {net.interfaces.map((i) => (
        <div key={i.name} style={{ padding: "8px 12px", borderRadius: 10, background: "#11151c", border: "1px solid rgba(255,255,255,0.07)", marginBottom: 8 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }}>
            <span style={{ fontWeight: 700, color: "#e6edf3", fontFamily: "'JetBrains Mono', monospace" }}>
              <StatusDot on={i.state === "up"} color="#30d158" /> {i.name}
            </span>
            <span style={{ fontSize: 11, color: "#8b98a8" }}>{i.state === "up" ? "UP" : "DOWN"}</span>
          </div>
          <div style={{ fontSize: 11.5, color: "#8b98a8", fontFamily: "'JetBrains Mono', monospace", display: "flex", gap: 14, flexWrap: "wrap" }}>
            <span>IPv4: {i.ip}</span>
            <span>mask: {i.netmask}</span>
            {i.gateway && <span>gw: {i.gateway}</span>}
            {i.mac && <span>mac: {i.mac}</span>}
          </div>
        </div>
      ))}

      <SectionTitle accent={accent}>Routes</SectionTitle>
      {net.routes.map((r, idx) => (
        <InfoRow key={idx} label={r.network} value={`via ${r.gateway} (${r.interface})`} mono />
      ))}

      <SectionTitle accent={accent}>DNS</SectionTitle>
      {net.dns.map((d, idx) => (
        <InfoRow key={idx} label={d.hostname} value={d.ip} mono />
      ))}

      <SectionTitle accent={accent}>Open ports</SectionTitle>
      {net.openPorts.length === 0 && (
        <div style={{ color: "#3a4553", fontSize: 12.5 }}>No open ports reported.</div>
      )}
      {net.openPorts.map((p) => (
        <div key={`${p.number}-${p.protocol}`} style={{ display: "flex", alignItems: "center", gap: 10, padding: "7px 12px", borderRadius: 8, background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", marginBottom: 6, fontFamily: "'JetBrains Mono', monospace", fontSize: 12.5 }}>
          <StatusDot on color="#30d158" />
          <span style={{ color: accent, fontWeight: 700 }}>{p.number}</span>
          <span style={{ color: "#8b98a8", textTransform: "uppercase", fontSize: 11 }}>{p.protocol}</span>
          <span style={{ color: "#e6edf3" }}>{p.service ?? "unknown"}</span>
          {p.version && <span style={{ color: "#5a6675" }}>{p.version}</span>}
        </div>
      ))}

      {net.connections.length > 0 && (
        <>
          <SectionTitle accent={accent}>Active connections</SectionTitle>
          {net.connections.map((c, idx) => (
            <div key={idx} style={{ fontSize: 12, fontFamily: "'JetBrains Mono', monospace", color: "#8b98a8", padding: "4px 0" }}>
              {c.sourceIp}:{c.sourcePort} → {c.destinationIp}:{c.destinationPort}  [{c.protocol}] {c.state}
            </div>
          ))}
        </>
      )}

      <div style={{ marginTop: 14, display: "flex", alignItems: "center", gap: 6, color: "#3a4553", fontSize: 11 }}>
        <OSIcon name="shield" size={13} style={{ color: "#3a4553" }} />
        Networking is simulated. The real host network is never touched.
      </div>
    </PanelBox>
  );
}
