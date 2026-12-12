// ============================================================================
// VIRTUAL FILE SYSTEM - In-memory filesystem for simulated machines
// ============================================================================
// Provides a complete POSIX-like filesystem tree.
// Supports CRUD operations, permissions, path resolution, and content I/O.
// ============================================================================

import type { FsNode, FileType, FilePermissions } from '../types/machine.js';

export interface VirtualFileSystemOptions {
  /**
   * Path style used for parsing user-supplied paths and formatting display
   * paths. 'posix' (default) uses `/`-separated paths; 'windows' additionally
   * understands drive-letter paths like `C:\Users\...` and renders them back
   * with backslashes.
   */
  pathStyle?: 'posix' | 'windows';
  /**
   * Drive letter for windows-style filesystems (e.g. 'C'). Derived from the
   * root node name when not provided.
   */
  drive?: string;
  /**
   * Initial working directory (internal path). Defaults to `/home` for posix
   * and the drive root for windows.
   */
  cwd?: string;
  /**
   * Home directory (internal path) used to resolve `~`. Defaults to `/home`
   * for posix and `/<drive>:/Users/student` for windows.
   */
  home?: string;
}

export class VirtualFileSystem {
  private root: FsNode;
  private cwd: string;
  private home: string;
  private readonly pathStyle: 'posix' | 'windows';
  private readonly drive: string;

  constructor(root: FsNode, options?: VirtualFileSystemOptions) {
    this.root = root;
    const isWindows =
      (options?.pathStyle ??
        (root.name && /^[A-Za-z]:$/.test(root.name) ? 'windows' : 'posix')) === 'windows';
    this.pathStyle = isWindows ? 'windows' : 'posix';
    this.drive = options?.drive ?? (isWindows ? ((root.name ?? 'C:')[0] ?? 'C').toUpperCase() : 'C');
    this.home = options?.home ?? (isWindows ? `/${this.drive}:/Users/student` : '/home');
    this.cwd = options?.cwd ?? (isWindows ? this.home : '/home');
  }

  // ---------------------------------------------------------------------------
  // Path Operations
  // ---------------------------------------------------------------------------

  getCurrentDirectory(): string {
    return this.cwd;
  }

  /**
   * The current directory formatted for display in the OS-native style
   * (e.g. `C:\Users\student` for windows, `/home/student` for posix).
   */
  getCurrentDirectoryDisplay(): string {
    return this.formatPath(this.cwd);
  }

  /**
   * Format an internal path for display in the OS-native style.
   */
  formatPath(internal: string): string {
    if (this.pathStyle !== 'windows') return internal;
    if (internal === '/') return `${this.drive}:\\`;
    const m = internal.match(/^\/([A-Za-z]):(.*)$/);
    if (!m) return internal;
    const [, letter, rest] = m;
    if (!rest) return `${letter}:\\`;
    return `${letter}:${rest.replace(/\//g, '\\')}`;
  }

  isWindowsStyle(): boolean {
    return this.pathStyle === 'windows';
  }

  getHomeDirectory(): string {
    return this.home;
  }

  /**
   * Switch the home directory used for `~` expansion (e.g. after `su`).
   */
  setHomeDirectory(home: string): void {
    this.home = this.resolvePath(home);
  }

  setCurrentDirectory(path: string): void {
    const resolved = this.resolvePath(path);
    const node = this.getNode(resolved);
    if (!node) {
      throw new Error(`cd: ${path}: No such file or directory`);
    }
    if (node.type !== 'directory') {
      throw new Error(`cd: ${path}: Not a directory`);
    }
    this.cwd = resolved;
  }

  /**
   * Resolve a path relative to cwd. Handles ~, .., ., absolute paths, and
   * windows drive-letter paths (C:\... / C:/...) on windows-style machines.
   */
  resolvePath(input: string): string {
    let p = input;
    if (this.pathStyle === 'windows') p = p.replace(/\\/g, '/');

    // Windows drive-absolute path: "C:" or "C:/Users/..." -> "/C:" / "/C:/Users/..."
    const winAbs = p.match(/^([A-Za-z]):(\/.*)?$/);
    if (winAbs) {
      return this.normalizePath(`/${winAbs[1].toUpperCase()}:${winAbs[2] ?? ''}`);
    }

    if (p.startsWith('~')) {
      p = this.home + p.slice(1);
    }

    let parts: string[];
    if (p.startsWith('/')) {
      parts = p.split('/').filter(Boolean);
    } else {
      parts = [...this.cwd.split('/').filter(Boolean), ...p.split('/').filter(Boolean)];
    }

    return this.normalizePath('/' + parts.join('/'));
  }

  /**
   * Collapse '.' and '..' segments in an already-split absolute path list.
   */
  private normalizePath(absolute: string): string {
    const parts = absolute.split('/').filter(Boolean);
    const resolved: string[] = [];
    for (const part of parts) {
      if (part === '.') continue;
      if (part === '..') {
        resolved.pop();
      } else {
        resolved.push(part);
      }
    }
    return '/' + resolved.join('/');
  }

  // ---------------------------------------------------------------------------
  // Node Operations
  // ---------------------------------------------------------------------------

  /**
   * Get a node by path. Returns null if not found.
   */
  getNode(path: string): FsNode | null {
    const resolved = this.resolvePath(path);
    if (resolved === '/') return this.root;

    const parts = resolved.split('/').filter(Boolean);
    // The drive root of a windows filesystem IS the root node (named e.g. "C:"),
    // so the leading root-name segment maps back onto the root itself.
    if (this.root.name && parts[0] === this.root.name) {
      parts.shift();
    }
    if (parts.length === 0) return this.root;

    let current = this.root;

    for (const part of parts) {
      if (current.type !== 'directory' || !current.children) {
        return null;
      }
      const child = current.children.find((c) => c.name === part);
      if (!child) return null;
      current = child;
    }

    return current;
  }

  /**
   * Get file content by path.
   */
  readFile(path: string): string {
    const node = this.getNode(path);
    if (!node) {
      throw new Error(`cat: ${path}: No such file or directory`);
    }
    if (node.type !== 'file') {
      throw new Error(`cat: ${path}: Is a directory`);
    }
    return node.content ?? '';
  }

  /**
   * Write content to a file. Creates the file if it doesn't exist. When
   * creating, the node is owned by `options.owner` (default 'root').
   */
  writeFile(path: string, content: string, options?: { owner?: string; group?: string; mode?: string }): void {
    const resolved = this.resolvePath(path);
    const parts = resolved.split('/').filter(Boolean);
    const fileName = parts.pop()!;
    const dirPath = '/' + parts.join('/');
    const dirNode = this.getNode(dirPath);

    if (!dirNode || dirNode.type !== 'directory') {
      throw new Error(`write: cannot create file '${path}': No such directory`);
    }

    const existing = dirNode.children?.find((c) => c.name === fileName);
    if (existing) {
      if (existing.type !== 'file') {
        throw new Error(`write: '${path}': Is a directory`);
      }
      existing.content = content;
      existing.size = content.length;
      existing.modifiedAt = Date.now();
    } else {
      if (!dirNode.children) dirNode.children = [];
      dirNode.children.push(this.createFileNode(fileName, content, options?.owner ?? 'root', options));
    }
  }

  /**
   * Create a directory. The new node is owned by `options.owner` (default
   * 'root').
   */
  mkdir(path: string, options?: { owner?: string; group?: string; mode?: string }): void {
    const resolved = this.resolvePath(path);
    const parts = resolved.split('/').filter(Boolean);
    const dirName = parts.pop()!;
    const parentPath = '/' + parts.join('/');
    const parentNode = this.getNode(parentPath);

    if (!parentNode || parentNode.type !== 'directory') {
      throw new Error(`mkdir: cannot create directory '${path}': No such directory`);
    }

    if (parentNode.children?.find((c) => c.name === dirName)) {
      throw new Error(`mkdir: cannot create directory '${path}': File exists`);
    }

    if (!parentNode.children) parentNode.children = [];
    parentNode.children.push(this.createDirectoryNode(dirName, options?.owner ?? 'root', options));
  }

  /**
   * Remove a file or directory. With `recursive` true (rm -r / -rf) a
   * non-empty directory and its whole subtree is removed.
   */
  rm(path: string, recursive: boolean = false): void {
    const resolved = this.resolvePath(path);
    const parts = resolved.split('/').filter(Boolean);
    const name = parts.pop()!;
    const parentPath = '/' + parts.join('/');
    const parentNode = this.getNode(parentPath);

    if (!parentNode || parentNode.type !== 'directory' || !parentNode.children) {
      throw new Error(`rm: cannot remove '${path}': No such file or directory`);
    }

    const index = parentNode.children.findIndex((c) => c.name === name);
    if (index === -1) {
      throw new Error(`rm: cannot remove '${path}': No such file or directory`);
    }

    const node = parentNode.children[index];
    if (node.type === 'directory' && node.children && node.children.length > 0 && !recursive) {
      throw new Error(`rm: cannot remove '${path}': Directory not empty`);
    }

    parentNode.children.splice(index, 1);
  }

  /**
   * Copy a file or directory to another location. If `to` is an existing
   * directory the item is copied inside it under its current name.
   */
  copy(from: string, to: string): void {
    const src = this.resolvePath(from);
    const source = this.getNode(src);
    if (!source) {
      throw new Error(`cp: cannot stat '${from}': No such file or directory`);
    }
    const target = this.resolvePath(to);
    const targetNode = this.getNode(target);

    let destName = source.name;
    let destDirPath: string;
    if (targetNode && targetNode.type === 'directory') {
      destDirPath = target;
    } else {
      destName = target.split('/').filter(Boolean).pop() ?? source.name;
      destDirPath = '/' + target.split('/').filter(Boolean).slice(0, -1).join('/');
    }

    const destDir = this.getNode(destDirPath);
    if (!destDir || destDir.type !== 'directory') {
      throw new Error(`cp: cannot create '${to}': No such directory`);
    }
    const existing = destDir.children?.find((c) => c.name === destName);
    if (existing && existing.type === 'directory') {
      throw new Error(`cp: cannot overwrite directory '${to}' with non-directory`);
    }
    const copy = JSON.parse(JSON.stringify(source)) as FsNode;
    copy.name = destName;
    if (!destDir.children) destDir.children = [];
    if (existing) {
      const idx = destDir.children.findIndex((c) => c.name === destName);
      destDir.children[idx] = copy;
    } else {
      destDir.children.push(copy);
    }
  }

  /**
   * Move (rename) a file or directory. If `to` is an existing directory the
   * item is moved inside it under its current name.
   */
  move(from: string, to: string): void {
    const resolved = this.resolvePath(from);
    const parts = resolved.split('/').filter(Boolean);
    const name = parts.pop()!;
    const parentPath = '/' + parts.join('/');
    const parentNode = this.getNode(parentPath);

    if (!parentNode || parentNode.type !== 'directory' || !parentNode.children) {
      throw new Error(`mv: cannot stat '${from}': No such file or directory`);
    }
    const index = parentNode.children.findIndex((c) => c.name === name);
    if (index === -1) {
      throw new Error(`mv: cannot stat '${from}': No such file or directory`);
    }
    const node = parentNode.children[index];

    const target = this.resolvePath(to);
    const targetNode = this.getNode(target);
    let destName = node.name;
    let destDirPath: string;
    if (targetNode && targetNode.type === 'directory') {
      destDirPath = target;
    } else {
      destName = target.split('/').filter(Boolean).pop() ?? node.name;
      destDirPath = '/' + target.split('/').filter(Boolean).slice(0, -1).join('/');
    }

    const destDir = this.getNode(destDirPath);
    if (!destDir || destDir.type !== 'directory') {
      throw new Error(`mv: cannot move '${from}' to '${to}': No such directory`);
    }
    parentNode.children.splice(index, 1);
    if (!destDir.children) destDir.children = [];
    const existing = destDir.children.find((c) => c.name === destName);
    if (existing) {
      const ei = destDir.children.findIndex((c) => c.name === destName);
      destDir.children[ei] = node;
    } else {
      destDir.children.push(node);
    }
    node.name = destName;
  }

  /**
   * List directory contents.
   */
  ls(path: string = '.', showHidden: boolean = false): FsNode[] {
    const node = this.getNode(path);
    if (!node) {
      throw new Error(`ls: cannot access '${path}': No such file or directory`);
    }
    if (node.type !== 'directory') {
      return [node];
    }

    let children = node.children ?? [];
    if (!showHidden) {
      children = children.filter((c) => !c.name.startsWith('.'));
    }

    return children;
  }

  /**
   * Check if a path exists.
   */
  exists(path: string): boolean {
    return this.getNode(path) !== null;
  }

  /**
   * Get the size of a file.
   */
  getSize(path: string): number {
    const node = this.getNode(path);
    if (!node) {
      throw new Error(`stat: cannot stat '${path}': No such file or directory`);
    }
    return node.size;
  }

  /**
   * Change file permissions.
   */
  chmod(path: string, mode: string): void {
    const node = this.getNode(path);
    if (!node) {
      throw new Error(`chmod: cannot access '${path}': No such file or directory`);
    }
    node.permissions.mode = mode;
  }

  /**
   * Change file owner.
   */
  chown(path: string, owner: string): void {
    const node = this.getNode(path);
    if (!node) {
      throw new Error(`chown: cannot access '${path}': No such file or directory`);
    }
    node.permissions.owner = owner;
  }

  /**
   * Get all file paths (flat list).
   */
  getAllPaths(): string[] {
    const paths: string[] = [];
    const walk = (node: FsNode, currentPath: string) => {
      if (node.type === 'directory') {
        for (const child of node.children ?? []) {
          walk(child, currentPath + '/' + child.name);
        }
      } else {
        paths.push(currentPath);
      }
    };
    const base = this.root.name && this.root.name !== '/' ? '/' + this.root.name : '';
    walk(this.root, base);
    return paths;
  }

  /**
   * Search for files matching a pattern (simple glob).
   */
  find(pattern: string): string[] {
    const allPaths = this.getAllPaths();
    const regex = new RegExp(
      '^' + pattern.replace(/\*/g, '.*').replace(/\?/g, '.') + '$'
    );
    return allPaths.filter((p) => regex.test(p.split('/').pop() ?? ''));
  }

  // ---------------------------------------------------------------------------
  // Serialization
  // ---------------------------------------------------------------------------

  /**
   * Get the root node (for serialization/state saving).
   */
  getRoot(): FsNode {
    return this.root;
  }

  /**
   * Create a deep copy of the filesystem.
   */
  clone(): VirtualFileSystem {
    return new VirtualFileSystem(JSON.parse(JSON.stringify(this.root)));
  }

  // ---------------------------------------------------------------------------
  // Helper Methods
  // ---------------------------------------------------------------------------

  private createFileNode(
    name: string,
    content: string,
    owner: string,
    options?: { group?: string; mode?: string }
  ): FsNode {
    return {
      name,
      type: 'file',
      content,
      size: content.length,
      permissions: {
        owner,
        group: options?.group ?? 'root',
        mode: options?.mode ?? '-rw-r--r--',
      },
      modifiedAt: Date.now(),
    };
  }

  private createDirectoryNode(
    name: string,
    owner: string,
    options?: { group?: string; mode?: string }
  ): FsNode {
    return {
      name,
      type: 'directory',
      children: [],
      size: 0,
      permissions: {
        owner,
        group: options?.group ?? 'root',
        mode: options?.mode ?? 'drwxr-xr-x',
      },
      modifiedAt: Date.now(),
    };
  }
}
