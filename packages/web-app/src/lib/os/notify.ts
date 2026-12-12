// ============================================================================
// CYBER ARENA OS — Toast & notification store (zustand)
// ============================================================================

import { create } from "zustand";
import type { OSNotification, OSNotificationKind } from "./types";

let toastId = 0;
const nowId = () => `n-${Date.now().toString(36)}-${(toastId++).toString(36)}`;

interface NotifyState {
  toasts: OSNotification[];
  center: OSNotification[];
  unread: number;

  toast: (kind: OSNotificationKind, title: string, message: string, opts?: { duration?: number; appId?: string }) => void;
  notify: (n: Omit<OSNotification, "id" | "time" | "read">) => void;
  dismissToast: (id: string) => void;
  dismissCenter: (id: string) => void;
  markAllRead: () => void;
  clearCenter: () => void;
}

export const useNotify = create<NotifyState>((set, get) => ({
  toasts: [],
  center: [],
  unread: 0,

  toast: (kind, title, message, opts) => {
    const id = nowId();
    const toast: OSNotification = {
      id,
      kind,
      title,
      message,
      time: Date.now(),
      read: false,
      appId: opts?.appId,
    };
    set((s) => ({ toasts: [...s.toasts.slice(-2), toast], center: [toast, ...s.center].slice(0, 60), unread: s.unread + 1 }));
    const dur = opts?.duration ?? (kind === "error" ? 6000 : 4200);
    setTimeout(() => get().dismissToast(id), dur);
  },

  notify: (n) => {
    const item: OSNotification = { ...n, id: nowId(), time: Date.now(), read: false };
    set((s) => ({ center: [item, ...s.center].slice(0, 60), unread: s.unread + 1 }));
  },

  dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

  dismissCenter: (id) => set((s) => ({ center: s.center.filter((n) => n.id !== id) })),

  markAllRead: () => set({ unread: 0, center: get().center.map((n) => ({ ...n, read: true })) }),

  clearCenter: () => set({ center: [], unread: 0 }),
}));
