"use client";

import { useMemo, useState } from "react";
import type { ProcessInfo } from "@/lib/os/processes";

interface SystemMonitorAppProps {
  procs: ProcessInfo[];
  uptime: number;
  totalMem: number;
  usedMem: number;
  cpuAvg: number;
  hostname: string;
  ip: string;
}

function fmtUptime(seconds: number) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export default function SystemMonitorApp({ procs, uptime, totalMem, usedMem, cpuAvg, hostname, ip }: SystemMonitorAppProps) {
  const [sortKey, setSortKey] = useState<"cpu" | "mem" | "pid" | "name">("cpu");
  const [query, setQuery] = useState("");

  const rows = useMemo(() => {
    const filtered = procs.filter((p) => p.name.toLowerCase().includes(query.toLowerCase()));
    return [...filtered].sort((a, b) => {
      if (sortKey === "cpu") return b.cpu - a.cpu;
      if (sortKey === "mem") return b.mem - a.mem;
      if (sortKey === "pid") return a.pid - b.pid;
      return a.name.localeCompare(b.name);
    });
  }, [procs, query, sortKey]);

  const memPct = Math.min(100, Math.round((usedMem / totalMem) * 100));
  const load = [1, 5, 15].map((n) => Math.max(0.01, Math.round((cpuAvg / 100 + Math.random() * 0.15) * 100) / 100));

  return (
    <div style={{ flex: 1, minHeight: 0, overflow: "auto", background: "#0d1117", color: "#d4dce6", fontSize: "13px", padding: "18px 20px" }}>
      {/* Header stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "12px", marginBottom: "16px" }}>
        <StatCard label="CPU usage" value={`${cpuAvg.toFixed(1)}%`} bar={Math.min(100, cpuAvg)} barColor="#4da3ff" />
        <StatCard label="Memory" value={`${usedMem} / ${totalMem} MB`} bar={memPct} barColor="#a855f7" />
        <StatCard label="Processes" value={String(procs.length)} bar={0} barColor="" />
        <StatCard label="Uptime" value={fmtUptime(uptime)} bar={0} barColor="" />
      </div>

      {/* Load + host info */}
      <div style={{ display: "flex", alignItems: "center", gap: "16px", padding: "10px 14px", border: "1px solid #1c2530", borderRadius: "10px", background: "#11151c", marginBottom: "16px" }}>
        <span style={{ fontSize: "11px", color: "#64748b" }}>Load average</span>
        <span className="mono" style={{ fontSize: "12px", color: "#9aa7b4" }}>{load.map((l) => l.toFixed(2)).join(", ")}</span>
        <div style={{ flex: 1 }} />
        <span style={{ fontSize: "11px", color: "#64748b" }}>Host</span>
        <span className="mono" style={{ fontSize: "12px", color: "#4da3ff" }}>{hostname}</span>
        <span style={{ fontSize: "11px", color: "#64748b" }}>Address</span>
        <span className="mono" style={{ fontSize: "12px", color: "#4da3ff" }}>{ip}</span>
      </div>

      {/* Process table */}
      <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px" }}>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter processes…"
          spellCheck={false}
          style={{
            flex: 1,
            maxWidth: 220,
            background: "#161b22",
            border: "1px solid #2a3441",
            borderRadius: "8px",
            padding: "6px 10px",
            color: "#e6edf3",
            fontSize: "12.5px",
            outline: "none",
          }}
        />
        <div style={{ display: "flex", gap: "4px" }}>
          {(["cpu", "mem", "pid", "name"] as const).map((k) => (
            <button
              key={k}
              onClick={() => setSortKey(k)}
              style={{
                padding: "5px 10px",
                borderRadius: "7px",
                border: "1px solid #2a3441",
                background: sortKey === k ? "#1c2530" : "transparent",
                color: sortKey === k ? "#e6edf3" : "#64748b",
                fontSize: "11.5px",
                fontWeight: 600,
                cursor: "pointer",
                textTransform: "uppercase",
              }}
            >
              {k}
            </button>
          ))}
        </div>
      </div>

      <div style={{ border: "1px solid #1c2530", borderRadius: "10px", overflow: "hidden", background: "#11151c" }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "56px 1fr 60px 60px 80px",
            gap: "8px",
            padding: "8px 12px",
            borderBottom: "1px solid #1c2530",
            fontSize: "10.5px",
            fontWeight: 800,
            textTransform: "uppercase",
            letterSpacing: ".05em",
            color: "#64748b",
          }}
        >
          <span>PID</span>
          <span>Process</span>
          <span style={{ textAlign: "right" }}>CPU %</span>
          <span style={{ textAlign: "right" }}>MEM (MB)</span>
          <span style={{ textAlign: "right" }}>User</span>
        </div>
        {rows.map((p) => (
          <div
            key={p.pid}
            style={{
              display: "grid",
              gridTemplateColumns: "56px 1fr 60px 60px 80px",
              gap: "8px",
              padding: "5px 12px",
              borderBottom: "1px solid rgba(255,255,255,0.03)",
              fontSize: "12px",
              color: "#d4dce6",
            }}
          >
            <span className="mono" style={{ color: "#64748b" }}>{p.pid}</span>
            <span className="mono" style={{ fontWeight: 600 }}>{p.name}</span>
            <span className="mono" style={{ textAlign: "right", color: p.cpu > 4 ? "#f5c518" : "#9aa7b4" }}>{p.cpu.toFixed(1)}</span>
            <span className="mono" style={{ textAlign: "right", color: "#9aa7b4" }}>{p.mem}</span>
            <span className="mono" style={{ textAlign: "right", color: "#64748b" }}>{p.user}</span>
          </div>
        ))}
        {rows.length === 0 && (
          <div style={{ padding: "18px", textAlign: "center", color: "#64748b" }}>No matching processes.</div>
        )}
      </div>

      <div style={{ marginTop: "10px", fontSize: "11px", color: "#4a5666" }}>
        Process table refreshes live. The OS process list is simulated to mirror the target machine.
      </div>
    </div>
  );
}

function StatCard({ label, value, bar, barColor }: { label: string; value: string; bar: number; barColor: string }) {
  return (
    <div style={{ padding: "12px 14px", border: "1px solid #1c2530", borderRadius: "10px", background: "#11151c" }}>
      <div style={{ fontSize: "10.5px", fontWeight: 800, textTransform: "uppercase", letterSpacing: ".05em", color: "#64748b", marginBottom: "6px" }}>{label}</div>
      <div className="mono" style={{ fontSize: "16px", fontWeight: 700, color: "#e6edf3" }}>{value}</div>
      {bar > 0 && (
        <div style={{ height: 4, background: "#1c2530", borderRadius: 2, marginTop: 8, overflow: "hidden" }}>
          <div style={{ height: "100%", width: `${bar}%`, background: barColor, borderRadius: 2, transition: "width .4s ease" }} />
        </div>
      )}
    </div>
  );
}
