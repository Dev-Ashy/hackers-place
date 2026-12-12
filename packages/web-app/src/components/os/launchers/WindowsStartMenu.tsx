"use client";

// ============================================================================
// WINDOWS 11 START MENU (simulated)
// ============================================================================
// A substantial Start experience: search box, pinned applications, a
// Recommended section, user profile, power controls and an All-apps view.
// Everything launches through the window manager (simulation only).
// ============================================================================

import { useEffect, useMemo, useState } from "react";
import { useEffectiveEnvironment } from "@/lib/os/store";
import { useWindowManager } from "@/lib/os/wm";
import { getApplications, searchApplications } from "@/lib/os/app-registry";
import { WINDOWS_PINNED_START, WINDOWS_RECOMMENDED } from "@/lib/os/app-registry";
import { OSIcon, type IconName } from "@/lib/os/icons";
import { useNotify } from "@/lib/os/notify";
import { useAuth } from "@/lib/auth";
import { appAccessState, requiredLevelFor } from "@/lib/os/appUnlocks";

interface StartMenuProps {
  onClose: () => void;
  onLock: () => void;
  onExit: () => void;
}

export default function WindowsStartMenu({ onClose, onLock, onExit }: StartMenuProps) {
  const { env, accent } = useEffectiveEnvironment();
  const open = useWindowManager((s) => s.open);
  const { user, level } = useAuth();
  const toast = useNotify((st) => st.toast);
  const [query, setQuery] = useState("");
  const [view, setView] = useState<"home" | "all">("home");
  const [highlight, setHighlight] = useState(0);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const pinned = useMemo(
    () => WINDOWS_PINNED_START.map((id) => getApplications("windows").find((a) => a.id === id)).filter(Boolean) as any[],
    []
  );
  const searchResults = useMemo(() => searchApplications("windows", query), [query]);
  const allApps = useMemo(
    () => searchResults.filter((a) => !WINDOWS_PINNED_START.includes(a.id)),
    [searchResults]
  );

  const launch = (appId: string) => {
    open(appId);
    toast("info", "Opening", getAppLabel(appId));
    onClose();
  };

  const recommendedAction = (action: string) => {
    const map: Record<string, string> = {
      "open notes": "notes",
      "open downloads": "downloads",
      "open objectives": "objectives",
      "open settings": "settings",
    };
    open(map[action] ?? "files");
    onClose();
  };

  const initials = (user?.displayName?.slice(0, 2) || "FS").toUpperCase();

  return (
    <>
      <div onClick={onClose} style={{ position: "fixed", inset: 0, zIndex: 799 }} />
      <div
        style={{
          position: "absolute",
          bottom: 52,
          left: 8,
          width: 560,
          maxWidth: "calc(100vw - 16px)",
          maxHeight: "calc(100% - 76px)",
          display: "flex",
          flexDirection: "column",
          zIndex: 850,
          background: "rgba(22,24,29,0.96)",
          border: `1px solid ${accent}33`,
          borderRadius: 14,
          boxShadow: "0 28px 90px rgba(0,0,0,0.72)",
          backdropFilter: "blur(26px)",
          WebkitBackdropFilter: "blur(26px)",
          fontFamily: env.theme.font,
          animation: "osPanelIn .18s ease",
          overflow: "hidden",
        }}
      >
        <style>{`@keyframes osPanelIn { from { opacity: 0; transform: translateY(10px) scale(.98); } to { opacity: 1; transform: none; } }`}</style>

        {/* Search */}
        <div style={{ padding: "16px 16px 10px" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              background: "rgba(255,255,255,0.06)",
              border: `1px solid ${accent}44`,
              borderRadius: 12,
              padding: "8px 12px",
            }}
          >
            <OSIcon name="search" size={15} style={{ color: "#8b98a8" }} />
            <input
              autoFocus
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setHighlight(0);
              }}
              placeholder="Search for apps, tools and files…"
              spellCheck={false}
              aria-label="Search"
              style={{
                flex: 1,
                background: "transparent",
                border: "none",
                outline: "none",
                color: "#eef2f6",
                fontSize: 13.5,
                fontFamily: env.theme.font,
              }}
            />
          </div>
        </div>

        <div style={{ flex: 1, minHeight: 0, overflow: "auto", padding: "2px 16px" }}>
          {view === "home" && !query ? (
            <>
              {/* Pinned */}
              <SectionLabel>Pinned</SectionLabel>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 6 }}>
                {pinned.map((a) => (
                  <Tile key={a.id} def={a} accent={accent} level={level} onClick={() => launch(a.id)} />
                ))}
              </div>

              {/* Recommended */}
              <SectionLabel>Recommended</SectionLabel>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 6, paddingBottom: 8 }}>
                {WINDOWS_RECOMMENDED.map((r) => (
                  <button
                    key={r.id}
                    onClick={() => recommendedAction(r.action)}
                    onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.05)")}
                    onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      padding: "8px 10px",
                      borderRadius: 9,
                      background: "transparent",
                      border: "1px solid transparent",
                      cursor: "pointer",
                      textAlign: "left",
                    }}
                  >
                    <span
                      style={{
                        width: 30,
                        height: 30,
                        borderRadius: 8,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        background: "rgba(255,255,255,0.06)",
                        color: "#dbe4ee",
                      }}
                    >
                      <OSIcon name={r.icon as IconName} size={16} style={{ color: accent }} />
                    </span>
                    <span style={{ fontSize: 12, color: "#e6edf3", lineHeight: 1.3 }}>{r.label}</span>
                  </button>
                ))}
              </div>
              <div style={{ textAlign: "right", padding: "0 2px 10px" }}>
                <button
                  onClick={() => setView("all")}
                  style={{ background: "transparent", border: "none", color: "#8b98a8", fontSize: 11.5, cursor: "pointer" }}
                >
                  All apps ›
                </button>
              </div>
            </>
          ) : (
            <>
              <SectionLabel>{query ? `Results for “${query}”` : "All apps"}</SectionLabel>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 4, paddingBottom: 12 }}>
                {searchResults.map((a) => (
                  <Tile key={a.id} def={a} accent={accent} level={level} onClick={() => launch(a.id)} />
                ))}
              </div>
              {searchResults.length === 0 && (
                <div style={{ textAlign: "center", color: "#5a6675", padding: 22, fontSize: 12.5 }}>
                  No apps match “{query}”. This is a simulated catalog — try “nmap”, “notepad” or “settings”.
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 16px", borderTop: "1px solid rgba(255,255,255,0.07)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flex: 1, minWidth: 0 }}>
            <span
              style={{
                width: 30,
                height: 30,
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: `linear-gradient(135deg, ${accent}, ${env.theme.accent2})`,
                color: "#0b0e13",
                fontSize: 11,
                fontWeight: 800,
                flexShrink: 0,
              }}
            >
              {initials}
            </span>
            <span style={{ fontSize: 12.5, color: "#eef2f6", fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {user?.displayName || "student"}
            </span>
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            <PowerBtn icon="lock" title="Lock" onClick={() => { onClose(); onLock(); }} />
            <PowerBtn icon="exit" title="Exit workspace" onClick={() => { onClose(); onExit(); }} />
          </div>
        </div>
      </div>
    </>
  );
}

function getAppLabel(appId: string): string {
  const map: Record<string, string> = { browser: "Microsoft Edge", files: "File Explorer", terminal: "Windows Terminal" };
  return map[appId] ?? appId;
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ fontSize: 10.5, fontWeight: 700, textTransform: "uppercase", letterSpacing: ".08em", color: "#5a6675", padding: "10px 2px 6px" }}>
      {children}
    </div>
  );
}

function Tile({ def, accent, level, onClick }: { def: any; accent: string; level: number; onClick: () => void }) {
  const locked = appAccessState(def.id, level) === "locked";
  const required = requiredLevelFor(def.id);
  return (
    <button
      onClick={onClick}
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 6,
        padding: "9px 4px",
        background: "transparent",
        border: `1px solid transparent`,
        borderRadius: 10,
        cursor: "pointer",
        opacity: locked ? 0.7 : 1,
      }}
      onMouseEnter={(e) => (e.currentTarget.style.background = `rgba(255,255,255,0.05)`)}
      onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
    >
      <div style={{ position: "relative" }}>
        <OSIcon name={def.icon} size={26} style={{ color: def.color }} />
        {locked && (
          <span
            style={{
              position: "absolute",
              right: -8,
              bottom: -5,
              width: 14,
              height: 14,
              borderRadius: "50%",
              background: "#ffb020",
              border: "2px solid rgba(22,24,29,0.98)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <OSIcon name="lock" size={8} style={{ color: "#16181d" }} />
          </span>
        )}
      </div>
      <span style={{ fontSize: 10.5, color: "#c6d0da", textAlign: "center", lineHeight: 1.2 }}>
        {locked ? `${def.name} · Lv ${required}` : def.name}
      </span>
    </button>
  );
}

function PowerBtn({ icon, title, onClick }: { icon: "lock" | "exit"; title: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      title={title}
      style={{
        width: 36,
        height: 34,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "rgba(255,255,255,0.05)",
        border: "1px solid rgba(255,255,255,0.1)",
        borderRadius: 9,
        color: "#9aa7b4",
        cursor: "pointer",
      }}
    >
      <OSIcon name={icon} size={15} />
    </button>
  );
}