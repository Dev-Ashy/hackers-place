// ============================================================================
// MACHINE SNAPSHOT - Deterministic structured state for the OS UI
// ============================================================================
// Serializes a Machine's live simulation state into a plain, JSON-safe object
// that the front-end renders. All values come from the simulation engine —
// never from the host. File contents are capped so snapshots stay small.
// ============================================================================

import type { Machine } from '../virtual/Machine.js';
import type { FsNode } from '../types/machine.js';

const MAX_FILE_CONTENT = 8 * 1024;

function stripNode(node: FsNode, depth: number, cap: boolean): any {
  const out: any = {
    name: node.name,
    type: node.type,
    permissions: node.permissions,
    size: node.size,
    modifiedAt: node.modifiedAt,
  };
  if (node.type === 'file' && node.content !== undefined) {
    out.content = cap ? node.content.slice(0, MAX_FILE_CONTENT) : node.content;
  }
  if (node.children && depth > 0) {
    out.children = node.children.map((c) => stripNode(c, depth - 1, cap));
  }
  return out;
}

/**
 * Build a lightweight, UI-ready snapshot of a live machine.
 * `fsDepth` controls how deep the filesystem tree is serialized (0 = files only
 * listed, no contents; pass a large number to include contents).
 */
export function buildMachineSnapshot(machine: Machine, opts: { fsDepth?: number; fsContents?: boolean } = {}) {
  const { fsDepth = 0, fsContents = true } = opts;
  return {
    hostname: machine.hostname,
    name: machine.name,
    os: machine.os,
    id: machine.id,
    primaryIp: machine.network.getPrimaryIp(),
    currentUser: machine.users.getCurrentUsername(),
    currentDirectory: machine.fs.getCurrentDirectory(),
    users: machine.users.getState(),
    interfaces: machine.network.getInterfaces(),
    ports: machine.network.getOpenPorts(),
    connections: machine.network.getConnections(),
    services: machine.services.getAll(),
    runningServices: machine.services.getRunning().map((s) => s.name),
    installedApps: machine.getInstalledApps(),
    processes: machine.getState().runningServices.map((s, i) => ({
      pid: 1000 + i,
      name: s.name,
      user: 'root',
      command: `/usr/sbin/${s.name}`,
    })),
    filesystem: stripNode(machine.fs.getRoot(), fsDepth, fsContents),
    version: machine.os === 'windows' ? '10.0.19045' : '5.4.0-generic',
  };
}

/** A tiny, immutable tree helper used by the client filesystem model tests. */
export function pathExists(node: FsNode, path: string): boolean {
  const parts = path.split('/').filter(Boolean);
  let cur: FsNode = node;
  for (const part of parts) {
    if (cur.type !== 'directory' || !cur.children) return false;
    const next = cur.children.find((c) => c.name === part);
    if (!next) return false;
    cur = next;
  }
  return true;
}
