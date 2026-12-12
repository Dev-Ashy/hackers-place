"use client";

// ============================================================================
// CYBER ARENA OS — System tray (network, volume, battery, power)
// ============================================================================

import { useEffect, useState } from "react";
import { useEffectiveEnvironment } from "@/lib/os/store";
import { OSIcon } from "@/lib/os/icons";
import { useSession } from "@/lib/os/session";

interface TrayProps {
  open: boolean;
  onToggle: () => void;
  onLock: () => void;
  onExit: () => void;
}

export default function Tray({ open, onToggle, onLock, onExit }: TrayProps) {
  const { env, accent } = useEffectiveEnvironment();
  const connected = useSession((s) => s.connected);
  const roomInfo = useSession((s) => s.roomInfo);
  const [vol, setVol] = useState(72);
  const [brightness, setBrightness] = useState(100);
  const [vpn, setVpn] = useState(false);

  const isTop = env.taskbarPosition === "top";

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onToggle();
    };
    if (open) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onToggle]);

  return (
    <>
      <button
        onClick={onToggle}
        title="System tray"
        style={{
          display: "flex",
          alignItems: "center",
          gap: 4,
          height: 36,
          padding: "0 8px",
          borderRadius: 8,
          background: open ? "rgba(255,255,255,0.09)" : "transparent",
          border: "1px solid transparent",
          color: "#9aa7b4",
          cursor: "pointer",
        }}
      >
        <OSIcon name="wifi" size={15} style={{ color: connected ? "#30d158" : "#9aa7b4" }} />
        <OSIcon name="volume" size={15} />
        <OSIcon name="battery" size={17} style={{ color: "#30d158" }} />
        {vpn && <OSIcon name="shield" size={13} style={{ color: "#74e930" }} />}
      </button>

      {open && (
        <>
          <div onClick={onToggle} style={{ position: "fixed", inset: 0, zIndex: 798 }} />
          <div
            style={{
              position: "absolute",
              [isTop ? "top" : "bottom"]: 52,
              right: 60,
              width: 260,
              zIndex: 850,
              background: "rgba(16,20,27,0.94)",
              border: `1px solid ${accent}33`,
              borderRadius: 14,
              boxShadow: "0 24px 80px rgba(0,0,0,0.7)",
              backdropFilter: "blur(24px)",
              WebkitBackdropFilter: "blur(24px)",
              padding: 14,
              fontFamily: env.theme.font,
              animation: "osPanelIn .18s ease",
            }}
          >
            {/* Network */}
            <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 10px", borderRadius: 10, background: "rgba(255,255,255,0.04)" }}>
              <OSIcon name="network" size={18} style={{ color: connected ? "#30d158" : "#7a8794" }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12.5, fontWeight: 700, color: "#e6edf3" }}>Simulation Network</div>
                <div style={{ fontSize: 11, color: "#7a8794", fontFamily: env.theme.monoFont }}>
                  {connected ? (vpn ? "eth0 · 10.10.20.15/24 (via VPN)" : "eth0 10.10.20.15/24") : "disconnected"}
                </div>
              </div>
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: "50%",
                  background: connected ? "#30d158" : "#ef4444",
                  boxShadow: connected ? "0 0 8px #30d15888" : "none",
                }}
              />
            </div>

            {/* VPN */}
            <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 10px", marginTop: 6, borderRadius: 10, background: vpn ? "rgba(116,233,48,0.07)" : "rgba(255,255,255,0.04)" }}>
              <OSIcon name="shield" size={18} style={{ color: vpn ? "#74e930" : "#7a8794" }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12.5, fontWeight: 700, color: "#e6edf3" }}>F Society VPN</div>
                <div style={{ fontSize: 11, color: "#7a8794", fontFamily: env.theme.monoFont }}>
                  {vpn ? "secure tunnel · amsterdam" : "off"}
                </div>
              </div>
              <ToggleSwitch on={vpn} onChange={setVpn} accent={accent} />
            </div>

            {roomInfo && (
              <div style={{ fontSize: 11, color: "#5a6675", padding: "6px 10px" }}>
                Target: <span style={{ color: "#9aa7b4" }}>{roomInfo.machine.hostname}</span>
              </div>
            )}

            {/* Volume */}
            <SliderRow
              icon="volume"
              label="Volume"
              value={vol}
              onChange={setVol}
              accent={accent}
            />
            {/* Brightness */}
            <SliderRow
              icon="sun"
              label="Brightness"
              value={brightness}
              onChange={setBrightness}
              accent={accent}
            />

            {/* Power */}
            <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
              <button
                onClick={() => { onToggle(); onLock(); }}
                style={powerBtn}
              >
                <OSIcon name="lock" size={14} style={{ color: "#9aa7b4" }} />
                Lock
              </button>
              <button
                onClick={() => { onToggle(); onExit(); }}
                style={powerBtn}
              >
                <OSIcon name="exit" size={14} style={{ color: "#ef4444" }} />
                Exit
              </button>
            </div>
          </div>
        </>
      )}
    </>
  );
}

function SliderRow({
  icon,
  label,
  value,
  onChange,
  accent,
}: {
  icon: "volume" | "sun";
  label: string;
  value: number;
  onChange: (v: number) => void;
  accent: string;
}) {
  return (
    <div style={{ padding: "8px 4px 2px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
        <OSIcon name={icon} size={15} style={{ color: "#9aa7b4" }} />
        <span style={{ fontSize: 12, color: "#c6d0da", fontWeight: 600 }}>{label}</span>
        <span style={{ flex: 1 }} />
        <span style={{ fontSize: 11, color: "#5a6675", fontFamily: envMono }}>{value}%</span>
      </div>
      <input
        type="range"
        min={0}
        max={100}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{
          width: "100%",
          accentColor: accent,
          height: 4,
        }}
      />
    </div>
  );
}

const envMono = "'JetBrains Mono', monospace";

function ToggleSwitch({ on, onChange, accent }: { on: boolean; onChange: (v: boolean) => void; accent: string }) {
  return (
    <button
      onClick={() => onChange(!on)}
      aria-pressed={on}
      style={{
        width: 34,
        height: 19,
        borderRadius: 999,
        border: "none",
        background: on ? accent : "rgba(255,255,255,0.14)",
        position: "relative",
        cursor: "pointer",
        flexShrink: 0,
        transition: "background .2s",
      }}
    >
      <span
        style={{
          position: "absolute",
          top: 2,
          left: on ? 17 : 2,
          width: 15,
          height: 15,
          borderRadius: "50%",
          background: "#fff",
          transition: "left .2s",
        }}
      />
    </button>
  );
}

const powerBtn: React.CSSProperties = {
  flex: 1,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 6,
  padding: "8px 10px",
  borderRadius: 9,
  background: "rgba(255,255,255,0.04)",
  border: "1px solid rgba(255,255,255,0.08)",
  color: "#c6d0da",
  fontSize: 12,
  fontWeight: 600,
  cursor: "pointer",
};
