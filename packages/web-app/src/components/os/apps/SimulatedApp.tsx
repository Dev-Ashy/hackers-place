"use client";

// ============================================================================
// F SOCIETY — Simulated application window
// ============================================================================
// Opened when a learner launches an application that has no real implementation
// in the simulation engine. It is a convincing, OS-styled placeholder that
// states clearly the app is represented inside the simulation — and that no
// real host application was ever launched. A click always produces a visible
// window (never a silent no-op).
// ============================================================================

import { useMemo } from "react";
import { useEffectiveEnvironment } from "@/lib/os/store";
import { getAppDef, type AppDef } from "@/lib/os/apps";
import { OSIcon } from "@/lib/os/icons";
import { useNotify } from "@/lib/os/notify";
import type { AppProps } from "@/lib/os/apps";

export default function SimulatedApp({ appId, winId }: AppProps) {
  const { env, accent } = useEffectiveEnvironment();
  const toast = useNotify((st) => st.toast);
  const def: AppDef | null = useMemo(() => getAppDef(appId), [appId]);

  const name = def?.name ?? "Application";
  const icon = def?.icon ?? "app-grid";
  const color = def?.color ?? accent;
  const version = def?.version ?? "simulated build";
  const description = def?.description ?? "This application is represented in the simulation environment.";

  return (
    <div style={{ flex: 1, minHeight: 0, display: "flex", alignItems: "center", justifyContent: "center", background: "#0b0f14", fontFamily: env.theme.font, padding: 24, position: "relative", overflow: "hidden" }}>
      {/* Subtle brand watermark */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(700px 320px at 50% 112%, ${color}1f 0%, transparent 60%)`,
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "relative",
          width: "100%",
          maxWidth: 460,
          textAlign: "center",
          background: "rgba(16,21,29,0.86)",
          border: `1px solid ${accent}33`,
          borderRadius: 16,
          padding: "34px 28px",
          boxShadow: "0 24px 70px rgba(0,0,0,0.55)",
          animation: "osPanelIn .18s ease",
        }}
      >
        <div
          style={{
            width: 72,
            height: 72,
            margin: "0 auto 16px",
            borderRadius: 18,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: `${color}1a`,
            border: `1px solid ${color}55`,
            color,
            boxShadow: `0 0 30px ${color}22`,
          }}
        >
          <OSIcon name={icon} size={38} />
        </div>

        <div style={{ fontSize: 18, fontWeight: 800, color: "#eef2f6", letterSpacing: ".01em" }}>{name}</div>
        <div style={{ fontSize: 11, color: "#5a6675", fontFamily: env.theme.monoFont, marginTop: 3 }}>
          {env.name} · {version}
        </div>

        <div
          style={{
            display: "inline-block",
            margin: "18px 0 14px",
            padding: "4px 12px",
            borderRadius: 999,
            background: `${accent}20`,
            border: `1px solid ${accent}55`,
            color: accent,
            fontSize: 10.5,
            fontWeight: 800,
            letterSpacing: ".14em",
            fontFamily: env.theme.monoFont,
          }}
        >
          SIMULATED APPLICATION
        </div>

        <p style={{ fontSize: 12.5, lineHeight: 1.6, color: "#9fb0bf", margin: "0 auto", maxWidth: 340 }}>
          {description}
          <br />
          <span style={{ color: "#64748b" }}>
            No real host application was launched — everything stays inside the F Society simulation.
          </span>
        </p>

        <div style={{ marginTop: 22 }}>
          <button
            autoFocus
            onClick={() => {
              useWindowManagerClose(winId);
              toast("info", name, "Application window closed (simulated).");
            }}
            style={{
              padding: "9px 22px",
              borderRadius: 9,
              border: "none",
              background: accent,
              color: "#0b0e13",
              fontWeight: 800,
              fontSize: 12.5,
              cursor: "pointer",
            }}
          >
            CLOSE
          </button>
        </div>
      </div>
    </div>
  );
}

// Lazy import avoids a cycle (wm → apps → SimulatedApp → wm).
function useWindowManagerClose(winId: string) {
  void import("@/lib/os/wm").then((m) => m.useWindowManager.getState().close(winId));
}