# Phase 1 — Complete Architectural Analysis
## Cyber Arena × Stitch UI Migration Report

Date: 2026-08-07
Status: ANALYSIS COMPLETE — NO FILES CHANGED

---

## 1. Executive Summary

Two very different codebases must be merged:

1. **Cyber Arena web-app** — a production Next.js 15 (App Router) TypeScript application. UI is built with **plain CSS custom properties + React inline styles**. There is **no Tailwind, no component library, no CSS modules**. Tailwind directives in `globals.css` are **inert** (tailwindcss is not installed). Fonts are declared (`Inter`, `JetBrains Mono`) but **never loaded** (no `next/font`, no Google Fonts link) — they silently fall back to system fonts.

2. **Stitch export** (`stitch_cyber_arena_os/`) — a **pure HTML design export**, not an application. 18 standalone static screens, each `code.html` + `screen.png`, plus a `DESIGN.md` token spec. Built on the Tailwind CDN with a Material-3-inspired token system (lime `#74e930` / cyan `#00d9ff` / error `#ffb4ab`), glassmorphism, a CRT grid/scanline texture, and terminal/military-technical typography (Inter + JetBrains Mono).

There is **no 1:1 file mapping** — the Stitch export has no React components, routing, or logic. The migration strategy is therefore: **extract Stitch tokens + visual patterns into the existing app's styling system, rebuild the existing React components' presentation, and add the new pages the Stitch screens imply** — while leaving every backend concern untouched.

---

## 2. Existing Application Inventory

### 2.1 Pages (Next.js App Router)
| Route | File | Purpose |
|---|---|---|
| `/` | `src/app/page.tsx` | Marketing landing (hero, stats, features) |
| `/signup` | `src/app/signup/page.tsx` | Multi-step signup (welcome → email → password → machine) |
| `/dashboard` | `src/app/dashboard/page.tsx` | Stats, current learning path, path progress |
| `/rooms` | `src/app/rooms/page.tsx` | Server page reading `rooms/web/**/metadata.yaml` → `RoomsBrowser` |
| `/rooms/[slug]` | `src/app/rooms/[slug]/page.tsx` | Server wrapper → `WorkspaceShell` (the whole simulated desktop) |
| `/profile` | `src/app/profile/page.tsx` | User card, template cloning, journey, account |
| API | `src/app/api/rooms/[slug]/{start,exec,filesystem,hint}/route.ts` | Engine bridge (KEEP untouched) |

### 2.2 Layout & Providers
- `src/app/layout.tsx` — single root layout: `<html data-theme="dark">` → `ThemeProvider` → `AuthProvider` → `<Nav/>` → `<main>`.
- Providers: `ThemeProvider` (`lib/theme.tsx`, Context + localStorage `cyber-arena:theme`), `AuthProvider` (`lib/auth.tsx`, Context + localStorage `cyber-arena:user`, includes gamification: XP, completedRooms, machineId, level).
- Workspace has **no provider**; OS stores (`lib/os/*`) are plain hooks instantiated inside `WorkspaceShell`.

### 2.3 Components
| File | Role |
|---|---|
| `components/icons.tsx` | Custom SVG icon set (`IconName` union + `PATHS`), 30 icons |
| `components/Nav.tsx` | Sticky top nav (brand, links, theme toggle, XP/level/avatar) |
| `components/RoomsBrowser.tsx` | Learning-path cards → expandable room list → `/rooms/[slug]` |
| `components/workspace/WorkspaceShell.tsx` | Desktop OS shell: top bar, task panel, taskbar, start menu, windows, toasts, boot overlay, Alt+Tab, notification center, status bar |
| `components/workspace/DesktopWindow.tsx` | Draggable/resizable/min/max/focus window + edge-snap |
| `components/workspace/TerminalApp.tsx` | Terminal UI (tabs, ANSI render, autocomplete, history, copy) |
| `components/workspace/BrowserApp.tsx` | Browser chrome + simulated target page |
| `components/workspace/FilesApp.tsx` | Filesystem tree + file preview |
| `components/workspace/NotesApp.tsx` | Autosaved notes |
| `components/workspace/SettingsApp.tsx` | Appearance (wallpaper/accent/theme), notifications, machine info |
| `components/workspace/SystemMonitorApp.tsx` | Process table + CPU/mem gauges |
| `components/workspace/SoftwareApp.tsx` | Package manager (catalog + install/remove) |
| `components/workspace/TaskPanel.tsx` | Room tasks + hints panel |

### 2.4 State Management
- **React Context**: Theme, Auth (the only global providers).
- **localStorage**: user, theme, notes per room, desktop config (`cyber-arena:desktop`), notifications (`cyber-arena:notifications`).
- **useState/useRef**: window manager state in `WorkspaceShell`, OS process ticker.
- **Server-side**: in-memory session store in `lib/engine.ts` (dev-only; documented swap path for Redis/DB).
- **No Redux/Zustand/Query/React Query.**

### 2.5 Routing
- Next.js App Router. Static pages prerendered; API routes dynamic. `/rooms/[slug]` renders the full desktop.

### 2.6 Design System (existing)
- CSS custom properties in `src/app/globals.css`: `--bg-primary`, `--bg-secondary`, `--bg-card`, `--bg-inset`, `--accent (#22c55e)`, `--accent-{red,blue,yellow,purple,cyan}`, `--text-*`, `--border`, `--shadow`, `--terminal-*`. Dark + light themes via `[data-theme="light"]`.
- Radii: ad-hoc (`8px`, `10px`, `12px`, `14px`, `16px`, `999px`). No radius scale.
- Spacing: ad-hoc px values (`4,6,8,10,12,14,16,20,24,28,32,40...`). No spacing scale.
- Shadows: single `--shadow`. Elevation not tiered.
- **No shared Button/Card/Input components** — every style is inline.
- Fonts: declared in CSS only; **not actually loaded**.

### 2.7 Tailwind Configuration
- **None.** `@tailwind base/components/utilities` in `globals.css` are no-ops. No `tailwind.config.*`, no `postcss.config.*`, no `tailwindcss` dependency in lockfile. (Verified via `require.resolve`.)

### 2.8 Preserved Backend (Phase 2 boundary — NO CHANGES)
- `packages/simulation-engine/` — engine, CommandProcessor, plugins, room-engine, room-sdk, gamification (XP/Achievements/Leaderboard/LearningPath), persistence, progress, flags, auth, tools (nmap/curl).
- `packages/tool-sdk/` — ping, netcat, gobuster, ssh.
- `packages/vulnerability-sdk/` — SQLi/XSS/CSRF/file-upload/SSRF/command-injection detectors.
- `packages/browser-simulator/` — Browser, cookieJar, history, httpClient, renderer, download, storage, networkLog.
- `packages/shared/` — constants/types/utils.
- `rooms/web/*` — 40+ room definitions (content, challenge logic, tasks, hints).
- **12 test suites** in `packages/simulation-engine/tests/`.
- 4 API routes in web-app.

---

## 3. Stitch Export Inventory

Source: `stitch_cyber_arena_os/` (17 screens + DESIGN.md). Static HTML/Tailwind-CDN; **no framework, no JS logic beyond cosmetic canvas/svg effects.**

### 3.1 Screens (→ target mapping)
| Screen | Title | Visual role | Maps to existing |
|---|---|---|---|
| `agent_authentication_login` | Agent Authentication | Glass login card, glow inputs, particles | `/signup` |
| `recruitment_join_the_arena` | Agent Registration | Recruit/register variant | `/signup` |
| `command_center` | Command Center | Sidebar + top bar + mission cards + rank gauge + metrics | `/dashboard` |
| `operator_intel` | Agent Profile | Profile/clearance/intel dashboard | `/profile` |
| `neural_pathways_progress_visualization` | Neural Pathways | Path progress viz | `/dashboard`/`/rooms` |
| `pathways` | Pathways | Path cards grid | `/rooms` |
| `simulation_chambers_room_browser` | Rooms Browser | Room browser | `/rooms` |
| `objective_dossier_room_details` | Room Details | Room/dossier detail | `/rooms/[slug]` (dossier overlay) |
| `simulation_workspace` | Simulation Workspace | Desktop OS | `WorkspaceShell` |
| `simulation_workspace_v2` | Simulation Workspace | Desktop OS v2 (most complete) | `WorkspaceShell` |
| `simulation_lab` / `simulation_lab_v2.0` | Simulation Lab | Lab/terminal windows | `WorkspaceShell` |
| `global_leaderboard_hall_of_shadows` | Global Leaderboard | Rank table | **NEW page** `/leaderboard` |
| `system_boot_initializing...` | Boot Sequence | Boot/terminal boot anim | `WorkspaceShell` boot overlay |
| `cyber_arena_the_simulation_begins` | The Ultimate Hacking OS | OS intro | `WorkspaceShell` boot |
| `shader` | — | FBM/canvas background | Background layer component |

### 3.2 Design Tokens (from DESIGN.md + embedded tailwind.config)
- **Colors**: `surface` tiering `#0c0e13 → #1a1c20 → #1E1F25 → #282a2f → #33353a`; `primary #74e930` (lime), `primary-container #59cc02`; `secondary #00d9ff` (cyan) / `#aeecff`; `error #ffb4ab`, `error-container #93000a`; `warning #F5D90A`; `glass-bg rgba(18,22,29,.4)`, `glass-active rgba(18,22,29,.75)`; `grid-line rgba(255,255,255,.03)`; `scanline rgba(0,0,0,.1)`.
- **Typography**: Inter (headlines/body) + JetBrains Mono (labels/data). Sizes: display 48–64px, headline-lg 32px, mobile 24px, body 16px, code 14px, label-caps 12px `0.1em` tracked uppercase.
- **Radii**: DEFAULT .125rem, lg .25rem, xl .5rem, full 9999px.
- **Spacing**: unit 4px, gutter 24px, panel-gap 16px, margin-safe 32px, top-bar 64px, bottom-bar 32px.
- **Elevation**: 4 tiers — bg (solid + grid) / inactive panel (glass 40% + blur 24px + 8% border) / active window (glass 75% + blur 30px + accent border + heavy shadow) / overlay (scanline).
- **Icons**: Material Symbols Outlined, 20px standard, 28–36px desktop.
- **Animations**: `scan` (scanline), `pulse-ring`, `progress` (circular gauge), `animate-ping`, FBM canvas shader, data-particle canvas.

### 3.3 Reusable Patterns (to be extracted as components)
`glass-panel`, `grid-bg`, `data-card-{lime,cyan}` (top-accent border cards), corner accents, `glow-input`, `terminal-input`, status lights (pulse), circular gauge (SVG), mission/progress cards, sidebar nav w/ active `border-r-2` + `scale-95`, top bar with search + trailing icon actions, `scan-line` overlay.

---

## 4. Gap Analysis

| Concern | Cyber Arena today | Stitch provides | Action |
|---|---|---|---|
| Color system | ad-hoc vars, green `#22c55e` | M3 lime/cyan token set | Replace `globals.css` tokens |
| Typography | declared, unloaded | Inter + JetBrains Mono spec | Load fonts via `next/font`; add token classes |
| Radius/spacing | ad-hoc px | 4px-unit scale | Add CSS variables/utilities |
| Elevation | 1 shadow | 4-tier glass system | Replace component shadows |
| Backgrounds | flat gradients | grid + scanline + glass | New `Background` layer component |
| Buttons/cards/inputs | inline styles everywhere | glass + outline patterns | New `components/ui/*` primitives |
| Icons | custom SVG (30) | Material Symbols | Decision required (see §7) |
| Motion | a few keyframes | scan/pulse/progress suite | Extend globals.css keyframes |
| Boot/login | simple overlay / plain form | cinematic boot + auth | Rebuild signup + boot overlay |
| New pages | none | Leaderboard, Pathways, Dossier | Add 1–2 new routes |

---

## 5. Migration Map — every file

Legend: **KEEP** (no change) · **REPLACE** (presentation only) · **MERGE** (combine sources) · **DELETE** · **RENAME** · **NEW**

### 5.1 Preserved (backend — Phase 2, NOT touched)
`packages/simulation-engine/*`, `packages/tool-sdk/*`, `packages/vulnerability-sdk/*`, `packages/browser-simulator/*`, `packages/shared/*`, `rooms/web/*`, all `tests/*`, `packages/web-app/src/app/api/rooms/**/*` — all **KEEP** (zero changes).

### 5.2 web-app — pages
| File | Verdict | Notes |
|---|---|---|
| `src/app/layout.tsx` | **MERGE** | Keep provider tree; add `next/font` (Inter + JetBrains Mono), global `Background`/scanline layer, keep `<Nav/>` |
| `src/app/globals.css` | **REPLACE** | Rewrite tokens to Stitch set (lime/cyan/surface tiers); keep `data-theme="light"` mapping; extend keyframes; keep `.mono/.terminal-font` |
| `src/app/page.tsx` | **REPLACE** | Same content/data; glass cards, grid bg, headline-display hero |
| `src/app/signup/page.tsx` | **REPLACE** | Rebuild as Agent Authentication (Stitch login card + particles + glow inputs) |
| `src/app/dashboard/page.tsx` | **REPLACE** | Rebuild as Command Center (rank gauge, metric cards, mission cards) |
| `src/app/rooms/page.tsx` | **KEEP** | Server logic untouched |
| `src/app/rooms/[slug]/page.tsx` | **KEEP** | Server wrapper untouched |
| `src/app/profile/page.tsx` | **REPLACE** | Rebuild as Operator Intel (clearance gauge, intel cards) |
| `src/app/leaderboard/page.tsx` | **NEW** | From `global_leaderboard_hall_of_shadows` (client-side, reads auth/local data) |
| `src/app/pathways/page.tsx` | **NEW** *(optional, later)* | From `neural_pathways_progress_visualization` |

### 5.3 web-app — components
| File | Verdict | Notes |
|---|---|---|
| `src/components/icons.tsx` | **KEEP** (or extend) | Stable API used everywhere; decision in §7 |
| `src/components/Nav.tsx` | **REPLACE** | Stitch top-bar / sidebar styling; keep all handlers |
| `src/components/RoomsBrowser.tsx` | **REPLACE** | Glass panels, data-cards, capsule labels; keep data + logic |
| `src/components/workspace/WorkspaceShell.tsx` | **REPLACE** (presentation) | Adopt glass/scanline/grid, Stitch top bar + status bar + start menu; keep ALL state/handlers |
| `src/components/workspace/DesktopWindow.tsx` | **REPLACE** | 40px title bar, accent top border, glass-active elevation; keep drag/resize/snap logic |
| `src/components/workspace/TerminalApp.tsx` | **MERGE** | Keep engine wiring + existing features; restyle to `surface-container-lowest`, custom scrollbar, accent cursor |
| `src/components/workspace/BrowserApp.tsx` | **REPLACE** | Modern chrome; keep navigation logic |
| `src/components/workspace/FilesApp.tsx` | **REPLACE** | Premium explorer (breadcrumbs, icons); keep tree logic + API |
| `src/components/workspace/NotesApp.tsx` | **REPLACE** | Keep autosave; restyle |
| `src/components/workspace/SettingsApp.tsx` | **REPLACE** | Keep all settings actions; restyle with tokens |
| `src/components/workspace/SystemMonitorApp.tsx` | **REPLACE** | Keep data; restyle tables/gauges |
| `src/components/workspace/SoftwareApp.tsx` | **REPLACE** | Keep logic; restyle |
| `src/components/workspace/TaskPanel.tsx` | **REPLACE** | Glass panel + dossier styling; keep tasks/hints logic |
| `src/components/ui/*` | **NEW** | `Button`, `Card/GlassPanel`, `StatusLight`, `ProgressBar`, `Badge`, `CircularGauge`, `CornerAccent`, `TerminalShell` primitives |
| `src/components/Background.tsx` | **NEW** | Grid + scanline + optional canvas particles/FBM |

### 5.4 web-app — lib
| File | Verdict | Notes |
|---|---|---|
| `src/lib/auth.tsx` | **KEEP** | Untouched (persistence + gamification) |
| `src/lib/engine.ts` | **KEEP** | Untouched (server bridge) |
| `src/lib/paths.ts` | **KEEP** | Untouched |
| `src/lib/templates.ts` | **MERGE** | Data preserved; extend per-distro theme fields for Phase 5 (dock, login, boot type, terminal accent) — additive only |
| `src/lib/theme.tsx` | **KEEP** | Preserve API; may later absorb accent handling |
| `src/lib/os/*` | **KEEP** | Untouched (desktop config, notifications, clipboard, processes, storage) |

### 5.5 web-app — CSS
| File | Verdict | Notes |
|---|---|---|
| `src/app/globals.css` | **REPLACE** | See 5.2 |
| `src/styles/globals.css` | **DELETE** | Dead duplicate — confirmed **never imported** anywhere; `.terminal-surface` class in it is unused |

### 5.6 Stitch assets
`stitch-export/` (currently a zip at repo root) — **RENAME** to `design-references/stitch/` (extracted) for reference; its HTML screens are **consumed as design reference**, not copied 1:1. `screen.png` files kept as reference only. `DESIGN.md` → **RENAME** to `docs/STITCH-DESIGN-SYSTEM.md` (canonical token source).

---

## 6. Phase 5/6/7/8/9 Mapping (workspace upgrade)

- **Phase 5 (per-distro desktop)**: extend `templates.ts` with per-distro `theme` (`login`, `boot`, `dock`, `launcher`, `terminal`, `icons`, `accent`, `wallpaper`). Kali/Ubuntu/Parrot/Debian already exist as templates with color+wallpaper — add the remaining presentation fields. Workspace already reads `machine.*`; theme object consumed by `WorkspaceShell`/`TerminalApp`.
- **Phase 6 (window system)**: `DesktopWindow` already supports drag/resize/min/max/focus/z/snap; add tabs + animated min/max/restore transitions.
- **Phase 7 (terminal)**: `TerminalApp` already has tabs, ANSI parse, autocomplete, history, copy. Add xterm.js as an **optional render layer** (or keep custom renderer — decision §7), plus boot/typing/cursor animation polish.
- **Phase 8 (browser)**: `BrowserApp` UI only — tabs already simulated; add bookmarks/downloads/history/cookies/DevTools *presentation* fed by `browser-simulator` data (no logic change).
- **Phase 9 (file explorer)**: `FilesApp` UI only — breadcrumbs, preview, context menu; logic + API preserved.

All Phases **5–10 are presentation-layer only**; nothing in §5.1 changes.

---

## 7. Open Decisions (do not assume — confirm before build)

1. **Icons**: Keep the existing custom SVG `Icon` (30 glyphs, zero deps) **or** adopt Material Symbols (Stitch standard, requires font load + mapping ~70 glyph names)? Recommendation: **KEEP custom SVG + add ~10 new glyphs** (lower risk, no font dependency).
2. **Styling foundation**: **(a)** translate Stitch tokens into the current CSS-var + inline-style system (no new dependency, incremental, lowest risk) **or** **(b)** add Tailwind CSS v4 and rebuild components with utility classes (closer to the raw export, larger rewrite). Recommendation: **(a)** for the workspace, with a thin `ui/*` primitive layer.
3. **New pages**: build `/leaderboard` (+ optionally `/pathways`) now, or after the existing pages are re-skinned? Recommendation: existing pages first, `/leaderboard` as the final polish item.
4. **Scope of this working session**: the full 11-phase plan is a multi-session effort. Recommend execution order: (1) tokens/fonts/background + Nav + public pages → (2) workspace shell/window/terminal/browser/files → (3) per-distro themes + new pages → (4) polish/tests. Confirm whether to proceed end-to-end or pause for review after each migration step.

---

## 8. Verification & Safety (Phase 11)

- Tests are engine-side (`packages/simulation-engine/tests`) — run `npx vitest run` (or repo test script) after each migration step; none of these files are touched by Phase 3.
- Type safety: `tsc --noEmit` in `web-app`.
- Build: `npm run build` in `web-app` (known-good baseline established this session: ✅ compiled).
- The only file recommended for **DELETE** (`styles/globals.css`) is verified dead code; deletion is reversible via git.
