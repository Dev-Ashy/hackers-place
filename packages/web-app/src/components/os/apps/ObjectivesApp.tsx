"use client";

// ============================================================================
// CYBER ARENA OS — Objectives app (room tasks + hints)
// ============================================================================

import { useEffect, useState } from "react";
import { useEffectiveEnvironment } from "@/lib/os/store";
import { useSession } from "@/lib/os/session";
import { useNotify } from "@/lib/os/notify";
import { OSIcon } from "@/lib/os/icons";
import type { AppProps } from "@/lib/os/apps";

export default function ObjectivesApp(_props: AppProps) {
  const { env, accent } = useEffectiveEnvironment();
  const sessionId = useSession((s) => s.sessionId);
  const slug = useSession((s) => s.slug);
  const tasks = useSession((s) => s.tasks);
  const completedTaskIds = useSession((s) => s.completedTaskIds);
  const score = useSession((s) => s.score);
  const toast = useNotify((st) => st.toast);
  const [hints, setHints] = useState<Record<string, string[]>>({});
  const [loadingHint, setLoadingHint] = useState<string | null>(null);

  const completed = (id: string) => completedTaskIds.includes(id);
  const total = tasks.length;
  const done = tasks.filter((t) => completed(t.id)).length;
  const pct = total ? Math.round((done / total) * 100) : 0;

  const getHint = async (taskId: string, idx: number) => {
    if (!sessionId || !slug) return;
    setLoadingHint(taskId);
    try {
      const qs = new URLSearchParams({ sessionId, taskId, index: String(idx) });
      const res = await fetch(`/api/rooms/${slug}/hint?${qs.toString()}`, {
        method: "GET",
      });
      const data = await res.json();
      const text = data?.hint || "No hint available.";
      setHints((prev) => ({ ...prev, [taskId]: [...(prev[taskId] || []), text] }));
    } catch (e: any) {
      toast("error", "Hint failed", e.message);
    } finally {
      setLoadingHint(null);
    }
  };

  return (
    <div style={{ flex: 1, minHeight: 0, overflow: "auto", background: "#0d1117", padding: 16, fontFamily: env.theme.font }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
        <OSIcon name="star" size={16} style={{ color: accent }} />
        <span style={{ fontSize: 14, fontWeight: 800, color: "#e6edf3" }}>Objectives</span>
        <span style={{ flex: 1 }} />
        <span style={{ fontSize: 11.5, color: "#9aa7b4", fontWeight: 700 }}>{done}/{total} · {score} pts</span>
      </div>
      <div style={{ height: 5, borderRadius: 3, background: "rgba(255,255,255,0.08)", overflow: "hidden", marginBottom: 14 }}>
        <div style={{ height: "100%", width: `${pct}%`, background: accent, borderRadius: 3, transition: "width .4s" }} />
      </div>

      {tasks.length === 0 && (
        <div
          style={{
            color: "#5a6675",
            fontSize: 13,
            textAlign: "center",
            padding: 24,
            lineHeight: 1.6,
          }}
        >
          {slug === "demo" ? (
            <>
              <span style={{ color: "#ffc13d", fontWeight: 700 }}>Free play</span> — no objectives here.
              <br />
              Open the <span className="mono">Terminal</span> or{" "}
              <span className="mono">Files</span> app and explore the machine.
            </>
          ) : (
            "No objectives loaded. Start the simulation first."
          )}
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {tasks.map((t, i) => {
          const isDone = completed(t.id);
          const hintList = hints[t.id] || [];
          return (
            <div
              key={t.id}
              style={{
                padding: "12px 14px",
                borderRadius: 10,
                background: isDone ? `${accent}10` : "rgba(255,255,255,0.03)",
                border: `1px solid ${isDone ? accent + "55" : "rgba(255,255,255,0.07)"}`,
              }}
            >
              <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                <span
                  style={{
                    width: 20,
                    height: 20,
                    borderRadius: "50%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    background: isDone ? accent : "rgba(255,255,255,0.08)",
                    color: isDone ? "#0a0d12" : "#7a8794",
                    fontSize: 11,
                    fontWeight: 800,
                    flexShrink: 0,
                    marginTop: 1,
                  }}
                >
                  {isDone ? "✓" : i + 1}
                </span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: isDone ? "#9fb0bf" : "#e6edf3", textDecoration: isDone ? "line-through" : "none" }}>
                    {t.title}
                  </div>
                  <div style={{ fontSize: 11.5, color: "#5a6675", marginTop: 2 }}>
                    worth {t.points} pts{isDone ? " · completed" : ""}
                  </div>
                  {hintList.map((h, hi) => (
                    <div key={hi} style={{ marginTop: 6, padding: "7px 10px", borderRadius: 8, background: "rgba(245,197,24,0.08)", border: "1px solid rgba(245,197,24,0.2)", fontSize: 12, color: "#f0d47a" }}>
                      💡 {h}
                    </div>
                  ))}
                  {!isDone && (
                    <button
                      onClick={() => getHint(t.id, hintList.length)}
                      disabled={loadingHint === t.id}
                      style={{
                        marginTop: 8,
                        padding: "4px 12px",
                        borderRadius: 7,
                        background: "rgba(255,255,255,0.05)",
                        border: "1px solid rgba(255,255,255,0.09)",
                        color: "#9aa7b4",
                        fontSize: 11.5,
                        cursor: "pointer",
                      }}
                    >
                      {loadingHint === t.id ? "Loading…" : "Get hint"}
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
