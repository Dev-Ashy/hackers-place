"use client";

import { useState } from "react";
import { Icon } from "@/components/icons";

const TARGET_HOST = "10.10.20.15";

interface BrowserAppProps {
  roomName: string;
}

export default function BrowserApp({ roomName }: BrowserAppProps) {
  const [url, setUrl] = useState(`http://${TARGET_HOST}`);
  const [displayUrl, setDisplayUrl] = useState(`http://${TARGET_HOST}`);
  const [page, setPage] = useState<"target" | "error">("target");

  const navigate = (raw: string) => {
    let u = raw.trim();
    if (!u) return;
    if (!/^https?:\/\//i.test(u)) u = `http://${u}`;
    setDisplayUrl(u);
    try {
      const host = new URL(u).hostname;
      setPage(host === TARGET_HOST ? "target" : "error");
    } catch {
      setPage("error");
    }
  };

  const go = (u: string) => {
    setUrl(u);
    navigate(u);
  };

  return (
    <div style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column", background: "#11151c" }}>
      {/* Chrome */}
      <div style={{ flexShrink: 0, display: "flex", alignItems: "center", gap: "6px", padding: "6px 10px", borderBottom: "1px solid #1c2530" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "2px" }}>
          {["arrow", "arrow", "spark"].map((ic, i) => (
            <button
              key={i}
              onClick={() => i === 2 && go(`http://${TARGET_HOST}`)}
              style={{
                width: 28,
                height: 28,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "transparent",
                border: "none",
                color: i === 2 ? "#4da3ff" : "#64748b",
                cursor: i === 2 ? "pointer" : "default",
                transform: i === 0 ? "scaleX(-1)" : undefined,
              }}
            >
              <Icon name={(i === 2 ? "spark" : "arrow") as any} size={15} />
            </button>
          ))}
        </div>
        <div
          style={{
            flex: 1,
            display: "flex",
            alignItems: "center",
            gap: "8px",
            background: "#1a2029",
            border: "1px solid #2a3441",
            borderRadius: "16px",
            padding: "5px 12px",
          }}
        >
          <Icon name="lock" size={12} color="#22c55e" />
          <input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                navigate(url);
              }
            }}
            spellCheck={false}
            className="terminal-font"
            style={{
              flex: 1,
              background: "transparent",
              border: "none",
              outline: "none",
              color: "#dbe4ee",
              fontSize: "12.5px",
            }}
          />
          <Icon name="star" size={13} color="#f5c518" />
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "2px", color: "#64748b" }}>
          <Icon name="settings" size={14} />
        </div>
      </div>

      {/* Tab strip */}
      <div style={{ display: "flex", gap: "2px", padding: "0 8px", background: "#151a22", borderBottom: "1px solid #1c2530", flexShrink: 0 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "6px",
            padding: "6px 12px",
            background: "#1a2029",
            borderTop: "2px solid #4da3ff",
            borderRadius: "6px 6px 0 0",
            fontSize: "12px",
            color: "#dbe4ee",
            maxWidth: 220,
          }}
        >
          <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#22c55e", flexShrink: 0 }} />
          <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{displayUrl.replace(/^https?:\/\//, "")}</span>
          <Icon name="x" size={11} color="#64748b" />
        </div>
        <div style={{ flex: 1 }} />
        <button
          onClick={() => go(`http://${TARGET_HOST}`)}
          style={{ background: "transparent", border: "none", color: "#4da3ff", fontSize: "12px", cursor: "pointer", padding: "0 8px" }}
        >
          +
        </button>
      </div>

      {/* Page */}
      <div style={{ flex: 1, minHeight: 0, overflow: "auto", background: "#0d1117" }}>
        {page === "target" ? (
          <div style={{ padding: "0 40px 40px", color: "#c9d4e0", fontSize: "14px", lineHeight: 1.6 }}>
            <div style={{ background: "#11151c", borderBottom: "1px solid #1c2530", padding: "12px 0", marginBottom: "24px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontWeight: 700, color: "#e6edf3" }}>🏠 {roomName}</span>
              <span style={{ fontSize: "12px", color: "#64748b" }}>{TARGET_HOST}</span>
            </div>
            <h1 style={{ fontSize: "22px", fontWeight: 800, color: "#e6edf3", marginBottom: "8px" }}>Welcome to {TARGET_HOST}</h1>
            <p style={{ color: "#8b98a8", marginBottom: "24px" }}>
              This site is served by the simulated target machine. Everything you see here is generated by
              the simulation engine — no real web server is running.
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "14px" }}>
              {[
                { title: "Server", body: "Apache/2.4.41 (Ubuntu) · Port 80" },
                { title: "Security", body: "TLS not configured · HTTP only" },
                { title: "Hints", body: "Try `curl http://10.10.20.15` from the terminal" },
              ].map((c) => (
                <div key={c.title} style={{ background: "#161b22", border: "1px solid #2a3441", borderRadius: "10px", padding: "14px" }}>
                  <div style={{ fontSize: "12px", fontWeight: 700, color: "#4da3ff", marginBottom: "4px" }}>{c.title}</div>
                  <div style={{ fontSize: "12.5px", color: "#9aa7b4" }}>{c.body}</div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: "24px", background: "#161b22", border: "1px solid #2a3441", borderRadius: "10px", padding: "14px" }}>
              <div className="terminal-font" style={{ fontSize: "12.5px", color: "#22c55e" }}>
                student@cyberlab:~$ curl http://{TARGET_HOST}
                <br />&lt;!DOCTYPE html&gt;…
              </div>
            </div>
          </div>
        ) : (
          <div style={{ padding: "60px 40px", textAlign: "center" }}>
            <div style={{ fontSize: "40px", fontWeight: 800, color: "#ef4444", marginBottom: "8px" }}>This site can&apos;t be reached</div>
            <p className="terminal-font" style={{ color: "#8b98a8", fontSize: "13px" }}>
              curl: (7) Failed to connect to {new URL(displayUrl).hostname} port {new URL(displayUrl).port || 80}: Connection refused
            </p>
            <button
              onClick={() => go(`http://${TARGET_HOST}`)}
              style={{ marginTop: "20px", padding: "8px 18px", background: "#4da3ff", color: "#fff", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: 600 }}
            >
              Go to {TARGET_HOST}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
