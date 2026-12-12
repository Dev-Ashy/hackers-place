"use client";

// ============================================================================
// CYBER ARENA OS — Files app (deep filesystem explorer)
// ============================================================================
// Full explorer against the simulated engine filesystem:
// navigation, breadcrumbs, search, hidden files, permissions/metadata, and
// simulated CRUD (new folder, new file, rename, copy, cut/paste, delete).
// All operations are forwarded to the simulation engine as shell commands
// (mkdir / touch / mv / cp / rm), which is the single source of truth — the
// Terminal and Files always see the exact same tree. The real host is never
// touched.
// ============================================================================

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useEffectiveEnvironment } from "@/lib/os/store";
import { useSession } from "@/lib/os/session";
import { useFsStore } from "@/lib/os/fs";
import {
  childrenOf,
  nodeAt,
  breadcrumbs,
  search,
  formatSize,
  formatMode,
  formatDate,
  isHidden,
  normalize,
  joinPath,
  parentPath,
  ROOT_PATH,
  type FsNode,
} from "@/lib/os/fsmodel";
import { OSIcon } from "@/lib/os/icons";
import { useNotify } from "@/lib/os/notify";
import type { AppProps } from "@/lib/os/apps";

type Clipboard = { kind: "copy" | "cut"; path: string } | null;

/** Present an engine path the way this OS would (display only). */
function displayPath(envId: string, p: string): string {
  if (envId !== "windows") {
    if (p === ROOT_PATH) return "/";
    return p.replace(/^\/home\/student/, "~") || "/";
  }
  if (p === ROOT_PATH) return "C:\\";
  const map: Record<string, string> = {
    "/home": "C:\\Users",
    "/home/student": "C:\\Users\\student",
    "/tmp": "C:\\Temp",
    "/etc": "C:\\etc",
    "/var": "C:\\ProgramData",
    "/opt": "C:\\Program Files",
  };
  for (const [k, v] of Object.entries(map)) {
    if (p === k) return v;
    if (p.startsWith(k + "/")) return v + p.slice(k.length).split("/").join("\\");
  }
  return "C:\\" + p.split("/").join("\\");
}

export default function FilesApp({ slug }: AppProps) {
  const { env, accent } = useEffectiveEnvironment();
  const sessionId = useSession((s) => s.sessionId);
  const exec = useSession((s) => s.exec);
  const root = useFsStore((s) => s.root);
  const load = useFsStore((s) => s.load);
  const revision = useFsStore((s) => s.revision);
  const toast = useNotify((s) => s.toast);

  const [cwd, setCwd] = useState<string>(ROOT_PATH);
  const [selected, setSelected] = useState<string | null>(null);
  const [clipboard, setClipboard] = useState<Clipboard>(null);
  const [showHidden, setShowHidden] = useState(false);
  const [query, setQuery] = useState("");
  const [pathStack, setPathStack] = useState<string[]>([ROOT_PATH]);
  const [stackIndex, setStackIndex] = useState(0);
  const [pendingCreate, setPendingCreate] = useState<"dir" | "file" | null>(null);
  const [renaming, setRenaming] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const isWindows = env.id === "windows";

  // Initial + revision-triggered loads (terminal changes surface here).
  useEffect(() => {
    if (sessionId) void load(slug, sessionId);
  }, [slug, sessionId, revision, load]);

  const current = useMemo(() => (root ? nodeAt(root, cwd) : null), [root, cwd]);
  const entries = useMemo(
    () => (root ? childrenOf(root, cwd, showHidden) : []),
    [root, cwd, showHidden]
  );
  const crumbs = useMemo(() => breadcrumbs(cwd), [cwd]);
  const results = useMemo(() => (root && query ? search(root, query) : []), [root, query]);
  const selectedNode = useMemo(() => (selected ? nodeAt(root, selected) : null), [root, selected]);

  const navigate = useCallback(
    (path: string) => {
      const norm = normalize(path);
      setCwd(norm);
      setSelected(null);
      setPathStack((stack) => {
        const next = stack.slice(0, stackIndex + 1).concat(norm);
        setStackIndex(next.length - 1);
        return next;
      });
    },
    [stackIndex]
  );

  const back = () => {
    if (stackIndex > 0) {
      const idx = stackIndex - 1;
      setStackIndex(idx);
      setCwd(pathStack[idx]);
    }
  };
  const forward = () => {
    if (stackIndex < pathStack.length - 1) {
      const idx = stackIndex + 1;
      setStackIndex(idx);
      setCwd(pathStack[idx]);
    }
  };

  /**
   * Run a filesystem operation through the simulation engine. The engine is
   * the single source of truth: the command mutates the virtual machine and
   * its snapshot invalidates this app so the fresh tree is re-fetched. This
   * keeps Files and the Terminal perfectly in sync.
   */
  const runFs = useCallback(
    async (command: string, okMsg: string) => {
      const res = await exec(command);
      if (res?.error) toast("error", "Operation failed", res.error);
      else toast("success", okMsg, "");
    },
    [exec, toast]
  );

  const createNode = () => {
    if (!pendingCreate || !draft) {
      setPendingCreate(null);
      return;
    }
    const target = joinPath(cwd, draft);
    void runFs(
      pendingCreate === "dir" ? `mkdir '${target}'` : `touch '${target}'`,
      pendingCreate === "dir" ? "Folder created" : "File created"
    );
    setPendingCreate(null);
    setDraft("");
  };

  const doRename = () => {
    if (!renaming || !draft) {
      setRenaming(null);
      return;
    }
    const dest = joinPath(parentPath(renaming), draft);
    void runFs(`mv '${renaming}' '${dest}'`, "Renamed");
    setRenaming(null);
    setDraft("");
  };

  const doCopy = () => {
    if (!selected || !clipboard) return;
    void runFs(
      clipboard.kind === "cut" ? `mv '${clipboard.path}' '${cwd}'` : `cp -r '${clipboard.path}' '${cwd}'`,
      clipboard.kind === "cut" ? "Moved" : "Copied"
    );
    setClipboard(null);
  };

  const doDelete = (p: string) => {
    setSelected(null);
    void runFs(`rm -r '${p}'`, "Deleted");
  };

  return (
    <div style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column", background: "#0d1117", fontFamily: env.theme.font }}>
      {/* Toolbar */}
      <div style={{ display: "flex", alignItems: "center", gap: 4, padding: "7px 10px", borderBottom: "1px solid rgba(255,255,255,0.07)", flexShrink: 0, flexWrap: "wrap" }}>
        <ToolBtn icon="left" onClick={back} disabled={stackIndex <= 0} title="Back" />
        <ToolBtn icon="right" onClick={forward} disabled={stackIndex >= pathStack.length - 1} title="Forward" />
        <ToolBtn icon="up" onClick={() => cwd !== ROOT_PATH && navigate(parentPath(cwd))} disabled={cwd === ROOT_PATH} title="Up" />
        <ToolBtn icon="refresh" onClick={() => load(slug, sessionId ?? "")} title="Refresh" />
        <div style={{ width: 1, height: 18, background: "rgba(255,255,255,0.1)", margin: "0 6px" }} />
        <ToolBtn icon="folder" onClick={() => { setPendingCreate("dir"); setDraft(""); }} title="New folder" accent={accent} />
        <ToolBtn icon="doc" onClick={() => { setPendingCreate("file"); setDraft(""); }} title="New file" />
        <ToolBtn icon="edit" onClick={() => { if (selected) { setRenaming(selected); setDraft(selected.split("/").pop() ?? ""); } }} disabled={!selected} title="Rename" />
        <ToolBtn icon="copy" onClick={() => { if (selected) setClipboard({ kind: "copy", path: selected }); }} disabled={!selected} title="Copy" />
        <ToolBtn icon="close" onClick={() => { if (selected) setClipboard({ kind: "cut", path: selected }); }} disabled={!selected} title="Cut" />
        <ToolBtn icon="paste" onClick={doCopy} disabled={!clipboard} title={`Paste into ${cwd}`} />
        <ToolBtn icon="trash" onClick={() => { if (selected) doDelete(selected); }} disabled={!selected} title="Delete" />
        <div style={{ flex: 1 }} />
        <button
          onClick={() => setShowHidden((v) => !v)}
          style={{ fontSize: 11.5, padding: "4px 9px", borderRadius: 6, border: showHidden ? `1px solid ${accent}` : "1px solid rgba(255,255,255,0.12)", background: showHidden ? `${accent}1a` : "transparent", color: "#c9d2dc", cursor: "pointer" }}
          title="Toggle hidden files"
        >
          {isWindows && showHidden ? "hidden: on" : isWindows ? "hide hidden" : ".hidden"}
        </button>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search…"
          spellCheck={false}
          style={{ width: 140, padding: "5px 9px", borderRadius: 6, border: "1px solid rgba(255,255,255,0.12)", background: "#0a0d12", color: "#e6edf3", fontSize: 12, outline: "none" }}
          aria-label="Search files"
        />
      </div>

      {/* Breadcrumbs */}
      <div style={{ display: "flex", alignItems: "center", gap: 2, padding: "5px 12px", borderBottom: "1px solid rgba(255,255,255,0.05)", fontSize: 12, color: "#8b98a8", flexShrink: 0, overflowX: "auto", whiteSpace: "nowrap" }}>
        <OSIcon name="files" size={13} style={{ color: accent, marginRight: 6 }} />
        <span style={{ color: "#3a4553", fontFamily: isWindows ? env.theme.monoFont : undefined }}>
          {isWindows ? "This PC" : ""}
        </span>
        {crumbs.map((c, i) => (
          <span key={c.path} style={{ display: "flex", alignItems: "center", gap: 2 }}>
            {i > 0 && <span style={{ color: "#3a4553" }}>{isWindows ? "\\" : "›"}</span>}
            <button
              onClick={() => navigate(c.path)}
              style={{ border: "none", background: "transparent", color: i === crumbs.length - 1 ? "#e6edf3" : "#8b98a8", cursor: "pointer", fontSize: 12, fontWeight: i === crumbs.length - 1 ? 700 : 400, padding: "2px 4px", borderRadius: 4 }}
            >
              {isWindows ? (c.path === ROOT_PATH ? "C:" : c.name) : c.name}
            </button>
          </span>
        ))}
        {pendingCreate && (
          <input
            ref={inputRef}
            autoFocus
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") createNode();
              if (e.key === "Escape") { setPendingCreate(null); setDraft(""); }
            }}
            onBlur={createNode}
            placeholder="name"
            style={{ marginLeft: 8, width: 160, padding: "3px 8px", borderRadius: 6, border: `1px solid ${accent}`, background: "#0a0d12", color: "#e6edf3", fontSize: 12, outline: "none" }}
          />
        )}
      </div>

      {/* Main split */}
      <div style={{ flex: 1, minHeight: 0, display: "flex" }}>
        {/* Tree sidebar */}
        <div style={{ width: "30%", minWidth: 180, overflow: "auto", borderRight: "1px solid rgba(255,255,255,0.07)", padding: "6px 4px", flexShrink: 0 }}>
          <div style={{ padding: "4px 10px", fontSize: 10.5, fontWeight: 800, textTransform: "uppercase", letterSpacing: ".06em", color: "#5a6675", marginBottom: 4 }}>
            {isWindows ? "Navigate" : "Folders"}
          </div>
          {root && <TreeView root={root} cwd={cwd} onNavigate={navigate} showHidden={showHidden} accent={accent} />}
          {!root && <div style={{ padding: 12, color: "#5a6675", fontSize: 12.5 }}>Loading filesystem…</div>}
        </div>

        {/* Content */}
        <div style={{ flex: 1, minWidth: 0, overflow: "auto", padding: 10 }}>
          {/* Column headers */}
          <div style={{ display: "flex", padding: "7px 10px", fontSize: 11, fontWeight: 700, color: "#8b98a8", borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
            <span style={{ flex: 1 }}>Name</span>
            <span style={{ width: 90 }}>Size</span>
            <span style={{ width: 96 }}>Mode</span>
            <span style={{ width: 150 }}>Modified</span>
          </div>

          {query ? (
            results.map((p) => {
              const n = nodeAt(root!, p);
              if (!n) return null;
              return (
                <Row
                  key={p}
                  name={n.name}
                  icon={n.type === "directory" ? "folder" : "doc"}
                  color={n.type === "directory" ? "#f5c518" : "#8b98a8"}
                  size={formatSize(n.size)}
                  mode={formatMode(n.permissions?.mode, n.type)}
                  modified={formatDate(n.modifiedAt)}
                  selected={selected === p}
                  onSelect={() => setSelected(p)}
                  onOpen={() => (n.type === "directory" ? navigate(p) : setSelected(p))}
                />
              );
            })
          ) : (
            <>
              {entries.map((n) => {
                const path = joinPath(cwd, n.name);
                const editing = renaming === path;
                return (
                  <div key={path}>
                    <Row
                      name={n.name}
                      icon={n.type === "directory" ? "folder" : isHidden(n) ? "lock" : "doc"}
                      color={n.type === "directory" ? "#f5c518" : isHidden(n) ? "#64748b" : "#8b98a8"}
                      size={formatSize(n.size)}
                      mode={formatMode(n.permissions?.mode, n.type)}
                      modified={formatDate(n.modifiedAt)}
                      selected={selected === path}
                      onSelect={() => setSelected(path)}
                      onOpen={() => {
                        setSelected(path);
                        if (n.type === "directory") navigate(path);
                      }}
                      onContextMenu={(e) => {
                        e.preventDefault();
                        setSelected(path);
                        setClipboard(null);
                        toast("info", n.name, `${n.type} · ${formatSize(n.size)} · ${n.permissions?.mode ?? "no perms"} · ${n.permissions?.owner ?? "root"}:${n.permissions?.group ?? "root"}`);
                      }}
                    />
                    {editing && (
                      <input
                        autoFocus
                        value={draft}
                        onChange={(e) => setDraft(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") doRename();
                          if (e.key === "Escape") { setRenaming(null); setDraft(""); }
                        }}
                        onBlur={doRename}
                        style={{ margin: "2px 6px 4px", width: "60%", padding: "3px 8px", borderRadius: 6, border: `1px solid ${accent}`, background: "#0a0d12", color: "#e6edf3", fontSize: 12, outline: "none", fontFamily: env.theme.monoFont }}
                      />
                    )}
                  </div>
                );
              })}
              {entries.length === 0 && (
                <div style={{ padding: 40, textAlign: "center", color: "#3a4553", fontSize: 13 }}>
                  This folder is empty.
                </div>
              )}
            </>
          )}

          {/* Preview pane */}
          {selectedNode && selectedNode.type === "file" && (
            <div style={{ marginTop: 14, border: "1px solid rgba(255,255,255,0.08)", borderRadius: 10, background: "#0a0d12" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 12px", borderBottom: "1px solid rgba(255,255,255,0.06)", fontFamily: env.theme.monoFont, fontSize: 12, color: "#8b98a8" }}>
                <OSIcon name="doc" size={13} style={{ color: accent }} />
                {selected} · {formatSize(selectedNode.size)} · {selectedNode.permissions?.owner ?? "?"}:{selectedNode.permissions?.group ?? "?"} · {formatMode(selectedNode.permissions?.mode, "file")}
              </div>
              <pre style={{ padding: "12px 16px", fontSize: 12.5, color: "#d4dce6", whiteSpace: "pre-wrap", wordBreak: "break-word", margin: 0, fontFamily: env.theme.monoFont, maxHeight: 260, overflow: "auto" }}>
                {(selectedNode.content ?? "") || "// empty file"}
              </pre>
            </div>
          )}
        </div>
      </div>

      {/* Status bar */}
      <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "4px 12px", borderTop: "1px solid rgba(255,255,255,0.06)", fontSize: 11.5, color: "#8b98a8", flexShrink: 0 }}>
        <span>{entries.length} {entries.length === 1 ? "item" : "items"}</span>
        {selected && selectedNode && (
          <span style={{ color: "#c9d2dc" }}>{selectedNode.name} · {formatSize(selectedNode.size)}</span>
        )}
        <div style={{ flex: 1 }} />
        <span style={{ fontFamily: env.theme.monoFont, color: "#5a6675" }}>
          {isWindows ? "C: · NTFS (simulated)" : env.category === "linux" ? "/ · ext4 (simulated)" : ""}
        </span>
        <span>{isWindows ? "File Explorer" : env.category === "linux" ? displayPath(env.id, cwd) : ""}</span>
      </div>
    </div>
  );
}

function ToolBtn({ icon, onClick, disabled, title, accent }: { icon: any; onClick: () => void; disabled?: boolean; title: string; accent?: string }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={title}
      aria-label={title}
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: 28,
        height: 26,
        borderRadius: 6,
        border: "none",
        background: "transparent",
        color: disabled ? "#3a4553" : accent ?? "#9aa7b4",
        cursor: disabled ? "default" : "pointer",
      }}
    >
      <OSIcon name={icon} size={15} />
    </button>
  );
}

function Row({ name, icon, color, size, mode, modified, selected, onSelect, onOpen, onContextMenu }: any) {
  return (
    <div
      onClick={onSelect}
      onDoubleClick={onOpen}
      onContextMenu={onContextMenu}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 8,
        padding: "6px 10px",
        fontSize: 12.5,
        borderRadius: 6,
        cursor: "pointer",
        color: "#c9d2dc",
        background: selected ? "rgba(74,144,226,0.14)" : "transparent",
      }}
      onMouseEnter={(e) => { if (!selected) e.currentTarget.style.background = "rgba(255,255,255,0.04)"; }}
      onMouseLeave={(e) => { if (!selected) e.currentTarget.style.background = "transparent"; }}
    >
      <OSIcon name={icon} size={15} style={{ color }} />
      <span style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{name}</span>
      <span style={{ width: 90, fontSize: 11, color: "#8b98a8", textAlign: "right", fontFamily: "monospace" }}>{size}</span>
      <span style={{ width: 96, fontSize: 11, color: "#8b98a8", fontFamily: "monospace" }}>{mode}</span>
      <span style={{ width: 150, fontSize: 11, color: "#5a6675", textAlign: "right" }}>{modified}</span>
    </div>
  );
}

function TreeView({ root, cwd, onNavigate, showHidden, accent }: { root: FsNode; cwd: string; onNavigate: (p: string) => void; showHidden: boolean; accent: string }) {
  const [expanded, setExpanded] = useState<Set<string>>(new Set([ROOT_PATH, "/home"]));
  const toggle = (p: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(p)) next.delete(p);
      else next.add(p);
      return next;
    });
  };
  const render = (node: FsNode, path: string, depth: number) => {
    if (node.type !== "directory") return null;
    const kids = (node.children ?? []).filter((c) => c.type === "directory" && (showHidden || !c.name.startsWith(".")));
    const open = expanded.has(path);
    return (
      <div key={path}>
        <div
          onClick={() => { toggle(path); onNavigate(path); }}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            padding: "3px 8px",
            paddingLeft: 8 + depth * 14,
            cursor: "pointer",
            fontSize: 12.5,
            color: cwd === path ? "#e6edf3" : "#c9d2dc",
            background: cwd === path ? `${accent}1c` : "transparent",
            borderRadius: 5,
            whiteSpace: "nowrap",
          }}
        >
          <span style={{ display: "inline-flex", width: 12, color: "#64748b", transform: open ? "rotate(0deg)" : "rotate(-90deg)" }}>
            <OSIcon name="down" size={10} />
          </span>
          <OSIcon name="folder" size={13} style={{ color: "#f5c518" }} />
          {path === ROOT_PATH ? "/" : node.name}
        </div>
        {open && kids.map((c) => render(c, joinPath(path, c.name), depth + 1))}
      </div>
    );
  };
  return render(root, ROOT_PATH, 0);
}
