"use client";

// ============================================================================
// GNOME ACTIVITIES OVERVIEW (simulated)
// ============================================================================
// The GNOME launcher: full-screen Activities view with a search box, a
// grouped application grid, a dock-style favourites row and a live workspace
// overview (mini pager). Used by Ubuntu, Debian, Kali and Parrot.
// ============================================================================

import { useEffect, useMemo, useState } from "react";
import { useEffectiveEnvironment } from "@/lib/os/store";
import { useWindowManager } from "@/lib/os/wm";
import { getApplicationGroups, searchApplications } from "@/lib/os/app-registry";
import { useNotify } from "@/lib/os/notify";
import { OSIcon } from "@/lib/os/icons";
import { useAuth } from "@/lib/auth";
import { appAccessState, requiredLevelFor } from "@/lib/os/appUnlocks";

interface GnomeOverviewProps {
  onClose: () => void;
  onLock: () => void;
  onExit: () => void;
}

export default function GnomeOverview({ onClose, onLock, onExit }: GnomeOverviewProps) {
  const { env, accent } = useEffectiveEnvironment();
  const open = useWindowManager((s) => s.open);
  const windows = useWindowManager((s) => s.windows);
  const order = useWindowManager((s) => s.order);
  const activeWorkspace = useWindowManager((s) => s.activeWorkspace);
  const setWorkspace = useWindowManager((s) => s.setWorkspace);
  const toast = useNotify((st) => st.toast);
  const { level } = useAuth();
  const [query, setQuery] = useState("");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const groups = useMemo(() => getApplicationGroups(env.id), [env.id]);
  const results = useMemo(() => searchApplications(env.id, query), [env.id, query]);

  const launch = (appId: string) => {
    open(appId);
    toast("info", "Starting", env.terminology[appId] ?? getAppName(appId));
    onClose();
  };  // Workspace overview data (mini pager).
  const wsWindows = useMemo(
    () =>
      Array.from({ length: 4 }, (_, i) =>
        order.filter((id) => windows[id] && windows[id].workspace === i && !windows[id].minimized)
      ),
    [order, windows]
  );

  return (
    <>
      <div onClick={onClose} style={{ position: "fixed", inset: 0, zIndex: 799, background: "rgba(8,11,16,0.55)", backdropFilter: "blur(6px)" }} />
      <div
        style={{
          position: "absolute",
          inset: "46px 0 0 0",
          zIndex: 850,
          overflow: "auto",
          fontFamily: env.theme.font,
          animation: "osPanelIn .18s ease",
        }}
      >
        <style>{`@keyframes osPanelIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }`}</style>

        <div style={{ maxWidth: 960, margin: "28px auto 60px", padding: "0 20px" }}>
          {/* Search */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              background: "rgba(20,24,32,0.92)",
              border: `1.5px solid ${accent}55`,
              borderRadius: 999,
              padding: "12px 20px",
              boxShadow: "0 12px 40px rgba(0,0,0,0.5)",
            }}
          >
            <OSIcon name="search" size={18} style={{ color: "#8b98a8" }} />
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Type to search… (${env.name})`}
              spellCheck={false}
              style={{
                flex: 1,
                background: "transparent",
                border: "none",
                outline: "none",
                color: "#eef2f6",
                fontSize: 15,
                fontFamily: env.theme.font,
              }}
            />
            <span style={{ color: "#5a6675", fontSize: 11, fontFamily: env.theme.monoFont }}>ESC</span>
          </div>

          {/* Apps */}
          <div style={{ marginTop: 26 }}>
            {query ? (
              <OverviewGrid
                heading={`Results for “${query}”`}
                apps={results}
                accent={accent}
                env={env}
                level={level}
                onLaunch={launch}
                empty={
                  <EmptyState
                    query={query}
                    hint={env.id === "kali" || env.id === "parrot" ? "Try “nmap”, “wireshark” or “burp”." : "Try “firefox”, “terminal” or “settings”."}
                  />
                }
              />
            ) : (
              groups.map((g) => (
                <OverviewGrid key={g.group} heading={g.group} apps={g.apps} accent={accent} env={env} level={level} onLaunch={launch} />
              ))
            )}
          </div>

          {/* Workspaces overview */}
          <div style={{ marginTop: 34 }}>
            <div style={{ fontSize: 11, fontWeight: 800, textTransform: "uppercase", letterSpacing: ".1em", color: "#7a8794", marginBottom: 10 }}>
              Workspaces
            </div>
            <div style={{ display: "flex", gap: 12 }}>
              {wsWindows.map((wins, i) => (
                <button
                  key={i}
                  onClick={() => {
                    setWorkspace(i);
                    onClose();
                  }}
                  style={{
                    flex: 1,
                    minWidth: 0,
                    padding: 8,
                    borderRadius: 12,
                    border: activeWorkspace === i ? `2px solid ${accent}` : "2px solid rgba(255,255,255,0.1)",
                    background: "rgba(16,20,28,0.85)",
                    cursor: "pointer",
                    display: "flex",
                    flexDirection: "column",
                    gap: 6,
                  }}
                >
                  <span style={{ fontSize: 10.5, color: "#8b98a8" }}>{i + 1}</span>
                  {wins.length === 0 && (
                    <span style={{ height: 34, borderRadius: 6, border: "1px dashed rgba(255,255,255,0.08)", display: "flex", alignItems: "center", justifyContent: "center", color: "#3a4553", fontSize: 10 }}>
                      empty
                    </span>
                  )}
                  {wins.map((id) => (
                    <span
                      key={id}
                      style={{
                        height: 32,
                        borderRadius: 6,
                        background: "rgba(255,255,255,0.07)",
                        display: "flex",
                        alignItems: "center",
                        padding: "0 8px",
                        fontSize: 10.5,
                        color: "#c6d0da",
                        overflow: "hidden",
                        whiteSpace: "nowrap",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {windows[id].title || windows[id].appId}
                    </span>
                  ))}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function getAppName(appId: string): string {
  const map: Record<string, string> = { browser: "Firefox", files: "Files", terminal: "Terminal" };
  return map[appId] ?? appId;
}

function OverviewGrid({
  heading,
  apps,
  accent,
  env,
  level,
  onLaunch,
  empty,
}: {
  heading: string;
  apps: any[];
  accent: string;
  env: any;
  level: number;
  onLaunch: (id: string) => void;
  empty?: React.ReactNode;
}) {
  return (
    <div style={{ marginBottom: 22 }}>
      <div style={{ fontSize: 11, fontWeight: 800, textTransform: "uppercase", letterSpacing: ".1em", color: "#7a8794", marginBottom: 10 }}>
        {heading}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(104px, 1fr))", gap: 8 }}>
        {apps.map((a) => {
          const locked = appAccessState(a.id, level) === "locked";
          const required = requiredLevelFor(a.id);
          return (
            <button
              key={a.id}
              onClick={() => onLaunch(a.id)}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 8,
                padding: "14px 8px",
                borderRadius: 14,
                background: "rgba(20,24,32,0.82)",
                border: `1px solid ${a.id === "browser" ? accent + "44" : "rgba(255,255,255,0.07)"}`,
                cursor: "pointer",
                transition: "transform .12s ease, background .12s ease",
                opacity: locked ? 0.72 : 1,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "rgba(255,255,255,0.07)";
                e.currentTarget.style.transform = "translateY(-2px)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "rgba(20,24,32,0.82)";
                e.currentTarget.style.transform = "none";
              }}
            >
              <div style={{ position: "relative" }}>
                <OSIcon name={a.icon} size={34} style={{ color: a.color }} />
                {locked && (
                  <span
                    style={{
                      position: "absolute",
                      right: -8,
                      bottom: -4,
                      width: 16,
                      height: 16,
                      borderRadius: "50%",
                      background: "#ffb020",
                      border: "2px solid rgba(20,24,32,0.95)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <OSIcon name="lock" size={9} style={{ color: "#141821" }} />
                  </span>
                )}
              </div>
              <span style={{ fontSize: 11, color: "#eef2f6", textAlign: "center", lineHeight: 1.25 }}>{a.name}</span>
              {locked ? (
                <span style={{ fontSize: 9.5, fontWeight: 700, color: "#ffb020", letterSpacing: ".04em" }}>[ LOCKED ] Level {required}</span>
              ) : (
                <span style={{ fontSize: 9.5, color: "#3a4553" }}>Available</span>
              )}
            </button>
          );
        })}
        {apps.length === 0 && (empty ?? <div style={{ gridColumn: "1/-1", textAlign: "center", color: "#5a6675", padding: 18, fontSize: 12.5 }}>No applications found.</div>)}
      </div>
    </div>
  );
}

function EmptyState({ query, hint }: { query: string; hint: string }) {
  return (
    <div style={{ gridColumn: "1/-1", textAlign: "center", color: "#5a6675", padding: 22, fontSize: 12.5 }}>
      No applications match “{query}”. <span style={{ color: "#8b98a8" }}>{hint}</span>
    </div>
  );
}