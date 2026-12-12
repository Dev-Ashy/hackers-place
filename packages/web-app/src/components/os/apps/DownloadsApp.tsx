"use client";

// ============================================================================
// CYBER ARENA OS — Downloads app
// ============================================================================

import { useEffect, useState } from "react";
import { useEffectiveEnvironment } from "@/lib/os/store";
import { OSIcon } from "@/lib/os/icons";
import type { AppProps } from "@/lib/os/apps";

interface Download {
  id: string;
  name: string;
  source: string;
  size: string;
  ts: number;
}

const STORE_KEY = "cyber-arena:os-downloads";

const SEED: Download[] = [
  { id: "d1", name: "nmap-scan-10.10.20.15.txt", source: "Terminal (nmap)", size: "2.1 KB", ts: Date.now() - 1000 * 60 * 14 },
  { id: "d2", name: "robots.txt", source: "Target web root", size: "0.3 KB", ts: Date.now() - 1000 * 60 * 9 },
];

export default function DownloadsApp(_props: AppProps) {
  const { env, accent } = useEffectiveEnvironment();
  const [items, setItems] = useState<Download[]>([]);

  useEffect(() => {
    try {
      setItems(JSON.parse(localStorage.getItem(STORE_KEY) || "[]"));
    } catch {}
    if (!localStorage.getItem(STORE_KEY)) {
      setItems(SEED);
      localStorage.setItem(STORE_KEY, JSON.stringify(SEED));
    }
  }, []);

  const remove = (id: string) => {
    const next = items.filter((i) => i.id !== id);
    setItems(next);
    localStorage.setItem(STORE_KEY, JSON.stringify(next));
  };

  return (
    <div style={{ flex: 1, minHeight: 0, overflow: "auto", background: "#0d1117", fontFamily: env.theme.font }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "12px 16px", borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
        <OSIcon name="downloads" size={15} style={{ color: accent }} />
        <span style={{ fontSize: 13.5, fontWeight: 800, color: "#e6edf3" }}>Downloads</span>
        <span style={{ flex: 1 }} />
        <span style={{ fontSize: 11, color: "#5a6675" }}>{items.length} file{items.length === 1 ? "" : "s"}</span>
      </div>
      {items.length === 0 ? (
        <div style={{ padding: 40, textAlign: "center", color: "#5a6675", fontSize: 13 }}>
          No downloads yet.
          <br />
          <span style={{ fontSize: 11.5, color: "#4a5666" }}>Files captured from the simulation appear here.</span>
        </div>
      ) : (
        <div style={{ padding: 10 }}>
          {items.map((d) => (
            <div
              key={d.id}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                padding: "10px 12px",
                borderRadius: 10,
                background: "rgba(255,255,255,0.02)",
                border: "1px solid rgba(255,255,255,0.06)",
                marginBottom: 6,
              }}
            >
              <OSIcon name="doc" size={16} style={{ color: "#8b98a8" }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12.5, color: "#dbe4ee", fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontFamily: env.theme.monoFont }}>
                  {d.name}
                </div>
                <div style={{ fontSize: 11, color: "#5a6675" }}>
                  {d.source} · {d.size}
                </div>
              </div>
              <button onClick={() => remove(d.id)} title="Remove" style={{ background: "transparent", border: "none", color: "#4a5666", cursor: "pointer", fontSize: 15, padding: 4 }}>
                ×
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
