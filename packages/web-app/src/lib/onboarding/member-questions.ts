// ============================================================================
// F SOCIETY — Member initialization question content
// ============================================================================
// Pure, framework-free content module describing the five questions shown in
// the member initialization flow. Keeps the terminal-readable short label and
// the human-readable card label together with the stored enum id so the UI
// layer stays dumb. Free of `@/` imports for node:test compat.
//
// Every answer id is stored verbatim (see lib/onboarding/member.ts) so stored
// profiles stay readable even if this copy is later reworded or reordered.

import type {
  DiscoverySourceId,
  ExperienceLevel,
  LearningInterestId,
  ObjectiveId,
  RoleId,
} from "./member";

export type MemberAnswerId =
  | RoleId
  | ObjectiveId
  | ExperienceLevel
  | LearningInterestId
  | DiscoverySourceId;

export interface AnswerOption<P extends string = string> {
  id: P;
  /** Short, uppercase terminal token (e.g. "STUDENT"). */
  terminal: string;
  /** Human-readable card title. */
  label: string;
  /** Optional supporting line shown under the label. */
  subtitle?: string;
  /** Internal icon token resolved by the answer card. */
  icon?: string;
}

export interface MemberQuestion {
  id:
    | "role"
    | "objective"
    | "experienceLevel"
    | "learningInterest"
    | "discoverySource";
  /** Terminal header shown while this question is on screen. */
  prompt: string;
  /** The cinematic F SOCIETY question heading. */
  title: string;
  /** One-line atmosphere subtext under the heading. */
  subtitle: string;
  /** Fixed terminal row label used inside the workstation. */
  row: string;
  options: AnswerOption[];
}

// ---------------------------------------------------------------------------
// Q1 — Identity. "Every member enters the network from somewhere."
// ---------------------------------------------------------------------------

export const ROLE_OPTIONS: AnswerOption<RoleId>[] = [
  { id: "student", terminal: "STUDENT", label: "Student / Intern", subtitle: "Learning the craft from zero", icon: "graduation" },
  { id: "it", terminal: "IT / DEVELOPER", label: "IT / Developer", subtitle: "Comfortable with systems and code", icon: "cpu" },
  { id: "cybersecurity-professional", terminal: "SECURITY PROFESSIONAL", label: "Cybersecurity Professional", subtitle: "Works in security day-to-day", icon: "shield" },
  { id: "teacher", terminal: "TEACHER", label: "Teacher / Professor", subtitle: "Educating the next generation", icon: "notepad" },
  { id: "career-switcher", terminal: "CAREER SWITCHER", label: "Career Switcher", subtitle: "Moving into security", icon: "arrow" },
  { id: "security-researcher", terminal: "RESEARCHER", label: "Security Researcher", subtitle: "Hunting bugs and edge cases", icon: "scan" },
  { id: "other", terminal: "OTHER", label: "Other", subtitle: "You, friend — unclassified", icon: "user" },
];

// ---------------------------------------------------------------------------
// Q2 — Objective. "Choose what you came here to learn."
// Educational framing only — no real-world wrongdoing implied.
// ---------------------------------------------------------------------------

export const OBJECTIVE_OPTIONS: AnswerOption<ObjectiveId>[] = [
  { id: "ethical-hacking", terminal: "ETHICAL HACKING", label: "Learn Ethical Hacking", subtitle: "Explore offence inside the law", icon: "terminal" },
  { id: "learn-security", terminal: "CYBERSECURITY", label: "Learn Cybersecurity", subtitle: "Defend networks and systems", icon: "shield" },
  { id: "build-skills", terminal: "SECURITY SKILLS", label: "Build Security Skills", subtitle: "Practical, hands-on knowledge", icon: "tools" },
  { id: "cyber-career", terminal: "CYBER CAREER", label: "Prepare for a Cybersecurity Career", subtitle: "Skills with a professional future", icon: "browser" },
  { id: "attack-scenarios", terminal: "ATTACK SCENARIOS", label: "Practice Realistic Attack Scenarios", subtitle: "Simulated, sanctioned lab operations", icon: "flag" },
  { id: "security-tools", terminal: "SECURITY TOOLS", label: "Explore Security Tools", subtitle: "Nmap, Burp, Metasploit & friends", icon: "scan" },
  { id: "how-systems-work", terminal: "SYSTEMS", label: "Understand How Systems Work", subtitle: "See what happens under the hood", icon: "gauge" },
];

// ---------------------------------------------------------------------------
// Q3 — Experience. Mapped to BEGINNER / INTERMEDIATE / EXPERIENCED.
// ---------------------------------------------------------------------------

export interface LevelOption {
  id: ExperienceLevel;
  terminal: string;
  label: string;
  subtitle: string;
}

export const LEVEL_OPTIONS: LevelOption[] = [
  {
    id: "beginner",
    terminal: "BEGINNER",
    label: "Starting Fresh",
    subtitle: "I've never seriously explored cybersecurity.",
  },
  {
    id: "intermediate",
    terminal: "INTERMEDIATE",
    label: "I Know the Tech",
    subtitle: "Comfortable with computers, networks and technology.",
  },
  {
    id: "experienced",
    terminal: "EXPERIENCED",
    label: "I've Tried Security",
    subtitle: "I've used security tools and want to go deeper.",
  },
];

// ---------------------------------------------------------------------------
// Q4 — Mastery focus. "What do you want to master?"
// ---------------------------------------------------------------------------

export const INTEREST_OPTIONS: AnswerOption<LearningInterestId>[] = [
  { id: "fundamentals", terminal: "CYBERSECURITY FUNDAMENTALS", label: "Cybersecurity Fundamentals", subtitle: "The foundations of the field", icon: "shield" },
  { id: "network-security", terminal: "NETWORK SECURITY", label: "Network Security", subtitle: "Defending the wire", icon: "globe" },
  { id: "web-security", terminal: "WEB SECURITY", label: "Web Security", subtitle: "Harden web apps and APIs", icon: "browser" },
  { id: "linux-systems", terminal: "LINUX & SYSTEMS", label: "Linux & Systems", subtitle: "Master the command line", icon: "terminal" },
  { id: "windows-active-directory", terminal: "WINDOWS / AD", label: "Windows & Active Directory", subtitle: "Enterprise environments", icon: "download" },
  { id: "security-operations", terminal: "SECURITY OPERATIONS", label: "Security Operations", subtitle: "Detection, monitoring, response", icon: "eye" },
  { id: "ethical-hacking", terminal: "ETHICAL HACKING", label: "Ethical Hacking", subtitle: "The offensive side, done legally", icon: "flag" },
];

// ---------------------------------------------------------------------------
// Q5 — Discovery source. "How did you find F Society?"
// ---------------------------------------------------------------------------

export const SOURCE_OPTIONS: AnswerOption<DiscoverySourceId>[] = [
  { id: "social-media", terminal: "SOCIAL MEDIA", label: "Social Media", icon: "share" },
  { id: "youtube", terminal: "YOUTUBE", label: "YouTube", icon: "play" },
  { id: "orange-search", terminal: "GOOGLE / BING", label: "Google / Bing Search", icon: "search" },
  { id: "forums", terminal: "FORUMS", label: "Reddit / Forums", icon: "globe" },
  { id: "ai", terminal: "AI", label: "AI", subtitle: "A machine suggested the network", icon: "spark" },
  { id: "friends", terminal: "FRIENDS / FAMILY", label: "Friends / Family", subtitle: "Someone you trust", icon: "user" },
  { id: "colleague", terminal: "COLLEAGUE", label: "Work Colleague", icon: "cpu" },
  { id: "teacher", terminal: "TEACHER / UNIVERSITY", label: "Teacher / University", icon: "notepad" },
  { id: "returning", terminal: "RETURNING", label: "I've used F Society before", subtitle: "Back for more", icon: "refresh" },
  { id: "other", terminal: "OTHER", label: "Other", icon: "user" },
];

export const MEMBER_QUESTIONS: MemberQuestion[] = [
  {
    id: "role",
    prompt: "IDENTITY PROTOCOL :: PROFILE",
    title: "Identify yourself.",
    subtitle: "Every member enters the network from somewhere.",
    row: "ROLE",
    options: ROLE_OPTIONS,
  },
  {
    id: "objective",
    prompt: "OBJECTIVE PROTOCOL :: MISSION",
    title: "What brings you to F Society?",
    subtitle: "Choose what you came here to learn.",
    row: "OBJECTIVE",
    options: OBJECTIVE_OPTIONS,
  },
  {
    id: "experienceLevel",
    prompt: "EXPERIENCE PROTOCOL :: SKILL RATING",
    title: "How much do you already know?",
    subtitle: "Be honest — the network calibrates from here.",
    row: "EXPERIENCE",
    options: LEVEL_OPTIONS,
  },
  {
    id: "learningInterest",
    prompt: "TRAINING PROTOCOL :: FOCUS",
    title: "What do you want to master?",
    subtitle: "Your path through the network begins here.",
    row: "PATH",
    options: INTEREST_OPTIONS,
  },
  {
    id: "discoverySource",
    prompt: "SIGNAL PROTOCOL :: ORIGIN",
    title: "How did you find F Society?",
    subtitle: "We like to know who sent you our way.",
    row: "SOURCE",
    options: SOURCE_OPTIONS,
  },
];

/** Map any answer id → its terminal token, for the workstation readout. */
export function terminalFor(id: MemberAnswerId | null | undefined): string {
  if (!id) return "—";
  const buckets = [ROLE_OPTIONS, OBJECTIVE_OPTIONS, LEVEL_OPTIONS, INTEREST_OPTIONS, SOURCE_OPTIONS] as AnswerOption[][];
  for (const bucket of buckets) {
    const hit = bucket.find((o) => o.id === id);
    if (hit) return hit.terminal;
  }
  return String(id).toUpperCase();
}