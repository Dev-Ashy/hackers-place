"use client";

// ============================================================================
// CYBER ARENA — OnboardingGate
// ============================================================================
// Thin presentation-layer gate. Mounted once in RootLayout; decides, per
// authenticated user, whether the first-time initialization cinematic should
// appear. It never touches the simulation engine, auth, or routing.
//
// Sequence: F SOCIETY atmosphere (optional, configurable) → the existing
// CYBER ARENA initialization. Both are lazy-loaded; the F Society layer is a
// self-contained front matter that falls back gracefully with zero assets.

import { useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth";
import dynamic from "next/dynamic";
import {
  readState,
  shouldShowOnboarding,
  markOnboardingComplete,
} from "@/lib/onboarding";
import {
  clearReplay,
  REPLAY_EVENT,
  resolveFSocietyConfig,
  shouldShowIntro,
} from "@/lib/onboarding/fsociety";

const CyberArenaInitialization = dynamic(
  () => import("./CyberArenaInitialization"),
  { ssr: false }
);

const FSocietyIntro = dynamic(() => import("./FSocietyIntro"), { ssr: false });

// Routes where this cinematic must NOT appear:
//  - the two immersive machine workspaces (rooms + free-play), so the cinem
//    never flashes inside/around a real simulated environment
//  - the free-play machine chooser (Free Play must not gate first-time auth)
//  - the signup wizard (a new user is mid-flow; onboarding can
//    play once they land on the dashboard / app shell).
//  - the member initialization route (it IS the new first-run experience).
const SUPPRESSED = new Set(["/signup", "/workspace", "/initialize"]);
const IMMERSIVE_RE = /^\/(rooms\/[^/]+|workspace\/[^/]+)$/;

type Stage = "fsociety" | "arena";

export default function OnboardingGate() {
  const { user, isSignedUp } = useAuth();
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const [stage, setStage] = useState<Stage>("fsociety");
  // Bumped when a replay request is dispatched so the gate re-evaluates even
  // while the pathname has not changed.
  const [replayTick, setReplayTick] = useState(0);

  const shouldShow = useMemo(() => {
    if (!isSignedUp || !user) return false;
    const path = pathname ?? "";
    if (SUPPRESSED.has(path) || IMMERSIVE_RE.test(path)) return false;
    return shouldShowIntro(user, shouldShowOnboarding(user, readState()));
  }, [user, isSignedUp, pathname, replayTick]);

  useEffect(() => {
    setVisible(shouldShow);
    // Reset to the start of the sequence whenever the gate opens.
    if (shouldShow) setStage("fsociety");
  }, [shouldShow]);

  // Listen for explicit replay requests (e.g. dashboard "Replay intro").
  useEffect(() => {
    const onReplay = () => {
      if (!user) return;
      // Triggered AFTER requestReplay(email) has already persisted the intent.
      setReplayTick((t) => t + 1);
    };
    window.addEventListener(REPLAY_EVENT, onReplay);
    return () => window.removeEventListener(REPLAY_EVENT, onReplay);
  }, [user]);

  if (!visible || !user) return null;

  const fsocietyEnabled = resolveFSocietyConfig().enabled;

  const complete = (skipped: boolean) => {
    markOnboardingComplete(user.email);
    clearReplay(user.email);
    setVisible(false);
  };

  // If the F Society layer is disabled, skip straight to Cyber Arena.
  if (stage === "fsociety" && fsocietyEnabled) {
    return (
      <FSocietyIntro onComplete={() => setStage("arena")} />
    );
  }

  return (
    <CyberArenaInitialization
      displayName={user.displayName}
      isFirstSession={isFirstSession(user.email)}
      onComplete={complete}
    />
  );
}

function isFirstSession(email: string): boolean {
  const state = readState();
  // No record yet = this is the very first visit for this account.
  return state[email.toLowerCase().trim()] === undefined;
}
