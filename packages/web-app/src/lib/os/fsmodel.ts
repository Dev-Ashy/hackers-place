// ============================================================================
// CYBER ARENA OS — Filesystem model (pure, deterministic)
// ============================================================================
// Pure helpers over the engine's FsNode tree shape. These functions never
// touch the network or the DOM — they are unit-testable in isolation and are
// the single source of truth for the Files app's CRUD operations.
// All mutators are immutable: they return a new tree (structural sharing).
// ============================================================================

export interface FsNode {
  name: string;
  type: "file" | "directory" | "symlink";
  permissions: { owner: string; group: string; mode: string };
  content?: string;
  children?: FsNode[];
  linkTarget?: string;
  size: number;
  modifiedAt: number;
}

export const ROOT_PATH = "/";

export function joinPath(dir: string, name: string): string {
  if (dir === ROOT_PATH) return `/${name}`;
  return `${dir.replace(/\/+$/, "")}/${name}`;
}

export function basename(path: string): string {
  return path.split("/").filter(Boolean).pop() ?? "";
}

export function parentPath(path: string): string {
  if (path === ROOT_PATH) return ROOT_PATH;
  const parts = path.split("/").filter(Boolean);
  parts.pop();
  return parts.length ? `/${parts.join("/")}` : ROOT_PATH;
}

export function normalize(path: string): string {
  const abs = path.startsWith("/") ? path : `/${path}`;
  const parts: string[] = [];
  for (const seg of abs.split("/")) {
    if (!seg || seg === ".") continue;
    if (seg === "..") parts.pop();
    else parts.push(seg);
  }
  return parts.length ? `/${parts.join("/")}` : ROOT_PATH;
}

/** Find a node by absolute path. */
export function nodeAt(root: FsNode, path: string): FsNode | null {
  if (path === ROOT_PATH) return root;
  let cur = root;
  for (const seg of normalize(path).split("/").filter(Boolean)) {
    if (cur.type !== "directory" || !cur.children) return null;
    const next = cur.children.find((c) => c.name === seg);
    if (!next) return null;
    cur = next;
  }
  return cur;
}

export function isHidden(node: FsNode): boolean {
  return node.name.startsWith(".");
}

/** Children of a directory, directories first, hidden optional. */
export function childrenOf(root: FsNode, path: string, showHidden = true): FsNode[] {
  const node = nodeAt(root, path);
  if (!node || node.type !== "directory") return [];
  const kids = (node.children ?? []).filter((c) => showHidden || !isHidden(c));
  return [...kids].sort((a, b) => {
    if (a.type !== b.type) return a.type === "directory" ? -1 : 1;
    return a.name.localeCompare(b.name);
  });
}

function cloneNode(n: FsNode): FsNode {
  return {
    ...n,
    permissions: { ...n.permissions },
    content: n.content,
    linkTarget: n.linkTarget,
    children: n.children ? n.children.map(cloneNode) : undefined,
  };
}

function withNode(root: FsNode, path: string, updater: (n: FsNode) => FsNode): FsNode {
  if (path === ROOT_PATH) return updater(cloneNode(root));
  const parts = normalize(path).split("/").filter(Boolean);
  const target = parts.pop()!;

  const walk = (node: FsNode, depth: number): FsNode => {
    const copy = cloneNode(node);
    if (depth === parts.length) {
      copy.children = (copy.children ?? []).map((c) => (c.name === target ? updater(cloneNode(c)) : c));
    } else {
      copy.children = (copy.children ?? []).map((c) =>
        c.name === parts[depth] ? walk(c, depth + 1) : c
      );
    }
    return copy;
  };
  return walk(cloneNode(root), 0);
}

/** Create a directory at `path` (parent must exist). */
export function mkdir(root: FsNode, path: string, owner = "student"): FsNode {
  const p = normalize(path);
  if (nodeAt(root, p)) throw new Error(`mkdir: cannot create '${p}': File exists`);
  const now = Date.now();
  return withNode(root, p, (parent) => {
    parent.children = [
      ...(parent.children ?? []),
      {
        name: basename(p),
        type: "directory",
        permissions: { owner, group: owner, mode: "drwxr-xr-x".slice(1) },
        children: [],
        size: 0,
        modifiedAt: now,
      },
    ];
    return parent;
  });
}

/** Write/overwrite a file at `path` (parent must exist). */
export function writeFile(root: FsNode, path: string, content: string, owner = "student"): FsNode {
  const p = normalize(path);
  const existing = nodeAt(root, p);
  if (existing && existing.type !== "file") throw new Error(`write: '${p}': Is a directory`);
  const now = Date.now();
  return withNode(root, p, (parent) => {
    const kids = (parent.children ?? []).filter((c) => c.name !== basename(p));
    parent.children = [
      ...kids,
      {
        name: basename(p),
        type: "file",
        permissions: existing?.permissions ?? { owner, group: owner, mode: "rw-r--r--" },
        content,
        size: content.length,
        modifiedAt: now,
      },
    ];
    return parent;
  });
}

/** Remove a node (file or directory) at `path`. */
export function remove(root: FsNode, path: string): FsNode {
  const p = normalize(path);
  if (p === ROOT_PATH) throw new Error("rm: cannot remove '/'");
  return withNode(root, p, (parent) => {
    parent.children = (parent.children ?? []).filter((c) => c.name !== basename(p));
    return parent;
  });
}

/** Rename the node at `path` to `newName` (same directory). */
export function rename(root: FsNode, path: string, newName: string): FsNode {
  const p = normalize(path);
  if (p === ROOT_PATH) throw new Error("rename: cannot rename '/'");
  const node = nodeAt(root, p);
  if (!node) throw new Error(`rename: no such node '${p}'`);
  return withNode(root, p, (parent) => {
    parent.children = (parent.children ?? []).map((c) =>
      c.name === basename(p) ? { ...cloneNode(c), name: newName } : c
    );
    return parent;
  });
}

/** Copy the node at `srcPath` into directory `destDir`. */
export function copy(root: FsNode, srcPath: string, destDir: string): FsNode {
  const src = nodeAt(root, srcPath);
  if (!src) throw new Error(`cp: cannot stat '${srcPath}'`);
  const dest = nodeAt(root, destDir);
  if (!dest || dest.type !== "directory") throw new Error(`cp: '${destDir}': not a directory`);
  if (nodeAt(root, joinPath(destDir, src.name)))
    throw new Error(`cp: '${joinPath(destDir, src.name)}' already exists`);
  return withNode(root, destDir, (d) => {
    d.children = [...(d.children ?? []), cloneNode(src)];
    return d;
  });
}

/** Move the node at `srcPath` into directory `destDir`. */
export function move(root: FsNode, srcPath: string, destDir: string): FsNode {
  const src = nodeAt(root, srcPath);
  if (!src) throw new Error(`mv: cannot stat '${srcPath}'`);
  if (nodeAt(root, joinPath(destDir, src.name)))
    throw new Error(`mv: '${joinPath(destDir, src.name)}' already exists`);
  const removed = remove(root, srcPath);
  return copy(removed, srcPath, destDir);
}

/** Breadcrumb segments for a path. */
export function breadcrumbs(path: string): { name: string; path: string }[] {
  const out: { name: string; path: string }[] = [{ name: "/", path: ROOT_PATH }];
  let acc = "";
  for (const seg of normalize(path).split("/").filter(Boolean)) {
    acc += `/${seg}`;
    out.push({ name: seg, path: acc });
  }
  return out;
}

/** Case-insensitive search returning absolute paths (max `limit` results). */
export function search(root: FsNode, query: string, limit = 200): string[] {
  const q = query.trim().toLowerCase();
  const hits: string[] = [];
  const walk = (node: FsNode, path: string) => {
    if (hits.length >= limit) return;
    if (node.type !== "directory") return;
    for (const c of node.children ?? []) {
      if (hits.length >= limit) return;
      const p = joinPath(path, c.name);
      if (!q || c.name.toLowerCase().includes(q)) hits.push(p);
      if (c.type === "directory") walk(c, p);
    }
  };
  walk(root, ROOT_PATH);
  return hits;
}

export function formatSize(n: number): string {
  if (n >= 1024 * 1024) return `${(n / (1024 * 1024)).toFixed(1)} MB`;
  if (n >= 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${n} B`;
}

export function formatMode(mode: string | undefined, type?: string): string {
  if (!mode) return type === "directory" ? "drwxr-xr-x" : "-rw-r--r--";
  if (/^[0-7]{3,4}$/.test(mode)) return type === "directory" ? `d${mode}` : `-${mode}`;
  return type === "directory" && !mode.startsWith("d") ? `d${mode}` : mode;
}

export function formatDate(ts: number): string {
  if (!ts) return "—";
  return new Date(ts).toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function summarizePermissions(node: FsNode): string {
  const mode = formatMode(node.permissions?.mode, node.type);
  const r = mode.includes("r") ? "read" : "";
  const w = mode.includes("w") ? "write" : "";
  const x = mode.includes("x") || mode.includes("s") ? "execute" : "";
  return [r, w, x].filter(Boolean).join(", ") || "none";
}
