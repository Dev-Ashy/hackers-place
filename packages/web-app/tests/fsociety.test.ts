// ============================================================================
// CYBER ARENA — F Society layer logic tests
// ============================================================================
// Covers: config resolution, plan selection (video/still/off), asset presence
// detection, replay intent lifecycle, web-shell atmosphere, and the combined
// gate decision. The module under test is intentionally framework-free.

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  resolveFSocietyConfig,
  planIntro,
  assetExists,
  readReplayState,
  requestReplay,
  clearReplay,
  hasPendingReplay,
  readAtmosphere,
  writeAtmosphere,
  shouldShowIntro,
  REPLAY_STORAGE_KEY,
  ATMOSPHERE_STORAGE_KEY,
} from "../src/lib/onboarding/fsociety";

// --- helpers ----------------------------------------------------------------

function makeStorage(seed: Record<string, string> = {}) {
  const data = new Map(Object.entries(seed));
  return {
    getKey: (key: string) => data.get(key) ?? null,
    setKey: (key: string, v: string) => data.set(key, v),
    // Injectable getter which returns this storage's value for `key`.
    read: (key: string) => () => data.get(key) ?? null,
    write: (key: string) => (v: string) => data.set(key, v),
    raw: (key: string) => data.get(key) ?? null,
  };
}

function makeUser(email = "student@example.com") {
  return { email };
}

const okFetch = async () => ({ ok: true });
const missingFetch = async () => ({ ok: false });
const throwFetch = async () => {
  throw new Error("network down");
};

// --- config -----------------------------------------------------------------

test("default config resolves to /media/fsociety convention paths", () => {
  const cfg = resolveFSocietyConfig({});
  assert.equal(cfg.enabled, true);
  assert.equal(cfg.videoPath, "/media/fsociety/video/fsociety-intro.mp4");
  assert.equal(cfg.posterPath, "/media/fsociety/posters/fsociety-poster.jpg");
  assert.equal(cfg.stillPath, "/media/fsociety/stills/fsociety-still.jpg");
  assert.equal(cfg.wallpaperPath, "/media/fsociety/wallpapers/fsociety-wallpaper.jpg");
});

test("env can override asset paths (and normalizes to leading slash)", () => {
  const cfg = resolveFSocietyConfig({
    NEXT_PUBLIC_FSOCIETY_VIDEO_PATH: "media/fsociety/video/custom.mp4",
    NEXT_PUBLIC_FSOCIETY_POSTER_PATH: "/media/fsociety/posters/custom.jpg",
  });
  assert.equal(cfg.videoPath, "/media/fsociety/video/custom.mp4");
  assert.equal(cfg.posterPath, "/media/fsociety/posters/custom.jpg");
  // untouched fields still fall back to convention defaults
  assert.equal(cfg.stillPath, "/media/fsociety/stills/fsociety-still.jpg");
});

test("feature can be disabled via env", () => {
  const cfg = resolveFSocietyConfig({ NEXT_PUBLIC_FSOCIETY_ENABLED: "false" });
  assert.equal(cfg.enabled, false);
});

test("empty env paths resolve to null (feature present but no video wired)", () => {
  const cfg = resolveFSocietyConfig({
    NEXT_PUBLIC_FSOCIETY_VIDEO_PATH: "  ",
    NEXT_PUBLIC_FSOCIETY_STILL_PATH: "",
  });
  assert.equal(cfg.videoPath, null);
  assert.equal(cfg.stillPath, null);
});

// --- plan selection ---------------------------------------------------------

test("plan: disabled feature never shows the layer", () => {
  const plan = planIntro({ enabled: false, videoConfigured: true, videoPresent: true, reducedMotion: false });
  assert.equal(plan, "off");
});

test("plan: video present + configured plays video", () => {
  const plan = planIntro({ enabled: true, videoConfigured: true, videoPresent: true, reducedMotion: false });
  assert.equal(plan, "video");
});

test("plan: missing video falls back to still visual", () => {
  const plan = planIntro({ enabled: true, videoConfigured: true, videoPresent: false, reducedMotion: false });
  assert.equal(plan, "still");
});

test("plan: reduced motion forces still even when video exists", () => {
  const plan = planIntro({ enabled: true, videoConfigured: true, videoPresent: true, reducedMotion: true });
  assert.equal(plan, "still");
});

test("plan: no video configured uses still visual", () => {
  const plan = planIntro({ enabled: true, videoConfigured: false, videoPresent: false, reducedMotion: false });
  assert.equal(plan, "still");
});

// --- asset presence detection ----------------------------------------------

test("assetExists: present asset returns true", async () => {
  assert.equal(await assetExists("/media/fsociety/video/intro.mp4", okFetch), true);
});

test("assetExists: absent asset returns false", async () => {
  assert.equal(await assetExists("/media/fsociety/video/intro.mp4", missingFetch), false);
});

test("assetExists: network failure returns false (never throws)", async () => {
  assert.equal(await assetExists("/media/fsociety/video/intro.mp4", throwFetch), false);
});

test("assetExists: null path returns false", async () => {
  assert.equal(await assetExists(null, okFetch), false);
});

// --- replay intent ----------------------------------------------------------

test("replay: request persists per-user intent", () => {
  const st = makeStorage();
  requestReplay("student@example.com", st.write(REPLAY_STORAGE_KEY));
  assert.equal(hasPendingReplay("student@example.com", st.read(REPLAY_STORAGE_KEY)), true);
  const state = readReplayState(st.read(REPLAY_STORAGE_KEY));
  assert.equal(state["student@example.com"].at.length > 0, true);
});

test("replay: per-user isolation (one user's intent never leaks)", () => {
  const st = makeStorage();
  requestReplay("alice@example.com", st.write(REPLAY_STORAGE_KEY));
  assert.equal(hasPendingReplay("alice@example.com", st.read(REPLAY_STORAGE_KEY)), true);
  assert.equal(hasPendingReplay("bob@example.com", st.read(REPLAY_STORAGE_KEY)), false);
});

test("replay: clear removes intent (after cinematic completes/skips)", () => {
  const st = makeStorage();
  requestReplay("student@example.com", st.write(REPLAY_STORAGE_KEY));
  clearReplay(
    "student@example.com",
    st.read(REPLAY_STORAGE_KEY),
    st.write(REPLAY_STORAGE_KEY)
  );
  assert.equal(hasPendingReplay("student@example.com", st.read(REPLAY_STORAGE_KEY)), false);
});

test("replay: corrupt storage is treated as no intent", () => {
  const st = makeStorage({ [REPLAY_STORAGE_KEY]: "{broken" });
  assert.deepEqual(readReplayState(st.read(REPLAY_STORAGE_KEY)), {});
  assert.equal(hasPendingReplay("student@example.com", st.read(REPLAY_STORAGE_KEY)), false);
});

// --- atmosphere -------------------------------------------------------------

test("atmosphere: off by default, write/read round-trips", () => {
  const st = makeStorage();
  assert.equal(readAtmosphere(st.read(ATMOSPHERE_STORAGE_KEY)), false);
  writeAtmosphere(true, st.write(ATMOSPHERE_STORAGE_KEY));
  assert.equal(readAtmosphere(st.read(ATMOSPHERE_STORAGE_KEY)), true);
  writeAtmosphere(false, st.write(ATMOSPHERE_STORAGE_KEY));
  assert.equal(readAtmosphere(st.read(ATMOSPHERE_STORAGE_KEY)), false);
});

// --- combined gate decision -------------------------------------------------

test("gate decision: pending onboarding shows intro", () => {
  assert.equal(shouldShowIntro(makeUser(), true), true);
});

test("gate decision: completed onboarding + no replay hides intro", () => {
  assert.equal(shouldShowIntro(makeUser(), false), false);
});

test("gate decision: replay intent shows intro even when onboarding done", () => {
  const st = makeStorage();
  requestReplay("student@example.com", st.write(REPLAY_STORAGE_KEY));
  assert.equal(shouldShowIntro(makeUser(), false, st.read(REPLAY_STORAGE_KEY)), true);
});

test("gate decision: replay cleared after completion hides intro again", () => {
  const st = makeStorage();
  requestReplay("student@example.com", st.write(REPLAY_STORAGE_KEY));
  clearReplay(
    "student@example.com",
    st.read(REPLAY_STORAGE_KEY),
    st.write(REPLAY_STORAGE_KEY)
  );
  assert.equal(shouldShowIntro(makeUser(), false, st.read(REPLAY_STORAGE_KEY)), false);
});

test("gate decision: null/missing user never shows intro", () => {
  assert.equal(shouldShowIntro(null, true), false);
  assert.equal(shouldShowIntro({ email: "" }, true), false);
});
