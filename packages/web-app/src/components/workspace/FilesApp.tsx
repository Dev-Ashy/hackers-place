"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/icons";

interface FsNode {
  type: "directory" | "file";
  name: string;
  owner?: string;
  group?: string;
  mode?: string;
  children?: FsNode[];
  content?: string;
}

export default function FilesApp({ slug }: { slug: string }) {
  const [root, setRoot] = useState<FsNode | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<Set<string>>(new Set(["/"]));
  const [selected, setSelected] = useState<FsNode | null>(null);
  const [selectedPath, setSelectedPath] = useState("");

  useEffect(() => {
    fetch(`/api/rooms/${slug}/filesystem`)
      .then((r) => r.json())
      .then((d) => {
        if (d.filesystem) setRoot(d.filesystem);
        else if (d.error) setError(d.error);
        else setError("No filesystem exposed for this room.");
      })
      .catch((e) => setError(e.message));
  }, [slug]);

  const toggle = (path: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(path)) next.delete(path);
      else next.add(path);
      return next;
    });
  };

  const renderNode = (node: FsNode, path: string, depth: number) => {
    const isDir = node.type === "directory";
    const isOpen = expanded.has(path);
    return (
      <div key={path}>
        <div
          onClick={() => {
            if (isDir) toggle(path);
            else {
              setSelected(node);
              setSelectedPath(path);
            }
          }}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "6px",
            padding: "3px 8px",
            paddingLeft: 8 + depth * 16,
            cursor: "pointer",
            color: "#dbe4ee",
            fontSize: "12.5px",
            background: selectedPath === path && !isDir ? "rgba(77,163,255,0.12)" : "transparent",
            borderRadius: "5px",
            whiteSpace: "nowrap",
          }}
          onMouseEnter={(e) => {
            if (selectedPath !== path) e.currentTarget.style.background = "rgba(255,255,255,0.04)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = selectedPath === path && !isDir ? "rgba(77,163,255,0.12)" : "transparent";
          }}
        >
          <span
            style={{
              display: "inline-flex",
              width: 12,
              color: "#64748b",
              transform: isOpen ? "rotate(0deg)" : "rotate(-90deg)",
              opacity: isDir ? 1 : 0,
            }}
          >
            <Icon name="chevron" size={11} />
          </span>
          <Icon
            name={isDir ? (isOpen ? "folder" : "folder") : "terminal"}
            size={13}
            color={isDir ? "#f5c518" : "#8b98a8"}
          />
          <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{node.name}</span>
          {!isDir && node.mode && (
            <span className="mono" style={{ marginLeft: "auto", color: "#3a4553", fontSize: "10.5px" }}>
              {node.mode}
            </span>
          )}
        </div>
        {isDir && isOpen && (node.children || []).map((c) => renderNode(c, `${path}/${c.name}`, depth + 1))}
      </div>
    );
  };

  return (
    <div style={{ flex: 1, minHeight: 0, display: "flex", background: "#0d1117" }}>
      {/* Tree */}
      <div style={{ width: "42%", minWidth: 200, overflow: "auto", borderRight: "1px solid #1c2530", padding: "8px 4px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px", padding: "6px 10px", color: "#64748b", fontSize: "11px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em" }}>
          <Icon name="folder" size={13} /> Explorer
        </div>
        {error && <div style={{ padding: "12px", color: "#ef4444", fontSize: "12.5px" }}>{error}</div>}
        {!root && !error && <div style={{ padding: "12px", color: "#64748b", fontSize: "12.5px" }}>Loading filesystem…</div>}
        {root && renderNode(root, "/", 0)}
      </div>

      {/* Preview */}
      <div style={{ flex: 1, minWidth: 0, overflow: "auto", padding: "16px" }}>
        {selected ? (
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "12px" }}>
              <Icon name="terminal" size={16} color="#8b98a8" />
              <span className="terminal-font" style={{ fontSize: "13px", color: "#dbe4ee" }}>
                {selectedPath}
              </span>
            </div>
            <div style={{ display: "flex", gap: "16px", fontSize: "11px", color: "#64748b", marginBottom: "14px" }}>
              <span>owner: {selected.owner ?? "root"}</span>
              <span>group: {selected.group ?? "root"}</span>
              <span>mode: {selected.mode ?? "644"}</span>
            </div>
            <div
              className="terminal-font"
              style={{
                background: "#0a0d12",
                border: "1px solid #1c2530",
                borderRadius: "10px",
                padding: "14px 16px",
                fontSize: "13px",
                color: "#d4dce6",
                whiteSpace: "pre-wrap",
                wordBreak: "break-word",
                lineHeight: 1.6,
              }}
            >
              {(selected.content ?? "").split("\n").map((l, i) => (
                <div key={i} style={{ display: "flex", gap: "12px" }}>
                  <span style={{ color: "#3a4553", userSelect: "none", minWidth: 22, textAlign: "right" }}>{i + 1}</span>
                  <span style={{ color: /CA\{[^}]+\}/.test(l) ? "#f5c518" : undefined, fontWeight: /CA\{[^}]+\}/.test(l) ? 700 : undefined }}>
                    {l || "\u00A0"}
                  </span>
                </div>
              ))}
              {!selected.content && <span style={{ color: "#3a4553" }}>// empty file</span>}
            </div>
          </div>
        ) : (
          <div style={{ color: "#3a4553", fontSize: "13px", textAlign: "center", marginTop: "40px" }}>
            Select a file to preview its contents.
          </div>
        )}
      </div>
    </div>
  );
}
