# Cyber Arena — Code Audit

**Date:** 2026-08-03
**Scope:** `packages/simulation-engine`, `packages/web-app`, `packages/browser-simulator`, `packages/tool-sdk`, `packages/vulnerability-sdk`
**Method:** Manual review + automated test evidence (135 engine tests passing + browser-simulator/SDK suites)

---

## 1. Executive Summary

The codebase is **structurally sound and production-shaped**. The core architecture — machine-as-truth, deep-clone isolation, event-driven scoring, serializable sessions — is correctly implemented and well-tested. No **critical** (blocker) bugs were found in the simulation engine.

The main weaknesses are **around the edges**: the web layer has an XSS risk, session auth is unimplemented, the in-memory `AuthManager` uses a static-salt SHA-256 (fine for demo, wrong for prod), and several public APIs leak internals via `any`.

**Overall health: 8 / 10**

| Area | Grade | Notes |
|------|-------|-------|
| Simulation engine correctness | 9/10 | Strong isolation, idempotent flags/objectives, verified by tests |
| Persistence/recovery | 9/10 | Lossless for graded state; gaps documented |
| Security of simulated targets | 9/10 | Realistic vulns, sandboxed by design |
| Web application security | 5/10 | XSS in terminal rendering; no auth/session on API |
| Type safety | 6/10 | Pervasive `as any` in glue code and tests |
| Error handling | 7/10 | Decent try/catch; some swallowed errors |
| Observability | 4/10 | EventBus exists but no structured logging/metrics |

---

## 2. Critical Findings (Must Fix)

### CRIT-1: Stored XSS in terminal output rendering
**File:** `packages/web-app/src/components/Terminal.tsx:136-139`
**Risk:** HIGH
`highlightText()` builds an HTML string from **simulated command output** and injects it with `dangerouslySetInnerHTML`. The regexes replace IPs, URLs, paths, and flags with styled `<span>`s. A malicious room (or a crafted file/flag value in a room definition) can smuggle `<script>` or `<img onerror>` through the span replacement, executing in a student's browser.

**Fix:**
- Escape the raw text **first**, then apply the regex replacements (they operate on plain text, safe after escaping).
- Or build the highlight with React nodes instead of an HTML string. Never combine user-controlled text with `dangerouslySetInnerHTML` without escaping.

```ts
function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]!));
}
// apply escapeHtml() to `text` BEFORE highlightText()/regex pass
```

### CRIT-2: API routes have no authentication or session binding
**Files:** `packages/web-app/src/app/api/rooms/[slug]/{start,exec,hint}/route.ts`
**Risk:** HIGH (as soon as more than one user connects)
- `startRoom()` uses a hardcoded `userId = "web-user"` (`src/lib/engine.ts:62`).
- `exec` accepts any `sessionId` from the client and executes against it — **any user can drive another user's session** if they learn/guess an id.
- No auth middleware, no rate limiting, no ownership check.

**Fix (pre-MVP):**
- Add a real auth layer (NextAuth or a signed token) and bind `sessionId → userId`.
- Verify `engine.getSession(sessionId).getUserId() === currentUser` before exec.
- Add rate limiting per user on `/exec` (see §8).

### CRIT-3: Password hashing uses static salt + SHA-256
**File:** `packages/simulation-engine/src/auth/AuthManager.ts:134-145`
**Risk:** HIGH for production (users' real passwords)
`hashPassword` is `SHA-256(password + "_salt")` — no per-user salt, no slow KDF (scrypt/bcrypt/argon2). Trivially rainbow-table-able. `verifyPassword` recomputes and string-compares (no timing-safe comparison).

**Fix:** use `crypto.scrypt` with a random per-user salt, `timingSafeEqual`, and store `salt:hash`. This is an in-memory/demo module today; document it as non-production, or swap the backend.

---

## 3. High Findings (Should Fix)

### HIGH-1: `getState()` deep-clone per call, called twice per command
**Files:** `StateManager.ts:29-31`, `SimulationSession.ts:103-104`
`executeCommand()` calls `this.stateManager.getState()` twice just to bump `commandsRun` and `lastActivityAt`, each a full `JSON.parse(JSON.stringify())`. At scale this is wasted allocation on every command. Add a `StateManager.touch()` / mutate-on-internal-state method.

### HIGH-2: `Machine.clone()` shares the webApp instance across students
**File:** `Machine.ts:234-236`
`clone()` passes `this.webApp` (the same `VirtualWebApp`) into the new Machine. The web app holds a `sessions: Map` — **two students starting the same room share login session state** if the web app is attached before cloning. (In the current path `RoomEngine.startRoom` clones first, then attaches a fresh web app, so the shared-instance case doesn't trigger today — but it's a latent isolation hole if the order changes.) Guard: never pass a shared web app into `clone()`; re-attach fresh per session.

### HIGH-3: `RoomEngine` stores definitions by reference; mutability leaks
**File:** `RoomEngine.ts:102-104, 142-144`
`loadRoom` stores the caller's `definition` object directly, and `startRoom` registers `definition.machine` into the engine via `registerMachine` which **does** deep-clone. But `getRoom()`/`listRooms()` return the live reference — a caller mutating the returned object changes future rooms. Minor today, but a foot-gun for the room SDK and editor tooling.

### HIGH-4: Error messages leak internal details
- `VirtualWebApp.handleRequest` 500 path returns `err.message` (`VirtualWebApp.ts:110`).
- `VirtualDatabase.executeQuery` returns raw `error: \`Unknown table...\`` / `Unsupported query` (`VirtualDatabase.ts:126`).
For an educational platform this is mostly fine (students see realistic errors), but the 500 page should not leak stack/internal paths. Consider a sanitized generic message for unexpected exceptions.

### HIGH-5: HTTP client ignores `maxRedirects`/`timeout` config
**File:** `browser-simulator/src/httpClient.ts:14-19, 71-75`
The config defaults are declared (`followRedirects`, `maxRedirects`, `timeout`) but `request()` doesn't follow redirects or enforce timeouts. Either implement redirect following (302 → re-request with Location) or remove the misleading config. Redirects matter for realistic login flows (`successRedirect`).

---

## 4. Medium Findings (Fix When Convenient)

- **MED-1:** `SimulationEngine.createSession()` generates session IDs from a counter + `Date.now()` — guessable. Use `crypto.randomUUID()` (already used in AuthManager).
- **MED-2:** `RoomEngine.setupWebApp` is `private` and web app re-attachment is not exposed — blocks the clean restore API (see persistence report). Make `attachWebApp()` public.
- **MED-3:** `VirtualUsers.getState()` strips passwords, but `getAllCloned()` keeps them — two methods with subtly different semantics. Document the contract explicitly (comment exists, but easy to misuse).
- **MED-4:** `StateManager` "event sourcing" is a log of strings, not replayable commands — the name over-promises. `history` is append-only and never replayed. Either implement true replay or rename to "command log".
- **MED-5:** `Machine.getState()` recomputes `exploitedVulns` via prerequisites each call — fine now, but if vuln state becomes mutable (e.g. patched), the cache and machine can diverge.
- **MED-6:** `AuthManager.hashIterations` config field is dead — SHA-256 has no iteration count. Remove or implement.
- **MED-7:** Web-app `engine.ts` uses `(engine as any).pluginRegistry.register(...)` — the public API is `registerPlugin(plugin)` (async). Use it; the `any` casts hide a real async gap (tool registration timing).
- **MED-8:** `/rooms` page filter buttons (`All / Web / Linux / Network`) are non-functional (no state wired) — cosmetic dead UI.
- **MED-9:** `browser-simulator` `request()` builds `path` from `url.pathname + url.search` but the engine's `HttpRequest.path` expects no query string (query is separate) — verify query params reach `VirtualWebApp` handlers.

---

## 5. Low Findings / Style

- **LOW-1:** Pervasive `as any` casts in `packages/simulation-engine/tests/` and web-app glue. Improve type definitions (`SessionId`/`UserId`/`MachineId` are branded strings — use them properly instead of casting).
- **LOW-2:** `rooms/web` uses both `room.json` (legacy) and SDK YAML formats. Pick one canonical format for new rooms; keep the loader dual-path for back-compat.
- **LOW-3:** Duplicated `interface RoomTask`-like shapes between `RoomEngine.ts` and `room-sdk/types.ts`. Consider unifying types.
- **LOW-4:** `Terminal.tsx` is 678 lines — extract the ANSI parser and highlighting into a utility module with tests.
- **LOW-5:** No CI config (`.github/workflows`). Add one: `turbo run test:all` + `typecheck:all` on push/PR.
- **LOW-6:** No structured logging. The `EventBus` is the natural extension point — add a `logger` plugin.

---

## 6. What's Actually Good (Keep)

- **Isolation is real.** Sessions deep-clone machines; 5/100-user isolation verified by tests (`Persistence-Recovery-Audit.test.ts`).
- **Idempotent scoring.** `captureFlag()` → `null` once captured; `completeObjective()` → `false` once done. Prevents double-score on restore/retry.
- **Machine-as-truth.** Grading reads machine flags/objectives, not the derived discovery cache. Correct.
- **Serialization is complete.** `toDefinition()` round-trips everything needed for persistence.
- **Realistic SQLi simulation.** The `VirtualDatabase` mini-parser handles OR-based, UNION, error-based, SLEEP, and subquery injection convincingly.
- **Modular packages.** Engine / web / browser / tools / vulns cleanly separated with small public APIs.
- **Test coverage.** 135 engine tests including an end-to-end student journey and a persistence/recovery audit.

---

## 7. Priority Fix Order

1. CRIT-1: Escape terminal output before highlighting (**XSS**).
2. CRIT-2: Auth + session ownership on API routes.
3. CRIT-3: scrypt + per-user salt in AuthManager (or mark demo-only).
4. HIGH-2: Never share webApp across cloned machines.
5. HIGH-1: `StateManager.touch()` to kill double deep-clone.
6. HIGH-5: Implement redirects in browser-simulator.
7. MED-1: UUID session ids; MED-7: use `registerPlugin`.
8. LOW-5: CI pipeline.

---

## 8. Recommended Hardening (Post-MVP)

- **Rate limiting** on `/exec` (per-user token bucket).
- **CSRF protection** on API routes once cookies/auth land.
- **CSP headers** in the Next.js app.
- **Persist secrets** (session secret, DB creds) via env vars, not hardcoded `'cyber-arena-secret'` (`RoomEngine.ts:334`).
- **Content review process** for rooms — rooms are executable content; a malicious room is the platform's own XSS/DoS vector (see CRIT-1).
- **Locked-down room execution**: cap command output size, regex complexity (ReDoS via task patterns), and database row counts to keep simulation bounded.

---

## 9. Audit Methodology & Evidence

- Manual source review of engine, web-app, browser-simulator, and SDK entry points.
- Test suites run and passing: `SimulationEngine`, `VirtualFileSystem`, `EventBus`, `Phase2-Integration`, `E2E-Student-Journey`, `LearningPath-Rooms`, `Persistence-Recovery-Audit` (135 tests total in the engine).
- Persistence performance measured at 10/50/100 concurrent sessions (see `PERSISTENCE_AUDIT_REPORT.md`).
- `rg` scan for `TODO/FIXME/@ts-ignore/as any` to surface debt markers.

This audit will be re-run as part of Phase 3 release prep; findings are tracked for resolution before the MVP cut.
