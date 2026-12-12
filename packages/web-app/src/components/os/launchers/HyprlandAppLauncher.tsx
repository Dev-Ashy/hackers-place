"use client";

// ============================================================================
// HYPRLAND APPLICATION LAUNCHER (rofi-style, simulated)
// ============================================================================
// A centered, keyboard-driven launcher inspired by rofi/wofi on Wayland.
// Type to filter, arrows to move, Enter to launch, Esc to dismiss.
// ============================================================================

import { useEffect, useMemo, useRef, useState } from "react";
import { useEffectiveEnvironment } from "@/lib/os/store";
import { useWindowManager } from "@/lib/os/wm";
import { searchApplications, getApplications } from "@/lib/os/app-registry";
import { useNotify } from "@/lib/os/notify";
import { OSIcon } from "@/lib/os/icons";
import { useAuth } from "@/lib/auth";
import { appAccessState, requiredLevelFor } from "@/lib/os/appUnlocks";

interface HyprlandAppLauncherProps {
  onClose: () => void;
  onLock: () => void;
  onExit: () => void;
}

export default function HyprlandAppLauncher({ onClose }: HyprlandAppLauncherProps) {
  const { env, accent } = useEffectiveEnvironment();
  const open = useWindowManager((s) => s.open);
  const toast = useNotify((st) => st.toast);
  const { level } = useAuth();
  const [query, setQuery] = useState("");
  const [cursor, setCursor] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return getApplications(env.id).slice(0, 40);
    return searchApplications(env.id, q);
  }, [env.id, query]);

  useEffect(() => {
    setCursor(0);
  }, [query, env.id]);

  useEffect(() => {
    const el = listRef.current?.children[cursor] as HTMLElement | undefined;
    el?.scrollIntoView({ block: "nearest" });
  }, [cursor]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setCursor((c) => (results.length ? (c + 1) % results.length : 0));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setCursor((c) => (results.length ? (c - 1 + results.length) % results.length : 0));
      } else if (e.key === "Enter") {
        e.preventDefault();
        const app = results[cursor];
        if (app) {
          open(app.id);
          toast("info", "Opening", app.name);
          onClose();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [results, cursor, onClose, open, toast]);

  return (
    <>
      <div onClick={onClose} style={{ position: "fixed", inset: 0, zIndex: 799, background: "rgba(8,11,16,0.5)", backdropFilter: "blur(4px)" }} />
      <div
        style={{
          position: "absolute",
          top: "16%",
          left: "50%",
          transform: "translateX(-50%)",
          width: 560,
          maxWidth: "calc(100vw - 24px)",
          zIndex: 850,
          background: "rgba(17,20,27,0.96)",
          border: `1px solid ${accent}44`,
          borderRadius: 14,
          boxShadow: "0 24px 80px rgba(0,0,0,0.7)",
          backdropFilter: "blur(24px)",
          WebkitBackdropFilter: "blur(24px)",
          fontFamily: env.theme.font,
          overflow: "hidden",
          animation: "rofiIn .16s ease",
        }}
      >
        <style>{`@keyframes rofiIn { from { opacity: 0; transform: translateX(-50%) translateY(-8px) scale(.98); } to { opacity: 1; } }`}</style>

        {/* Input */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 14px", borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
          <OSIcon name="search" size={16} style={{ color: "#8b98a8" }} />
          <input
            ref={(inp) => inp?.focus()}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Launch… (${env.name})`}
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
          <span style={{ color: "#5a6675", fontSize: 10.5, fontFamily: env.theme.monoFont }}>Enter ↵</span>
        </div>

        {/* Results */}
        <div ref={listRef} style={{ maxHeight: 420, overflow: "auto", padding: 6 }}>
          {results.map((app, i) => {
            const locked = appAccessState(app.id, level) === "locked";
            const required = requiredLevelFor(app.id);
            return (
              <button
                key={app.id}
                onClick={() => {
                  open(app.id);
                  toast("info", "Opening", app.name);
                  onClose();
                }}
                onMouseEnter={() => setCursor(i)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  width: "100%",
                  padding: "9px 10px",
                  borderRadius: 9,
                  border: "none",
                  background: i === cursor ? `rgba(255,255,255,0.08)` : "transparent",
                  boxShadow: i === cursor ? `inset 0 0 0 1px ${accent}33` : "none",
                  cursor: "pointer",
                  textAlign: "left",
                  opacity: locked ? 0.7 : 1,
                }}
              >
                <OSIcon name={app.icon} size={22} style={{ color: app.color }} />
                <span style={{ flex: 1, color: "#eef2f6", fontSize: 13 }}>{app.name}</span>
                {locked ? (
                  <span style={{ color: "#ffb020", fontSize: 10.5, fontFamily: env.theme.monoFont, letterSpacing: ".04em" }}>
                    [ LOCKED ] Level {required}
                  </span>
                ) : (
                  <span style={{ color: "#5a6675", fontSize: 10.5, fontFamily: env.theme.monoFont, textTransform: "uppercase", letterSpacing: ".05em" }}>
                    {app.group ?? "app"}
                  </span>
                )}
              </button>
            );
          })}
          {results.length === 0 && (
            <div style={{ textAlign: "center", color: "#5a6675", padding: 18, fontSize: 12.5 }}>Nothing matches “{query}”.</div>
          )}
        </div>
      </div>
    </>
  );
}