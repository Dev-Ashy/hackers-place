"use client";

// ============================================================================
// CYBER ARENA OS — Application Access (level-locked apps)
// ============================================================================
// Shown instead of the real application window when the app is locked behind
// an F Society level. Rendered inside a normal OS window (movable, resizable,
// closable) so locked apps still "open" — they just open this access panel.
// ============================================================================

import { useAuth } from "@/lib/auth";
import { useEffectiveEnvironment } from "@/lib/os/store";
import { useWindowManager } from "@/lib/os/wm";
import { OSIcon } from "@/lib/os/icons";
import type { AppProps } from "@/lib/os/apps";

export default function AppLockedApp(props: AppProps) {
  const { env, accent } = useEffectiveEnvironment();
  const { level } = useAuth();
  const open = useWindowManager((s) => s.open);
  const close = useWindowManager((s) => s.close);
  const st = (props.appState ?? {}) as {
    targetAppId?: string;
    name?: string;
    icon?: string;
    minimumLevel?: number;
    reason?: string;
  };
  const required = st.minimumLevel ?? 1;
  const missing = Math.max(0, required - level);

  return (
    <div style={{ flex: 1, minHeight: 0, display: "flex", alignItems: "center", justifyContent: "center", padding: 20, background: "#0d1117", fontFamily: env.theme.font }}>
      <div style={{ width: "100%", maxWidth: 420, borderRadius: 16, border: `1px solid ${accent}44`, background: "rgba(16,20,28,0.9)", overflow: "hidden" }}>
        {/* Header */}
        <div style={{ padding: "14px 18px", borderBottom: "1px solid rgba(255,255,255,0.07)", display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 40, height: 40, borderRadius: 10, background: `${accent}1a`, border: `1px solid ${accent}44`, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <OSIcon name={(st.icon as any) ?? "lock"} size={20} style={{ color: accent }} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: ".08em", textTransform: "uppercase", color: "#7a8794" }}>
              Application Access
            </div>
            <div style={{ fontSize: 15, fontWeight: 800, color: "#e6edf3", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {st.name ?? "Application"}
            </div>
          </div>
        </div>

        {/* Body */}
        <div style={{ padding: 18 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
            <span style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: ".1em", textTransform: "uppercase", color: "#9aa7b4" }}>Status</span>
            <span style={{ fontSize: 11, fontWeight: 800, color: "#ffb020", background: "#ffb0201a", border: "1px solid #ffb02044", borderRadius: 999, padding: "2px 10px" }}>
              Restricted
            </span>
          </div>

          <div style={{ padding: 14, borderRadius: 12, background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}>
            <div style={{ fontSize: 12.5, color: "#9aa7b4", lineHeight: 1.6 }}>
              <span style={{ color: "#e6edf3", fontWeight: 700 }}>F Society Level {required}</span> required to access{" "}
              <span style={{ color: "#e6edf3" }}>{st.name ?? "this application"}</span>.
            </div>
            {st.reason && (
              <div style={{ fontSize: 12, color: "#7a8794", marginTop: 6 }}>
                Requirement: {st.reason}
              </div>
            )}
            <div style={{ marginTop: 12, paddingTop: 12, borderTop: "1px dashed rgba(255,255,255,0.08)", display: "flex", justifyContent: "space-between", fontSize: 12.5 }}>
              <span style={{ color: "#7a8794" }}>Current level</span>
              <span style={{ color: "#e6edf3", fontWeight: 700, fontFamily: env.theme.monoFont }}>{level}</span>
            </div>
            {missing > 0 && (
              <div style={{ marginTop: 6, display: "flex", justifyContent: "space-between", fontSize: 12.5 }}>
                <span style={{ color: "#7a8794" }}>Levels remaining</span>
                <span style={{ color: "#ffb020", fontWeight: 700, fontFamily: env.theme.monoFont }}>{missing}</span>
              </div>
            )}
          </div>

          <button
            onClick={() => {
              close(props.winId);
              open("objectives");
            }}
            style={{
              marginTop: 14,
              width: "100%",
              padding: "10px 14px",
              borderRadius: 10,
              border: `1px solid ${accent}55`,
              background: `${accent}14`,
              color: "#e6edf3",
              fontSize: 12.5,
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            View requirements
          </button>
        </div>
      </div>
    </div>
  );
}
