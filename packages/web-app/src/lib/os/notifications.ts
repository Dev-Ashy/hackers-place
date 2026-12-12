import { useCallback, useEffect, useState } from "react";
import { loadJSON, saveJSON } from "./storage";

export type OSNotificationKind = "success" | "info" | "warn" | "error";

export interface OSNotification {
  id: string;
  kind: OSNotificationKind;
  title: string;
  message: string;
  time: number;
  read: boolean;
}

const KEY = "cyber-arena:notifications";
const MAX = 60;

function nowId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function useNotifications() {
  const [items, setItems] = useState<OSNotification[]>(() => loadJSON<OSNotification[]>(KEY, []));

  useEffect(() => {
    saveJSON(KEY, items.slice(0, MAX));
  }, [items]);

  const push = useCallback((n: Omit<OSNotification, "id" | "time" | "read">) => {
    const item: OSNotification = { ...n, id: nowId(), time: Date.now(), read: false };
    setItems((prev) => [item, ...prev].slice(0, MAX));
  }, []);

  const dismiss = useCallback((id: string) => {
    setItems((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const markAllRead = useCallback(() => {
    setItems((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const unread = items.filter((n) => !n.read).length;

  return { items, push, dismiss, markAllRead, clear, unread };
}
