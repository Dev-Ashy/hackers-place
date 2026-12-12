# ONBOARDING-IMPLEMENTATION — Cyber Arena First-Time Initialization

## Objective

A premium, first-time **Cyber Arena** onboarding cinematic ("CYBER ARENA — INITIALIZATION")
layered **above** the existing web application. It presents the *platform's* identity — not a
boot screen for any simulated OS. The simulation engine was **not** modified.

Flow delivered:

```
Authenticated user
   │
   ▼
OnboardingGate (client, mounted in RootLayout)
   ├── anonymous ─────────────► nothing
   ├── onboarding complete ───► nothing (normal app)
   └── pending + web route ───► [ CYBER ARENA — INITIALIZATION ]
                                   └─ ENTER ARENA (/rooms) | EXPLORE FREE PLAY (/workspace)
```

The cinem never appears on immersive machine routes (`/rooms/[slug]`, `/workspace/[envId]`)
or the free-play chooser (`/workspace`) — so Free Play, Rooms and the OS boot/desktop
experience are untouched and never interrupted.

---

## Files created

| File | Role |
|------|------|
| `packages/web-app/src/lib/onboarding.ts` | Framework-free onboarding state: per-user completion flags, versioning, existing-user migration. Unit-tested. |
| `packages/web-app/src/components/onboarding/CyberArenaInitialization.tsx` | The cinematic overlay (lazy-loaded via `next/dynamic`). |
| `packages/web-app/src/components/onboarding/OnboardingGate.tsx` | Client gate deciding per-user whether to mount the cinem. |
| `packages/web-app/tests/onboarding.test.ts` | 10 node:test tests for the state logic. |

## Files changed

| File | Change |
|------|--------|
| `packages/web-app/src/app/layout.tsx` | Mount `<OnboardingGate />` inside `AuthProvider` (2 lines). |
| `packages/web-app/package.json` | Add `test` and `typecheck` scripts (previously absent). |

## Files NOT modified

- `packages/simulation-engine/**` — untouched.
- `packages/web-app/src/lib/os/**`, `src/components/os/**`, `src/components/workspace/**`,
  `src/app/api/**`, `src/lib/engine.ts` — untouched.
- Room content `rooms/**` — untouched.
- Auth, routing, theme, stores — untouched.

---

## Routing integration

- No new routes. The gate renders a `position: fixed; inset: 0; zIndex: 2000` overlay *in
  addition to* `{children}` on the existing route tree.
- Suppressed paths: `/signup`, `/workspace`, and any `/rooms/[slug]` / `/workspace/[envId]`.
- On finish the cinem navigates to **existing** destinations only: `/rooms`, `/workspace`.

## State persistence

- New localStorage key `cyber-arena:onboarding` (namespaced per project convention).
- Shape: `{ [email]: { complete: true, at, version } }` — keyed by normalized email so
  logout/login as a different user never leaks state.
- `ONBOARDING_VERSION = 1`; `readState`/`writeState` are guarded against SSR and corrupt JSON.
- **Migration:** users whose `joinedAt` predates `FEATURE_RELEASED_AT` (2026-08-08) are
  treated as already onboarded — existing users are never force-routed through the cinem.
- Multiple tabs: last-write-wins, idempotent, no locking required.

## Animation architecture

- Pure **CSS keyframes** (consistent with the codebase) — no new dependencies, no Framer
  Motion runtime cost, robust under `prefers-reduced-motion`.
- Stages: brand reveal → "SIMULATION ENVIRONMENT INITIALIZATION" → line-by-line `[ OK ]`
  list → ready card → identity card. Ambient grid, scanlines and a subtle scan-sweep give a
  cyber mood with **no OS logos** and technically truthful copy (e.g. "Loading Cyber Arena
  core", "Loading room database" — never "Starting Windows/Ubuntu/…").
- The overlay itself is code-split: bundled into its own lazy chunk (`next/dynamic` +
  `ssr:false`), so first-load JS is unaffected (~104 kB shared, same as baseline).

## Accessibility

- `prefers-reduced-motion`: cinem jumps straight to the ready card.
- ESC / on-screen **SKIP INTRO** always available; users are never trapped.
- `aria-label` on the overlay, `role="status"` + `aria-live="polite"` on the ready region,
  focus moved into the card when it appears.
- Content is not animation-dependent; `aria-hidden` decorative backdrop.
- Responsive: `clamp()` sizing, `min(680px, 94vw)` stage, no fixed-height assumptions.

## Performance

- Lazy-loaded cinem; CSS-only animation; no images; no new deps; disappears from the normal
  app once complete (gate renders `null`).

---

## Tests added

`tests/onboarding.test.ts` (10 tests, node:test):

1. new user (no record) shows onboarding
2. returning user (complete record) skips
3. completion persists under the user's key
4. skip persists (skip = complete, never shows again)
5. refresh does not corrupt state (idempotent)
6. different users never share onboarding state
7. existing users predating the feature are migrated (skip)
8. corrupt storage is ignored (treated fresh)
9. null / missing user never triggers
10. read/write round-trip

The web-app also gains a `test` and `typecheck` script so `turbo` now covers it.

## Commands executed

```
cd packages/web-app && node --import tsx --test tests/**/*.test.ts   → 10 pass
cd packages/web-app && npx tsc --noEmit                              → 0 errors
cd <repo> && npx turbo run typecheck                                  → 7 tasks, 7 success
cd <repo> && npx turbo run test                                       → 10 tasks, 10 success
cd <repo> && npx turbo run build                                      → 5 tasks, 5 success
```

## Results

- **typecheck:all** — green (incl. web-app, engine, sdks).
- **test:all** — green (engine + browser-sim + tool-sdk + vuln-sdk + 10 new web-app tests).
- **build:all** — green; web-app static/dynamic routes unchanged; first-load bundle unchanged.

## Remaining limitations

- Persistence is localStorage-based (same as the existing auth model); it does not sync
  across devices — consistent with how `cyber-arena:user` already behaves.
- The cinem is only auto-triggered after a user is signed in on a *web* route; it is
  deliberately suppressed inside simulated workspaces so it can never cover an OS desktop.
- No audio: per the spec, sound is optional atmospheric; none was added (no autoplay risk,
  nothing to mute). A future enhancement could add an opt-in, muted-by-default soundscape.
- Existing users are migrated to "already onboarded" by timestamp; if a deployment wants a
  fresh cinem for all users, bump `FEATURE_RELEASED_AT` (or `ONBOARDING_VERSION`).
