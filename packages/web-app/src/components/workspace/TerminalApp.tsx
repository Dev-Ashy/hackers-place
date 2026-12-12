"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Icon } from "@/components/icons";
import type { MachineTemplate } from "@/lib/templates";

export interface TerminalLine {
  type: "input" | "output" | "error" | "system";
  text: string;
}

interface AnsiToken {
  text: string;
  bold?: boolean;
  dim?: boolean;
  italic?: boolean;
  underline?: boolean;
  color?: string;
  bgColor?: string;
}

const ANSI_COLORS: Record<string, string> = {
  "0": "#e6edf3",
  "1": "#ef4444",
  "2": "#22c55e",
  "3": "#f5c518",
  "4": "#4da3ff",
  "5": "#a855f7",
  "6": "#22d3ee",
  "7": "#e6edf3",
  "8": "#64748b",
  "9": "#ef4444",
  "10": "#22c55e",
  "11": "#f5c518",
  "12": "#4da3ff",
  "13": "#a855f7",
  "14": "#22d3ee",
  "15": "#ffffff",
};

const KNOWN_COMMANDS = [
  "help", "clear", "exit", "nmap", "curl", "ping", "nc", "netcat",
  "ssh", "gobuster", "cat", "ls", "pwd", "cd", "echo", "hostname",
  "whoami", "id", "uname", "ifconfig", "ip", "ps", "top", "grep",
  "find", "sort", "less", "head", "tail", "chmod", "chown", "mkdir",
  "rm", "cp", "mv", "touch", "tar", "gzip", "gunzip",
];

function parseAnsi(text: string): AnsiToken[] {
  const tokens: AnsiToken[] = [];
  const regex = /\x1b\[([\d;]*)m/g;
  let lastIndex = 0;
  let currentBold = false;
  let currentDim = false;
  let currentItalic = false;
  let currentUnderline = false;
  let currentColor: string | undefined;
  let currentBg: string | undefined;

  const pushText = (segment: string) => {
    if (!segment) return;
    tokens.push({
      text: segment,
      bold: currentBold || undefined,
      dim: currentDim || undefined,
      italic: currentItalic || undefined,
      underline: currentUnderline || undefined,
      color: currentColor,
      bgColor: currentBg,
    });
  };

  let match: RegExpExecArray | null;
  while ((match = regex.exec(text)) !== null) {
    pushText(text.slice(lastIndex, match.index));
    const codes = (match[1] || "").split(";").map((c) => parseInt(c, 10));
    for (const num of codes) {
      if (num === 0) {
        currentBold = currentDim = currentItalic = currentUnderline = false;
        currentColor = currentBg = undefined;
      } else if (num === 1) currentBold = true;
      else if (num === 2) currentDim = true;
      else if (num === 3) currentItalic = true;
      else if (num === 4) currentUnderline = true;
      else if (num === 30) currentColor = "#1c2128";
      else if (num === 31) currentColor = "#ef4444";
      else if (num === 32) currentColor = "#22c55e";
      else if (num === 33) currentColor = "#f5c518";
      else if (num === 34) currentColor = "#4da3ff";
      else if (num === 35) currentColor = "#a855f7";
      else if (num === 36) currentColor = "#22d3ee";
      else if (num === 37) currentColor = "#e6edf3";
      else if (num === 90) currentColor = "#64748b";
      else if (num === 91) currentColor = "#ef4444";
      else if (num === 92) currentColor = "#22c55e";
      else if (num === 93) currentColor = "#f5c518";
      else if (num === 94) currentColor = "#4da3ff";
      else if (num === 95) currentColor = "#a855f7";
      else if (num >= 100 && num <= 107) currentBg = ANSI_COLORS[String(num - 100)] ?? "#1c2230";
    }
    lastIndex = match.index + match[0].length;
  }
  pushText(text.slice(lastIndex));
  return tokens;
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] as string)
  );
}

function highlightText(text: string): string {
  let result = escapeHtml(text);
  result = result.replace(/\b(20[0-9]{2})\b/g, '<span style="color:var(--terminal-yellow)">$1</span>');
  result = result.replace(/\b(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})\b/g, '<span style="color:var(--terminal-blue)">$1</span>');
  result = result.replace(/\b(http[s]?:\/\/[^\s<>"\'()]+)/g, '<span style="color:var(--terminal-blue);text-decoration:underline">$1</span>');
  result = result.replace(/CA\{[^}]+\}/g, '<span style="color:var(--terminal-yellow);font-weight:bold">$&</span>');
  result = result.replace(/\/([a-zA-Z0-9_.-]+\/)+/g, '<span style="color:#a855f7">$&</span>');
  return result;
}

function renderLine(text: string, type: TerminalLine["type"]): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  const lines = text.split("\n");

  if (type === "error") {
    nodes.push(
      <div key="err-wrapper" style={{ display: "flex", gap: "6px" }}>
        <span style={{ color: "var(--terminal-red)", flexShrink: 0 }}>✖</span>
        <span>{text}</span>
      </div>
    );
    return nodes;
  }

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const ansiTokens = parseAnsi(line);

    if (ansiTokens.length === 1 && !ansiTokens[0].color && !ansiTokens[0].bold) {
      const highlighted = highlightText(line);
      if (highlighted !== line) {
        nodes.push(<span key={`hl-${i}`} dangerouslySetInnerHTML={{ __html: highlighted }} />);
      } else {
        nodes.push(<span key={`text-${i}`}>{line}</span>);
      }
    } else {
      nodes.push(
        <span key={`ansi-${i}`}>
          {ansiTokens.map((token, ti) => (
            <span
              key={ti}
              style={{
                fontWeight: token.bold ? 700 : token.dim ? 300 : undefined,
                fontStyle: token.italic ? "italic" : undefined,
                textDecoration: token.underline ? "underline" : undefined,
                color: token.color ?? undefined,
                backgroundColor: token.bgColor ?? undefined,
                opacity: token.dim ? 0.6 : undefined,
              }}
            >
              {token.text}
            </span>
          ))}
        </span>
      );
    }

    if (i < lines.length - 1) {
      nodes.push(<br key={`br-${i}`} />);
    }
  }

  return nodes;
}

interface TerminalAppProps {
  slug: string;
  sessionId: string | null;
  machine: MachineTemplate;
  connected: boolean;
  onTaskCompleted: (tasks: any[], score: number) => void;
  onCopy?: (text: string) => void;
}

export default function TerminalApp({
  slug,
  sessionId,
  machine,
  connected,
  onTaskCompleted,
  onCopy,
}: TerminalAppProps) {
  const [lines, setLines] = useState<TerminalLine[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<"terminal" | "logs">("terminal");
  const [scrollLocked, setScrollLocked] = useState(false);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [tabSuggestions, setTabSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [booted, setBooted] = useState(false);

  const terminalRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const commandHistory = useRef<string[]>([]);
  const bottomRef = useRef<HTMLDivElement>(null);

  const prompt = `${machine.hostname}@target:~/`;

  useEffect(() => {
    if (bottomRef.current && !scrollLocked) {
      bottomRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [lines, scrollLocked, loading]);

  // Welcome banner once a session is live.
  useEffect(() => {
    if (!sessionId || booted) return;
    setBooted(true);
    const banner =
      machine.os === "windows"
        ? `Microsoft Windows [Version 10.0.22000.cyber-arena] (${machine.name} snapshot)`
        : `${machine.name} GNU/Linux (simulated)  —  kernel 6.1.0-cyber-arena`;
    setLines((prev) => [
      ...prev,
      { type: "system", text: `${banner}\n` },
      { type: "system", text: `Welcome to ${machine.name}. Your target machine is up and reachable.\n` },
      {
        type: "output",
        text: `\n${prompt}ip addr\n1: lo: <LOOPBACK,UP> mtu 65536 state UNKNOWN\n    inet 127.0.0.1/8 scope host lo\n2: eth0: <BROADCAST,MULTICAST,UP> mtu 1500 state UP\n    inet 10.10.20.15/24 brd 10.10.20.255 scope global eth0\n\nType "help" to list available commands.\n`,
      },
    ]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId]);

  const executeCommand = useCallback(
    async (cmd: string) => {
      const trimmed = cmd.trim();
      if (!trimmed) return;

      commandHistory.current.push(trimmed);
      setHistoryIndex(-1);

      if (trimmed === "clear") {
        setLines([]);
        return;
      }

      setLines((prev) => [...prev, { type: "input", text: `${prompt}${cmd}` }]);
      setLoading(true);

      if (!sessionId) {
        setLines((prev) => [...prev, { type: "error", text: "No active session. Starting…" }]);
        setLoading(false);
        setInput("");
        return;
      }

      try {
        const res = await fetch(`/api/rooms/${slug}/exec`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ command: trimmed, sessionId }),
        });
        const data = await res.json();

        if (data.output) {
          setLines((prev) => [...prev, { type: "output", text: data.output }]);
        }
        if (data.error) {
          setLines((prev) => [...prev, { type: "error", text: data.error }]);
        }
        if (data.newTasks) {
          onTaskCompleted(data.newTasks, data.score || 0);
          for (const task of data.newTasks) {
            setLines((prev) => [
              ...prev,
              { type: "system", text: `✓ Task completed: ${task.title} (+${task.points} pts)` },
            ]);
          }
        }
        if (data.hint) {
          setLines((prev) => [...prev, { type: "system", text: `💡 Hint: ${data.hint}` }]);
        }
      } catch (err: any) {
        setLines((prev) => [...prev, { type: "error", text: `Error: ${err.message}` }]);
      } finally {
        setLoading(false);
        setInput("");
      }
    },
    [slug, sessionId, prompt, onTaskCompleted]
  );

  const getCompletions = useCallback((prefix: string): string[] => {
    if (!prefix) return [];
    const lower = prefix.toLowerCase();
    return KNOWN_COMMANDS.filter((cmd) => cmd.startsWith(lower));
  }, []);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.ctrlKey && e.key === "l") {
        e.preventDefault();
        setLines([]);
        return;
      }
      if (e.ctrlKey && e.key === "c") {
        e.preventDefault();
        if (loading) {
          setLoading(false);
          setLines((prev) => [...prev, { type: "system", text: "^C" }]);
        }
        setInput("");
        setHistoryIndex(-1);
        return;
      }
      if (loading) return;

      if (e.key === "Enter") {
        e.preventDefault();
        setShowSuggestions(false);
        executeCommand(input);
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        if (commandHistory.current.length === 0) return;
        const newIndex =
          historyIndex === -1 ? commandHistory.current.length - 1 : Math.max(0, historyIndex - 1);
        setHistoryIndex(newIndex);
        setInput(commandHistory.current[newIndex]);
        return;
      }
      if (e.key === "ArrowDown") {
        e.preventDefault();
        if (historyIndex === -1) return;
        if (historyIndex === commandHistory.current.length - 1) {
          setHistoryIndex(-1);
          setInput("");
          return;
        }
        const newIndex = historyIndex + 1;
        setHistoryIndex(newIndex);
        setInput(commandHistory.current[newIndex]);
        return;
      }
      if (e.key === "Tab") {
        e.preventDefault();
        const prefix = input.trim().split(/\s+/)[0] || "";
        const completions = getCompletions(prefix);
        if (completions.length === 1) {
          setInput(input.replace(/^\S*/, completions[0]) + " ");
          setShowSuggestions(false);
        } else if (completions.length > 1) {
          setTabSuggestions(completions);
          setShowSuggestions(true);
        }
        return;
      }
      if (showSuggestions) setShowSuggestions(false);
    },
    [loading, input, historyIndex, executeCommand, getCompletions, showSuggestions]
  );

  const handleCopy = useCallback(
    (text: string) => {
      navigator.clipboard.writeText(text).catch(() => {});
      onCopy?.(text);
    },
    [onCopy]
  );

  const lineColor = (type: TerminalLine["type"]): string => {
    switch (type) {
      case "input":
        return "var(--text-primary)";
      case "error":
        return "var(--terminal-red)";
      case "system":
        return "var(--terminal-yellow)";
      default:
        return "#d4dce6";
    }
  };

  const logs = lines.filter((l) => l.type === "system" || l.type === "error" || l.type === "input");

  return (
    <div style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column", background: "#0a0d12" }}>
      {/* Tab bar */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          padding: "0 6px",
          background: "#11151c",
          borderBottom: "1px solid #1c2530",
          flexShrink: 0,
          gap: "2px",
        }}
      >
        {(["terminal", "logs"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              padding: "7px 14px",
              background: activeTab === tab ? "#0a0d12" : "transparent",
              border: "none",
              borderTop: activeTab === tab ? `2px solid ${machine.color}` : "2px solid transparent",
              color: activeTab === tab ? "#e6edf3" : "#64748b",
              fontSize: "12px",
              fontWeight: 600,
              cursor: "pointer",
              borderRadius: "6px 6px 0 0",
            }}
          >
            <Icon name={tab === "terminal" ? "terminal" : "search"} size={12} color={activeTab === tab ? machine.color : "#64748b"} />
            {tab === "terminal" ? "Terminal 1" : "Logs"}
          </button>
        ))}
        <div style={{ flex: 1 }} />
        <button
          onClick={() => setScrollLocked(!scrollLocked)}
          title={scrollLocked ? "Unlock scroll" : "Lock scroll"}
          style={{
            background: "transparent",
            border: "none",
            color: scrollLocked ? "#f5c518" : "#64748b",
            cursor: "pointer",
            padding: "4px 8px",
            fontSize: "12px",
          }}
        >
          {scrollLocked ? "🔒" : "🔓"}
        </button>
      </div>

      {activeTab === "terminal" ? (
        <>
          <div
            ref={terminalRef}
            onClick={() => inputRef.current?.focus()}
            className="terminal-font"
            style={{
              flex: 1,
              overflow: "auto",
              padding: "14px 16px",
              fontSize: "13.5px",
              lineHeight: 1.55,
              cursor: "text",
            }}
          >
            {lines.map((line, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  gap: "4px",
                  whiteSpace: "pre-wrap",
                  wordBreak: "break-word",
                  color: lineColor(line.type),
                }}
              >
                <span style={{ flex: 1 }}>{renderLine(line.text, line.type)}</span>
                <button
                  onClick={() => handleCopy(line.text)}
                  title="Copy"
                  style={{
                    background: "transparent",
                    border: "none",
                    color: "#3a4553",
                    cursor: "pointer",
                    fontSize: "11px",
                    flexShrink: 0,
                    padding: "0 4px",
                    opacity: 0,
                    transition: "opacity .15s",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.opacity = "1")}
                  onMouseLeave={(e) => (e.currentTarget.style.opacity = "0")}
                >
                  <Icon name="copy" size={13} />
                </button>
              </div>
            ))}
            {loading && (
              <div style={{ color: "#3a4553" }} className="mono">
                ▍ running…
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              padding: "10px 16px",
              borderTop: "1px solid #1c2530",
              background: "#11151c",
              position: "relative",
              flexShrink: 0,
            }}
          >
            {showSuggestions && (
              <div
                style={{
                  position: "absolute",
                  bottom: "100%",
                  left: "16px",
                  background: "#161b22",
                  border: "1px solid #2a3441",
                  borderRadius: "8px",
                  boxShadow: "0 10px 30px rgba(0,0,0,0.5)",
                  maxHeight: "160px",
                  overflow: "auto",
                  zIndex: 10,
                  minWidth: "200px",
                }}
              >
                {tabSuggestions.map((s) => (
                  <button
                    key={s}
                    onClick={() => {
                      setInput(input.replace(/^\S*/, s) + " ");
                      setShowSuggestions(false);
                      inputRef.current?.focus();
                    }}
                    style={{
                      display: "block",
                      width: "100%",
                      textAlign: "left",
                      padding: "8px 12px",
                      background: "transparent",
                      border: "none",
                      color: "#e6edf3",
                      fontSize: "12.5px",
                      cursor: "pointer",
                    }}
                  >
                    <span style={{ color: machine.color }}>$ </span>
                    {s}
                  </button>
                ))}
              </div>
            )}
            <span
              className="mono"
              style={{ color: machine.color, marginRight: "8px", fontWeight: 700, userSelect: "none" }}
            >
              {prompt.replace("~/", "")}
            </span>
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={loading}
              placeholder={connected ? "Enter command — Tab autocompletes, ↑ history" : "Connecting…"}
              spellCheck={false}
              autoComplete="off"
              autoFocus
              className="terminal-font"
              style={{
                flex: 1,
                background: "transparent",
                border: "none",
                outline: "none",
                color: "#e6edf3",
                fontSize: "13.5px",
                caretColor: "#22c55e",
              }}
            />
          </div>
        </>
      ) : (
        <div
          className="terminal-font"
          style={{ flex: 1, overflow: "auto", padding: "14px 16px", fontSize: "13px", lineHeight: 1.6 }}
        >
          {logs.length === 0 && <div style={{ color: "#3a4553" }}>No events yet.</div>}
          {logs.map((l, i) => (
            <div key={i} style={{ color: lineColor(l.type), whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
              <span style={{ color: "#3a4553" }}>[{String(i + 1).padStart(3, "0")}]</span>{" "}
              {renderLine(l.text, l.type)}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
