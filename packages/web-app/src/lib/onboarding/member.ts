// ============================================================================
// F SOCIETY — Member initialization profile (versioned, per-user, refresh-safe)
// ============================================================================
// Pure, framework-free module. Stores the answers collected during the
// F SOCIETY member initialization cinematic in a versioned, per-account
// store so that:
//   - a later version of the onboarding can change questions without
//     invalidating users who already onboarded,
//   - two accounts never share state (keyed by normalized email),
//   - progress survives refresh (each answer is persisted as it changes),
//   - the flow shows once after signup and never again once complete.
// Intentionally free of any `@/` imports so it can be unit-tested with node:test.

export type RoleId =
  | "student"
  | "it"
  | "cybersecurity-professional"
  | "security-researcher"
  | "teacher"
  | "career-switcher"
  | "other";

export type ObjectiveId =
  | "ethical-hacking"
  | "learn-security"
  | "build-skills"
  | "cyber-career"
  | "attack-scenarios"
  | "security-tools"
  | "how-systems-work";

export type ExperienceLevel = "beginner" | "intermediate" | "experienced";

export type LearningInterestId =
  | "fundamentals"
  | "network-security"
  | "web-security"
  | "linux-systems"
  | "windows-active-directory"
  | "security-operations"
  | "ethical-hacking";

export type DiscoverySourceId =
  | "social-media"
  | "youtube"
  | "orange-search"
  | "ai"
  | "forums"
  | "friends"
  | "colleague"
  | "teacher"
  | "returning"
  | "other";

export interface MemberProfile {
  role: RoleId | null;
  objective: ObjectiveId | null;
  experienceLevel: ExperienceLevel | null;
  learningInterest: LearningInterestId | null;
  discoverySource: DiscoverySourceId | null;
  /** True once the member has fully entered the network. */
  completed: boolean;
  /** ISO timestamp of completion (null until complete). */
  completedAt: string | null;
  /** Onboarding schema version that produced this profile. */
  version: number;
}

/** Map of email → member profile so accounts never share initialization state. */
export type MemberState = Record<string, MemberProfile>;

export const MEMBER_ONBOARDING_VERSION = 1;

export const MEMBER_STORAGE_KEY = "f-society:member-initialization:v1";

export function userKey(email: string): string {
  return email.toLowerCase().trim();
}

/** A fresh, empty in-progress profile. */
export function emptyProfile(): MemberProfile {
  return {
    role: null,
    objective: null,
    experienceLevel: null,
    learningInterest: null,
    discoverySource: null,
    completed: false,
    completedAt: null,
    version: MEMBER_ONBOARDING_VERSION,
  };
}

export function readMemberState(
  source?: () => string | null
): MemberState {
  const get =
    source ??
    (() => {
      if (typeof window === "undefined") return null;
      try {
        return window.localStorage.getItem(MEMBER_STORAGE_KEY);
      } catch {
        return null;
      }
    });
  const raw = get();
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw) as MemberState;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export function writeMemberState(
  state: MemberState,
  target?: (v: string) => void
): void {
  const set =
    target ??
    ((v: string) => {
      if (typeof window === "undefined") return;
      try {
        window.localStorage.setItem(MEMBER_STORAGE_KEY, v);
      } catch {
        // ignore quota / privacy mode
      }
    });
  set(JSON.stringify(state));
}

type Getter = () => string | null;
type Setter = (v: string) => void;

/** Read a single user's profile (never throws; returns empty if absent). */
export function readMemberProfile(
  email: string,
  get?: Getter
): MemberProfile {
  const state = readMemberState(get);
  const existing = state[userKey(email)];
  return existing ? { ...emptyProfile(), ...existing } : emptyProfile();
}

export type ProfilePatch = Partial<Pick<
  MemberProfile,
  | "role"
  | "objective"
  | "experienceLevel"
  | "learningInterest"
  | "discoverySource"
>>;

/** Persist one or more answers for a user (idempotent, per-email merge). */
export function saveMemberAnswers(
  email: string,
  patch: ProfilePatch,
  opts?: { get?: Getter; set?: Setter }
): MemberProfile {
  const state = readMemberState(opts?.get);
  const key = userKey(email);
  const current = state[key] ?? emptyProfile();
  const next: MemberProfile = {
    ...current,
    ...patch,
    completed: false,
    completedAt: null,
    version: MEMBER_ONBOARDING_VERSION,
  };
  state[key] = next;
  writeMemberState(state, opts?.set);
  return next;
}

/** Mark onboarding completed for a user (idempotent, per-email). */
export function completeMemberOnboarding(
  email: string,
  opts?: { get?: Getter; set?: Setter; now?: string }
): MemberProfile {
  const state = readMemberState(opts?.get);
  const key = userKey(email);
  const current = state[key] ?? emptyProfile();
  const next: MemberProfile = {
    ...current,
    completed: true,
    completedAt: opts?.now ?? new Date().toISOString(),
    version: MEMBER_ONBOARDING_VERSION,
  };
  state[key] = next;
  writeMemberState(state, opts?.set);
  return next;
}

/** True when the user has an explicit completion record. */
export function isMemberOnboardingComplete(
  email: string,
  state?: MemberState
): boolean {
  return (state ?? readMemberState())[userKey(email)]?.completed === true;
}

/**
 * Decide whether the member initialization should run for this user:
 * a signed-in user with no explicit completion record is pending regardless
 * of when their account was created (this is the first-run questionnaire and
 * deliberately bypasses the legacy cinematic's migration rule).
 */
export function shouldShowMemberOnboarding(
  email: string,
  get?: Getter
): boolean {
  if (!email) return false;
  return !isMemberOnboardingComplete(email, readMemberState(get));
}