// ============================================================================
// CYBER ARENA — F SOCIETY cinematic layer (optional, configurable)
// ============================================================================
// Framework-free, pure module. The F Society intro is an *atmosphere* that sits
// in front of the existing CYBER ARENA initialization — it never replaces it.
//
// Design rules honoured here:
//   - The video/still/wallpaper paths are configurable via env (NOT hard-coded
//     assets). Defaults point at `public/media/fsociety/**`, which are shipped
//     empty; the owner drops approved files there manually.
//   - The layer must work when assets are absent (static visual → short
//     transition → Cyber Arena init) and must never block entry.
//   - Reduced motion disables video + intense FX (poster/still only).
//   - Replay is opt-in per user and never forces the cinematic on returning
//     users.
// Intentionally free of any `@/` imports so it can be unit-tested with node:test.

export interface FSocietyConfig {
  /** Master switch (env NEXT_PUBLIC_FSOCIETY_ENABLED, default on). */
  enabled: boolean;
  /** Configurable video path (may be null to skip video). */
  videoPath: string | null;
  /** Configurable poster for the video. */
  posterPath: string | null;
  /** Configurable static still (used when no video / reduced motion). */
  stillPath: string | null;
  /** Configurable ambient wallpaper for the web shell backdrop. */
  wallpaperPath: string | null;
}

export const DEFAULT_VIDEO_PATH = "/media/fsociety/video/fsociety-intro.mp4";
export const DEFAULT_POSTER_PATH = "/media/fsociety/posters/fsociety-poster.jpg";
export const DEFAULT_STILL_PATH = "/media/fsociety/stills/fsociety-still.jpg";
export const DEFAULT_WALLPAPER_PATH = "/media/fsociety/wallpapers/fsociety-wallpaper.jpg";

type EnvLike = Record<string, string | undefined>;

function pick(value: string | undefined, fallback: string): string | null {
  // An explicitly-supplied empty value means "do not wire this asset".
  if (value === undefined) return fallback;
  const trimmed = value.trim();
  if (!trimmed) return null;
  return trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
}

/**
 * Resolve the F Society configuration. Env overrides win; otherwise the
 * conventional `public/media/fsociety/**` defaults are used.
 */
export function resolveFSocietyConfig(env?: EnvLike): FSocietyConfig {
  const e = env ?? (typeof process !== "undefined" ? (process.env ?? {}) : {});
  return {
    enabled: (e.NEXT_PUBLIC_FSOCIETY_ENABLED ?? "true") !== "false",
    videoPath: pick(e.NEXT_PUBLIC_FSOCIETY_VIDEO_PATH, DEFAULT_VIDEO_PATH),
    posterPath: pick(e.NEXT_PUBLIC_FSOCIETY_POSTER_PATH, DEFAULT_POSTER_PATH),
    stillPath: pick(e.NEXT_PUBLIC_FSOCIETY_STILL_PATH, DEFAULT_STILL_PATH),
    wallpaperPath: pick(e.NEXT_PUBLIC_FSOCIETY_WALLPAPER_PATH, DEFAULT_WALLPAPER_PATH),
  };
}

/** Which visual to play, given the config + environment. */
export type IntroPlan = "video" | "still" | "off";

export interface IntroPlanInputs {
  enabled: boolean;
  videoConfigured: boolean;
  videoPresent: boolean;
  reducedMotion: boolean;
}

/**
 * Decide the plan:
 *  - off            → feature disabled entirely (skip straight to Cyber Arena)
 *  - still          → no video (missing asset, not configured, or reduced motion)
 *  - video          → muted autoplay with controls, falling back to still on error
 */
export function planIntro(inputs: IntroPlanInputs): IntroPlan {
  if (!inputs.enabled) return "off";
  if (inputs.reducedMotion) return "still";
  if (inputs.videoConfigured && inputs.videoPresent) return "video";
  return "still";
}

interface ResponseLike {
  ok: boolean;
}

/**
 * Probe whether a public asset exists (HEAD request). Safe in the browser and
 * testable by injecting a fake `fetch`. Never throws — absence means "false".
 */
export async function assetExists(
  path: string | null,
  fetchFn?: (input: string, init?: { method: string }) => Promise<ResponseLike>
): Promise<boolean> {
  if (!path) return false;
  const fn =
    fetchFn ??
    (typeof globalThis !== "undefined" && typeof (globalThis as { fetch?: typeof fetch }).fetch === "function"
      ? (globalThis as { fetch: typeof fetch }).fetch
      : undefined);
  if (!fn) return false;
  try {
    const res = await fn(path, { method: "HEAD" });
    return res.ok;
  } catch {
    return false;
  }
}

// --- Replay intent (opt-in per user, separate from completion) -------------

export interface ReplayState {
  [email: string]: { at: string };
}

export const REPLAY_STORAGE_KEY = "cyber-arena:onboarding-replay";

/** Window event dispatched when a user requests to replay the intro. */
export const REPLAY_EVENT = "cyber-arena:fsociety:replay-request";

type Getter = () => string | null;
type Setter = (v: string) => void;

export function readReplayState(get?: Getter): ReplayState {
  const fn =
    get ??
    (() => {
      if (typeof window === "undefined") return null;
      try {
        return window.localStorage.getItem(REPLAY_STORAGE_KEY);
      } catch {
        return null;
      }
    });
  const raw = fn();
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw) as ReplayState;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export function writeReplayState(state: ReplayState, set?: Setter): void {
  const fn =
    set ??
    ((v: string) => {
      if (typeof window === "undefined") return;
      try {
        window.localStorage.setItem(REPLAY_STORAGE_KEY, v);
      } catch {
        // ignore quota / privacy mode
      }
    });
  fn(JSON.stringify(state));
}

/** True when this user has a pending replay request. */
export function hasPendingReplay(email: string, get?: Getter): boolean {
  return readReplayState(get)[email.toLowerCase().trim()] !== undefined;
}

/** Queue a replay for a user (idempotent, per-email). */
export function requestReplay(email: string, set?: Setter): ReplayState {
  const state = readReplayState();
  const key = email.toLowerCase().trim();
  state[key] = { at: new Date().toISOString() };
  writeReplayState(state, set);
  return state;
}

/** Clear a pending replay (called when the cinematic completes or is skipped). */
export function clearReplay(email: string, get?: Getter, set?: Setter): ReplayState {
  const state = readReplayState(get);
  delete state[email.toLowerCase().trim()];
  writeReplayState(state, set);
  return state;
}

// --- Web-shell atmosphere (web-app only, never touches the OS desktop) ------
export const ATMOSPHERE_STORAGE_KEY = "cyber-arena:fsociety-atmosphere";

/** Window event fired when the web-shell atmosphere flag changes. */
export const ATMOSPHERE_EVENT = "cyber-arena:fsociety:atmosphere-change";

export function readAtmosphere(get?: Getter): boolean {
  const fn =
    get ??
    (() => {
      if (typeof window === "undefined") return null;
      try {
        return window.localStorage.getItem(ATMOSPHERE_STORAGE_KEY);
      } catch {
        return null;
      }
    });
  return fn() === "1";
}

export function writeAtmosphere(on: boolean, set?: Setter): void {
  const fn =
    set ??
    ((v: string) => {
      if (typeof window === "undefined") return;
      try {
        window.localStorage.setItem(ATMOSPHERE_STORAGE_KEY, v);
      } catch {
        // ignore quota / privacy mode
      }
    });
  fn(on ? "1" : "0");
}

/**
 * Pure, framework-free mirror of the OnboardingGate decision: show the intro
 * when onboarding is pending OR a replay has been requested for this user.
 * Kept separate from `shouldShowOnboarding` so route-level gating (suppressed
 * paths) can be layered on top in the component without losing testability.
 */
export function shouldShowIntro(
  user: { email: string } | null,
  onboardingPending: boolean,
  get?: Getter
): boolean {
  if (!user || !user.email) return false;
  if (onboardingPending) return true;
  return hasPendingReplay(user.email, get);
}
