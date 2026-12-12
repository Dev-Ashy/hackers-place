// ============================================================================
// CYBER ARENA — onboarding state logic tests
// ============================================================================
// Covers: first-time detection, completion persistence, skip persistence,
// refresh resilience, per-user isolation, existing-user migration, and route
// gating decisions. The module under test is intentionally framework-free.

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  STORAGE_KEY,
  ONBOARDING_VERSION,
  readState,
  writeState,
  shouldShowOnboarding,
  markOnboardingComplete,
  isOnboardingComplete,
} from "../src/lib/onboarding";

// --- in-memory localStorage stand-ins -------------------------------
function makeStorage(seed: Record<string, string> = {}) {
  const data = new Map(Object.entries(seed));
  return {
    get: () => data.get(STORAGE_KEY) ?? null,
    set: (v: string) => data.set(STORAGE_KEY, v),
    raw: (key: string) => data.get(key) ?? null,
  };
}

function makeUser(overrides: Partial<{ email: string; joinedAt: string }> = {}) {
  return {
    email: overrides.email ?? "student@example.com",
    joinedAt: overrides.joinedAt ?? new Date().toISOString(),
  };
}

test("new user (no record) shows onboarding", () => {
  const st = makeStorage();
  const state = readState(st.get);
  assert.equal(shouldShowOnboarding(makeUser(), state, { get: st.get }), true);
});

test("returning user (complete record) skips onboarding", () => {
  const st = makeStorage();
  markOnboardingComplete("student@example.com", { get: st.get, set: st.set });
  const state = readState(st.get);
  assert.equal(shouldShowOnboarding(makeUser(), state, { get: st.get }), false);
  assert.equal(isOnboardingComplete("student@example.com", state), true);
});

test("completion persists under the user's key", () => {
  const st = makeStorage();
  markOnboardingComplete("Student@Example.com", { get: st.get, set: st.set });
  const state = readState(st.get);
  assert.equal(state["student@example.com"]?.complete, true);
  assert.equal(state["student@example.com"]?.version, ONBOARDING_VERSION);
});

test("skip persists (skip marks complete so it never shows again)", () => {
  const st = makeStorage();
  // The UI calls the same completion path for Skip Intro as for Enter/Explore.
  markOnboardingComplete("student@example.com", { get: st.get, set: st.set });
  const state = readState(st.get);
  assert.equal(shouldShowOnboarding(makeUser(), state, { get: st.get }), false);
});

test("refresh does not corrupt state (idempotent read/write)", () => {
  const st = makeStorage();
  markOnboardingComplete("student@example.com", { get: st.get, set: st.set });
  // simulate a refresh: re-read the same storage
  const again = readState(st.get);
  assert.equal(shouldShowOnboarding(makeUser(), again, { get: st.get }), false);
  // writing again is idempotent and still valid JSON
  markOnboardingComplete("student@example.com", { get: st.get, set: st.set });
  const after = readState(st.get);
  assert.equal(again["student@example.com"].complete, true);
  assert.equal(after["student@example.com"].complete, true);
  assert.equal(again["student@example.com"].version, after["student@example.com"].version);
});

test("different users never share onboarding state", () => {
  const st = makeStorage();
  markOnboardingComplete("alice@gmail.com", { get: st.get, set: st.set });
  const state = readState(st.get);
  assert.equal(shouldShowOnboarding(makeUser({ email: "bob@gmail.com" }), state, { get: st.get }), true);
  assert.equal(isOnboardingComplete("alice@gmail.com", state), true);
  assert.equal(isOnboardingComplete("bob@gmail.com", state), false);
});

test("existing users who predate the feature are migrated (skip)", () => {
  const st = makeStorage();
  const oldUser = makeUser({ joinedAt: "2026-01-01T00:00:00.000Z" });
  const state = readState(st.get);
  assert.equal(shouldShowOnboarding(oldUser, state, { get: st.get }), false);
});

test("corrupt storage is ignored and treated as fresh", () => {
  const st = makeStorage({ [STORAGE_KEY]: "{not json" });
  const state = readState(st.get);
  assert.deepEqual(state, {});
  assert.equal(shouldShowOnboarding(makeUser(), state, { get: st.get }), true);
});

test("null / missing user never triggers onboarding", () => {
  const state = readState();
  assert.equal(shouldShowOnboarding(null, state), false);
  assert.equal(shouldShowOnboarding({ email: "" } as never, state), false);
});

test("writeState/readState round-trip works", () => {
  const st = makeStorage();
  writeState({ "x@y.com": { complete: true, version: ONBOARDING_VERSION } }, st.set);
  const state = readState(st.get);
  assert.equal(state["x@y.com"].complete, true);
});
