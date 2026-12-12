"use client";

// ============================================================================
// CYBER ARENA OS — Browser (env-aware)
// ============================================================================
// The browser takes its identity from the desktop (Edge on Windows, Firefox
// on Linux, Chromium on Arch) and hosts a small simulated web: the target
// machine, the "Splashtop Forge" enterprise portal and an OPSEC manual.
// Everything is representation-only — no real network traffic.
// ============================================================================

import { useMemo, useState } from "react";
import { useEffectiveEnvironment } from "@/lib/os/store";
import { useSession } from "@/lib/os/session";
import { OSIcon } from "@/lib/os/icons";
import type { AppProps } from "@/lib/os/apps";

type PageId = "target" | "forge" | "opsec" | "error";

const FORGE_HOST = "forge";
const OPSEC_HOST = "opsec";
const DOCS_HOST = "docs";

export default function BrowserApp(_props: AppProps) {
  const { env, accent } = useEffectiveEnvironment();
  const roomInfo = useSession((s) => s.roomInfo);

  const brand = useMemo(
    () =>
      env.id === "windows"
        ? "Microsoft Edge"
        : env.id === "arch"
          ? "Chromium"
          : env.category === "linux"
            ? "Firefox"
            : "Browser",
    [env]
  );

  // The simulated target machine lives on its own address in the lab subnet.
  const targetIp = useMemo(() => {
    const base = 40 + ["windows", "ubuntu", "debian", "kali", "parrot", "arch"].indexOf(env.id);
    return `10.10.20.${base < 40 ? 50 : base}`;
  }, [env.id]);

  const targetHost = roomInfo?.machine?.hostname || (env.id === "windows" ? "WWW-SRV01" : "dmz-www");
  const targetUrl = `http://${targetIp}`;

  const [url, setUrl] = useState(targetUrl);
  const [page, setPage] = useState<PageId>("target");
  const [history, setHistory] = useState<{ label: string; url: string }[]>([{ label: targetHost, url: targetUrl }]);

  const resolve = (raw: string): { url: string; page: PageId; label: string } => {
    let u = raw.trim();
    if (!u) return { url, page: "target", label: "target" };
    const lower = u.toLowerCase();
    if (lower.startsWith("forge") || lower.includes("forge") || lower.startsWith("splashtop")) {
      return { url: lower.startsWith("http") ? u : `http://${FORGE_HOST}.local`, page: "forge", label: "Splashtop Forge" };
    }
    if (lower.includes("opsec") || lower.includes("manual")) {
      return { url: lower.startsWith("http") ? u : `http://${OPSEC_HOST}.local`, page: "opsec", label: "OPSEC Manual" };
    }
    if (/^https?:\/\//i.test(u)) {
      const host = new URL(u).hostname;
      if (host === targetIp) return { url: u, page: "target", label: targetHost };
      return { url: u, page: "error", label: host };
    }
    return { url: `http://${u}`, page: "error", label: u };
  };

  const navigate = (raw: string) => {
    const resolved = resolve(raw);
    setUrl(resolved.url);
    setPage(resolved.page);
    setHistory((h) => [...h, { label: resolved.label, url: resolved.url }]);
  };

  const go = (u: string) => {
    setUrl(u);
    navigate(u);
  };

  const targetBanner = useMemo(() => {
    const banners: Record<string, string> = {
      windows: "Microsoft-IIS/10.0",
      ubuntu: "Apache/2.4.58 (Ubuntu)",
      debian: "Apache/2.4.58 (Debian)",
      kali: "Apache/2.4.58 (Kali)",
      parrot: "Apache/2.4.58 (Parrot)",
      arch: "nginx/1.24.0 (Arch Linux)",
    };
    return banners[env.id] ?? "Apache/2.4.58";
  }, [env.id]);

  const bookmarks = [
    { label: "Target web", icon: "globe" as const, onClick: () => go(targetUrl) },
    { label: "Splashtop Forge", icon: "chip" as const, onClick: () => go(`http://${FORGE_HOST}.local`) },
    { label: "OPSEC Manual", icon: "shield" as const, onClick: () => go(`http://${OPSEC_HOST}.local`) },
  ];

  const currentLabel = history[history.length - 1]?.label || brand;

  return (
    <div style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column", background: "#11151c", fontFamily: env.theme.font }}>
      {/* Chrome */}
      <div style={{ flexShrink: 0, display: "flex", alignItems: "center", gap: 6, padding: "6px 10px", borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 2 }}>
          <button
            style={navBtn}
            onClick={() => {
              if (history.length > 1) {
                const prev = history[history.length - 2];
                setHistory((h) => h.slice(0, -1));
                setUrl(prev.url);
                setPage(resolve(prev.url).page);
              }
            }}
            disabled={history.length <= 1}
            title="Back"
          >
            <OSIcon name="left" size={14} style={{ color: history.length > 1 ? "#9aa7b4" : "#3a4553" }} />
          </button>
          <button style={navBtn} onClick={() => go(targetUrl)} title="Reload">
            <OSIcon name="refresh" size={13} style={{ color: accent }} />
          </button>
        </div>
        <div
          style={{
            flex: 1,
            display: "flex",
            alignItems: "center",
            gap: 8,
            background: "#1a2029",
            border: "1px solid rgba(255,255,255,0.08)",
            borderRadius: 16,
            padding: "5px 12px",
          }}
        >
          <OSIcon name={page === "error" ? "lock" : "lock"} size={12} style={{ color: page === "error" ? "#ef4444" : "#30d158" }} />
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
            style={{
              flex: 1,
              background: "transparent",
              border: "none",
              outline: "none",
              color: "#dbe4ee",
              fontSize: 12.5,
              fontFamily: env.theme.monoFont,
            }}
          />
          <OSIcon name="star" size={13} style={{ color: "#f5c518" }} />
        </div>
        <span style={{ color: "#5a6675", fontSize: 11.5, padding: "0 10px", whiteSpace: "nowrap" }}>{brand}</span>
      </div>

      {/* Tab strip */}
      <div style={{ display: "flex", gap: 2, padding: "0 8px", background: "#151a22", borderBottom: "1px solid rgba(255,255,255,0.07)", flexShrink: 0, alignItems: "center" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            padding: "6px 12px",
            background: "#1a2029",
            borderTop: `2px solid ${accent}`,
            borderRadius: "6px 6px 0 0",
            fontSize: 12,
            color: "#dbe4ee",
            maxWidth: 220,
          }}
        >
          <span style={{ width: 8, height: 8, borderRadius: "50%", background: accent, flexShrink: 0 }} />
          <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{url.replace(/^https?:\/\//, "")}</span>
          <OSIcon name="close" size={11} style={{ color: "#5a6675" }} />
        </div>
        <span style={{ fontSize: 11.5, color: "#5a6675", marginLeft: 6 }}>{currentLabel}</span>
        <div style={{ flex: 1 }} />
        <button onClick={() => go(targetUrl)} style={{ background: "transparent", border: "none", color: accent, fontSize: 14, cursor: "pointer", padding: "0 8px" }} title="New tab (target)">
          +
        </button>
      </div>

      {/* Bookmarks bar */}
      <div
        style={{
          flexShrink: 0,
          display: "flex",
          alignItems: "center",
          gap: 4,
          padding: "4px 10px",
          background: "#131820",
          borderBottom: "1px solid rgba(255,255,255,0.07)",
        }}
      >
        {bookmarks.map((b) => (
          <button
            key={b.label}
            onClick={b.onClick}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 7,
              padding: "4px 10px",
              borderRadius: 7,
              border: "none",
              background: "transparent",
              color: "#9aa7b4",
              fontSize: 11.5,
              cursor: "pointer",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.06)")}
            onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
          >
            <OSIcon name={b.icon} size={13} style={{ color: accent }} />
            {b.label}
          </button>
        ))}
        <div style={{ flex: 1 }} />
        <span style={{ fontSize: 10.5, color: "#3a4553" }}>SIMULATED NETWORK</span>
      </div>

      {/* Page */}
      <div style={{ flex: 1, minHeight: 0, overflow: "auto", background: "#0d1117" }}>
        {page === "target" && <TargetPage env={env} accent={accent} banner={targetBanner} host={targetHost} ip={targetIp} onOpen={go} />}
        {page === "forge" && <ForgePage env={env} accent={accent} host={targetHost} />}
        {page === "opsec" && <OpsecPage env={env} accent={accent} />}
        {page === "error" && <ErrorPage accent={accent} url={url} targetUrl={targetUrl} onBack={() => go(targetUrl)} />}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Target web server view
// ---------------------------------------------------------------------------

function TargetPage({
  env,
  accent,
  banner,
  host,
  ip,
  onOpen,
}: {
  env: any;
  accent: string;
  banner: string;
  host: string;
  ip: string;
  onOpen: (u: string) => void;
}) {
  const roomName = "Target";
  const cards = env.id === "windows"
    ? [
        { title: "Server", body: `${banner} · Port 80` },
        { title: "Security", body: "Default install · no firewall rules" },
        { title: "Hints", body: "Try `curl http://" + ip + "` from the terminal" },
      ]
    : [
        { title: "Server", body: `${banner} · Port 80` },
        { title: "Security", body: "TLS not configured · HTTP only" },
        { title: "Hints", body: `Try \`curl http://${ip}\` from the terminal` },
      ];
  const shell = env.id === "windows" ? "C:\\Users\\student>" : "student@cyberlab:~$";
  return (
    <div style={{ padding: "0 40px 40px", color: "#c9d4e0", fontSize: 14, lineHeight: 1.6 }}>
      <div style={{ background: "#11151c", borderBottom: "1px solid rgba(255,255,255,0.07)", padding: "12px 0", marginBottom: 24, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontWeight: 700, color: "#e6edf3" }}>{host || roomName}</span>
        <span style={{ fontSize: 12, color: "#5a6675" }}>{ip}</span>
      </div>
      <h1 style={{ fontSize: 22, fontWeight: 800, color: "#e6edf3", marginBottom: 8 }}>Welcome to {ip}</h1>
      <p style={{ color: "#8b98a8", marginBottom: 24 }}>
        This site is served by the target machine in the lab environment. All content is generated by the simulation platform for educational purposes.
      </p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 14 }}>
        {cards.map((c) => (
          <div key={c.title} style={{ background: "#161b22", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 10, padding: 14 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: accent, marginBottom: 4 }}>{c.title}</div>
            <div style={{ fontSize: 12.5, color: "#9aa7b4", fontFamily: env.theme.monoFont }}>{c.body}</div>
          </div>
        ))}
      </div>
      <div style={{ marginTop: 24, background: "#161b22", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 10, padding: 14 }}>
        <div style={{ fontSize: 12.5, color: "#30d158", fontFamily: env.theme.monoFont }}>
          {shell} curl http://{ip}
          <br />
          &lt;!DOCTYPE html&gt;…
        </div>
      </div>
      <div style={{ marginTop: 20, display: "flex", gap: 10, alignItems: "center" }}>
        <button
          onClick={() => onOpen(`http://forge.local`)}
          style={{ padding: "8px 16px", background: accent, color: "#0b0e13", border: "none", borderRadius: 8, cursor: "pointer", fontWeight: 700 }}
        >
          Visit Splashtop Forge
        </button>
        <span style={{ fontSize: 11.5, color: "#5a6675" }}>Same lab subnet — reachable from this desktop only.</span>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Splashtop Forge — enterprise portal (fictional, representation only)
// ---------------------------------------------------------------------------

function ForgePage({ env, accent, host }: { env: any; accent: string; host: string }) {
  return (
    <div style={{ padding: "0 40px 40px", color: "#c9d4e0", fontSize: 14, lineHeight: 1.6, maxWidth: 900, margin: "0 auto" }}>
      <div style={{ background: "linear-gradient(135deg, #131a2a, #18202f)", border: "1px solid rgba(76,194,255,0.25)", borderRadius: 14, padding: "22px 26px", marginTop: 24 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
          <OSIcon name="chip" size={20} style={{ color: accent }} />
          <span style={{ fontWeight: 800, fontSize: 18, color: "#eef2f6", letterSpacing: ".02em" }}>Splashtop Forge</span>
          <span style={{ marginLeft: 6, fontSize: 10.5, padding: "2px 8px", borderRadius: 999, background: `${accent}22`, color: accent, fontWeight: 700 }}>INTERNAL</span>
        </div>
        <div style={{ fontSize: 12, color: "#7a8794", fontFamily: env.theme.monoFont }}>enterprise.workspace — dev/qa/prod pipelines</div>
      </div>

      <h2 style={{ fontSize: 19, fontWeight: 800, color: "#e6edf3", margin: "22px 0 8px" }}>Workspace portal</h2>
      <p style={{ color: "#8b98a8", marginBottom: 18 }}>
        The Forge is the internal work platform used across the fleet. Teams build, ship and join pipelines here — ticketing,
        builds and release artifacts all live in the same workspace. This page is a representation: it exists to give the room
        its backstory, not to run real workloads.
      </p>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 14, marginBottom: 20 }}>
        {[
          { title: "Deployments", body: "Release pipeline: forge-cd" },
          { title: "Builds", body: "#build 4821 · PASSED" },
          { title: "Tickets", body: "ETA-1187 · assigned to you" },
          { title: "Credentials", body: "stored securely" },
        ].map((c) => (
          <div key={c.title} style={{ background: "#161b22", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 10, padding: 14 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: accent, marginBottom: 4 }}>{c.title}</div>
            <div style={{ fontSize: 12.5, color: "#9aa7b4", fontFamily: env.theme.monoFont }}>{c.body}</div>
          </div>
        ))}
      </div>

      <div style={{ background: "#161b22", borderLeft: `3px solid ${accent}`, borderRadius: 8, padding: "12px 16px", fontSize: 12.5, color: "#9fb0bf" }}>
        <span style={{ color: "#5a6675" }}>// note from the team: </span>
        “We&apos;ve always done it this way.” — but that doesn&apos;t mean it&apos;s secure.
      </div>

      <div style={{ marginTop: 20, fontSize: 11.5, color: "#5a6675", fontFamily: env.theme.monoFont }}>
        served from {host} · nothing here fetches real data
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// OPSEC Manual (in-browser doc)
// ---------------------------------------------------------------------------

function OpsecPage({ env, accent }: { env: any; accent: string }) {
  const rules = [
    { title: "One identity per room", body: "Never reuse handles or avatars between sessions you care about." },
    { title: "Encrypt your notes", body: "On this box your scratch notes are encrypted at rest in the workspace." },
    { title: "Check what you ship", body: "Reading a log isn't exfil. Copying a whole dataset to your box is. Know the difference." },
    { title: "Assume the network is watched", body: "Every command you run in these terminals is part of the simulated exercise." },
  ];
  return (
    <div style={{ padding: "0 40px 40px", color: "#c9d4e0", fontSize: 14, lineHeight: 1.6, maxWidth: 840, margin: "0 auto" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 24, marginBottom: 4 }}>
        <OSIcon name="shield" size={18} style={{ color: accent }} />
        <h1 style={{ fontSize: 20, fontWeight: 800, color: "#e6edf3" }}>OPSEC Manual</h1>
      </div>
      <div style={{ fontSize: 12, color: "#7a8794", marginBottom: 22 }}>
        Operational security notes for lab work. Purely educational — follow the rules of your own environment.
      </div>
      {rules.map((r) => (
        <div key={r.title} style={{ background: "#161b22", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 10, padding: "14px 16px", marginBottom: 10 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: accent, marginBottom: 3 }}>{r.title}</div>
          <div style={{ fontSize: 12.5, color: "#9aa7b4" }}>{r.body}</div>
        </div>
      ))}
      <div style={{ marginTop: 18, fontSize: 12, color: "#5a6675", fontFamily: env.theme.monoFont }}>
        // ${env.id}-sim · manual v1.0 · read-only
      </div>
    </div>
  );
}

function ErrorPage({ accent, url, targetUrl, onBack }: { accent: string; url: string; targetUrl: string; onBack: () => void }) {
  let host = url;
  try {
    host = new URL(url).hostname;
  } catch {
    host = url;
  }
  return (
    <div style={{ padding: "60px 40px", textAlign: "center" }}>
      <div style={{ fontSize: 40, fontWeight: 800, color: "#ef4444", marginBottom: 8 }}>This site can&apos;t be reached</div>
      <p style={{ color: "#8b98a8", fontSize: 13, fontFamily: "'JetBrains Mono', monospace" }}>
        curl: (7) Failed to connect to {host}: Connection refused
      </p>
      <button
        onClick={onBack}
        style={{ marginTop: 20, padding: "8px 18px", background: accent, color: "#fff", border: "none", borderRadius: 8, cursor: "pointer", fontWeight: 600 }}
      >
        Go to the target
      </button>
    </div>
  );
}

const navBtn: React.CSSProperties = {
  width: 28,
  height: 28,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  background: "transparent",
  border: "none",
  cursor: "pointer",
};