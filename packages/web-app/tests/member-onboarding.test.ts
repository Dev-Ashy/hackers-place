// ============================================================================
// F SOCIETY — member initialization state + content tests
// ============================================================================
// Covers: per-user isolation, versioned storage, refresh-safe incremental
// saves, completion semantics, show-once behaviour, and content integrity
// (all five questions present, level mapping, terminal tokens). The modules
// under test are framework-free by design.

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  MEMBER_STORAGE_KEY,
  MEMBER_ONBOARDING_VERSION,
  readMemberState,
  emptyProfile,
  readMemberProfile,
  saveMemberAnswers,
  completeMemberOnboarding,
  isMemberOnboardingComplete,
  shouldShowMemberOnboarding,
  userKey,
} from "../src/lib/onboarding/member";
import {
  MEMBER_QUESTIONS,
  LEVEL_OPTIONS,
  ROLE_OPTIONS,
  OBJECTIVE_OPTIONS,
  INTEREST_OPTIONS,
  SOURCE_OPTIONS,
  terminalFor,
} from "../src/lib/onboarding/member-questions";

// --- in-memory localStorage stand-in -------------------------------
function makeStorage(seed: Record<string, string> = {}) {
  const data = new Map(Object.entries(seed));
  return {
    get: () => data.get(MEMBER_STORAGE_KEY) ?? null,
    set: (v: string) => data.set(MEMBER_STORAGE_KEY, v),
    raw: (key: string) => data.get(key) ?? null,
  };
}

const EMAIL = "friend@example.com";

test("fresh account has no member record and onboarding should show", () => {
  const st = makeStorage();
  assert.equal(shouldShowMemberOnboarding(EMAIL, st.get), true);
  assert.deepEqual(readMemberProfile(EMAIL, st.get), emptyProfile());
});

test("per-user isolation: two accounts never share answers", () => {
  const st = makeStorage();
  saveMemberAnswers("alice@example.com", { role: "student" }, { get: st.get, set: st.set });
  const b = readMemberProfile("bob@example.com", st.get);
  assert.equal(b.role, null);
  const a = readMemberProfile("alice@example.com", st.get);
  assert.equal(a.role, "student");
});

test("answers persist incrementally (refresh-safe) and retain prior values", () => {
  const st = makeStorage();
  saveMemberAnswers(EMAIL, { role: "it" }, { get: st.get, set: st.set });
  saveMemberAnswers(EMAIL, { objective: "ethical-hacking" }, { get: st.get, set: st.set });
  const prof = readMemberProfile(EMAIL, st.get);
  assert.equal(prof.role, "it");
  assert.equal(prof.objective, "ethical-hacking");
  assert.equal(prof.completed, false);
});

test("completion flips the flag and records a timestamp", () => {
  const st = makeStorage();
  completeMemberOnboarding(EMAIL, { get: st.get, set: st.set, now: "2026-01-01T00:00:00.000Z" });
  assert.equal(isMemberOnboardingComplete(EMAIL, readMemberState(st.get)), true);
  const prof = readMemberProfile(EMAIL, st.get);
  assert.equal(prof.completed, true);
  assert.equal(prof.completedAt, "2026-01-01T00:00:00.000Z");
});

test("shouldShow is false once completed", () => {
  const st = makeStorage();
  completeMemberOnboarding(EMAIL, { get: st.get, set: st.set });
  assert.equal(shouldShowMemberOnboarding(EMAIL, st.get), false);
});

test("corrupt storage is ignored and treated as fresh", () => {
  const st = makeStorage();
  st.set("not-json{{");
  assert.deepEqual(readMemberState(st.get), {});
});

test("versioning: stored records carry the current schema version", () => {
  const st = makeStorage();
  const prof = saveMemberAnswers(EMAIL, { role: "student" }, { get: st.get, set: st.set });
  assert.equal(prof.version, MEMBER_ONBOARDING_VERSION);
  assert.equal(prof.experienceLevel, null);
});

test("user keys are normalized (case + whitespace-insensitive)", () => {
  assert.equal(userKey("  Friend@Example.com  "), EMAIL);
});

test("all five questions are present in a stable order", () => {
  assert.deepEqual(
    MEMBER_QUESTIONS.map((q) => q.id),
    ["role", "objective", "experienceLevel", "learningInterest", "discoverySource"]
  );
  assert.ok(MEMBER_QUESTIONS.every((q) => q.options.length > 0));
});

test("experience levels map to BEGINNER / INTERMEDIATE / EXPERIENCED", () => {
  const mapped = LEVEL_OPTIONS.map((l) => l.terminal);
  assert.deepEqual(mapped, ["BEGINNER", "INTERMEDIATE", "EXPERIENCED"]);
});

test("terminalFor resolves any stored answer to an uppercase token", () => {
  assert.equal(terminalFor("student"), "STUDENT");
  assert.equal(terminalFor("beginner"), "BEGINNER");
  assert.equal(terminalFor(null), "—");
});

test("Q1 is the cinematic IDENTIFY YOURSELF prompt with atmosphere subtext", () => {
  const q1 = MEMBER_QUESTIONS[0];
  assert.equal(q1.title, "Identify yourself.");
  assert.equal(q1.subtitle, "Every member enters the network from somewhere.");
  const labels = ROLE_OPTIONS.map((o) => o.label);
  assert.ok(labels.includes("Student / Intern"));
  assert.ok(labels.includes("Security Researcher"));
});

test("objective options are education-framed (no real-world wrongdoing wording)", () => {
  const joined = OBJECTIVE_OPTIONS.map((o) => o.label + " " + o.subtitle).join(" ").toLowerCase();
  for (const banned of ["how to hack", "hack into", "steal", "crack bank", "unauthorized"]) {
    assert.ok(!joined.includes(banned), `should not contain: ${banned}`);
  }
});

test("interest options map to mastery tracks with F SOCIETY terminal tokens", () => {
  const terminals = INTEREST_OPTIONS.map((o) => o.terminal);
  assert.ok(terminals.includes("LINUX & SYSTEMS"));
  assert.ok(terminals.includes("WINDOWS / AD"));
  assert.ok(terminals.includes("CYBERSECURITY FUNDAMENTALS"));
});

test("discovery source never references any third-party onboarding brand", () => {
  const combined = SOURCE_OPTIONS.map((o) => (o.label + " " + (o.subtitle ?? "")).toLowerCase()).join(" ");
  assert.ok(!combined.includes("tryhackme"));
  assert.ok(!combined.includes("hackthebox"));
});