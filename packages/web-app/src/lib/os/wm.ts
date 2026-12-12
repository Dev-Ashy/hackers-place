// ============================================================================
// CYBER ARENA OS — Window manager store
// ============================================================================

import { create } from "zustand";
import type { OSWindow, SnapState, WindowRect, Workspace } from "./types";
import { getAppDef, resolveAppId } from "./apps";
import { currentMemberLevel, unlockFor } from "./appUnlocks";

let winCounter = 0;
const nextWinId = () => `win-${Date.now().toString(36)}-${(winCounter++).toString(36)}`;

export interface OpenAppOptions {
  workspace?: number;
  maximized?: boolean;
  rect?: WindowRect;
  title?: string;
  appState?: Record<string, unknown>;
}

interface WMState {
  windows: Record<string, OSWindow>;
  order: string[]; // z-order (last = top)
  workspaces: Workspace[];
  activeWorkspace: number;
  focusedId: string | null;
  altTabIndex: number | null;
  selectedIcons: string[];
  launcherOpen: boolean;

  open: (appId: string, opts?: OpenAppOptions) => string | null;
  close: (winId: string) => void;
  focus: (winId: string) => void;
  minimize: (winId: string) => void;
  minimizeAll: () => void;
  launchPinned: (index: number, appIds: string[]) => void;
  toggleMaximize: (winId: string) => void;
  snap: (winId: string, side: SnapState) => void;
  move: (winId: string, rect: WindowRect) => void;
  resize: (winId: string, rect: WindowRect) => void;
  setWorkspace: (n: number) => void;
  moveToWorkspace: (winId: string, n: number) => void;
  toggleFloating: (winId: string) => void;
  setAppState: (winId: string, appState: Record<string, unknown>) => void;
  setTitle: (winId: string, title: string) => void;
  cycleAltTab: (dir: 1 | -1) => void;
  commitAltTab: () => string | null;
  cancelAltTab: () => void;
  selectIcon: (id: string, additive: boolean) => void;
  clearSelection: () => void;
  setLauncher: (open: boolean) => void;
  toggleLauncher: () => void;
  reset: () => void;
}

const WORKSPACES: Workspace[] = Array.from({ length: 4 }, (_, i) => ({
  id: i,
  label: ["Desktop 1", "Desktop 2", "Desktop 3", "Desktop 4"][i],
}));

export const useWindowManager = create<WMState>((set, get) => ({
  windows: {},
  order: [],
  workspaces: WORKSPACES,
  activeWorkspace: 0,
  focusedId: null,
  altTabIndex: null,
  selectedIcons: [],
  launcherOpen: false,

  open: (appId, opts) => {
    const { windows, order, activeWorkspace } = get();

    // Resolve aliases (edge → browser, notepad → notes, …) so every launch
    // routes through the single real implementation of the app.
    const resolved = resolveAppId(appId);
    const realId = resolved.id;
    const title = opts?.title ?? resolved.title;

    // Lock gate: apps blocked by the app unlock system open the Application
    // Access window instead of launching. The unlock screen reuses a normal
    // OS window (movable/resizable/closable) so the app still "opens".
    const unlock = unlockFor(realId);
    if (unlock && currentMemberLevel() < unlock.minimumLevel) {
      const targetName = getAppDef(realId)?.name ?? title ?? realId;
      const targetDef = getAppDef(realId);
      const existingLock = Object.values(windows).find(
        (w) => w.appId === "app-locked" && (w.appState as any)?.targetAppId === realId
      );
      if (existingLock) {
        get().focus(existingLock.winId);
        return existingLock.winId;
      }
      const winId = nextWinId();
      const win: OSWindow = {
        appId: "app-locked",
        winId,
        title: `${targetName} — Locked`,
        rect: {
          x: 80 + (Object.keys(windows).length % 6) * 28,
          y: 60 + (Object.keys(windows).length % 6) * 24,
          w: Math.min(520, window.innerWidth - 80),
          h: Math.min(360, window.innerHeight - 80),
        },
        minimized: false,
        maximized: false,
        snap: null,
        z: order.length,
        workspace: activeWorkspace,
        appState: {
          targetAppId: realId,
          name: targetName,
          icon: targetDef?.icon ?? "lock",
          minimumLevel: unlock.minimumLevel,
          reason: unlock.reason,
        },
      };
      set({ windows: { ...windows, [winId]: win }, order: [...order, winId], focusedId: winId });
      return winId;
    }

    // Singleton apps focus the existing instance instead of opening a new window.
    const def = getAppDef(realId);
    if (def?.singleton) {
      const existing = Object.values(windows).find((w) => w.appId === realId && w.workspace === activeWorkspace);
      if (existing) {
        get().focus(existing.winId);
        if (title) get().setTitle(existing.winId, title);
        return existing.winId;
      }
    }

    const count = Object.keys(windows).length;
    const workspace = opts?.workspace ?? activeWorkspace;

    const defaultW = def?.defaultSize.w ?? 780;
    const defaultH = def?.defaultSize.h ?? 520;
    const baseRect: WindowRect = opts?.rect ?? {
      x: 60 + (count % 6) * 34,
      y: 40 + (count % 6) * 28,
      w: Math.min(defaultW, window.innerWidth - 80),
      h: Math.min(defaultH, window.innerHeight - 80),
    };
    const rect = opts?.maximized ? { x: 0, y: 0, w: window.innerWidth, h: window.innerHeight } : baseRect;
    const winId = nextWinId();
    const win: OSWindow = {
      appId: realId,
      winId,
      title: title ?? "",
      rect,
      minimized: false,
      maximized: !!opts?.maximized,
      snap: null,
      z: order.length,
      workspace,
      floating: false,
      appState: opts?.appState ?? {},
    };
    set({ windows: { ...windows, [winId]: win }, order: [...order, winId], focusedId: winId });
    return winId;
  },

  close: (winId) => {
    const { windows, order, focusedId } = get();
    const next = { ...windows };
    delete next[winId];
    let nextFocused = focusedId === winId ? null : focusedId;
    if (nextFocused === null) {
      const remaining = order.filter((id) => id !== winId);
      nextFocused = remaining.length ? remaining[remaining.length - 1] : null;
    }
    set({ windows: next, order: order.filter((id) => id !== winId), focusedId: nextFocused });
  },

  focus: (winId) => {
    const { windows, order, focusedId } = get();
    if (!windows[winId] || focusedId === winId) return;
    const nextOrder = [...order.filter((id) => id !== winId), winId];
    set({
      order: nextOrder,
      focusedId: winId,
      windows: {
        ...windows,
        [winId]: { ...windows[winId], minimized: false, z: nextOrder.length - 1 },
      },
    });
  },

  minimize: (winId) => {
    const { windows, order } = get();
    if (!windows[winId]) return;
    const nextOrder = order.filter((id) => id !== winId);
    set({
      windows: { ...windows, [winId]: { ...windows[winId], minimized: true } },
      order: nextOrder,
      focusedId: nextOrder.length ? nextOrder[nextOrder.length - 1] : null,
    });
  },

  minimizeAll: () => {
    const { windows, order, activeWorkspace } = get();
    const ids = order.filter((id) => windows[id] && windows[id].workspace === activeWorkspace && !windows[id].minimized);
    if (ids.length === 0) {
      // Already on the desktop: restore everything.
      const next = { ...windows };
      for (const id of order) if (next[id] && next[id].workspace === activeWorkspace) next[id] = { ...next[id], minimized: false };
      set({ windows: next, focusedId: next[order[order.length - 1]] ? order[order.length - 1] : null });
      return;
    }
    const next = { ...windows };
    for (const id of ids) next[id] = { ...next[id], minimized: true };
    set({ windows: next, order: order.filter((id) => !ids.includes(id)), focusedId: null });
  },

  launchPinned: (index, appIds) => {
    const appId = appIds[index];
    if (!appId) return;
    get().open(appId);
  },

  toggleMaximize: (winId) => {
    const { windows } = get();
    const win = windows[winId];
    if (!win) return;
    const maximized = !win.maximized;
    set({
      windows: {
        ...windows,
        [winId]: {
          ...win,
          maximized,
          snap: null,
          rect: maximized ? { x: 0, y: 0, w: window.innerWidth, h: window.innerHeight } : win.rect,
        },
      },
    });
  },

  snap: (winId, side) => {
    const { windows } = get();
    const win = windows[winId];
    if (!win) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const rect =
      side === "left"
        ? { x: 0, y: 0, w: Math.floor(w / 2), h }
        : side === "right"
        ? { x: Math.ceil(w / 2), y: 0, w: Math.floor(w / 2), h }
        : side === "full"
        ? { x: 0, y: 0, w, h }
        : win.rect;
    set({
      windows: {
        ...windows,
        [winId]: { ...win, snap: side, maximized: side === "full", rect },
      },
    });
  },

  move: (winId, rect) => {
    const { windows } = get();
    const win = windows[winId];
    if (!win || win.maximized) return;
    set({ windows: { ...windows, [winId]: { ...win, rect, snap: null } } });
  },

  resize: (winId, rect) => {
    const { windows } = get();
    const win = windows[winId];
    if (!win) return;
    set({ windows: { ...windows, [winId]: { ...win, rect } } });
  },

  setWorkspace: (n) => set({ activeWorkspace: n, focusedId: null }),

  moveToWorkspace: (winId, n) => {
    const { windows, activeWorkspace } = get();
    const win = windows[winId];
    if (!win) return;
    const nextWin = { ...win, workspace: n };
    const nextOrder = n === activeWorkspace ? [...get().order] : get().order.filter((id) => id !== winId);
    set({
      windows: { ...windows, [winId]: nextWin },
      order: nextOrder,
    });
  },

  toggleFloating: (winId) => {
    const { windows, activeWorkspace } = get();
    const win = windows[winId];
    if (!win) return;
    const floating = !win.floating;
    const w = window.innerWidth;
    const h = window.innerHeight;
    // When entering floating, give the window a natural centered size.
    const rect = floating
      ? { x: Math.max(24, (w - 760) / 2), y: Math.max(24, (h - 520) / 2), w: 760, h: Math.min(520, h - 80) }
      : win.rect;
    set({
      windows: {
        ...windows,
        [winId]: { ...win, floating, rect, minimized: false, workspace: activeWorkspace, maximized: false, snap: null },
      },
    });
  },

  setAppState: (winId, appState) => {
    const { windows } = get();
    const win = windows[winId];
    if (!win) return;
    set({ windows: { ...windows, [winId]: { ...win, appState: { ...win.appState, ...appState } } } });
  },

  setTitle: (winId, title) => {
    const { windows } = get();
    const win = windows[winId];
    if (!win) return;
    set({ windows: { ...windows, [winId]: { ...win, title } } });
  },

  cycleAltTab: (dir) => {
    const { altTabIndex, order } = get();
    const visible = order.filter((id) => !get().windows[id].minimized);
    if (visible.length === 0) return;
    const next = altTabIndex === null ? 0 : (altTabIndex + dir + visible.length) % visible.length;
    set({ altTabIndex: next });
  },

  commitAltTab: () => {
    const { altTabIndex, order, windows } = get();
    const visible = order.filter((id) => !windows[id].minimized);
    if (altTabIndex !== null && visible[altTabIndex]) {
      get().focus(visible[altTabIndex]);
    }
    set({ altTabIndex: null });
    return visible[altTabIndex ?? -1] ?? null;
  },

  cancelAltTab: () => set({ altTabIndex: null }),

  selectIcon: (id, additive) => {
    const { selectedIcons } = get();
    if (additive) {
      set({
        selectedIcons: selectedIcons.includes(id)
          ? selectedIcons.filter((x) => x !== id)
          : [...selectedIcons, id],
      });
    } else {
      set({ selectedIcons: [id] });
    }
  },

  clearSelection: () => set({ selectedIcons: [] }),

  setLauncher: (open) => set({ launcherOpen: open }),
  toggleLauncher: () => get().setLauncher(!get().launcherOpen),

  reset: () =>
    set({
      windows: {},
      order: [],
      activeWorkspace: 0,
      focusedId: null,
      altTabIndex: null,
      selectedIcons: [],
      launcherOpen: false,
    }),
}));
