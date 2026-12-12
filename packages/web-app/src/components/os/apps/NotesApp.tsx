"use client";

// ============================================================================
// CYBER ARENA OS — Notes app (persisted in localStorage)
// ============================================================================

import { useEffect, useMemo, useState } from "react";
import { useEffectiveEnvironment } from "@/lib/os/store";
import { OSIcon } from "@/lib/os/icons";
import type { AppProps } from "@/lib/os/apps";

interface Note {
  id: string;
  title: string;
  body: string;
  updated: number;
}

const STORE_KEY = "cyber-arena:os-notes";

function loadNotes(): Note[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(STORE_KEY) || "[]");
  } catch {
    return [];
  }
}

export default function NotesApp({ appState, setAppState }: AppProps) {
  const { env, accent } = useEffectiveEnvironment();
  const [notes, setNotes] = useState<Note[]>(loadNotes);
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(notes));
    } catch {}
  }, [notes]);

  const active = notes.find((n) => n.id === activeId) ?? null;

  const createNote = () => {
    const note: Note = { id: `n${Date.now()}`, title: "Untitled note", body: "", updated: Date.now() };
    setNotes((prev) => [note, ...prev]);
    setActiveId(note.id);
  };

  const update = (patch: Partial<Note>) => {
    if (!activeId) return;
    setNotes((prev) => prev.map((n) => (n.id === activeId ? { ...n, ...patch, updated: Date.now() } : n)));
  };

  const remove = (id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
    if (activeId === id) setActiveId(null);
  };

  const count = useMemo(() => notes.length, [notes]);

  return (
    <div style={{ flex: 1, minHeight: 0, display: "flex", background: "#0d1117", fontFamily: env.theme.font }}>
      {/* Sidebar */}
      <div style={{ width: 200, flexShrink: 0, borderRight: "1px solid rgba(255,255,255,0.07)", display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 12px", borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
          <OSIcon name="notes" size={14} style={{ color: accent }} />
          <span style={{ fontSize: 12.5, fontWeight: 800, color: "#e6edf3" }}>Notes</span>
          <span style={{ flex: 1 }} />
          <button onClick={createNote} title="New note" style={{ background: "transparent", border: "none", color: accent, cursor: "pointer" }}>
            <OSIcon name="plus" size={15} />
          </button>
        </div>
        <div style={{ flex: 1, overflow: "auto", padding: 4 }}>
          {notes.map((n) => (
            <button
              key={n.id}
              onClick={() => setActiveId(n.id)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                width: "100%",
                padding: "7px 8px",
                background: activeId === n.id ? `${accent}1f` : "transparent",
                border: "none",
                borderRadius: 7,
                color: "#dbe4ee",
                fontSize: 12.5,
                cursor: "pointer",
                textAlign: "left",
              }}
            >
              <span style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontWeight: 600 }}>
                {n.title || "Untitled"}
              </span>
              <span
                onClick={(e) => {
                  e.stopPropagation();
                  remove(n.id);
                }}
                style={{ color: "#4a5666", fontSize: 14, padding: "0 2px", cursor: "pointer" }}
              >
                ×
              </span>
            </button>
          ))}
          {notes.length === 0 && (
            <div style={{ padding: 14, color: "#5a6675", fontSize: 12, textAlign: "center" }}>
              No notes yet.
              <br />
              Click + to create one.
            </div>
          )}
        </div>
      </div>

      {/* Editor */}
      <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
        {active ? (
          <>
            <input
              value={active.title}
              onChange={(e) => update({ title: e.target.value })}
              placeholder="Title"
              style={{
                flexShrink: 0,
                padding: "14px 16px",
                background: "transparent",
                border: "none",
                borderBottom: "1px solid rgba(255,255,255,0.07)",
                color: "#e6edf3",
                fontSize: 17,
                fontWeight: 800,
                outline: "none",
                fontFamily: env.theme.font,
              }}
            />
            <textarea
              value={active.body}
              onChange={(e) => update({ body: e.target.value })}
              placeholder="Write something… (stored locally on this device)"
              spellCheck={false}
              style={{
                flex: 1,
                minHeight: 0,
                padding: "14px 16px",
                background: "transparent",
                border: "none",
                outline: "none",
                color: "#d4dce6",
                fontSize: 13.5,
                lineHeight: 1.7,
                resize: "none",
                fontFamily: env.theme.monoFont,
              }}
            />
            <div style={{ flexShrink: 0, padding: "4px 16px", fontSize: 10.5, color: "#4a5666" }}>
              Updated {new Date(active.updated).toLocaleString()}
            </div>
          </>
        ) : (
          <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", color: "#5a6675", fontSize: 13 }}>
            Select or create a note ({count} total)
          </div>
        )}
      </div>
    </div>
  );
}
