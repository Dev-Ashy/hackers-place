"use client";

import { useMemo, useState } from "react";
import { LEARNING_PATHS } from "@/lib/paths";
import { useAuth } from "@/lib/auth";
import { Icon, type IconName } from "@/components/icons";
import type { RoomMeta } from "@/app/rooms/page";
import Badge from "@/components/ui/Badge";

const DIFFICULTY_COLORS: Record<string, string> = {
  easy: "#74e930",
  medium: "#ffc13d",
  hard: "#ff7a45",
  insane: "#ff4d5e",
};

const CATEGORY_COLORS: Record<string, string> = {
  web: "#3b82f6",
  network: "#22d3ee",
  linux: "#8b5cf6",
  crypto: "#f59e0b",
  fundamentals: "#22c55e",
  forensics: "#14b8a6",
  osint: "#a855f7",
  windows: "#0ea5e9",
  programming: "#ec4899",
};

interface Props {
  rooms: RoomMeta[];
}

export default function RoomsBrowser({ rooms }: Props) {
  const { user, level } = useAuth();
  const [expanded, setExpanded] = useState<string | null>(
    user ? null : LEARNING_PATHS[0].id
  );

  const byId = useMemo(() => {
    const map = new Map<string, RoomMeta>();
    for (const r of rooms) map.set(r.id, r);
    return map;
  }, [rooms]);

  const completed = new Set(user?.completedRooms ?? []);

  const toggle = (id: string) => setExpanded((cur) => (cur === id ? null : id));

  return (
    <div style={{ maxWidth: 1080, margin: "0 auto", padding: "40px 24px" }}>
      {/* Header */}
      <div
        style={{
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 16,
          marginBottom: 32,
        }}
      >
        <div>
          <p className="mono-caps" style={{ color: "var(--secondary)", marginBottom: 6 }}>
            OPERATIONS
          </p>
          <h1
            style={{
              fontSize: 30,
              fontWeight: 800,
              letterSpacing: "-0.5px",
            }}
          >
            Rooms
          </h1>
          <p style={{ color: "var(--text-secondary)", fontSize: 14, marginTop: 4 }}>
            Pick a track and work your way through the levels
          </p>
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            background: "var(--glass-bg)",
            border: "1px solid var(--border)",
            borderRadius: "var(--radius-md)",
            padding: "10px 16px",
          }}
        >
          <Icon name="star" size={18} color="var(--warning)" />
          <div>
            <div className="mono-caps" style={{ fontSize: 10, color: "var(--text-muted)" }}>Your level</div>
            <div className="mono" style={{ fontSize: 18, fontWeight: 800 }}>Level {level}</div>
          </div>
          {user && (
            <span
              className="mono-caps"
              style={{
                marginLeft: 8,
                padding: "4px 12px",
                borderRadius: 999,
                background: "var(--bg-inset)",
                border: "1px solid var(--border)",
                fontSize: 10.5,
                color: "var(--text-secondary)",
              }}
            >
              {completed.size}/{rooms.length} done
            </span>
          )}
        </div>
      </div>

      {!user && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 16,
            flexWrap: "wrap",
            background: "rgba(196,30,58,0.08)",
            border: "1px solid rgba(255,0,60,0.3)",
            borderRadius: "var(--radius-md)",
            padding: "16px 20px",
            marginBottom: 32,
          }}
        >
          <p style={{ fontSize: 14, color: "var(--text-secondary)" }}>
            Join the collective to track your progress, pick an attack machine, and unlock higher levels.
          </p>
          <a
            href="/signup"
            style={{
              padding: "10px 20px",
              background: "var(--primary)",
              color: "#ffffff",
              borderRadius: "var(--radius-md)",
              fontWeight: 700,
              fontSize: 14,
              fontFamily: "var(--font-mono)",
              letterSpacing: "0.04em",
              whiteSpace: "nowrap",
            }}
          >
            JOIN F SOCIETY
          </a>
        </div>
      )}

      {/* Free play callout */}
      <a
        href="/workspace"
        style={{
          display: "flex",
          alignItems: "center",
          gap: 18,
          background:
            "linear-gradient(120deg, rgba(196,30,58,0.1), rgba(255,0,60,0.06))",
          border: "1px solid rgba(255,0,60,0.32)",
          borderRadius: "var(--radius-lg)",
          padding: "18px 22px",
          marginBottom: 28,
          textDecoration: "none",
          flexWrap: "wrap",
        }}
      >
        <div
          style={{
            width: 46,
            height: 46,
            borderRadius: 12,
            background: "rgba(196,30,58,0.14)",
            border: "1px solid rgba(255,0,60,0.4)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            color: "var(--primary)",
          }}
        >
          <Icon name="shield" size={22} />
        </div>
        <div style={{ flex: 1, minWidth: 220 }}>
          <div className="mono-caps" style={{ color: "var(--primary)", fontSize: 10, marginBottom: 3 }}>
            FREE PLAY · NO OBJECTIVES
          </div>
          <div style={{ fontSize: 16, fontWeight: 800, color: "var(--text-primary)" }}>
            Open a machine and explore freely
          </div>
          <div style={{ fontSize: 13, color: "var(--text-secondary)", marginTop: 2 }}>
            Six fully simulated workstations — boot any one, try any command. Nothing can touch
            your real computer.
          </div>
        </div>
        <div
          style={{
            padding: "10px 18px",
            borderRadius: "var(--radius-md)",
            background: "var(--primary)",
            color: "#ffffff",
            fontWeight: 700,
            fontSize: 14,
            fontFamily: "var(--font-mono)",
            letterSpacing: "0.04em",
            whiteSpace: "nowrap",
          }}
        >
          LAUNCH FREE PLAY →
        </div>
      </a>

      {/* Path cards */}
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {LEARNING_PATHS.map((path) => {
          const pathRooms = path.roomIds
            .map((id) => byId.get(id))
            .filter((r): r is RoomMeta => !!r);
          const totalPoints = pathRooms.reduce((s, r) => s + r.points, 0);
          const doneCount = pathRooms.filter((r) => completed.has(r.id)).length;
          const progress = pathRooms.length ? Math.round((doneCount / pathRooms.length) * 100) : 0;
          const isLocked = level < path.level;
          const isDone = doneCount === pathRooms.length && pathRooms.length > 0;
          const isExpanded = expanded === path.id;

          return (
            <div
              key={path.id}
              className="glass-panel"
              style={{
                borderRadius: "var(--radius-lg)",
                overflow: "hidden",
                borderTop: isLocked ? "2px solid var(--border)" : `2px solid ${path.color}`,
                opacity: isLocked ? 0.7 : 1,
                padding: 0,
              }}
            >
              {/* Card header */}
              <div
                role="button"
                tabIndex={0}
                onClick={() => !isLocked && toggle(path.id)}
                onKeyDown={(e) => {
                  if (!isLocked && (e.key === "Enter" || e.key === " ")) toggle(path.id);
                }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 20,
                  padding: 24,
                  cursor: isLocked ? "not-allowed" : "pointer",
                  flexWrap: "wrap",
                }}
              >
                <div
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: 14,
                    background: `color-mix(in srgb, ${path.color} 14%, transparent)`,
                    border: `1px solid color-mix(in srgb, ${path.color} 30%, transparent)`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <Icon name={path.icon as IconName} size={26} color={path.color} />
                </div>

                <div style={{ flex: 1, minWidth: 200 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                    <span
                      className="mono-caps"
                      style={{
                        fontSize: 10,
                        color: path.color,
                        background: `color-mix(in srgb, ${path.color} 10%, transparent)`,
                        border: `1px solid color-mix(in srgb, ${path.color} 30%, transparent)`,
                        borderRadius: 6,
                        padding: "2px 8px",
                      }}
                    >
                      LEVEL {path.level}
                    </span>
                    <h2 style={{ fontSize: 20, fontWeight: 800 }}>{path.title}</h2>
                    {isDone && (
                      <span
                        style={{
                          fontSize: 12,
                          fontWeight: 600,
                          color: "var(--primary)",
                          display: "flex",
                          alignItems: "center",
                          gap: 4,
                        }}
                      >
                        <Icon name="check" size={14} /> Completed
                      </span>
                    )}
                    {isLocked && (
                      <span
                        style={{
                          fontSize: 12,
                          fontWeight: 600,
                          color: "var(--text-muted)",
                          display: "flex",
                          alignItems: "center",
                          gap: 4,
                        }}
                      >
                        <Icon name="lock" size={13} /> Requires Level {path.level}
                      </span>
                    )}
                  </div>
                  <p style={{ fontSize: 14, color: "var(--text-secondary)", marginTop: 6 }}>
                    {path.description}
                  </p>
                </div>

                <div style={{ textAlign: "right", minWidth: 150 }}>
                  <div className="mono" style={{ fontSize: 13, color: "var(--text-muted)" }}>
                    {pathRooms.length} rooms · {totalPoints} pts
                  </div>
                  <div
                    style={{
                      marginTop: 10,
                      height: 6,
                      background: "var(--bg-inset)",
                      borderRadius: 3,
                      overflow: "hidden",
                      width: 150,
                      border: "1px solid var(--border)",
                    }}
                  >
                    <div
                      style={{
                        height: "100%",
                        width: `${progress}%`,
                        background: isDone ? "var(--primary)" : path.color,
                        borderRadius: 3,
                        transition: "width .3s",
                      }}
                    />
                  </div>
                  <div className="mono" style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 4 }}>
                    {doneCount}/{pathRooms.length} complete
                  </div>
                </div>

                {isLocked ? (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      padding: "10px 18px",
                      borderRadius: "var(--radius-md)",
                      border: "1px solid var(--border)",
                      color: "var(--text-muted)",
                      fontSize: 14,
                      fontWeight: 600,
                      fontFamily: "var(--font-mono)",
                    }}
                  >
                    <Icon name="lock" size={16} /> LOCKED
                  </div>
                ) : (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                      padding: "10px 18px",
                      borderRadius: "var(--radius-md)",
                      background: isExpanded ? "transparent" : path.color,
                      border: isExpanded ? `1px solid ${path.color}` : "none",
                      color: isExpanded ? path.color : "#061000",
                      fontSize: 14,
                      fontWeight: 700,
                      fontFamily: "var(--font-mono)",
                      letterSpacing: "0.03em",
                    }}
                  >
                    {isExpanded ? "CLOSE" : "START"}
                    <Icon
                      name="chevron"
                      size={16}
                      color={isExpanded ? path.color : "#061000"}
                      strokeWidth={2}
                    />
                  </div>
                )}
              </div>

              {/* Expanded room list */}
              {isExpanded && !isLocked && (
                <div
                  style={{
                    borderTop: "1px solid var(--border)",
                    background: "rgba(0,0,0,0.18)",
                    padding: "16px 24px 24px",
                  }}
                >
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    {pathRooms.map((room, i) => {
                      const roomDone = completed.has(room.id);
                      return (
                        <div
                          key={room.id}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 16,
                            padding: "14px 16px",
                            background: "var(--glass-bg)",
                            border: `1px solid ${roomDone ? "var(--primary)" : "var(--border)"}`,
                            borderRadius: "var(--radius-md)",
                            flexWrap: "wrap",
                          }}
                        >
                          <div
                            style={{
                              width: 28,
                              height: 28,
                              borderRadius: "50%",
                              background: roomDone ? "var(--primary)" : "var(--bg-inset)",
                              border: `1px solid ${roomDone ? "var(--primary)" : "var(--border)"}`,
                              color: roomDone ? "#ffffff" : "var(--text-muted)",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              fontSize: 13,
                              fontWeight: 700,
                              flexShrink: 0,
                            }}
                          >
                            {roomDone ? <Icon name="check" size={13} color="#ffffff" /> : i + 1}
                          </div>
                          <div style={{ flex: 1, minWidth: 180 }}>
                            <div style={{ fontSize: 15, fontWeight: 700 }}>{room.name}</div>
                            <div
                              style={{
                                fontSize: 12,
                                color: "var(--text-muted)",
                                marginTop: 2,
                                display: "flex",
                                gap: 10,
                                flexWrap: "wrap",
                                alignItems: "center",
                              }}
                            >
                              <span
                                className="mono-caps"
                                style={{
                                  color: DIFFICULTY_COLORS[room.difficulty] ?? "var(--text-secondary)",
                                  fontWeight: 700,
                                }}
                              >
                                {room.difficulty}
                              </span>
                              <span
                                className="mono-caps"
                                style={{
                                  color: (CATEGORY_COLORS[room.category] ?? "var(--text-secondary)") + "cc",
                                }}
                              >
                                {room.category}
                              </span>
                              <span className="mono">~{room.estimatedMinutes} min</span>
                              <span className="mono">{room.points} pts</span>
                            </div>
                          </div>
                          <a
                            href={`/rooms/${room.slug}`}
                            style={{
                              padding: "9px 22px",
                              borderRadius: "var(--radius-md)",
                              background: roomDone ? "transparent" : "var(--primary)",
                              border: roomDone ? "1px solid var(--primary)" : "none",
                              color: roomDone ? "var(--primary)" : "#ffffff",
                              fontWeight: 700,
                              fontSize: 14,
                              fontFamily: "var(--font-mono)",
                              letterSpacing: "0.04em",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {roomDone ? "REPLAY" : "START"}
                          </a>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
