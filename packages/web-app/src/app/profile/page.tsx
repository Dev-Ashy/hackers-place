"use client";

import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { ATTACK_TEMPLATES, LAB_TEMPLATES, getTemplate } from "@/lib/templates";
import { LEARNING_PATHS } from "@/lib/paths";
import { Icon, type IconName } from "@/components/icons";
import GlassPanel from "@/components/ui/GlassPanel";
import FSMask from "@/components/FSMask";

export default function ProfilePage() {
  const { user, level, selectMachine, signOut } = useAuth();
  const [confirmOut, setConfirmOut] = useState(false);

  if (!user) {
    return (
      <div
        style={{
          maxWidth: 460,
          margin: "0 auto",
          padding: "80px 24px",
          textAlign: "center",
        }}
      >
        <GlassPanel hover style={{ padding: 40, borderRadius: "var(--radius-lg)" }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 16,
              background: "rgba(196,30,58,0.12)",
              border: "1px solid rgba(255,0,60,0.35)",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              color: "var(--primary)",
              marginBottom: 16,
            }}
          >
            <Icon name="user" size={30} />
          </div>
          <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 8 }}>
            You&apos;re not a member yet
          </h1>
          <p style={{ color: "var(--text-secondary)", fontSize: 14, marginBottom: 24 }}>
            Sign up with your Gmail account to join F Society and pick an attack machine.
          </p>
          <a
            href="/signup"
            style={{
              display: "inline-block",
              padding: "12px 26px",
              background: "var(--primary)",
              color: "#ffffff",
              borderRadius: "var(--radius-md)",
              fontWeight: 700,
              fontSize: 15,
              fontFamily: "var(--font-mono)",
              letterSpacing: "0.04em",
              boxShadow: "0 0 16px rgba(255,0,60,0.35)",
            }}
          >
            JOIN F SOCIETY
          </a>
        </GlassPanel>
      </div>
    );
  }

  const machine = getTemplate(user.machineId);
  const currentPath = LEARNING_PATHS.find((p) => p.level === level) ?? LEARNING_PATHS[0];
  const joined = new Date(user.joinedAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  const ranks = [
    { min: 0, name: "Newbie" },
    { min: 500, name: "Script Kiddie" },
    { min: 1500, name: "Pentester" },
    { min: 3500, name: "Security Analyst" },
    { min: 6000, name: "Offensive Expert" },
    { min: 10000, name: "Elite Hacker" },
  ];
  const rank = [...ranks].reverse().find((r) => user.xp >= r.min)?.name ?? "Newbie";

  return (
    <div style={{ maxWidth: 960, margin: "0 auto", padding: "40px 24px" }}>
      <p className="mono-caps" style={{ color: "var(--secondary)", marginBottom: 6 }}>
        MEMBER INTEL
      </p>
      <h1 style={{ fontSize: 30, fontWeight: 800, marginBottom: 24 }}>
        <span style={{ color: "var(--primary)" }}>&gt;</span> Profile
      </h1>

      {/* User card */}
      <GlassPanel active accent="var(--primary)" style={{ padding: 28, marginBottom: 24, borderRadius: "var(--radius-lg)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 24, flexWrap: "wrap" }}>
          <div style={{ position: "relative", width: 92, height: 92, flexShrink: 0 }}>
            <FSMask size={92} glow />
            <div
              style={{
                position: "absolute",
                left: "50%",
                bottom: -6,
                transform: "translateX(-50%)",
                background: "var(--bg-inset)",
                border: "1px solid rgba(255,0,60,0.4)",
                borderRadius: 999,
                padding: "1px 10px",
                fontSize: 11,
                fontWeight: 800,
                color: "var(--primary)",
                whiteSpace: "nowrap",
              }}
            >
              {user.displayName
                .split(" ")
                .map((p) => p[0])
                .join("")
                .slice(0, 2)
                .toUpperCase()}
            </div>
          </div>
          <div style={{ flex: 1, minWidth: 220 }}>
            <h2 style={{ fontSize: 24, fontWeight: 800 }}>{user.displayName}</h2>
            <p className="mono" style={{ color: "var(--text-secondary)", fontSize: 13 }}>{user.email}</p>
            <div style={{ display: "flex", gap: 16, marginTop: 10, fontSize: 13, flexWrap: "wrap" }}>
              <span className="mono" style={{ color: "var(--primary)", fontWeight: 700 }}>{user.xp} XP</span>
              <span style={{ color: "var(--text-muted)" }}>Rank: {rank}</span>
              <span style={{ color: "var(--text-muted)" }}>Joined: {joined}</span>
              <span style={{ color: "var(--text-muted)" }}>
                {user.completedRooms.length} rooms completed
              </span>
            </div>
          </div>
          <div
            style={{
              textAlign: "center",
              background: "var(--bg-inset)",
              borderRadius: "var(--radius-md)",
              border: "1px solid var(--border)",
              padding: "16px 26px",
            }}
          >
            <div className="mono" style={{ fontSize: 34, fontWeight: 800, color: "var(--primary)" }}>
              Lv {level}
            </div>
            <div className="mono-caps" style={{ fontSize: 10, color: "var(--text-muted)" }}>Hacker Level</div>
          </div>
        </div>
      </GlassPanel>

      {/* Template selection */}
      <GlassPanel hover style={{ padding: 24, marginBottom: 24, borderRadius: "var(--radius-lg)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
          <Icon name="cpu" size={20} color="var(--primary)" />
          <h2 style={{ fontSize: 18, fontWeight: 700 }}>Cloned template</h2>
        </div>
        <p style={{ fontSize: 13, color: "var(--text-secondary)", marginBottom: 16 }}>
          Clone a different machine snapshot as your attack box. It appears in your room workspace — fully
          simulated in the browser, no VMs.
        </p>
        {[
          { label: "Attack machines", list: ATTACK_TEMPLATES },
          { label: "Vulnerable lab machines", list: LAB_TEMPLATES },
        ].map(({ label, list }) => (
          <div key={label} style={{ marginBottom: 16 }}>
            <div className="mono-caps" style={{ fontSize: 10.5, color: "var(--text-muted)", marginBottom: 8 }}>
              {label}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 12 }}>
              {list.map((m) => {
                const active = user.machineId === m.id;
                return (
                  <button
                    key={m.id}
                    onClick={() => selectMachine(m.id)}
                    title={`Clone ${m.name}`}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 12,
                      padding: 14,
                      borderRadius: "var(--radius-md)",
                      border: active ? `1.5px solid ${m.color}` : "1px solid var(--border)",
                      background: active
                        ? `color-mix(in srgb, ${m.color} 10%, transparent)`
                        : "var(--glass-bg)",
                      color: "var(--text-primary)",
                      cursor: "pointer",
                      textAlign: "left",
                      transition: "border-color .2s",
                    }}
                  >
                    <div
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: 9,
                        background: `color-mix(in srgb, ${m.color} 16%, transparent)`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}
                    >
                      <Icon name="cpu" size={18} color={m.color} />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 14, fontWeight: 700 }}>{m.name}</div>
                      <div style={{ fontSize: 11, color: "var(--text-muted)" }}>{m.flavor}</div>
                      <div style={{ display: "flex", gap: 6, marginTop: 6 }}>
                        {m.apps.slice(0, 5).map((app) => (
                          <span key={app.id} title={app.label} style={{ display: "inline-flex" }}>
                            <Icon name={app.icon} size={12} color={m.color} />
                          </span>
                        ))}
                        {m.apps.length > 5 && (
                          <span style={{ fontSize: 10, color: "var(--text-muted)" }}>
                            +{m.apps.length - 5}
                          </span>
                        )}
                      </div>
                    </div>
                    {active && <Icon name="check" size={18} color={m.color} />}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </GlassPanel>

      {/* Skills progress */}
      <GlassPanel hover style={{ padding: 24, marginBottom: 24, borderRadius: "var(--radius-lg)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
          <Icon name="spark" size={20} color="var(--warning)" />
          <h2 style={{ fontSize: 18, fontWeight: 700 }}>Your journey</h2>
        </div>
        <p style={{ fontSize: 13, color: "var(--text-secondary)", marginBottom: 16 }}>
          Currently working on {currentPath.title} (Level {currentPath.level}).
        </p>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {LEARNING_PATHS.map((path) => {
            const doneCount = path.roomIds.filter((id) => user.completedRooms.includes(id)).length;
            const pct = Math.round((doneCount / path.roomIds.length) * 100);
            const pathDone = doneCount === path.roomIds.length;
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
                    <Icon
                      name={path.icon as IconName}
                      size={14}
                      color={pathDone ? "var(--primary)" : path.color}
                    />
                    {path.title}
                    {pathDone && <Icon name="check" size={13} color="var(--primary)" />}
                  </span>
                  <span className="mono" style={{ color: "var(--text-muted)" }}>
                    {doneCount}/{path.roomIds.length} · {pct}%
                  </span>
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
                      background: pathDone ? "var(--primary)" : path.color,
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

      {/* Account */}
      <GlassPanel hover style={{ padding: 24, borderRadius: "var(--radius-lg)" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 16,
            flexWrap: "wrap",
          }}
        >
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 700 }}>Account</h2>
            <p className="mono" style={{ fontSize: 13, color: "var(--text-secondary)" }}>{user.email}</p>
          </div>
          {confirmOut ? (
            <div style={{ display: "flex", gap: 10 }}>
              <button
                onClick={signOut}
                style={{
                  padding: "10px 18px",
                  background: "var(--error)",
                  color: "#fff",
                  border: "none",
                  borderRadius: "var(--radius-md)",
                  fontWeight: 600,
                  fontSize: 14,
                  fontFamily: "var(--font-mono)",
                  cursor: "pointer",
                }}
              >
                CONFIRM SIGN OUT
              </button>
              <button
                onClick={() => setConfirmOut(false)}
                style={{
                  padding: "10px 18px",
                  background: "transparent",
                  color: "var(--text-secondary)",
                  border: "1px solid var(--border)",
                  borderRadius: "var(--radius-md)",
                  fontWeight: 600,
                  fontSize: 14,
                  cursor: "pointer",
                }}
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              onClick={() => setConfirmOut(true)}
              style={{
                padding: "10px 18px",
                background: "transparent",
                color: "var(--error)",
                border: "1px solid var(--error)",
                borderRadius: "var(--radius-md)",
                fontWeight: 600,
                fontSize: 14,
                fontFamily: "var(--font-mono)",
                cursor: "pointer",
              }}
            >
              SIGN OUT
            </button>
          )}
        </div>
      </GlassPanel>
    </div>
  );
}
