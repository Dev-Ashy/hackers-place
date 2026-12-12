"use client";

import { useMemo } from "react";
import { useAuth } from "@/lib/auth";
import { getTemplate } from "@/lib/templates";
import { LEARNING_PATHS } from "@/lib/paths";
import { Icon, type IconName } from "@/components/icons";
import GlassPanel from "@/components/ui/GlassPanel";
import FSocietyControls from "@/components/onboarding/FSocietyControls";
import { readMemberProfile } from "@/lib/onboarding/member";
import { terminalFor } from "@/lib/onboarding/member-questions";

export default function DashboardPage() {
  const { user, level } = useAuth();
  const member = useMemo(
    () => (user ? readMemberProfile(user.email) : null),
    [user]
  );
  const machine = getTemplate(user?.machineId);
  const completed = new Set(user?.completedRooms ?? []);
  const totalRooms = LEARNING_PATHS.reduce((s, p) => s + p.roomIds.length, 0);
  const currentPath =
    LEARNING_PATHS.find((p) => p.level === level) ?? LEARNING_PATHS[0];
  const currentDone = currentPath.roomIds.filter((id) => completed.has(id)).length;
  const currentPct = Math.round((currentDone / currentPath.roomIds.length) * 100);

  const stats = user
    ? [
        { label: "Total XP", value: String(user.xp), color: "var(--primary)", icon: "star" as IconName },
        { label: "Rooms Completed", value: `${completed.size}/${totalRooms}`, color: "var(--secondary)", icon: "flag" as IconName },
        { label: "Hacker Level", value: `Lv ${level}`, color: "var(--warning)", icon: "shield" as IconName },
        { label: "Attack Machine", value: machine.name, color: machine.color, icon: "cpu" as IconName },
      ]
    : [
        { label: "Total XP", value: "0", color: "var(--primary)", icon: "star" as IconName },
        { label: "Rooms Completed", value: `0/${totalRooms}`, color: "var(--secondary)", icon: "flag" as IconName },
        { label: "Hacker Level", value: "Lv 1", color: "var(--warning)", icon: "shield" as IconName },
        { label: "Attack Machine", value: machine.name, color: machine.color, icon: "cpu" as IconName },
      ];

  return (
    <div style={{ maxWidth: 1000, margin: "0 auto", padding: "40px 24px" }}>
      <p className="mono-caps" style={{ color: "var(--secondary)", marginBottom: 6 }}>
        INTELLIGENCE FEED
      </p>
      <h1 style={{ fontSize: 28, fontWeight: 800, marginBottom: 32 }}>
        <span style={{ color: "var(--primary)" }}>&gt;</span> Dashboard
      </h1>

      {/* F Society controls (web-app only, opt-in) */}
      <div style={{ marginBottom: 28 }}>
        <FSocietyControls />
      </div>

      {/* Personalized member greeting (from member initialization) */}
      {member && member.completed && user && (
        <GlassPanel
          accent="var(--primary)"
          style={{ padding: 20, marginBottom: 28, borderRadius: "var(--radius-lg)" }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
            <div style={{ flex: 1, minWidth: 240 }}>
              <p className="mono-caps" style={{ color: "var(--secondary)", fontSize: 10, marginBottom: 4 }}>
                {member.experienceLevel === "experienced"
                  ? "WELCOME BACK. ADVANCED TRAINING AVAILABLE."
                  : `WELCOME BACK, ${terminalFor(member.role)}.`}
              </p>
              <p className="mono" style={{ fontSize: 14, color: "var(--text-primary)" }}>
                TRAINING STATUS — LEVEL {String(level).padStart(2, "0")} / {terminalFor(member.experienceLevel)}
                {member.learningInterest
                  ? ` · PATH :: ${terminalFor(member.learningInterest)}`
                  : ""}
              </p>
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {[
                { k: "ROLE", v: terminalFor(member.role) },
                { k: "OBJECTIVE", v: terminalFor(member.objective) },
                { k: "SOURCE", v: terminalFor(member.discoverySource) },
              ].map((t) => (
                <span
                  key={t.k}
                  className="mono-caps"
                  style={{
                    fontSize: 10,
                    color: "var(--text-muted)",
                    background: "var(--bg-inset)",
                    border: "1px solid var(--border)",
                    borderRadius: 999,
                    padding: "4px 10px",
                  }}
                >
                  {t.k} :: {t.v}
                </span>
              ))}
            </div>
          </div>
        </GlassPanel>
      )}

      {/* Stats Grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "var(--panel-gap)",
          marginBottom: 32,
        }}
      >
        {stats.map((s) => (
          <GlassPanel key={s.label} hover accent={s.color} style={{ padding: 20, borderRadius: "var(--radius-lg)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 10 }}>
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 10,
                  background: `color-mix(in srgb, ${s.color} 14%, transparent)`,
                  border: `1px solid color-mix(in srgb, ${s.color} 28%, transparent)`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Icon name={s.icon} size={18} color={s.color} />
              </div>
              <div className="mono-caps" style={{ fontSize: 10, color: "var(--text-muted)" }}>{s.label}</div>
            </div>
            <div className="mono" style={{ fontSize: 24, fontWeight: 800, color: s.color }}>{s.value}</div>
          </GlassPanel>
        ))}
      </div>

      {/* Current path */}
      {user ? (
        <GlassPanel hover accent={currentPath.color} style={{ padding: 24, marginBottom: 32, borderRadius: "var(--radius-lg)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
            <Icon name={currentPath.icon as IconName} size={20} color={currentPath.color} />
            <h2 style={{ fontSize: 18, fontWeight: 700 }}>
              Level {currentPath.level} · {currentPath.title}
            </h2>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8, fontSize: 13 }}>
            <span style={{ color: "var(--text-secondary)" }}>
              {currentDone}/{currentPath.roomIds.length} rooms completed
            </span>
            <span className="mono" style={{ color: "var(--text-muted)" }}>{currentPct}%</span>
          </div>
          <div
            style={{
              height: 8,
              background: "var(--bg-inset)",
              borderRadius: 4,
              overflow: "hidden",
              border: "1px solid var(--border)",
            }}
          >
            <div
              style={{
                height: "100%",
                width: `${currentPct}%`,
                background: currentPath.color,
                borderRadius: 4,
                transition: "width .3s",
              }}
            />
          </div>
            <a
              href="/rooms"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                marginTop: 16,
                padding: "10px 22px",
                background: "var(--primary)",
                color: "#ffffff",
                borderRadius: "var(--radius-md)",
                fontWeight: 700,
                fontSize: 14,
                fontFamily: "var(--font-mono)",
                letterSpacing: "0.04em",
                boxShadow: "0 0 16px rgba(255,0,60,0.35)",
              }}
            >
              CONTINUE OPERATION
              <Icon name="arrow" size={15} color="#ffffff" />
            </a>
        </GlassPanel>
      ) : (
        <GlassPanel hover accent="var(--primary)" style={{ padding: 24, marginBottom: 32, borderRadius: "var(--radius-lg)" }}>
          <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>Start your operation</h2>
          <p style={{ color: "var(--text-secondary)", fontSize: 14, marginBottom: 16 }}>
            Sign up with Gmail to join the collective, track your XP, pick your attack machine, and unlock levels.
          </p>
          <a
            href="/signup"
            style={{
              display: "inline-block",
              padding: "10px 22px",
              background: "var(--primary)",
              color: "#ffffff",
              borderRadius: "var(--radius-md)",
              fontWeight: 700,
              fontSize: 14,
              fontFamily: "var(--font-mono)",
              letterSpacing: "0.04em",
            }}
          >
            JOIN F SOCIETY
          </a>
        </GlassPanel>
      )}

      {/* Skill Progress */}
      <GlassPanel hover style={{ padding: 24, borderRadius: "var(--radius-lg)" }}>
        <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 16 }}>
          <span style={{ color: "var(--secondary)" }}>//</span> Learning paths
        </h2>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {LEARNING_PATHS.map((path) => {
            const doneCount = path.roomIds.filter((id) => completed.has(id)).length;
            const pct = Math.round((doneCount / path.roomIds.length) * 100);
            return (
              <div key={path.id}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginBottom: 4,
                    fontSize: 13,
                  }}
                >
                  <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <Icon name={path.icon as IconName} size={14} color={path.color} />
                    {path.title}
                    <span
                      className="mono-caps"
                      style={{
                        fontSize: 10,
                        color: "var(--text-muted)",
                        background: "var(--bg-inset)",
                        border: "1px solid var(--border)",
                        borderRadius: 999,
                        padding: "1px 8px",
                      }}
                    >
                      Lv {path.level}
                    </span>
                  </span>
                  <span className="mono" style={{ color: "var(--text-muted)" }}>{pct}%</span>
                </div>
                <div
                  style={{
                    height: 6,
                    background: "var(--bg-inset)",
                    borderRadius: 3,
                    overflow: "hidden",
                    border: "1px solid var(--border)",
                  }}
                >
                  <div
                    style={{
                      height: "100%",
                      width: `${pct}%`,
                      background: path.color,
                      borderRadius: 3,
                      transition: "width .3s",
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </GlassPanel>
    </div>
  );
}
