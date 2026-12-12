"use client";

// ============================================================================
// CYBER ARENA OS — Desktop orchestrator (boot → lock → desktop)
// ============================================================================

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSettings, useEffectiveEnvironment } from "@/lib/os/store";
import { useSession } from "@/lib/os/session";
import { useWindowManager } from "@/lib/os/wm";
import { useFsStore } from "@/lib/os/fs";
import { useNotify } from "@/lib/os/notify";
import { getTemplate } from "@/lib/templates";
import { environmentForMachine, type EnvironmentDef } from "@/lib/os/environments";
import { useAuth } from "@/lib/auth";
import BootScreen from "./BootScreen";
import LockScreen from "./LockScreen";
import Desktop from "./Desktop";

interface OsDesktopProps {
  slug: string;
  /** For free-play (demo) sessions: which simulated machine to boot. */
  envId?: string;
}

export default function OsDesktop({ slug, envId }: OsDesktopProps) {
  const router = useRouter();
  const { user } = useAuth();
  const setEnv = useSettings((s) => s.setEnv);
  const lockScreenEnabled = useSettings((s) => s.lockScreen);
  const { env } = useEffectiveEnvironment();

  const start = useSession((s) => s.start);
  const setBooting = useSession((s) => s.setBooting);
  const setBooted = useSession((s) => s.setBooted);
  const booted = useSession((s) => s.booted);
  const connected = useSession((s) => s.connected);
  const roomInfo = useSession((s) => s.roomInfo);
  const resetSession = useSession((s) => s.reset);
  const resetWM = useWindowManager((s) => s.reset);
  const open = useWindowManager((s) => s.open);
  const toast = useNotify((st) => st.toast);

  const [phase, setPhase] = useState<"boot" | "lock" | "desktop">("boot");
  const [started, setStarted] = useState(false);
  const [resetKey, setResetKey] = useState(0);

  const isDemo = slug === "demo";
  const demoEnvId = isDemo && envId ? envId : "ubuntu";
  const machine = getTemplate(user?.machineId);

  // Map machine → environment on mount (demo chooses its own machine).
  useEffect(() => {
    if (isDemo) {
      setEnv(demoEnvId as EnvironmentDef["id"]);
    } else {
      const e = environmentForMachine(machine.os, machine.id).id;
      setEnv(e);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isDemo, demoEnvId]);

  // Start the simulation (a new resetKey starts a brand-new session).
  useEffect(() => {
    if (started) return;
    setStarted(true);
    if (isDemo) void start(slug, demoEnvId);
    else void start(slug);
  }, [slug, start, started, isDemo, demoEnvId, resetKey]);

  const handleBootDone = useCallback(() => {
    setBooting(false);
    setBooted(true);
    if (lockScreenEnabled) setPhase("lock");
    else setPhase("desktop");
    // Auto-open terminal once booted
    setTimeout(() => {
      if (useSession.getState().connected) {
        open("terminal", { maximized: false });
      }
    }, 250);
  }, [setBooting, setBooted, lockScreenEnabled, open]);

  const handleLock = useCallback(() => setPhase("lock"), []);
  const handleUnlock = useCallback(() => setPhase("desktop"), []);

  const handleExit = useCallback(() => {
    toast("info", "Leaving workspace", isDemo ? "Returning to machine selection." : "Returning to mission list.");
    setTimeout(() => {
      resetSession();
      resetWM();
      useFsStore.getState().reset();
      router.push(isDemo ? "/workspace" : "/rooms");
    }, 350);
  }, [resetSession, resetWM, router, toast, isDemo]);

  const handleReset = useCallback(() => {
    // Tear down the current session and boot a fresh, pristine machine.
    resetSession();
    resetWM();
    useFsStore.getState().reset();
    setStarted(false);
    setResetKey((k) => k + 1);
    setPhase("boot");
    setBooting(true);
    setBooted(false);
    toast("info", "Simulation reset", "Booting a fresh machine…");
  }, [resetSession, resetWM, setBooting, toast]);

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 50,
        overflow: "hidden",
        background: "#070a0e",
        fontFamily: env.theme.font,
      }}
    >
      {phase === "boot" && <BootScreen demo={isDemo} onDone={handleBootDone} />}
      {phase === "lock" && <LockScreen onUnlock={handleUnlock} />}
      {phase === "desktop" && (
        <Desktop
          slug={slug}
          onLock={handleLock}
          onExit={handleExit}
          demo={isDemo}
          onReset={isDemo ? handleReset : undefined}
        />
      )}

      {/* Connection status toast */}
      {connected && roomInfo && (
        <div style={{ display: "none" }}>{roomInfo.name}</div>
      )}
    </div>
  );
}
