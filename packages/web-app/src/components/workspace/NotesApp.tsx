"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/icons";

export default function NotesApp({ slug }: { slug: string }) {
  const [text, setText] = useState("");

  useEffect(() => {
    try {
      setText(localStorage.getItem(`cyber-arena:notes:${slug}`) ?? "");
    } catch {
      /* ignore */
    }
  }, [slug]);

  const onChange = (value: string) => {
    setText(value);
    try {
      localStorage.setItem(`cyber-arena:notes:${slug}`, value);
    } catch {
      /* ignore */
    }
  };

  return (
    <div style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column", background: "#0d1117" }}>
      <div
        style={{
          flexShrink: 0,
          display: "flex",
          alignItems: "center",
          gap: "8px",
          padding: "8px 14px",
          borderBottom: "1px solid #1c2530",
          color: "#64748b",
          fontSize: "11px",
          fontWeight: 700,
          textTransform: "uppercase",
          letterSpacing: "0.05em",
        }}
      >
        <Icon name="notepad" size={13} />
        Notes — autosaved
      </div>
      <textarea
        value={text}
        onChange={(e) => onChange(e.target.value)}
        placeholder={"# Notes\n\nJot down flags, commands, and findings for this room…\n\n→ e.g. nmap -sV -p 22,80 10.10.20.15"}
        spellCheck={false}
        className="terminal-font"
        style={{
          flex: 1,
          minHeight: 0,
          resize: "none",
          background: "transparent",
          border: "none",
          outline: "none",
          padding: "16px",
          color: "#d4dce6",
          fontSize: "13.5px",
          lineHeight: 1.6,
        }}
      />
    </div>
  );
}
