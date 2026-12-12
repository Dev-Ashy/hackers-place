"use client";

// ============================================================================
// CYBER ARENA OS — Hex Viewer
// ============================================================================
// Inspects simulated file contents as an offset/hex/ascii dump. Data comes
// from the live engine filesystem snapshot — never from the host disk.
// ============================================================================

import { useEffect, useMemo, useState } from "react";
import { useEffectiveEnvironment } from "@/lib/os/store";
import { useSession } from "@/lib/os/session";
import { useFsStore } from "@/lib/os/fs";
import { nodeAt, search, ROOT_PATH } from "@/lib/os/fsmodel";
import { PanelBox, AppHeader, EmptyState } from "./parts";
import type { AppProps } from "@/lib/os/apps";

export default function HexViewerApp({ slug }: AppProps) {
  const { env, accent } = useEffectiveEnvironment();
  const sessionId = useSession((s) => s.sessionId);
  const root = useFsStore((s) => s.root);
  const load = useFsStore((s) => s.load);
  const [path, setPath] = useState("/home/student/README.txt");
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState(false);

  useEffect(() => {
    if (sessionId && !root) void load(slug, sessionId);
  }, [sessionId, root, load, slug]);

  const node = useMemo(() => (root ? nodeAt(root, path) : null), [root, path]);
  const results = useMemo(() => (root && query ? search(root, query) : []), [root, query]);

  const bytes = useMemo(() => {
    if (!node || node.type !== "file") return [];
    const text = node.content ?? "";
    const buf = Array.from(new TextEncoder().encode(text));
    const rows: { offset: string; hex: string; ascii: string }[] = [];
    for (let i = 0; i < buf.length; i += 16) {
      const chunk = buf.slice(i, i + 16);
      rows.push({
        offset: (i >>> 0).toString(16).padStart(8, "0"),
        hex: chunk.map((b) => b.toString(16).padStart(2, "0")).join(" "),
        ascii: chunk.map((b) => (b >= 32 && b < 127 ? String.fromCharCode(b) : ".")).join(""),
      });
    }
    return rows;
  }, [node]);

  return (
    <PanelBox accent={accent}>
      <AppHeader title={env.terminology["hex-viewer"] ?? "Hex Viewer"} subtitle="Offset · hex · ASCII" accent={accent} icon="code" />

      <div style={{ display: "flex", gap: 8, marginBottom: 10, flexWrap: "wrap" }}>
        <input
          value={path}
          onChange={(e) => setPath(e.target.value)}
          placeholder="/path/to/file"
          spellCheck={false}
          style={{
            flex: 1,
            minWidth: 220,
            padding: "7px 10px",
            borderRadius: 8,
            background: "#0a0d12",
            border: "1px solid rgba(255,255,255,0.12)",
            color: "#e6edf3",
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 12.5,
            outline: "none",
          }}
          aria-label="File path"
        />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search files…"
          spellCheck={false}
          style={{
            padding: "7px 10px",
            borderRadius: 8,
            background: "#0a0d12",
            border: "1px solid rgba(255,255,255,0.12)",
            color: "#e6edf3",
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 12.5,
            outline: "none",
            width: 180,
          }}
          aria-label="Search"
        />
      </div>

      {results.length > 0 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 10 }}>
          {results.slice(0, 12).map((p) => (
            <button
              key={p}
              onClick={() => {
                setPath(p);
                setPicked(true);
              }}
              style={{
                padding: "3px 8px",
                borderRadius: 6,
                background: path === p ? `${accent}22` : "rgba(255,255,255,0.04)",
                border: `1px solid ${path === p ? accent : "rgba(255,255,255,0.1)"}`,
                color: path === p ? "#e6edf3" : "#8b98a8",
                fontSize: 11.5,
                fontFamily: "'JetBrains Mono', monospace",
                cursor: "pointer",
              }}
            >
              {p}
            </button>
          ))}
        </div>
      )}

      {!node && (
        <EmptyState icon="code" text={node === undefined && root ? `No file at '${path}'` : "Loading filesystem…"} />
      )}

      {node && node.type === "directory" && (
        <EmptyState icon="folder" text="Select a file, not a directory." />
      )}

      {node && node.type === "file" && (
        <>
          <div style={{ fontSize: 11.5, color: "#5a6675", fontFamily: "'JetBrains Mono', monospace", marginBottom: 8 }}>
            {path} · {node.size} bytes
          </div>
          <div style={{ overflow: "auto", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 10, background: "#0a0d12" }}>
            <div style={{ display: "flex", padding: "7px 12px", fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: "#5a6675", borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
              <span style={{ width: 90, flexShrink: 0 }}>Offset</span>
              <span style={{ flex: 1 }}>Bytes (hex)</span>
              <span style={{ width: 176, flexShrink: 0, textAlign: "right" }}>ASCII</span>
            </div>
            {bytes.map((r, i) => (
              <div key={i} style={{ display: "flex", padding: "3px 12px", fontFamily: "'JetBrains Mono', monospace", fontSize: 12, color: "#c9d2dc", borderBottom: "1px solid rgba(255,255,255,0.03)" }}>
                <span style={{ width: 90, flexShrink: 0, color: accent }}>{r.offset}</span>
                <span style={{ flex: 1, wordBreak: "break-all" }}>{r.hex}</span>
                <span style={{ width: 176, flexShrink: 0, textAlign: "right", color: "#8b98a8" }}>{r.ascii}</span>
              </div>
            ))}
            {bytes.length === 0 && <div style={{ padding: 12, color: "#3a4553", fontSize: 12, fontFamily: "'JetBrains Mono', monospace" }}>// empty file</div>}
          </div>
        </>
      )}
    </PanelBox>
  );
}
