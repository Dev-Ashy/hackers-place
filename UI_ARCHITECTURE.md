# UI_ARCHITECTURE.md — Cyber Arena Frontend Inventory

**Purpose:** An exhaustive, factual inventory of the Cyber Arena frontend (the `packages/web-app` Next.js application) as it exists today. This document is input for generating a brand-new design system in Google Stitch. It does **not** redesign the UI, propose new visuals, or write CSS — it documents every page, every component, every interaction, and the current layout so a designer can rebuild the interface from scratch.

**Scope:** Only what ships in the browser-facing app. Server logic (the simulation engine, tool SDKs, room SDK) is referenced only where the UI depends on it.

**Conventions used below:**
- "None" means the element does not exist anywhere in the app.
- "Partial" means an element exists but is limited or stub-like.
- File references are relative to `packages/web-app/src/`.

---

## 0. Platform Snapshot

| Attribute | Value |
|---|---|
| Framework | Next.js 15.3 (App Router), React 19.1, TypeScript strict |
| Styling | Tailwind (imported) + heavy inline `style` objects + CSS custom properties |
| State | `lib/auth.tsx` (localStorage-backed user), `lib/theme.tsx` (localStorage theme), local `useState` everywhere else |
| Auth | `lib/auth.tsx` — email/password form (Google OAuth branding only), persisted to `localStorage: cyber-arena:user` |
| Desktop | `components/workspace/WorkspaceShell.tsx` — full window-manager-style desktop |
| Backend (UI-facing) | 4 API routes under `/api/rooms/[slug]/`: `start`, `exec`, `hint`, `filesystem` |
| Design tokens | `app/globals.css` — dark default + `[data-theme="light"]` override |
| Icons | `components/icons.tsx` — single inline-SVG `<Icon>` component, 29 names |
| Root layout | `app/layout.tsx` — `<ThemeProvider><AuthProvider><Nav/><main>{children}</main></...>` |

### Route map (all 6 pages)

| Route | Page | File | Classification (§4) |
|---|---|---|---|
| `/` | Landing | `app/page.tsx` | Landing |
| `/signup` | Sign Up + template picker | `app/signup/page.tsx` | Authentication |
| `/rooms` | Rooms Browser (learning paths) | `app/rooms/page.tsx` (server) + `components/RoomsBrowser.tsx` (client) | Learning |
| `/rooms/[slug]` | Room Workspace (desktop) | `app/rooms/[slug]/page.tsx` (server) + `components/workspace/WorkspaceShell.tsx` | Simulation |
| `/dashboard` | Dashboard | `app/dashboard/page.tsx` | Dashboard |
| `/profile` | Profile | `app/profile/page.tsx` | Profile |

---

# PART 1 — PAGE INVENTORY

Each page is documented against the full field set: Purpose, Route, Access, Primary/Secondary Actions, Information, Widgets, Cards, Buttons, Tables, Charts, Dialogs, Popovers, Dropdowns, Keyboard Shortcuts, Context Menus, Notifications, Loading/Empty/Error/Success states, Animations, Current Layout, Weaknesses, Desired Improvements.

---

## 1. Landing — `/`

**Purpose:** Marketing/entry page. Converts visitors into signups and gives instant credibility with platform stats and feature highlights. Hero copy and stats were updated to promote the cloneable-template story.

**Route:** `/` — `app/page.tsx` (client component).

**Who can access it:** Public. Renders identically for guests and signed-in users except the primary CTA changes label/target.

**Primary actions:**
- "Get Started Free" → `/signup` (or `/rooms` if already signed in).
- "Browse Rooms" → `/rooms`.

**Secondary actions:**
- Nav links: Rooms, Dashboard, Profile.
- Theme toggle (sun/moon).
- Sign up button (guest) or XP pill / level badge / avatar / sign-out (signed in) in Nav.

**Information shown:**
- Hero headline "Learn Cybersecurity Through Simulation", sub-line about cloning templates with zero VMs.
- 4-stat band: 50+ Rooms, 4 Learning Paths, 10+ Tools Simulated, 10 Templates.
- 6 feature cards (icon, title, description): Cloneable Machine Templates, Real Tool Behaviour, Guided Learning Paths, Gamified Progress, Realistic Targets, Hints When Stuck.
- Section heading "Why Cyber Arena?" + tagline paragraph.

**Widgets used:** None (no reusable widgets; all inline JSX).

**Cards used:** 4 stat cards; 6 feature cards.

**Buttons:** Two hero CTAs (primary filled `--accent`, secondary outlined). Nav theme toggle button, sign-up CTA.

**Tables:** None.

**Charts:** None.

**Dialogs:** None.

**Popovers:** None.

**Dropdowns:** None.

**Keyboard shortcuts:** None.

**Context menus:** None.

**Notifications:** None.

**Loading states:** None (fully static render).

**Empty states:** None applicable.

**Error states:** None applicable.

**Success states:** None (no mutations here).

**Animations:** None (no keyframes). CSS hover color transitions on links and card border.

**Current layout:**
- Sticky top Nav (64px) above `<main>`.
- Hero section: centered text, gradient background (`bg-secondary → bg-primary`), two CTAs.
- Stats band: 4-col responsive grid (`auto-fit, minmax(180px,1fr)`), cards overlap the hero with negative top margin.
- Features: 3-col responsive grid (`minmax(280px,1fr)`), max-width 1000px.

**Weaknesses:**
- No product screenshot/mockup of the actual workspace — the biggest selling point is only described in copy.
- No social proof (testimonials, logos, GitHub stars).
- No pricing/plan information.
- Feature copy is dense; no scannable imagery.

**Desired improvements:**
- Animated hero showing a booting desktop (animated mock of the workspace).
- Social proof band and concrete "what you'll learn" section.
- CTA above the fold that survives scroll (sticky conversion bar).
- Accessibility: hero is text-on-gradient; verify contrast in light theme.

---

## 2. Sign Up — `/signup`

**Purpose:** Onboarding. Collects email/password, then guides the new user to **clone a machine template** (replaces the old 4-distro picker). This page is the first real product moment.

**Route:** `/signup` — `app/signup/page.tsx` (client component).

**Who can access it:** Public. A signed-in user visiting again is not redirected, but the flow assumes a fresh user (`signUp` overwrites the stored user on submit).

**Primary actions:**
- Step 1 "Sign up with Google" (white button with Google `G` glyph — but functionally starts the email step).
- Step 2: email field → "Continue".
- Step 3: password field → "Sign up".
- Step 4 (machine): click any template card → `selectMachine(id)` → redirect to `/dashboard`.

**Secondary actions:**
- Back arrow (steps 2–3) returns to previous step.
- "You can clone a different template later in your profile." helper note.
- Nav: theme toggle, Rooms/Dashboard/Profile links, sign-up CTA.

**Information shown:**
- App identity header (shield icon in accent tile, "Cyber Arena", "Sign in to start hacking").
- Step 1: explanation of Gmail account benefits.
- Step 2: Gmail validation hint ("Enter a valid Gmail address, e.g. you@gmail.com").
- Step 3: email echo + password requirements ("At least 6 characters").
- Step 4: "Clone a template" header + explanation; grouped lists "Attack machines" and "Vulnerable lab machines"; each card shows name, flavor, up to 5 app icons (+N overflow), chevron.

**Widgets used:** None.

**Cards used:** Template cards (10) — one per `MachineTemplate` in `ATTACK_TEMPLATES` (6) + `LAB_TEMPLATES` (4).

**Buttons:**
- Google button (brand-style, white, black text, Google `G` SVG).
- "Continue" (full-width accent).
- "Sign up" (full-width accent).
- Template cards (full-width list rows, hover border turns template color).
- Back arrow icon-button.

**Tables:** None.

**Charts:** None.

**Dialogs:** None.

**Popovers:** None.

**Dropdowns:** None.

**Keyboard shortcuts:** None.

**Context menus:** None.

**Notifications:** None.

**Loading states:** None (instant client-side transitions).

**Empty states:** None applicable.

**Error states:** Inline field error paragraph (red, below input) for invalid Gmail format and short password.

**Success states:** Step transition implies success; machine selection immediately routes to `/dashboard`.

**Animations:** Template cards `border-color .2s, transform .1s` transition on hover.

**Current layout:** Centered single card (`max-width 460px`, padding 40, radius 16, `--shadow`) with a divider hairline; step content swaps in place. Machine step stacks 10 full-width row-cards in two labeled groups.

**Weaknesses:**
- "Sign up with Google" is a branded button that does not actually use Google OAuth — misleading trust signal (functional flow is email/password).
- Template cards are full-width list rows; the step 4 view can be tall (10 items) and scrolls inside a short page.
- No way to go back from the machine step once chosen (redirect is immediate).
- Signup is localStorage-only: no persistence across devices/browsers.

**Desired improvements:**
- Real OAuth, or rename the button to avoid misleading branding.
- Template cards as a visual grid (preview thumbnails/wallpapers) instead of rows.
- Pre-selected default (Kali) with a clear "Continue" instead of immediate redirect.
- Visual progress indicator across the 4 steps.

---

## 3. Rooms Browser — `/rooms`

**Purpose:** The catalog. Presents 4 learning paths (level-gated) and their rooms, with progress for the signed-in user. Primary navigation surface for choosing a room.

**Route:** `/rooms` — server component `app/rooms/page.tsx` reads `rooms/web/*` (metadata.yaml or room.json) → passes `RoomMeta[]` to client `components/RoomsBrowser.tsx`.

**Who can access it:** Public. Guests see a sign-up banner and can expand paths (no completion tracking); signed-in users see level gating, completion states, and progress.

**Primary actions:**
- Expand/collapse a learning path card ("Start Learning"/"Close").
- Per-room "Start" / "Replay" → `/rooms/[slug]`.
- Sign-up CTA (guest banner).

**Secondary actions:**
- Nav links + theme toggle.
- Path cards that are level-locked render a non-interactive "Locked" chip.

**Information shown:**
- Page header "Rooms" + subtitle "Pick a track and work your way through the levels".
- Level chip card: "Your level" + Level N + "n/40 rooms done" (signed in only).
- Per path: LEVEL badge, icon tile (colored), title, tagline, description, room count + total pts, progress bar, done count.
- Per room (expanded): number/✓ ring, name, difficulty (colored), category (colored), ~minutes, points.

**Widgets used:** None (path/room rows are bespoke inline JSX).

**Cards used:**
- 1 level/stat card (right of header).
- 4 learning-path cards (collapsible, expandable).
- N room row-cards inside an expanded path.

**Buttons:**
- "Start Learning"/"Close" (colored, path accent).
- "Locked" (disabled-looking chip).
- "Start"/"Replay" per room (accent pill vs. outlined accent for replay).
- Path header rows are `role="button"` (Enter/Space toggles) — accessible interactive cards.

**Tables:** None.

**Charts:** None (progress uses thin `<div>` bars).

**Dialogs:** None.

**Popovers:** None.

**Dropdowns:** None.

**Keyboard shortcuts:** Enter/Space toggles path cards.

**Context menus:** None.

**Notifications:** None.

**Loading states:** None client-side (server renders static list; client hydrates).

**Empty states:** If `rooms` were empty the grid renders nothing (no guard). Not exercised in practice.

**Error states:** None (server read errors would 500).

**Success states:** "Completed" chip on fully-done paths; green check on done rooms; replay state.

**Animations:** Progress bar `width .3s`; expand/collapse is conditional render (no height animation).

**Current layout:** Max-width 1080px, header + level card row, guest banner, then stacked path cards (each with a 56px icon tile, content, right-aligned stats+bar, action button), expanded paths inset with `--bg-inset` background.

**Weaknesses:**
- Expand/collapse is instant with no smooth animation.
- Path cards don't indicate how many rooms are locked behind the path itself.
- No difficulty/category filters or search — with 50 rooms this page scales poorly.
- Guest experience hides the value of progress until signup banner.

**Desired improvements:**
- Smooth expand animation; sticky summary of current level.
- Add search/filter by category, difficulty, and OS.
- Show next-unlocked room prominently ("Continue where you left off").
- Mobile: path header wraps awkwardly; consider card compaction.

---

## 4. Room Workspace — `/rooms/[slug]`

**Purpose:** The core product. A full-screen simulated Linux/Windows desktop where the learner runs the room: boots a cloned machine, opens apps as floating windows, executes commands in a real-feeling terminal, and tracks tasks/hints/score in a side panel.

**Route:** `/rooms/[slug]` — server `app/rooms/[slug]/page.tsx` renders client `components/workspace/WorkspaceShell.tsx`.

**Who can access it:** Public. Room start is anonymous (`web-user` default in `lib/engine.ts`); signed-in state only affects branding (template) and completion-toasts text.

**Primary actions:**
- Execute commands in the terminal (Enter).
- Open/close/minimize/maximize/focus app windows (Terminal, Browser, Files, Notes, Settings).
- Complete room tasks via commands (auto-detected server-side).
- Reset simulation (top bar) / Restart Workspace (start menu).
- Collapse/expand the task panel ("Hide tasks"/"Show tasks").
- Fullscreen toggle.

**Secondary actions:**
- Start menu (grouped launcher, locked apps show lock icons).
- Taskbar window buttons (focus/restore/minimize).
- Desktop icons (double-click to open: Home→dashboard, Terminal, Browser, Files, Notes, Settings, Lessons→rooms).
- Top-bar theme toggle, profile avatar.
- Status-bar/tray: notifications bell (demo), theme, clock.
- Terminal: tabs (Terminal 1 / Logs), scroll lock, copy-per-line.
- Browser: address bar navigation, reload/home, "+" new-tab button.
- Files: expand tree, select files to preview.
- Notes: free textarea autosave.
- Settings: theme, machine template readout, room readout, disclaimer.

**Information shown:**
- Top bar: room name, difficulty chip (colored), "● Simulation Running" pulse chip, "Session active"/"Starting…" chip, elapsed timer (MM:SS), Reset/Hide tasks/Fullscreen/theme/avatar.
- Status bar: target IP `10.10.20.15`, hostname, gateway `10.10.20.1`, DNS `10.10.20.10`, uptime, connection dot, live clock.
- Task panel: room name, difficulty chip, minutes, "✓ Complete" state, `n/total tasks`, `score/max pts`, progress bar, machine strip (clone name + `hostname → target`), Tasks/Hints tabs.
- Boot overlay: 7 boot steps with check progress + progress bar + mono status text.
- Terminal: banner (distro/kernel line, welcome, `ip addr` output showing eth0 `10.10.20.15`), prompt `machine@target:~/`, command output, task-completion system lines (`✓ Task completed: ... +N pts`), hint lines.
- Browser: chrome (back/forward/reload, URL bar, tab strip, +), target page (Apache/2.4.41 card, HTTP-only security card, hint card, curl example block) or a `This site can't be reached` error page.
- Files: Explorer tree (folders/files with mode column) + file preview (path, owner/group/mode, line-numbered content, flag highlighting).
- Settings: Appearance (theme), Machine template, Room, simulation disclaimer.
- Start menu: machine identity header (name + "Cloned snapshot · hostname") + 8 groups: Favorites, Accessories, Development, Information Gathering, Web Applications, Password Attacks, Exploitation Tools, System.
- Toasts: success/info/warn/error notifications (e.g., "Simulation ready", "Objective complete", "Room complete", locked-app warnings, "Run this in the terminal" info).

**Widgets used:**
- `DesktopWindow` (generic floating window), `TerminalApp`, `BrowserApp`, `FilesApp`, `NotesApp`, `SettingsApp`, `TaskPanel`, `TopBtn`, `StatusItem`, toast, boot overlay, start menu, taskbar, desktop icons. All bespoke; no third-party UI kit.

**Cards used:**
- Browser target-page info cards (Server, Security, Hints) + curl example block.
- Task cards in TaskPanel (title, description, +points).
- Start-menu machine identity header.

**Buttons:**
- Top bar: Reset, Hide/Show tasks, Fullscreen, theme, avatar (link).
- Window chrome: minimize/maximize/close (title bar), resize corner handle.
- Taskbar: Start, per-window buttons, tray (bell, theme), clock.
- Start menu: per-item launcher buttons (app/locked/command/restart/shutdown).
- Terminal: tab buttons, scroll-lock, per-line copy, suggestion items.
- Browser: back/forward/reload, +, "Go to 10.10.20.15".
- TaskPanel: collapse chevron, Tasks/Hints tab, `<summary>` hint toggles.
- Desktop icons (7).

**Tables:** None (Files preview is line-numbered code, not a table).

**Charts:** None.

**Dialogs:** None.

**Popovers:** Terminal Tab-completion suggestion popover (absolute above input).

**Dropdowns:** None (start menu is a popover-like panel but not a select).

**Keyboard shortcuts:**
- Terminal: Enter run, ↑/↓ history, Tab autocomplete (single → completes + space; multi → suggestion popover), `Ctrl+L` clear, `Ctrl+C` cancel/interrupt.
- Window title bar: double-click = maximize.
- Path cards (not here) — N/A.

**Context menus:** None (no right-click menus anywhere).

**Notifications:** Toast stack (top-right, `z-index 200`), 4 kinds, auto-dismiss 4.5s, max ~4 visible. No notification center/panel (bell button shows a demo toast only).

**Loading states:**
- Boot overlay while `booted=false` (2.9s).
- Top bar room name "Loading room…" until `roomInfo` set.
- Session chip "Starting…" amber until `connected`.
- Terminal input placeholder "Connecting…" and `▍ running…` while a command executes.
- Files "Loading filesystem…".
- TaskPanel "Loading tasks…".
- Start menu room header absent until `roomInfo`.

**Empty states:**
- Files: "Select a file to preview its contents."; "// empty file" in preview.
- Terminal Logs tab: "No events yet."
- TaskPanel tasks tab: "Loading tasks…" when zero.

**Error states:**
- Start failure → error toast ("Start failed").
- Exec failure → terminal red error line (✖ prefix) or `Error: <msg>`.
- Session expired → server returns error text shown in terminal.
- Browser: non-target host → "This site can't be reached" page with curl-style refusal message + recovery button.
- Files: fetch error / "No filesystem exposed for this room."
- Start menu "Shut Down" → warn toast ("workspace is a simulation").

**Success states:**
- "● Simulation Running" pulse chip.
- Task completion toasts + task checkmarks + `✓ Task completed` terminal lines.
- "✓ Complete" chip in TaskPanel when all tasks done; "Room complete" toast (+XP).
- Connected status dot green in status bar.

**Animations:**
- `@keyframes cyberPulse` (green dot ring pulse, 1.8s infinite).
- `@keyframes cyberToastIn` (slide-in from right, 0.25s).
- TaskPanel width transition `width .25s ease`.
- Boot: step check pop `all .3s`, progress bar `width .3s`, overlay fade `opacity .5s`.
- Window border/box-shadow `0.15s`; terminal copy-button opacity `0.15s`; task check ring `all .3s`; progress bar `width .4s`.
- Auto-scroll terminal via `scrollIntoView({behavior:'smooth'})`.

**Current layout (fixed chrome heights):**
- Column: Top bar (44px) → main row (task panel 300px | desktop flex-1) → status bar (30px) → taskbar (46px). Desktop fills remaining `calc(100vh - 64px)` minus chrome.
- Windows are absolutely positioned inside the desktop; wallpaper = template gradient.
- Toasts: absolute top-right below top bar; start menu: absolute bottom-left above taskbar (z 160); boot overlay: absolute full-inset (z 300).

**Weaknesses:**
- Fixed workspace chrome does not adapt to small screens (no responsive/mobile layout).
- Browser is a static mock — not wired to `browser-simulator`; URLs other than `10.10.20.15` always error.
- No persistence: reloading loses terminal history, open windows, and session (notes persist, tasks reset).
- Context menus, command palette, modal dialogs are entirely absent.
- Desktop icons open on single-click *and* double-click (redundant handlers).
- Theme toggle does not re-theme the workspace (workspace uses hard-coded dark hex values, not tokens).
- Machine template selection (via profile) does not change the current room's window colors/labels mid-session (prompt uses `machine` though).
- Task panel width transition but no resize handle for the panel.
- No keyboard navigation for windows (no Alt-Tab), no shortcuts list anywhere.

**Desired improvements:**
- Wire the real `browser-simulator` (HttpClient/CookieJar/NetworkLog) for interactive browsing; per-tab history.
- Persist workspace state (windows, terminal history, session) across reloads.
- Add context menus (right-click desktop/files), command palette (Ctrl+P / Ctrl+K), modal dialogs (confirm reset, shortcuts help).
- Responsive/zoom fallback for small viewports; snap/resize task panel.
- Move workspace to design tokens so theme applies consistently.
- Add keyboard window management (Alt+Tab, Win+digit) and an in-app shortcuts reference.

---

## 5. Dashboard — `/dashboard`

**Purpose:** Personal overview of progress, level, and machine. Primary "where am I and what's next" screen.

**Route:** `/dashboard` — `app/dashboard/page.tsx` (client component).

**Who can access it:** Public. Guests see zeroed stats + a "Start your journey" sign-up card; signed-in users see live XP/rooms/level/machine.

**Primary actions:**
- "Continue learning" → `/rooms`.
- "Sign up free" (guest state) → `/signup`.

**Secondary actions:** Nav links, theme toggle.

**Information shown:**
- Page heading `> Dashboard`.
- 4 stat cards: Total XP, Rooms Completed (`n/40`), Hacker Level (`Lv N`), Attack Machine (template name, colored).
- Current path card: path icon, "Level N · Title", `done/total rooms completed`, %, progress bar, Continue learning button.
- Learning paths list: all 4 paths with icons, Lv badges, `done/total · %`, progress bars (completed paths tinted accent).

**Widgets used:** None.

**Cards used:** 4 stat cards, current-path card, path-progress list items (4).

**Buttons:** "Continue learning" (accent), "Sign up free" (accent, guest state).

**Tables:** None.

**Charts:** None (progress bars only).

**Dialogs:** None.

**Popovers:** None.

**Dropdowns:** None.

**Keyboard shortcuts:** None.

**Context menus:** None.

**Notifications:** None.

**Loading states:** None (all derived from auth context synchronously).

**Empty states:** Guest state substitutes for signed-in content.

**Error states:** None.

**Success states:** Completed paths show accent-colored bars/check via icon color change; progress bars animate `width .3s`.

**Animations:** Progress bar `width .3s` transitions.

**Current layout:** Max-width 1000px; `> Dashboard` heading; stat grid (`auto-fit, minmax(200px,1fr)`); current-path card; "Learning paths" card with stacked progress rows.

**Weaknesses:**
- No trending/history (XP over time), no per-room recents, no "continue last room" quick action.
- Hard-coded `40` total in "Rooms Completed" while the platform has 50 rooms — the count derives from path roomIds, not the full catalog.
- Stat card for machine is static (from template) with no way to change it here.
- No rank display (rank exists in profile only).

**Desired improvements:**
- "Resume last room" hero action; recent-activity feed.
- XP trend mini-chart; weekly goals/streak.
- Fix room-count to derive from actual catalog.
- Allow machine switch directly from dashboard.

---

## 6. Profile — `/profile`

**Purpose:** Identity + machine control + journey summary + account management.

**Route:** `/profile` — `app/profile/page.tsx` (client component).

**Who can access it:** Public; guests see a "You're not signed in" prompt card.

**Primary actions:**
- Clone/switch machine template (10 template cards in two groups; active card highlighted).
- Sign out (two-step confirm: "Confirm sign out" / "Cancel").

**Secondary actions:** Nav links, theme toggle.

**Information shown:**
- User card: gradient initials avatar, display name, email, XP, rank (Newbie/Script Kiddie/Pentester/Security Analyst/Offensive Expert/Elite Hacker by XP), joined date, rooms completed, level tile.
- "Cloned template" section: grouped template grid with name, flavor, app icons (+N), active check.
- "Your journey": current path + per-path progress with completion checks.
- "Account": email + sign-out (confirm state).

**Widgets used:** None.

**Cards used:** User card, template cards (10), journey card, account card.

**Buttons:** Template clone cards, Sign out / Confirm sign out / Cancel.

**Tables:** None.

**Charts:** None (progress bars).

**Dialogs:** None (confirm sign-out is an inline swap, not a modal).

**Popovers:** None.

**Dropdowns:** None.

**Keyboard shortcuts:** None.

**Context menus:** None.

**Notifications:** None.

**Loading states:** None.

**Empty states:** Guest "You're not signed in" state.

**Error states:** None.

**Success states:** Active-template highlight (2px colored border + check); theme transition.

**Animations:** Progress bars `width .3s`.

**Current layout:** Max-width 960px; heading `> Profile`; user card; template selection card (two labeled groups, `auto-fit minmax(200px,1fr)` grid); journey card; account card with confirm-inline sign out.

**Weaknesses:**
- No display-name/avatar editing.
- Rank thresholds are hard-coded; no progress-to-next-rank indicator.
- No certificate/badges/achievements section.
- Sign-out is inline (not modal) — easy to trigger accidentally after confirm.

**Desired improvements:**
- Editable profile fields, avatar upload, and a next-rank progress bar.
- Achievements/certificate grid.
- Modal confirmation for sign-out.
- Show which rooms were completed per path (names, not just counts).

---

# PART 2 — COMPONENT INVENTORY

## 2.1 Reusable components that exist today

All components are bespoke (no component library). Locations under `packages/web-app/src/`.

### App-shell / global
| Component | File | Role |
|---|---|---|
| `Nav` | `components/Nav.tsx` | Sticky 64px top navigation: logo, links (Rooms/Dashboard/Profile), theme toggle, XP/level/avatar/sign-out (or Sign up CTA). |
| `Icon` | `components/icons.tsx` | Single SVG icon component; 29 names; props `size, color, strokeWidth`. |
| `ThemeProvider` / `useTheme` | `lib/theme.tsx` | Dark/light theme context, persists `cyber-arena:theme`, sets `data-theme`. |
| `AuthProvider` / `useAuth` | `lib/auth.tsx` | User context (email, password, displayName, machineId, xp, completedRooms, joinedAt); `signUp`, `selectMachine`, `completeRoom`, `signOut`; level via `computeLevel`. Persists `cyber-arena:user`. |
| `RoomsBrowser` | `components/RoomsBrowser.tsx` | The `/rooms` interactive list (paths + room rows). |

### Workspace / desktop (`components/workspace/`)
| Component | File | Role |
|---|---|---|
| `WorkspaceShell` | `WorkspaceShell.tsx` | Full desktop: top bar, status bar, taskbar, start menu, desktop icons, boot overlay, toast stack, window manager state, task panel, routing to sub-apps. |
| `DesktopWindow` | `DesktopWindow.tsx` | Generic floating window: title bar (icon+title+min/max/close), drag-to-move (title bar), resize corner, focus z-order, min/max/restore, clamp-to-desktop. |
| `TerminalApp` | `TerminalApp.tsx` | Terminal emulator: ANSI parsing, output highlight, history, tab completion, tabs (Terminal 1/Logs), scroll lock, copy-per-line, prompt, banner, exec API calls, task-completion lines. |
| `BrowserApp` | `BrowserApp.tsx` | Browser chrome (back/fwd/reload, URL bar, tab strip, +) rendering a static target page or a connection-refused error page. |
| `FilesApp` | `FilesApp.tsx` | Filesystem explorer: tree (folders/files, mode column), file preview with line numbers, owner/group/mode, flag highlighting. |
| `NotesApp` | `NotesApp.tsx` | Markdown-ish scratchpad textarea, autosaved to localStorage per room. |
| `SettingsApp` | `SettingsApp.tsx` | Settings rows (Appearance/theme, Machine template, Room) + simulation disclaimer. |
| `TaskPanel` | `TaskPanel.tsx` | Collapsible right panel: room header, difficulty chip, minutes, complete state, `n/tasks` + `score/pts`, progress bar, machine strip, Tasks/Hints tabs, task cards, collapsible hint `<details>`. |
| `TopBtn` | (in `WorkspaceShell.tsx`) | Small ghost button for top-bar actions (Reset, Hide/Show tasks, Fullscreen). |
| `StatusItem` | (in `WorkspaceShell.tsx`) | `label value` pair in status bar with optional accent color. |

### Inline (defined within `WorkspaceShell.tsx`)
- Boot overlay (logo + 7-step checklist + progress bar + mono status).
- Toast/notification stack (4 kinds) + `TOAST_COLORS`/`TOAST_ICONS`.
- Start menu (8 groups, 4 item kinds: `app | locked | command | restart | shutdown`).
- Taskbar (Start button, window buttons, tray: bell/theme/clock).
- Desktop icon strip (7 icons).
- Top bar chips (Simulation Running pulse, Session active, timer).

## 2.2 Requested-component catalog (existence check)

Maps the target component list to the current codebase.

| Requested component | Status | Where / notes |
|---|---|---|
| Sidebar | None | No sidebar anywhere; Nav is horizontal. |
| Top Navigation | Exists | `Nav.tsx` (app), top bar (workspace). |
| Status Bar | Exists | Workspace status bar (IP/hostname/gateway/DNS/uptime/clock). |
| Task Panel | Exists | `TaskPanel.tsx`. |
| Room Card | Partial | Room *row* inside path expansion; not a standalone card. |
| Room Progress | Exists | Progress bars + `n/40` counts (RoomsBrowser, Dashboard, Profile, TaskPanel). |
| Learning Path Card | Exists | Collapsible path cards in `RoomsBrowser.tsx`. |
| Achievement Card | None | No achievements/badges. |
| Leaderboard | None | None. |
| Machine Status | Exists | TaskPanel machine strip; status-bar hostname. |
| Simulation Status | Exists | Top-bar "● Simulation Running" chip + connection dot. |
| Filesystem Explorer | Exists | `FilesApp.tsx`. |
| Network Explorer | None | Only static network info in status bar. |
| Browser Simulator | Partial | Static `BrowserApp.tsx`; real `browser-simulator` package not wired. |
| Terminal | Exists | `TerminalApp.tsx`. |
| Prompt | Exists | `machine@target:~/` in TerminalApp. |
| Code Block | Partial | Terminal output + Files preview (line-numbered); no generic CodeBlock component. |
| Markdown Viewer | None | Notes are raw textarea; room lessons (lesson.md) not rendered. |
| Notification | Exists | Toast stack (bell button is a stub demo). |
| Modal | None | Inline confirm (profile sign-out) instead. |
| Tooltip | Partial | Native `title` attributes only. |
| Toast | Exists | Toast stack in WorkspaceShell. |
| Search | None | No search anywhere. |
| Tabs | Exists | Terminal tabs, TaskPanel tabs, browser tab strip. |
| Accordion | Exists | `<details>/<summary>` hints; collapsible path cards; Files tree expand. |
| Tree View | Exists | FilesApp tree. |
| Command Palette | None | None. |
| Settings Panel | Exists | `SettingsApp.tsx`. |
| Profile Card | Exists | Profile user card + dashboard/nav avatar. |
| Certificate Card | None | None. |
| XP Progress | Partial | XP shown as number; no XP progress-to-next-level bar. |
| Timer | Exists | Elapsed timer (top bar + status-bar uptime). |
| Room Objectives | Exists | TaskPanel task list. |
| Hints | Exists | TaskPanel hints tab (details/summary). |
| Notes | Exists | `NotesApp.tsx`. |
| Bookmarks | None | None. |
| Breadcrumb | None | None (by design — full-screen workspace). |
| Split Panels | Exists | FilesApp (tree|preview); WorkspaceShell (panel|desktop). |
| Resizable Panels | Partial | Windows resize; task panel is not resizable. |
| Terminal Tabs | Exists | Terminal 1 / Logs. |
| Browser Tabs | Partial | Single tab + "+" button (non-functional). |
| Floating Windows | Exists | `DesktopWindow` windows. |
| Dialogs | None | None. |
| Quick Actions | None | None (start-menu commands are closest). |

## 2.3 Icon set (29 names in `components/icons.tsx`)

`shield, globe, terminal, flag, lock, star, chevron, chevronRight, sun, moon, browser, start, folder, settings, user, arrow, play, cpu, check, x, spark, copy, search, bell, python, vscode, burp, tools, notepad`.

## 2.4 Design tokens (`app/globals.css`)

| Token | Dark | Light |
|---|---|---|
| `--bg-primary` | `#0d1117` | `#f4f6fb` |
| `--bg-secondary` | `#161b22` | `#ffffff` |
| `--bg-card` | `#1c2230` | `#ffffff` |
| `--bg-card-hover` | `#242c3d` | `#eef2f9` |
| `--bg-inset` | `#0a0d12` | `#e8ecf4` |
| `--accent` | `#22c55e` | `#16a34a` |
| `--accent-dim` | `#16a34a` | `#15803d` |
| `--accent-red` | `#ef4444` | `#dc2626` |
| `--accent-blue` | `#3b82f6` | `#2563eb` |
| `--accent-yellow` | `#f59e0b` | `#d97706` |
| `--accent-purple` | `#8b5cf6` | `#7c3aed` |
| `--accent-cyan` | `#22d3ee` | `#0891b2` |
| `--text-primary` | `#e6edf3` | `#111827` |
| `--text-secondary` | `#9aa7b4` | `#4b5563` |
| `--text-muted` | `#64748b` | `#94a3b8` |
| `--border` | `#2b3444` | `#dfe5ef` |
| `--shadow` | `0 10px 30px rgba(0,0,0,.45)` | `0 10px 30px rgba(15,23,42,.12)` |
| `--terminal-bg` | `#0a0d12` | same |
| `--terminal-green/red/yellow/blue` | `#22c55e/#ef4444/#f5c518/#4da3ff` | same |

Note: the **workspace uses hard-coded hex values**, not these tokens (dark-only), so theme toggling does not re-skin the desktop.

## 2.5 Difficulty & path color contracts

- Difficulty: easy `#22c55e`, medium `#f59e0b`, hard `#f97316`, insane `#ef4444`.
- Paths: Lv1 `#22c55e`, Lv2 `#3b82f6`, Lv3 `#8b5cf6`, Lv4 `#f59e0b`.
- Machine templates carry their own `color` (e.g., Kali `#3f86c9`, Ubuntu `#e95420`, Windows `#357ec7`).

---

# PART 3 — DESIGN HIERARCHY PER PAGE

## Landing `/`
- **Primary Focus:** The hero value proposition ("Learn Cybersecurity Through Simulation").
- **Secondary Focus:** Feature grid (proof of capability) + stats band (credibility).
- **User Goal:** Understand the product in seconds and start signup.
- **Most Important Element:** The primary CTA "Get Started Free".
- **Eye Flow:** Hero headline → CTAs → stats band (overlapping, pulls eye down) → features grid.
- **Interaction Flow:** Scroll from hero → stats → features; click CTA when convinced.
- **Information Priority:** 1) Value prop, 2) what you get (features), 3) scale/credibility (stats), 4) call to action is the constant thread.

## Sign Up `/signup`
- **Primary Focus:** Email capture (steps 1–3), then machine-template selection (step 4).
- **Secondary Focus:** Brand identity header + helper copy.
- **User Goal:** Create an account and be in a room within a minute.
- **Most Important Element:** The "Continue"/"Sign up" submit and the template choice (final decision).
- **Eye Flow:** Brand header → single field → submit; machine step scans group labels → picks card.
- **Interaction Flow:** Google button → email → password → machine pick → auto-redirect to dashboard.
- **Information Priority:** 1) identity/brand, 2) single input per step, 3) machine choice as the closing commitment.

## Rooms Browser `/rooms`
- **Primary Focus:** The list of learning paths and their rooms.
- **Secondary Focus:** Level/progress summary (top-right level card).
- **User Goal:** Pick the next room to play and start it.
- **Most Important Element:** The "Start Learning"/"Start" action per path/room.
- **Eye Flow:** Header + level card → first unlocked path (top) → expand → Start.
- **Interaction Flow:** Scan paths → expand the matching level → click Start on a room.
- **Information Priority:** 1) path identity + level, 2) progress toward completion, 3) room detail (difficulty/time/points), 4) action.

## Room Workspace `/rooms/[slug]`
- **Primary Focus:** The terminal (auto-opened, maximized) — the action surface.
- **Secondary Focus:** Task panel (objectives, hints, score).
- **User Goal:** Execute commands, discover the machine, complete all tasks, capture flags.
- **Most Important Element:** The terminal input line (prompt).
- **Eye Flow:** Boot overlay (builds anticipation) → desktop → terminal window (maximized) dominates; task panel to the left; top bar/status bar for system state.
- **Interaction Flow:** Boot → read banner/room → run commands (terminal) → see completions (toasts + task checkmarks + panel score) → expand windows as needed → complete all tasks → "Room complete" toast.
- **Information Priority:** 1) room objective (task panel), 2) command output (terminal), 3) system status (top/status bars), 4) environment tools (start menu, icons).

## Dashboard `/dashboard`
- **Primary Focus:** Current progress + next step.
- **Secondary Focus:** Stat summary (XP, rooms, level, machine).
- **User Goal:** Know where they stand and continue learning.
- **Most Important Element:** "Continue learning" button (or current-path progress bar).
- **Eye Flow:** Heading → stat cards → current path → full path list.
- **Interaction Flow:** Read stats → see current path progress → click Continue learning.
- **Information Priority:** 1) current level/path, 2) numeric stats, 3) per-path progress.

## Profile `/profile`
- **Primary Focus:** The machine-template ("Cloned template") picker.
- **Secondary Focus:** User identity card + journey progress.
- **User Goal:** Personalize identity, switch attack machine, review progress, manage account.
- **Most Important Element:** Active template card (2px highlighted) + clone cards.
- **Eye Flow:** User card → template grid → journey → account.
- **Interaction Flow:** (Optional) switch machine → scan journey → sign out (confirm).
- **Information Priority:** 1) identity + rank, 2) machine control, 3) progress, 4) account actions.

---

# PART 4 — PAGE CLASSIFICATION

| Page | Primary classification | Secondary classification |
|---|---|---|
| `/` Landing | **Landing** | Marketing |
| `/signup` Sign Up | **Authentication** | Onboarding |
| `/rooms` Rooms Browser | **Learning** | Catalog |
| `/rooms/[slug]` Workspace | **Simulation** | Learning |
| `/dashboard` Dashboard | **Dashboard** | Analytics (light) |
| `/profile` Profile | **Profile** | Settings |

### Sub-surface classification (inside the workspace)
| Surface | Classification |
|---|---|
| Terminal app | Simulation |
| Browser app | Simulation |
| Files app | Simulation |
| Notes app | Learning (scratchpad) |
| Settings app | Settings |
| Task panel | Simulation / Learning |
| Start menu | Developer (launcher) |
| Boot overlay | Simulation |

### Coverage gaps vs. the 12 categories
- **Administration:** No admin/superuser UI exists (users, room management).
- **Community:** None (no leaderboards, forums, sharing).
- **Analytics:** Only dashboard stat cards; no charts.
- **Documentation:** No user-facing docs/help surface (only developer docs in-repo).
- **Developer:** Start menu's command launcher is the only developer-flavored surface; no API docs page.
- **Settings:** Only the in-workspace Settings app + theme toggle.

---

*End of UI_ARCHITECTURE.md. Companion: `docs/UIUX-DESIGN-SPEC.md` (product-focused spec), `ARCHITECTURE.md` (system design).*
