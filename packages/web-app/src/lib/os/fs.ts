// ============================================================================
// CYBER ARENA OS — Filesystem client store
// ============================================================================
// Holds the simulated machine's filesystem tree, seeded from the engine's
// `/api/rooms/[slug]/filesystem?sessionId=` endpoint. Mutations (mkdir, write,
// rename, delete, copy, move) update simulated state only — the real host is
// never touched. The engine stays the source of truth: after any command that
// touches the filesystem, `invalidate()` bumps a revision and the Files app
// re-fetches the live tree.
// ============================================================================

import { create } from "zustand";
import type { FsNode } from "./fsmodel";

interface FsState {
  slug: string | null;
  sessionId: string | null;
  root: FsNode | null;
  loading: boolean;
  error: string | null;
  /** Incremented whenever the engine's tree may have changed. */
  revision: number;

  load: (slug: string, sessionId: string) => Promise<void>;
  /** Apply a full engine tree (from a fresh fetch). */
  applyTree: (root: FsNode) => void;
  /** Signal that a command may have mutated the tree. */
  invalidate: () => void;
  reset: () => void;
}

export const useFsStore = create<FsState>((set, get) => ({
  slug: null,
  sessionId: null,
  root: null,
  loading: false,
  error: null,
  revision: 0,

  load: async (slug, sessionId) => {
    set({ slug, sessionId, loading: true, error: null });
    try {
      const res = await fetch(`/api/rooms/${slug}/filesystem?sessionId=${encodeURIComponent(sessionId)}`);
      const data = await res.json();
      if (data.filesystem) {
        set({ root: data.filesystem, loading: false, error: null });
      } else {
        set({ root: null, loading: false, error: data.error || "No filesystem available." });
      }
    } catch (err: any) {
      set({ root: null, loading: false, error: err.message });
    }
  },

  applyTree: (root) => set({ root, error: null, loading: false }),

  invalidate: () => set((s) => ({ revision: s.revision + 1 })),

  reset: () => set({ slug: null, sessionId: null, root: null, loading: false, error: null, revision: 0 }),
}));

/** Wire the session store so fs-mutating commands bump the filesystem revision. */
export function subscribeSessionToFilesystem() {
  // Intentionally lazy: the session store calls useFsStore.getState().invalidate().
  return undefined;
}
