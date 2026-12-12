// ============================================================================
// F SOCIETY — application unlock system tests
// ============================================================================
// Covers: data-driven unlock entries, alias resolution, level gating,
// access-state resolution and the stored member level lookup.
// ============================================================================

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  APP_UNLOCKS,
  unlockFor,
  isAppUnlocked,
  appAccessState,
  requiredLevelFor,
  currentMemberLevel,
} from "../src/lib/os/appUnlocks";
import { computeLevel, LEARNING_PATHS } from "../src/lib/paths";
import { getAppDef } from "../src/lib/os/apps";

// ---- core catalogue integrity -------------------------------------------

test("unlock catalogue has unique, level-valid entries", () => {
  const ids = APP_UNLOCKS.map((u) => u.appId);
  assert.equal(new Set(ids).size, ids.length, "appId entries must be unique");
  for (const u of APP_UNLOCKS) {
    assert.ok(u.minimumLevel >= 1, `${u.appId}: level must be >= 1`);
    assert.ok(u.reason.length > 0, `${u.appId}: needs a reason`);
  }
});

test("every unlock appId resolves to a real app in the registry", () => {
  for (const u of APP_UNLOCKS) {
    const def = getAppDef(u.appId);
    assert.ok(def, `app "${u.appId}" must exist in the registry`);
  }
});

// ---- access state --------------------------------------------------------

test("core apps are available at level 1 (no unlock entry)", () => {
  for (const id of ["terminal", "files", "browser", "notes", "calculator", "settings"]) {
    assert.equal(appAccessState(id, 1), "available", `${id} must open at level 1`);
  }
});

test("system tools unlock at level 2", () => {
  assert.equal(appAccessState("system-monitor", 1), "locked");
  assert.equal(appAccessState("system-monitor", 2), "available");
  assert.equal(requiredLevelFor("system-monitor"), 2);
});

test("recon tools unlock at level 3", () => {
  assert.equal(appAccessState("nmap-zenmap", 2), "locked");
  assert.equal(appAccessState("nmap-zenmap", 3), "available");
});

test("exploitation tools unlock at level 4", () => {
  assert.equal(appAccessState("wireshark", 3), "locked");
  assert.equal(appAccessState("wireshark", 4), "available");
});

test("advanced tools stay locked below level 5", () => {
  assert.equal(appAccessState("ghidra", 4), "locked");
  assert.equal(appAccessState("ghidra", 5), "available");
});

// ---- alias resolution ----------------------------------------------------

test("aliases resolve to the underlying unlock requirement", () => {
  // notepad → notes (unlocked), task-manager → system-monitor (level 2).
  assert.equal(isAppUnlocked("notepad", 1), true);
  assert.equal(unlockFor("task-manager")?.appId, "system-monitor");
  assert.equal(appAccessState("task-manager", 1), "locked");
  assert.equal(appAccessState("task-manager", 2), "available");
});

test("firefox/edge aliases inherit the browser unlock (no entry = available)", () => {
  assert.equal(isAppUnlocked("firefox", 1), true);
  assert.equal(isAppUnlocked("edge", 1), true);
});

// ---- stored member level -------------------------------------------------

test("currentMemberLevel defaults to 1 with no stored user", () => {
  assert.equal(currentMemberLevel(() => null), 1);
});

test("currentMemberLevel reads the signed-in user's completed rooms", () => {
  const empty = currentMemberLevel(() => JSON.stringify({ completedRooms: [] }));
  assert.equal(empty, 1);
  // Level 2 requires completing every room in path 1.
  const p1 = computeLevel(LEARNING_PATHS[0].roomIds);
  const level2 = currentMemberLevel(() => JSON.stringify({ completedRooms: LEARNING_PATHS[0].roomIds }));
  assert.equal(level2, 2);
  assert.equal(p1, 2);
});

test("corrupt stored user falls back to level 1", () => {
  assert.equal(currentMemberLevel(() => "not-json"), 1);
});
