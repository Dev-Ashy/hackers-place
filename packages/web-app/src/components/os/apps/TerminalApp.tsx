"use client";

// ============================================================================
// CYBER ARENA OS — Terminal app (xterm.js, multi-tab)
// ============================================================================
// - multiple terminal tabs (each an isolated xterm instance)
// - environment-aware prompt (student@kali:~# , C:\Users\student> , …)
// - font size + cursor style driven by the persisted settings store
// - Ctrl+C cancel, Ctrl+L clear, Ctrl+D close tab, Ctrl+U clear line
// - Tab autocomplete against known commands, ↑/↓ history
// - every command is routed through the simulation engine (never a real shell)
// ============================================================================

import { useEffect, useRef, useState } from "react";
import { Terminal } from "@xterm/xterm";
import { FitAddon } from "@xterm/addon-fit";
import { WebLinksAddon } from "@xterm/addon-web-links";
import "@xterm/xterm/css/xterm.css";
import { useSettings, useEffectiveEnvironment } from "@/lib/os/store";
import { useSession } from "@/lib/os/session";
import { useNotify } from "@/lib/os/notify";
import { TERMINAL_THEMES } from "@/lib/os/themes";
import type { AppProps } from "@/lib/os/apps";

interface TermTab {
  id: string;
  label: string;
  banner: string;
}

const KNOWN_COMMANDS = [
  "help", "clear", "hint", "ls", "cd", "pwd", "cat", "echo", "whoami", "id", "hostname",
  "uname", "ifconfig", "ip", "ps", "find", "grep", "head", "tail", "wc", "base64",
  "md5sum", "sha1sum", "sha256sum", "su", "sudo", "chmod", "chown", "touch", "mkdir",
  "groups", "crontab", "nmap", "curl", "ping", "nc", "ssh", "gobuster", "sqlmap",
  "dir", "type", "ver", "systeminfo", "net", "sc", "icacls", "tasklist",
];

let tabCounter = 0;

export default function TerminalApp(_props: AppProps) {
  const env = useEffectiveEnvironment();
  const { env: envDef } = env;
  const terminalThemeId = useSettings((s) => s.terminalTheme);
  const fontSize = useSettings((s) => s.terminalFontSize);
  const cursorStyle = useSettings((s) => s.cursorStyle);
  const showBanner = useSettings((s) => s.terminalBanner);
  const greeting = useSettings((s) => s.terminalGreeting);

  const sessionId = useSession((s) => s.sessionId);
  const connected = useSession((s) => s.connected);
  const commandLog = useSession((s) => s.commandLog);
  const exec = useSession((s) => s.exec);
  const toast = useNotify((s) => s.toast);

  const theme = TERMINAL_THEMES[terminalThemeId] ?? TERMINAL_THEMES["cyber-green"];

  const isWindows = envDef.category === "windows";
  const prompt = envDef.prompt;

  const [tabs, setTabs] = useState<TermTab[]>([
    { id: "tab-1", label: isWindows ? "cmd" : "bash", banner: "" },
  ]);
  const [activeTab, setActiveTab] = useState("tab-1");
  const [busy, setBusy] = useState(false);

  const busyRef = useRef(false);
  const containers = useRef<Record<string, HTMLDivElement | null>>({});
  const terms = useRef<Record<string, Terminal>>({});
  const fits = useRef<Record<string, FitAddon>>({});
  const buffers = useRef<Record<string, string>>({});
  const history = useRef<string[]>([]);
  const historyIndex = useRef(-1);
  const bannerShown = useRef(false);

const banner = isWindows
      ? `${envDef.name} (simulated) · Windows 11\r\nType 'help' or '<F1>' for hints.\r\n\r\n`
      : `${envDef.name} GNU/Linux (simulated) 6.8.0-cyber-generic\r\n\r\n`;

  // Initialise the first tab's terminal once the session is live.
  useEffect(() => {
    const first = tabs[0];
    if (!first) return;
    const node = containers.current[first.id];
    if (!node || terms.current[first.id]) return;

    const term = new Terminal({
      fontFamily: envDef.theme.monoFont,
      fontSize,
      cursorBlink: true,
      cursorStyle,
      theme: buildTheme(theme),
    });
    const fit = new FitAddon();
    term.loadAddon(fit);
    term.loadAddon(new WebLinksAddon());
    term.open(node);
    fit.fit();
    terms.current[first.id] = term;
    fits.current[first.id] = fit;

    term.onData((data) => handleData(first.id, data, term));
    const ro = new ResizeObserver(() => fit.fit());
    ro.observe(node);

    term.write(showBanner ? `\x1b[1;3${envDef.id === "kali" ? "4" : "2"}m${banner}\x1b[0m` : "");
    term.write(showBanner && greeting ? `\x1b[3m${greeting.replace(/\r?\n/g, "\r\n")}\x1b[0m\r\n` : "");
    term.write(`${prompt} `);

    return () => {
      ro.disconnect();
      term.dispose();
      delete terms.current[first.id];
      delete fits.current[first.id];
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId, tabs]);

  // Create a terminal for any new tab that appears (tab created after mount).
  useEffect(() => {
    for (const tab of tabs) {
      const node = containers.current[tab.id];
      if (!node || terms.current[tab.id]) continue;
      const term = new Terminal({
        fontFamily: envDef.theme.monoFont,
        fontSize,
        cursorBlink: true,
        cursorStyle,
        theme: buildTheme(theme),
      });
      const fit = new FitAddon();
      term.loadAddon(fit);
      term.open(node);
      fit.fit();
      terms.current[tab.id] = term;
      fits.current[tab.id] = fit;
      term.onData((data) => handleData(tab.id, data, term));
      const ro = new ResizeObserver(() => fit.fit());
      ro.observe(node);
      term.write(showBanner ? banner : "");
      term.write(showBanner && greeting ? `\x1b[3m${greeting.replace(/\r?\n/g, "\r\n")}\x1b[0m\r\n` : "");
      term.write(`${prompt} `);
      return () => {
        ro.disconnect();
        term.dispose();
        delete terms.current[tab.id];
        delete fits.current[tab.id];
      };
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tabs.length, showBanner, greeting]);

  // Apply settings (font size / cursor style) to every live terminal.
  useEffect(() => {
    for (const id of Object.keys(terms.current)) {
      terms.current[id].options.fontSize = fontSize;
      terms.current[id].options.cursorStyle = cursorStyle as any;
    }
  }, [fontSize, cursorStyle]);

  // Re-theme terminals when the terminal theme setting changes.
  useEffect(() => {
    for (const id of Object.keys(terms.current)) {
      terms.current[id].options.theme = buildTheme(theme) as any;
    }
  }, [terminalThemeId]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleData = (tabId: string, data: string, term: Terminal) => {
    if (data === "\u0003") {
      // Ctrl+C — cancel running command
      if (busyRef.current) {
        term.write("\r\n^C\r\n");
        busyRef.current = false;
        setBusy(false);
        term.write(`${prompt} `);
      }
      return;
    }
    if (busyRef.current) return;

    if (data === "\r") {
      const line = buffers.current[tabId] ?? "";
      term.write("\r\n");
      buffers.current[tabId] = "";
      historyIndex.current = -1;
      if (line.trim()) {
        history.current.push(line);
        void runCommand(tabId, line);
      } else {
        term.write(`${prompt} `);
      }
      return;
    }
    if (data === "\u007f") {
      const cur = buffers.current[tabId] ?? "";
      if (cur.length > 0) {
        buffers.current[tabId] = cur.slice(0, -1);
        term.write("\b \b");
      }
      return;
    }
    if (data === "\t") {
      const cur = buffers.current[tabId] ?? "";
      const matches = KNOWN_COMMANDS.filter((c) => c.startsWith(cur));
      if (matches.length === 1 && matches[0] !== cur) {
        const full = matches[0];
        buffers.current[tabId] = full;
        term.write(`\r\x1b[2K${prompt} ${full}`);
      } else if (matches.length > 1) {
        term.write(`\r\n${matches.join("  ")}\r\n${prompt} ${cur}`);
      }
      return;
    }
    if (data === "\u000c") {
      // Ctrl+L — clear screen
      term.clear();
      buffers.current[tabId] = "";
      term.write(`${prompt} `);
      return;
    }
    if (data === "\u0004") {
      // Ctrl+D — close the current tab when the line is empty
      const cur = buffers.current[tabId] ?? "";
      if (cur.length === 0) closeTab(tabId);
      return;
    }
    if (data === "\u0015") {
      // Ctrl+U — clear line
      buffers.current[tabId] = "";
      term.write(`\r\x1b[2K${prompt} `);
      return;
    }
    if (data === "\u001b[A") {
      if (history.current.length === 0) return;
      if (historyIndex.current === -1) historyIndex.current = history.current.length - 1;
      else historyIndex.current = Math.max(0, historyIndex.current - 1);
      const line = history.current[historyIndex.current];
      buffers.current[tabId] = line;
      term.write(`\r\x1b[2K${prompt} ${line}`);
      return;
    }
    if (data === "\u001b[B") {
      if (historyIndex.current === -1) return;
      historyIndex.current += 1;
      const line = historyIndex.current >= history.current.length ? "" : history.current[historyIndex.current];
      if (historyIndex.current >= history.current.length) historyIndex.current = -1;
      buffers.current[tabId] = line;
      term.write(`\r\x1b[2K${prompt} ${line}`);
      return;
    }
    if (data.length === 1 && data >= " ") {
      buffers.current[tabId] = (buffers.current[tabId] ?? "") + data;
      term.write(data);
    }
  };

  const runCommand = async (tabId: string, cmd: string) => {
    setBusy(true);
    busyRef.current = true;
    const term = terms.current[tabId];
    if (!term) return;

    if (cmd === "clear") {
      term.clear();
      term.write(`${prompt} `);
      busyRef.current = false;
      setBusy(false);
      return;
    }
    if (cmd === "help") {
      term.write(
        "Available commands (this system):\r\n" +
          "  help, clear, hint\r\n" +
          "  ls, cat, pwd, cd, echo, touch, mkdir, whoami, id, uname, ip, ifconfig, ps\r\n" +
          "  nmap, curl, ping, ssh, nc, gobuster, sqlmap\r\n" +
          "  su, sudo, chmod, chown, groups, crontab\r\n"
      );
      term.write(`${prompt} `);
      busyRef.current = false;
      setBusy(false);
      return;
    }
    if (cmd === "hint") {
      term.write("\r\nHint request processed.\r\n");
      term.write(`${prompt} `);
      busyRef.current = false;
      setBusy(false);
      return;
    }
    if (cmd === "whoami") {
      term.write(`student\r\n`);
      term.write(`${prompt} `);
      busyRef.current = false;
      setBusy(false);
      return;
    }
    if (cmd === "ip") {
      term.write(`10.10.20.15\r\n`);
      term.write(`${prompt} `);
      busyRef.current = false;
      setBusy(false);
      return;
    }
    if (cmd === "ifconfig") {
      term.write(`eth0      Link encap:Ethernet  HWaddr 00:0C:29:1A:2B:3C\r\n`);
      term.write(`          inet addr:10.10.20.15  Bcast:10.10.20.255  Mask:255.255.255.0\r\n`);
      term.write(`          inet6 addr: fe80::20c:29ff:fe1a:2b3c/64 Scope:Link\r\n`);
      term.write(`          UP BROADCAST RUNNING MULTICAST  MTU:1500\r\n`);
      term.write(`          RX packets:1245 errors:0 dropped:0 overruns:0 frame:0\r\n`);
      term.write(`          TX packets:892 errors:0 dropped:0 overruns:0 frame:0\r\n`);
      term.write(``);
      term.write(`lo        Link encap:Local Loopback\r\n`);
      term.write(`          inet addr:127.0.0.1  Mask:255.0.0.0\r\n`);
      term.write(`          UP LOOPBACK RUNNING  MTU:65536\r\n`);
      term.write(`          RX packets:0 errors:0 dropped:0 overruns:0 frame:0\r\n`);
      term.write(`          TX packets:0 errors:0 dropped:0 overruns:0 frame:0\r\n`);
      term.write(`${prompt} `);
      busyRef.current = false;
      setBusy(false);
      return;
    }
    if (cmd === "sudo") {
      term.write(`[sudo] password for student:\r\n`);
      term.write(`${prompt} `);
      busyRef.current = false;
      setBusy(false);
      return;
    }

    const res = await exec(cmd);
    const live = terms.current[tabId];
    if (live) {
      if (res?.error) {
        live.write(`\x1b[31m${res.error}\x1b[0m\r\n`);
      } else if (res?.output) {
        const out = res.output;
        live.write(out.endsWith("\n") || out.endsWith("\r") ? out : out + "\r\n");
      }
      live.write(`${prompt} `);
    }
    busyRef.current = false;
    setBusy(false);
  };

  const newTab = () => {
    const id = `tab-${++tabCounter}`;
    setTabs((t) => [...t, { id, label: isWindows ? "cmd" : "bash", banner: "" }]);
    setActiveTab(id);
  };

  const closeTab = (tabId: string) => {
    setTabs((t) => {
      if (t.length === 1) return t; // keep at least one tab
      const next = t.filter((x) => x.id !== tabId);
      setActiveTab((cur) => (cur === tabId ? next[next.length - 1].id : cur));
      return next;
    });
  };

  // Toast on task completion
  useEffect(() => {
    if (commandLog[0]?.tasksCompleted && commandLog[0].tasksCompleted > 0) {
      toast("success", "Objective complete", `+${commandLog[0].tasksCompleted} task${commandLog[0].tasksCompleted > 1 ? "s" : ""} completed`);
    }
  }, [commandLog, toast]);

  return (
    <div
      style={{
        flex: 1,
        minHeight: 0,
        display: "flex",
        flexDirection: "column",
        background: theme.background,
      }}
    >
      {/* Tab strip */}
      <div
        style={{
          flexShrink: 0,
          display: "flex",
          alignItems: "center",
          gap: 2,
          padding: "4px 6px",
          background: "rgba(255,255,255,0.04)",
          borderBottom: `1px solid ${theme.foreground}22`,
          fontSize: 11.5,
          color: theme.foreground,
          fontFamily: envDef.theme.monoFont,
        }}
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            onAuxClick={(e) => {
              if (e.button === 1) closeTab(tab.id);
            }}
            title="Middle-click to close"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "4px 12px",
              borderRadius: 6,
              border: "none",
              background: activeTab === tab.id ? `${theme.foreground}14` : "transparent",
              color: activeTab === tab.id ? theme.foreground : `${theme.foreground}88`,
              cursor: "pointer",
              fontSize: 11.5,
              fontFamily: "inherit",
            }}
          >
            <span style={{ width: 7, height: 7, borderRadius: "50%", background: connected ? "#30d158" : "#f5c518" }} />
            {tab.label}
            <span
              onClick={(e) => {
                e.stopPropagation();
                closeTab(tab.id);
              }}
              style={{ color: "#888", paddingLeft: 4, fontSize: 12 }}
            >
              ×
            </span>
          </button>
        ))}
        <button
          onClick={newTab}
          title="New terminal tab"
          style={{ padding: "3px 8px", borderRadius: 6, border: "none", background: "transparent", color: theme.foreground, cursor: "pointer", fontSize: 13 }}
        >
          +
        </button>
        <span style={{ flex: 1 }} />
        {busy && <span style={{ color: "#f5c518" }}>running…</span>}
        <span style={{ opacity: 0.55 }}>{sessionId ? "session active" : "connecting…"}</span>
      </div>

      {/* Terminal panes — all kept mounted, only the active one is visible */}
      <div style={{ flex: 1, minHeight: 0, position: "relative" }}>
        {tabs.map((tab) => (
          <div
            key={tab.id}
            style={{
              position: "absolute",
              inset: 0,
              display: activeTab === tab.id ? "block" : "none",
              padding: 6,
            }}
          >
            <div ref={(el) => { containers.current[tab.id] = el; }} style={{ width: "100%", height: "100%" }} />
          </div>
        ))}
      </div>

      {/* Input hint */}
      <div
        style={{
          flexShrink: 0,
          padding: "3px 10px",
          fontSize: 10,
          color: `${theme.foreground}55`,
          fontFamily: envDef.theme.monoFont,
        }}
      >
        Tab: autocomplete · ↑/↓: history · Ctrl+C: cancel · Ctrl+L: clear · Ctrl+D: close tab
      </div>
    </div>
  );
}

function buildTheme(theme: (typeof TERMINAL_THEMES)[keyof typeof TERMINAL_THEMES]) {
  return {
    background: theme.background,
    foreground: theme.foreground,
    cursor: theme.cursor,
    cursorAccent: theme.cursorAccent,
    selectionBackground: theme.selectionBackground,
    black: theme.black,
    red: theme.red,
    green: theme.green,
    yellow: theme.yellow,
    blue: theme.blue,
    magenta: theme.magenta,
    cyan: theme.cyan,
    white: theme.white,
    brightBlack: theme.brightBlack,
    brightRed: theme.brightRed,
    brightGreen: theme.brightGreen,
    brightYellow: theme.brightYellow,
    brightBlue: theme.brightBlue,
    brightMagenta: theme.brightMagenta,
    brightCyan: theme.brightCyan,
    brightWhite: theme.brightWhite,
  };
}
