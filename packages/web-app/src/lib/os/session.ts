// ============================================================================
// CYBER ARENA OS — Simulation session store (engine client)
// ============================================================================

import { create } from "zustand";
import { useFsStore } from "./fs";

export interface CommandLogEntry {
  id: string;
  command: string;
  ts: number;
  output: string;
  error?: string;
  tasksCompleted?: number;
}

/** Structured engine result (Phase 11) — the engine is the source of truth. */
export interface EngineSnapshot {
  hostname: string;
  name: string;
  os: "linux" | "windows";
  id: string;
  primaryIp: string;
  currentUser: string;
  currentDirectory: string;
  users: any[];
  interfaces: any[];
  ports: any[];
  connections: any[];
  services: any[];
  runningServices: string[];
  installedApps: string[];
  processes: any[];
  filesystem: any;
  version: string;
}

export interface SessionTask {
  id: string;
  title: string;
  points: number;
  hint?: string;
}

interface SessionState {
  slug: string | null;
  sessionId: string | null;
  roomInfo: {
    name: string;
    description: string;
    difficulty: string;
    category: string;
    points: number;
    machine: { hostname: string; os?: string; envId?: string };
  } | null;
  tasks: SessionTask[];
  completedTaskIds: string[];
  score: number;
  connected: boolean;
  starting: boolean;
  startingError: string | null;
  commandLog: CommandLogEntry[];
  snapshot: EngineSnapshot | null;
  booting: boolean;
  booted: boolean;

  start: (slug: string, envId?: string) => Promise<boolean>;
  exec: (command: string) => Promise<{ output: string; error?: string } | null>;
  setBooting: (v: boolean) => void;
  setBooted: (v: boolean) => void;
  markTaskComplete: (taskId: string) => void;
  reset: () => void;
}

export const useSession = create<SessionState>((set, get) => ({
  slug: null,
  sessionId: null,
  roomInfo: null,
  tasks: [],
  completedTaskIds: [],
  score: 0,
  connected: false,
  starting: false,
  startingError: null,
  commandLog: [],
  snapshot: null,
  booting: false,
  booted: false,

  start: async (slug, envId) => {
    set({ starting: true, startingError: null, slug });
    try {
      const res = await fetch(`/api/rooms/${slug}/start`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ envId }),
      });
      const data = await res.json();
      if (!data.sessionId) {
        set({ starting: false, startingError: data.error || "Failed to start room" });
        return false;
      }
      set({
        sessionId: data.sessionId,
        roomInfo: data.room ?? null,
        tasks: data.room?.tasks ?? [],
        connected: true,
        starting: false,
        startingError: null,
        booting: true,
      });
      return true;
    } catch (err: any) {
      set({ starting: false, startingError: err.message });
      return false;
    }
  },

  exec: async (command) => {
    const { slug, sessionId } = get();
    if (!slug || !sessionId) {
      return { output: "", error: "No active session." };
    }
    try {
      const res = await fetch(`/api/rooms/${slug}/exec`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ command, sessionId }),
      });
      const data = await res.json();
      const entry: CommandLogEntry = {
        id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        command,
        ts: Date.now(),
        output: data.output ?? "",
        error: data.error,
        tasksCompleted: data.newTasks?.length,
      };
      const newIds = (data.newTasks ?? []).map((t: any) => t.id);
      // Keep the latest engine snapshot so OS apps (Network, Processes,
      // Services, Files) render real simulation state.
      const snapshot: EngineSnapshot | null =
        data.snapshot && typeof data.snapshot === "object" ? data.snapshot : get().snapshot;
      set((s) => ({
        commandLog: [entry, ...s.commandLog].slice(0, 200),
        completedTaskIds: [...new Set([...s.completedTaskIds, ...newIds])],
        score: data.score ?? s.score,
        snapshot,
      }));
      // A filesystem mutation anywhere in the tree invalidates the Files app.
      if (data.snapshot?.filesystem?.children !== undefined) {
        useFsStore.getState().invalidate();
      }
      return { output: data.output ?? "", error: data.error };
    } catch (err: any) {
      return { output: "", error: err.message };
    }
  },

  setBooting: (v) => set({ booting: v }),
  setBooted: (v) => set({ booted: v }),
  markTaskComplete: (taskId) =>
    set((s) => ({ completedTaskIds: [...new Set([...s.completedTaskIds, taskId])] })),

  reset: () =>
    set({
      slug: null,
      sessionId: null,
      roomInfo: null,
      tasks: [],
      completedTaskIds: [],
      score: 0,
      connected: false,
      starting: false,
      startingError: null,
      commandLog: [],
      snapshot: null,
      booting: false,
      booted: false,
    }),
}));
