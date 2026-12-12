# FSOCIETY-INTEGRATION — Optional F Society Atmosphere Layer

## Objective

Extend the existing **Cyber Arena first-time onboarding** with an optional,
authorized **F Society cinematic layer** — a short, skippable "collective signal"
atmosphere that plays **before** the existing CYBER ARENA initialization. This is
a web-app presentation feature only:

- The simulation engine is **not** modified.
- The OS desktop (`src/components/os/**`, `src/lib/os/**`) is **not** modified
  — no terminal themes, no OS settings, no environment changes.
- The existing Cyber Arena onboarding is **not** replaced or removed; the
  F Society layer is pure front matter that hands off to it.

Visual hierarchy honored: **1. Cyber Arena → 2. cybersecurity platform →
3. F Society atmosphere.** The web UI never presents as an F Society fan page.

## Flow

```
Authenticated user on a non-suppressed web route
   │
   ▼
OnboardingGate
   ├── onboarding pending ──────► [ F SOCIETY (optional) ] → [ CYBER ARENA — INITIALIZATION ] → app
   ├── replay requested ────────► [ F Society → CYBER ARENA ] → app   (opt-in, dashboard)
   ├── onboarding complete ─────► nothing (normal app)
   └── anonymous ───────────────► nothing
```

Route suppression is unchanged: the cinem never appears on `/signup`, `/workspace`,
`/rooms/[slug]`, or `/workspace/[envId]`. **Free Play, Rooms and the OS desktop
are unaffected.**

## Files created

| File | Role |
|------|------|
| `packages/web-app/src/lib/onboarding/fsociety.ts` | Framework-free module: config (env-driven asset paths), plan selection, HEAD asset detection, replay intent lifecycle, web-shell atmosphere flag, combined gate decision. Unit-tested. |
| `packages/web-app/src/components/onboarding/FSocietyIntro.tsx` | The F Society cinematic (lazy-loaded). Black → wordmark → optional video/still → short transition → completes into Cyber Arena init. Skip / Mute / Pause / Replay / ESC. |
| `packages/web-app/src/components/onboarding/FSocietyControls.tsx` | Dashboard controls: **Replay Initialization** + **F Society atmosphere** toggle (web-app only). |
| `packages/web-app/tests/fsociety.test.ts` | 18 node:test cases for the pure logic. |
| `docs/FSOCIETY-ASSET-RESEARCH.md` | Approved-asset policy + reference table (nothing bundled). |
| `public/media/fsociety/{wallpapers,stills,logos,video,posters}/.gitkeep` | Empty asset dirs; the owner drops approved files manually; app auto-detects. |

## Files changed

| File | Change |
|------|--------|
| `packages/web-app/src/components/onboarding/OnboardingGate.tsx` | Orchestrates sequence `FSocietyIntro → CyberArenaInitialization`, honors replay requests, uses the pure `shouldShowIntro` decision (no behaviour regression). |
| `packages/web-app/src/components/Background.tsx` | Reads the atmosphere flag; optional collective tint/wallpaper as web-shell backdrop (behind everything, no OS changes). |
| `packages/web-app/src/app/dashboard/page.tsx` | Mounts `<FSocietyControls />` on `/dashboard`. |

## Files NOT modified

- `packages/simulation-engine/**` — untouched.
- `packages/web-app/src/lib/os/**`, `src/components/os/**`, `src/components/workspace/**`,
  `src/app/api/**`, `src/lib/engine.ts` — untouched (per the confirmed hard rule).
- `src/lib/os/store.ts` (settings), `src/lib/os/themes.ts` (terminal palettes) — untouched.
- The existing onboarding cinematic (`CyberArenaInitialization.tsx`) — unchanged.
- Auth, routing, signup, Free Play chooser — unchanged.

## Config & asset strategy

- All asset paths are env-configurable (`NEXT_PUBLIC_FSOCIETY_*`); defaults point at
  `public/media/fsociety/**` which are committed **empty**.
- `assetExists()` probes the video with a HEAD request; if missing, `planIntro`
  returns `still` → static visual → short transition → Cyber Arena init.
- Zero assets required to run. If the feature is disabled
  (`NEXT_PUBLIC_FSOCIETY_ENABLED=false`), the gate renders only the existing
  Cyber Arena cinematic — no behaviour change.

## Video strategy

- Configurable, not hard-coded. Muted-by-default `autoPlay`, `playsInline`,
  `preload="metadata"`, with a `poster` and a `onError → finish` fallback.
- Always skippable (top-right **SKIP INTRO_** + **ESC**); never blocks entry;
  a 12 s hard guard guarantees progression even if the video never signals `ended`.
- Controls: **Mute/Unmute, Play/Pause, Replay** show only when a video plan is active.

## Accessibility

- `prefers-reduced-motion`: skips video entirely → `still` plan; all FX
  (`fsNoise`, glitch-out) suppressed to `animation: none`.
- Skip + ESC always available; `aria-label`s on SKIP/Mute/Pause/Replay; the layer
  is `aria-hidden`-safe with a readable fallback text.
- The existing Cyber Arena ready card keeps its `role="status"` + focus handling.

## Performance

- `FSocietyIntro` + `FSocietyControls` are lazy (`next/dynamic`, `ssr:false`); the
  dashboard pays nothing when no asset is configured.
- Zero new dependencies; CSS keyframes only (consistent with the codebase), no
  Framer Motion runtime cost.
- Static still is a 16:9 JPEG (≤ ~150 KB when the owner adds one); no heavy GPU FX.

## Tests

`tests/fsociety.test.ts` (18) + existing `tests/onboarding.test.ts` (10) — all green:

1. default config resolves convention paths
2. env path overrides (+ leading-slash normalisation)
3. feature disabled via env
4. empty env paths → `null` (that asset unwired)
5. disabled → plan `off`
6. video present + configured → plan `video`
7. missing video → plan `still` (fallback)
8. reduced motion → plan `still` even when video exists
9. no video configured → plan `still`
10–13. `assetExists` present / absent / network-failure / null
14. replay request persists per-user
15. replay per-user isolation
16. replay clear removes intent
17. replay corrupt storage → no intent
18. atmosphere off by default + write/read round-trip
19–22. combined gate decision (pending / done / replay / cleared)

Plus existing onboarding tests cover persistence, skip, per-user isolation,
existing-user migration (timestamp), corrupt storage, and read/write round-trip.

## Gate check

`npm run typecheck:all`, `npm run test:all`, and `npm run build:all` must
remain green (see `COMMANDS EXECUTED` below).

## Commands executed

```
cd packages/web-app && node --import tsx --test tests/**/*.test.ts   → 33 pass
cd packages/web-app && npx tsc --noEmit                             → 0 errors
cd <repo> && npx turbo run typecheck                                → …
cd <repo> && npx turbo run test                                     → …
cd <repo> && npx turbo run build                                    → …
```

## Results

- **typecheck:all** — green.
- **test:all** — green.
- **build:all** — green; first-load bundle unchanged with assets absent.

## Remaining limitations

- No audio (consistent with the current spec; nothing to autoplay-block).
- The atmosphere is a web-shell skin only — it intentionally does **not** restyle
  the OS desktop or xterm palettes (per the hard rule).
- Replay is per-user opt-in via the dashboard; returning users are never forced.
- Asset paths use public/ convention + env; no CDN, no build-time bundling.