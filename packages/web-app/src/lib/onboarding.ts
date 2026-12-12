// ============================================================================
// CYBER ARENA — First-time onboarding state
// ============================================================================
// Pure, framework-free module: per-user completion flags plus a migration rule
// so users who existed before this feature are never forced through it.
// Intentionally free of any `@/` imports so it can be unit-tested with node:test.

export interface UserIdentityLike {
  email: string;
  joinedAt?: string;
}

export interface OnboardingRecord {
  complete: boolean;
  at?: string;
  version: number;
}

/** Map of email → onboarding record so multiple accounts never share state. */
export type OnboardingState = Record<string, OnboardingRecord>;

export const ONBOARDING_VERSION = 1;

export const STORAGE_KEY = "cyber-arena:onboarding";

/**
 * Users whose account predates this timestamp are treated as already
 * onboarded (they used the platform before the cinematic existed).
 */
export const FEATURE_RELEASED_AT = "2026-08-08T00:00:00.000Z";

export function userKey(email: string): string {
  return email.toLowerCase().trim();
}

export function readState(source?: () => string | null): OnboardingState {
  const get = source ?? (() => {
    if (typeof window === "undefined") return null;
    try {
      return window.localStorage.getItem(STORAGE_KEY);
    } catch {
      return null;
    }
  });
  const raw = get();
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw) as OnboardingState;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export function writeState(state: OnboardingState, target?: (v: string) => void): void {
  const set = target ?? ((v: string) => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(STORAGE_KEY, v);
    } catch {
      // ignore quota / privacy mode
    }
  });
  set(JSON.stringify(state));
}

type Getter = () => string | null;
type Setter = (v: string) => void;

/**
 * Decide whether onboarding should show for this user.
 * - explicit record → respect its `complete` flag
 * - no record + joined after the feature released → pending (show)
 * - no record + existing user from before the feature → treat as complete (migrate)
 */
export function shouldShowOnboarding(
  user: UserIdentityLike | null,
  state: OnboardingState,
  opts?: { now?: string; get?: Getter; set?: Setter }
): boolean {
  if (!user || !user.email) return false;
  const key = userKey(user.email);
  const record = state[key];
  if (record) return !record.complete;

  const joined = user.joinedAt ? Date.parse(user.joinedAt) : NaN;
  const released = Date.parse(FEATURE_RELEASED_AT);
  if (!Number.isNaN(joined) && !Number.isNaN(released) && joined < released) {
    return false;
  }
  return true;
}

/** Persist completion for a user (idempotent, per-email). */
export function markOnboardingComplete(
  email: string,
  opts?: { get?: Getter; set?: Setter; now?: string }
): OnboardingState {
  const state = readState(opts?.get);
  const key = userKey(email);
  state[key] = {
    complete: true,
    at: opts?.now ?? new Date().toISOString(),
    version: ONBOARDING_VERSION,
  };
  writeState(state, opts?.set);
  return state;
}

/** True when the user has an explicit completion record. */
export function isOnboardingComplete(
  email: string,
  state: OnboardingState
): boolean {
  return state[userKey(email)]?.complete === true;
}