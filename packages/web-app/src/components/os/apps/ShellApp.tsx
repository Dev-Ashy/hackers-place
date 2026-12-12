"use client";

// ============================================================================
// CYBER ARENA OS — Windows shell apps (Command Prompt / PowerShell)
// ============================================================================
// A lightweight terminal that routes every command through the simulation
// engine (Phase 3 + 11). Two instances: `cmd` (Command Prompt) and
// `powershell` (PowerShell). Both are fully simulated — no host shell is ever
// spawned.
// ============================================================================

import { useEffect, useRef, useState } from "react";
import { useSettings, useEffectiveEnvironment } from "@/lib/os/store";
import { useSession } from "@/lib/os/session";
import { useNotify } from "@/lib/os/notify";
import { OSIcon } from "@/lib/os/icons";
import type { AppProps } from "@/lib/os/apps";

interface Line {
  kind: "in" | "out" | "err";
  text: string;
}

export default function ShellApp({ appId }: AppProps) {
  const { env, accent } = useEffectiveEnvironment();
  const isPS = appId === "powershell";

  const sessionId = useSession((s) => s.sessionId);
  const exec = useSession((s) => s.exec);
  const toast = useNotify((s) => s.toast);

  const [lines, setLines] = useState<Line[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  const prompt = isPS
    ? "PS C:\\Users\\student>"
    : env.id === "windows"
    ? "C:\\Users\\student>"
    : `${env.prompt}`;

  useEffect(() => {
    if (started.current || !sessionId) return;
    started.current = true;
    const banner = isPS
      ? "Windows PowerShell\nCopyright (C) Microsoft Corporation. All rights reserved.\n\nPS C:\\Users\\student> Type 'Get-Help' for more information.\n\n"
      : `Microsoft Windows [Version 10.0.19045.4046]\n(c) Microsoft Corporation. All rights reserved.\n\n${prompt}\n`;
    setLines((l) => [...l, { kind: "out", text: banner }]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId]);

  const scrollToBottom = () => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  };
  useEffect(scrollToBottom, [lines]);

  const run = async (raw: string) => {
    const cmd = raw.trim();
    if (!cmd) return;
    setBusy(true);
    setLines((l) => [...l, { kind: "in", text: `${prompt} ${cmd}` }]);
    if (cmd === "clear" || cmd === "cls") {
      setLines([]);
      setBusy(false);
      return;
    }
    const res = await exec(cmd);
    if (res?.error) {
      setLines((l) => [...l, { kind: "err", text: res.error! }]);
    } else if (res?.output) {
      setLines((l) => [...l, { kind: "out", text: res.output }]);
    }
    setLines((l) => [...l, { kind: "out", text: "" }]);
    setBusy(false);
    if ((res?.output ?? "").includes("flag") || (res?.output ?? "").includes("FLAG")) {
      toast("success", "Something noteworthy", "Output may contain a flag — check it carefully.");
    }
  };

  return (
    <div style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column", background: "#0c0c0c", color: "#cccccc", fontFamily: "'Cascadia Mono', 'JetBrains Mono', monospace", fontSize: 13 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "5px 10px", background: "#2b2b2b", color: "#fff", fontSize: 11.5, flexShrink: 0 }}>
        <OSIcon name={isPS ? "powershell" : "cmd"} size={13} style={{ color: accent }} />
        <span style={{ fontWeight: 600 }}>
          {isPS ? "Windows PowerShell" : "Command Prompt"} — {env.fullName} (simulated)
        </span>
        <span style={{ flex: 1 }} />
        {busy && <span style={{ color: "#f5c518" }}>running…</span>}
      </div>

      <div ref={scrollRef} style={{ flex: 1, minHeight: 0, overflow: "auto", padding: "8px 12px", whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
        {lines.map((l, i) => (
          <div
            key={i}
            style={{
              color:
                l.kind === "in" ? "#fff" : l.kind === "err" ? "#f48771" : "#cccccc",
              lineHeight: 1.45,
              whiteSpace: "pre-wrap",
            }}
          >
            {l.text || "\u00A0"}
          </div>
        ))}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "6px 12px", borderTop: "1px solid #333", flexShrink: 0 }}>
        <span style={{ color: "#fff", whiteSpace: "nowrap" }}>{prompt}</span>
        <input
          autoFocus
          value={input}
          disabled={busy}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              const v = input;
              setInput("");
              void run(v);
            }
          }}
          spellCheck={false}
          style={{
            flex: 1,
            background: "transparent",
            border: "none",
            outline: "none",
            color: "#fff",
            fontFamily: "inherit",
            fontSize: 13,
          }}
          aria-label={`${isPS ? "PowerShell" : "Command Prompt"} input`}
        />
      </div>
      <div style={{ padding: "2px 12px 5px", fontSize: 10, color: "#5a5a5a", flexShrink: 0 }}>
        Every command routes through the F Society simulation engine. No real shell is ever executed.
      </div>
    </div>
  );
}
