"use client";

import { useState } from "react";
import { Icon } from "@/components/icons";
import type { MachineTemplate } from "@/lib/templates";

interface TaskPanelProps {
  slug: string;
  roomInfo: any;
  machine: MachineTemplate;
  tasks: any[];
  completedTasks: string[];
  score: number;
  onCollapse: () => void;
}

const DIFF_COLORS: Record<string, string> = {
  easy: "#22c55e",
  medium: "#f59e0b",
  hard: "#f97316",
  insane: "#ef4444",
};

export default function TaskPanel({ slug, roomInfo, machine, tasks, completedTasks, score, onCollapse }: TaskPanelProps) {
  const [tab, setTab] = useState<"tasks" | "hints">("tasks");
  const diff = (roomInfo?.difficulty || "easy") as string;
  const diffColor = DIFF_COLORS[diff] ?? "#22c55e";
  const pct = tasks.length ? Math.round((completedTasks.length / tasks.length) * 100) : 0;
  const done = tasks.length > 0 && completedTasks.length === tasks.length;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        background: "#10141a",
        borderRight: "1px solid #1c2530",
        minHeight: 0,
      }}
    >
      {/* Header */}
      <div style={{ flexShrink: 0, padding: "14px 16px", borderBottom: "1px solid #1c2530" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px" }}>
          <Icon name="flag" size={16} color="var(--accent)" />
          <span style={{ fontSize: "14px", fontWeight: 800, color: "#e6edf3", flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {roomInfo?.name || slug}
          </span>
          <button onClick={onCollapse} title="Collapse panel" style={{ background: "transparent", border: "none", color: "#64748b", cursor: "pointer", padding: "4px" }}>
            <Icon name="chevron" size={16} />
          </button>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "10px", flexWrap: "wrap" }}>
          <span style={{ fontSize: "11px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.04em", padding: "2px 8px", borderRadius: "999px", color: diffColor, background: `${diffColor}1a`, border: `1px solid ${diffColor}44` }}>
            {diff}
          </span>
          <span style={{ fontSize: "11px", color: "#64748b" }}>
            {roomInfo?.estimatedMinutes ? `${roomInfo.estimatedMinutes} min` : ""}
          </span>
          {done && (
            <span style={{ fontSize: "11px", fontWeight: 700, color: "#22c55e" }}>✓ Complete</span>
          )}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", marginBottom: "6px" }}>
          <span style={{ color: "#9aa7b4" }}>
            {completedTasks.length}/{tasks.length} tasks
          </span>
          <span style={{ color: "#22c55e", fontWeight: 700 }}>{score}/{roomInfo?.points || 0} pts</span>
        </div>
        <div style={{ height: 6, background: "rgba(255,255,255,0.06)", borderRadius: 3, overflow: "hidden" }}>
          <div style={{ height: "100%", width: `${pct}%`, background: "#22c55e", borderRadius: 3, transition: "width .4s ease" }} />
        </div>
      </div>

      {/* Machine strip */}
      <div style={{ flexShrink: 0, display: "flex", alignItems: "center", gap: "10px", padding: "10px 16px", borderBottom: "1px solid #1c2530" }}>
        <span style={{ width: 28, height: 28, borderRadius: 8, background: `${machine.color}22`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <Icon name="cpu" size={15} color={machine.color} />
        </span>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: "12px", fontWeight: 700, color: "#e6edf3" }}>{machine.name}</div>
          <div style={{ fontSize: "10.5px", color: "#64748b" }}>
            {machine.hostname} → {roomInfo?.machine?.hostname || "target"}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", borderBottom: "1px solid #1c2530", flexShrink: 0 }}>
        {(["tasks", "hints"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            style={{
              flex: 1,
              padding: "9px",
              background: tab === t ? "rgba(34,197,94,0.12)" : "transparent",
              border: "none",
              borderBottom: tab === t ? "2px solid #22c55e" : "2px solid transparent",
              color: tab === t ? "#22c55e" : "#8b98a8",
              cursor: "pointer",
              fontSize: "12px",
              fontWeight: 600,
              textTransform: "capitalize",
            }}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Body */}
      <div style={{ flex: 1, overflow: "auto", padding: "12px", minHeight: 0 }}>
        {tab === "tasks" ? (
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {tasks.length === 0 && <p style={{ fontSize: "13px", color: "#8b98a8" }}>Loading tasks…</p>}
            {tasks.map((task: any) => {
              const isDone = completedTasks.includes(task.id);
              return (
                <div
                  key={task.id}
                  style={{
                    padding: "12px",
                    background: "rgba(255,255,255,0.03)",
                    borderRadius: "10px",
                    border: `1px solid ${isDone ? "#22c55e55" : "#2a3441"}`,
                    opacity: isDone ? 0.75 : 1,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
                    <span
                      style={{
                        width: 18,
                        height: 18,
                        borderRadius: "50%",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        background: isDone ? "#22c55e" : "transparent",
                        border: `1.5px solid ${isDone ? "#22c55e" : "#64748b"}`,
                        color: "#0d1117",
                        flexShrink: 0,
                        fontSize: 11,
                        fontWeight: 800,
                        transition: "all .3s",
                      }}
                    >
                      {isDone ? "✓" : ""}
                    </span>
                    <span style={{ fontSize: "13px", fontWeight: 600, color: "#e6edf3" }}>{task.title}</span>
                  </div>
                  <p style={{ fontSize: "12px", color: "#9aa7b4", marginLeft: "26px", lineHeight: 1.5 }}>{task.description}</p>
                  <div style={{ fontSize: "11px", color: "#64748b", marginLeft: "26px", marginTop: "4px" }}>+{task.points} pts</div>
                </div>
              );
            })}
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {tasks.map((task: any, ti: number) => (
              <div key={task.id}>
                <div style={{ fontSize: "13px", fontWeight: 600, marginBottom: "4px", color: "#9aa7b4" }}>
                  Task {ti + 1}: {task.title}
                </div>
                {(task.hints || []).map((hint: string, hi: number) => (
                  <details
                    key={hi}
                    style={{ marginBottom: "4px", fontSize: "12px", color: "#64748b" }}
                  >
                    <summary style={{ cursor: "pointer", padding: "4px 0" }}>Hint {hi + 1}</summary>
                    <div style={{ padding: "8px 12px", background: "rgba(255,255,255,0.05)", borderRadius: "6px", marginTop: "4px", color: "#d4dce6" }}>
                      {hint}
                    </div>
                  </details>
                ))}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
