"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { computeLevel } from "./paths";
import type { TemplateId } from "./templates";

export interface User {
  email: string;
  password: string;
  displayName: string;
  machineId: TemplateId | null;
  xp: number;
  completedRooms: string[];
  joinedAt: string;
}

interface AuthContextValue {
  user: User | null;
  isSignedUp: boolean;
  /** True after auth state has been hydrated from storage on first mount. */
  hydrated: boolean;
  signUp: (email: string, password: string) => User;
  selectMachine: (id: TemplateId) => void;
  completeRoom: (roomId: string, points: number) => void;
  level: number;
  signOut: () => void;
}

const STORAGE_KEY = "cyber-arena:user";

function makeDisplayName(email: string): string {
  const local = email.split("@")[0] || "Hacker";
  return local
    .split(/[._-]+/)
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join(" ");
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setUser(JSON.parse(raw));
    } catch {
      /* ignore corrupt storage */
    } finally {
      setHydrated(true);
    }
  }, []);

  const persist = (next: User) => {
    setUser(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };

  const signUp = (email: string, password: string): User => {
    const next: User = {
      email: email.trim().toLowerCase(),
      password,
      displayName: makeDisplayName(email),
      machineId: null,
      xp: 0,
      completedRooms: [],
      joinedAt: new Date().toISOString(),
    };
    persist(next);
    return next;
  };

  const selectMachine = (id: TemplateId) => {
    if (!user) return;
    persist({ ...user, machineId: id });
  };

  const completeRoom = (roomId: string, points: number) => {
    if (!user) return;
    if (user.completedRooms.includes(roomId)) return;
    persist({
      ...user,
      completedRooms: [...user.completedRooms, roomId],
      xp: user.xp + points,
    });
  };

  const signOut = () => {
    localStorage.removeItem(STORAGE_KEY);
    setUser(null);
  };

  const level = user ? computeLevel(user.completedRooms) : 1;

  return (
    <AuthContext.Provider
      value={{
        user,
        isSignedUp: !!user,
        hydrated,
        signUp,
        selectMachine,
        completeRoom,
        level,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
