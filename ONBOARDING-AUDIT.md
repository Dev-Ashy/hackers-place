# ONBOARDING-AUDIT — Cyber Arena First-Time Initialization

Objective: build a premium first-time onboarding/cinematic experience that belongs to
**Cyber Arena** (not to any simulated OS), layered strictly above the web application.
The simulation engine must not be touched.

This audit was performed against the **actual source** of
`packages/web-app` (Next.js 15 App Router, React 19, Zustand, Turborepo). No files were
modified during the audit.

---

## 1. Current routing flow

App Router tree under `packages/web-app/src/app`:

| Route | Type | Component | Notes |
|-------|------|-----------|-------|
| `/` | static (`page.tsx`) | marketing homepage | CTAs: `GET STARTED FREE` → `/signup`, `BROWSE ROOMS` → `/rooms` |
| `/signup` | static | signup wizard | 4 steps: welcome → email (Gmail-only) → password → machine clone |
| `/dashboard` | static | command-center dashboard | user stats, current path, learning paths |
| `/rooms` | static (**server component**) | lists room metadata from `../../rooms/web/*/metadata.yaml` | page is a server component |
| `/rooms/[slug]` | dynamic | **`OsDesktop`** fullscreen simulated OS | Nav hidden here |
| `/workspace` | static | `WorkspaceLauncher` | free-play machine chooser (6 machines) |
| `/workspace/[envId]` | dynamic | **`OsDesktop`** (demo, `slug="demo"`) | fullscreen simulated OS; Nav hidden here |
| `/profile` | static | profile page | requires auth |

**Fullscreen simulation overlay domains:** `/rooms/[slug]` and `/workspace/[envId]`.
The web nav (`Nav.tsx`) intentionally returns `null` on these.

There is **no** `/login` route, no `middleware.ts`, no auth-gated layouts — auth is a
client-side-only convention.

---

## 2. Authentication flow

*`src/lib/auth.tsx`* — `AuthProvider` wraps the whole app from `layout.tsx`.

- Storage: single localStorage key `cyber-arena:user` containing **one serialized `User`**.
- `User` shape: `{ email, password, displayName, machineId, xp, completedRooms, joinedAt }`.
- No server auth. No OAuth in `auth.tsx` (the Google button in signup is purely a visual;
  sign-in accepts any `*@gmail.com`).
- `signUp(email, password)` → computes `displayName` from email localpart, persists, returns `User`.
- `selectMachine(id)` persists `machineId`.
- `completeRoom(roomId, points)` awards XP and appends to `completedRooms`.
- `signOut()` removes the key and nulls the user.
- `level` computed from `computeLevel(completedRooms)`.
- On mount, reads localStorage in `useEffect` (so `user` is `null` during first render — hydration-safe).

Because there is only **one** user slot in storage, "login as another user" is achieved by
`signOut` → `signUp` with a different email. Any onboarding state keyed independently of user
identity would leak across users unless keyed by `user.email`.

---

## 3. Existing loading and boot experiences

There is **no page-level loading screen** and **no web navigation loading UI** in the app
(no `loading.tsx`, no splash). The only loading-like experiences are:

1. **`OsDesktop.tsx`** orchestration: `phase = boot → lock → desktop`.
   The `BootScreen` (per-environment) renders OS boot logos/log lines/progress bar for the
   *simulated machine*. This is an **OS boot screen**, the exact thing the new onboarding must NOT imitate/duplicate.
2. **`Background.tsx`** (global, `zIndex: 0`): ambient CRT grid + scanline overlay behind all content.
3. **`RoomsBrowser`** is a client list; no spinner states observed.
4. Zustand `session` store (`useSession`) tracks `booting/booted/connected`.

**Conclusion:** the web layer has a clean "no boot" child-surface. The onboarding cinetic then can be
a **one-time overlay** the web layer draws before/above the normal app, without colliding with the OS boot screens.

---

## 4. Existing state stores

Client state is split between:

| Store | Mechanism | Persisted key | Purpose |
|-------|-----------|---------------|---------|
| `AuthProvider` | React Context (`useAuth`) | `cyber-arena:user` | the single user |
| `ThemeProvider` | React Context (`useTheme`) | `cyber-arena:theme` | `dark`/`light` |
| `useSettings` (Zustand) | `persist` middleware | `cyber-arena:os-settings` | OS desktop prefs |
| `useSession` (Zustand) | in-memory | — | simulation session boot state |
| `useWindowManager`/`useFsStore`/etc. | in-memory Zustand | — | OS internals |
| `loadJSON/saveJSON` (`lib/os/storage.ts`) | helper | — | safe window-localStorage access |

Established persistence idioms:
- localStorage keys are namespaced with the `cyber-arena:` prefix.
- Zustand `persist` middleware for OS settings only.
- Auth/theme use a hand-rolled Context + useEffect/handle.

**Existing onboarding state:** none exists — no `onboarding` key, no flag, nothing.

---

## 5. Existing theme system

`lib/theme.tsx` exposes `{ theme, toggleTheme }`; sets `data-theme` on `<html>`, CSS custom
properties in `globals.css` switch between `:root` (dark) and `[data-theme="light"]`.

Design tokens (dark, from `globals.css`):
- `--primary: #74e930` (terminal green), `--secondary: #00d9ff` (cyan), `--error: #ffb4ab`, `--warning: #f5d90a`, `--accent-purple: #a78bfa`.
- Surfaces: `--surface-dim: #111318`, `--surface-container-*` dark greys.
- Mono font: `--font-mono: "JetBrains Mono", …`; body `--font-body: "Inter", …`.
- Radius: `--radius-{sm,md,lg,xl,full}`; spacing `--gutter`, `--panel-gap`.
- Utility classes: `.glass-panel`, `.bg-grid-pattern`, `.scanline-overlay`, `.mono`, `.mono-caps`, `.glow-text`, `.glow-cyan`, `.corner-accent`, `.status-ring`, `.pulse-dot`.

The onboarding cinematic should reuse these tokens — do NOT invent a parallel design system.

---

## 6. Existing animation system

- **framer-motion v13 is installed** (`packages/web-app/package.json`) but at audit time only
  referenced (as a string) inside `SettingsApp.tsx`; it is **not established** in the codebase
  (no `motion.*` components used). Introducing it for onboarding would be a new burden and
  bundle cost.
- Existing animation is **CSS keyframes** in `globals.css`: `scan`, `pulse-ring`, `cyberPulse`,
  `fadeUp`, `blink`, `osBootLine`, plus per-component inline `<style>` blocks (e.g. `BootScreen`).
- `useSettings` carries `animations` and `reduceMotion` flags used by the OS desktop.

**Decision for implementation:** favour **CSS keyframes** (consistent with the codebase, zero
new deps, robust for `prefers-reduced-motion`) and the existing token system. Framer Motion can
remain a dependency but should not be required for this feature.

---

## 7. Best insertion point

Requirements conflict analysis (from the brief):
- New user → onboarding, returning user → normal app.
- First-time detection must be **per authenticated user identity**.
- Free Play (/workspace, /workspace/[envId]) and Rooms (/rooms/[slug]) must keep working.
- Existing users (with a stored `cyber-arena:user`) must get a sane default.

Recommended architecture:

```
Authenticated user (session available, user !== null in AuthProvider)
        │
        ▼
OnboardingGate (client, rendered from RootLayout)
        │
        ├── user not signed in ──────► render nothing (normal anonymous app)
        │
        ├── onboarding complete ─────► render nothing (normal authenticated app)
        │
        └── onboarding pending ──────► CyberArenaInitialization fullscreen cinetic
                                        (absolute, covers viewport, self-contained)
        │
        └─ on finish (ENTER ARENA / EXPLORE FREE PLAY / SKIP) ─► persist completion
             then render `{children}` normally underneath.
```

Insertion point: **a thin client `<OnboardingGate/>` mounted in `RootLayout` inside the
`AuthProvider`**, wrapping/replacing nothing — it RENDERS A full-screen fixed panel in
addition to `{children}`. Because the gate is mounted from the layout, it covers ALL routes
(`/`, `/signup`, `/dashboard`, `/rooms`, `/rooms/[slug]`, `/workspace`, `/workspace/[envId]`,
`/profile`). It must however be **suppressed** on simulator immersive routes
(`/rooms/[slug]`, `/workspace/[envId]`) so the cinem never flashes inside/around the OS boot +
desktop experience.

Guarantees over the spec matrix:
- New user (first signup): no completion flag → gate shows cinematic → mark complete on finish.
- Returning user: flag exists → gate omitted → normal app.
- Refresh during onboarding: flag not yet written; overlay replays from black (recoverable), no crash.
- Multiple tabs: last-write-wins plain localStorage; idempotent boolean; no locking needed; a first-write guard avoids clobber.
- Logout/login as another user: state keyed by `user.email` — no cross-user bleed even though storage is single-slot.
- Existing users upgrading: default = **complete** when the stored `User` predates the onboarding flag (or `onboarding` flag is absent and the user already has progress/servers) — no false interruption.
- Free Play and Rooms keep working because gate suppresses on the immersive `[slug]/[envId]` routes, and Free Play launcher persists.

---

## 8. Files that will require modification

| File | Change |
|------|--------|
| `packages/web-app/src/app/layout.tsx` | mount `<OnboardingGate />` inside `AuthProvider` (one import + one JSX line) |
| `packages/web-app/src/app/globals.css` | add ~1 scoped block of onboarding keyframes/utilities; nothing else |
| `packages/web-app/package.json` | (optional, likely) add no new runtime deps. If new pkg needed, none (all CSS/JSX) |

Files **created** (new):
- `packages/web-app/src/lib/onboarding.ts` — pure logic: per-user flag helpers, gate rule, persistence.
- `packages/web-app/src/components/onboarding/CyberArenaInitialization.tsx` — the cinematic overlay.
- `packages/web-app/src/components/onboarding/OnboardingGate.tsx` — provider-aware client wrapper that decides to render the cinematic.
- `packages/web-app/src/components/onboarding/init.css` (or inline styles + one globals block) — animation/accessibility.
- tests (engine now has suite infrastructure): a small `*.test.ts` in the web-app (or util-level test under shared) if the repo's `test` script supports it — otherwise a pure-logic util test.

---

## Files that should NOT be modified

- `packages/simulation-engine/**` — the engine/FS/network/command/room/vuln/scoring/flag code. Not touched.
- `packages/web-app/src/lib/os/**` — simulated OS store/wm/fs/session/desktop code.
- `packages/web-app/src/components/os/**` — OS desktop/boot/lock/window components.
- `packages/web-app/src/components/workspace/**` — Free Play engine code.
- `packages/web-app/src/app/api/**` — API routes.
- `packages/web-app/src/lib/engine.ts` — server-side simulation glue.
- Room content `rooms/**`.

---

## Risks

1. **Overlay covering simulator routes** — gate must suppress on `/rooms/[slug]`, `/workspace/[envId]`. Covers zIndex must be large enough but can't block those routes' `OsDesktop` (which uses `position: fixed; inset: 0; zIndex: 50`).
2. **Hydration/`position: fixed` on small screens** — use 100% viewport with `inset:0` and `min-height:100vh`-centric layout so small widths don't break (avoid absolute fixed offsets).
3. **User identity vs single-slot storage** — obey `switchKey`/`completeRoom` semantics: keying by `user.email` handles "login as another user" correctly even with the single `cyber-arena:user` slot.
4. **Engine-stability audit flags** — the `enforcePermissions` and machine-demo user passwords from previous milestones must not be affected by any web work. This code does not touch them.
5. **Performance/bundle** — onboarding only mounts when `user` is present and completion missing; CSS-only animation; no image assets; no new deps.
6. **UX: fake-boot feel** — copy/visual is deliberately Cyber Arena "initialization", NOT an OS splash; no logos, no "Starting [OS name]".
7. **a11y** — `prefers-reduced-motion`, keyboard (ESC to skip), `aria` statuses, focus management, and a SKIP control required per spec.

---

## Recommended implementation architecture (summary)

```
layout.tsx
 └─ <AuthProvider>                      (useAuth:user)
      ├─ Nav / Background / <main>      (existing, untouched)
      └─ <OnboardingGate />             (new, client)
           │  uses useAuth().user, usePathname()
           ├─ if !user or complete → null
           ├─ if pathname ∈ modals (rooms/[slug], workspace/[envId], /workspace? no — that's a chooser, fine) → null  [suppressed]
           └─ else → <CyberArenaInitialization onComplete={…}/>
                - stage machine: BLACK → "CYBER ARENA" → "SIMULATION ENVIRONMENT INITIALIZATION"
                - line-by-line [ OK ] progress (truthful platform init, not OS)
                - brand reveal + optional tagline
                - "Welcome to Cyber Arena, <name>" / "Welcome back, <name>"
                - ENTER ARENA → /rooms • EXPLORE FREE PLAY → /workspace
                - SKIP INTRO control; ESC; reduced-motion; status region aria-live
                - onComplete: persist per-user flag via lib/onboarding.ts and unmount
```

The onboarding resolves to real existing destinations:
- `ENTER ARENA` → `/rooms` (exists)
- `EXPLORE FREE PLAY` → `/workspace` (exists)

All routes and behaviors are preserved except the one-time overlay before the first app use.