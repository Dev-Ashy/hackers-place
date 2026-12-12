# UX_BLUEPRINT.md — Cyber Arena Complete UX Blueprint

**Role:** Lead Product Designer
**Input:** `UI_ARCHITECTURE.md` (factual frontend inventory) + `docs/UIUX-DESIGN-SPEC.md` (product spec)
**Output:** A complete, premium UX blueprint for every existing page. No code.

This blueprint describes *how each page should feel and behave* — grounded in what exists today, upgraded to a premium "terminal of learning" standard. Anything marked *Suggested* is a recommendation; anything marked *Existing* is already in the codebase and should be preserved or polished.

---

## 0. Global Design Language — "The Terminal of Learning"

Before individual pages, the shared language every page speaks.

### 0.1 Design thesis
Cyber Arena is a **simulation masquerading as a real machine**, wrapped in a **game of mastery**. Visually that means: a Warp/Kitty-grade terminal soul, Arc-browser chrome, Raycast-level command polish, TryHackMe-style gamified cards, and a Mr. Robot atmosphere of quiet, cinematic hacking.

### 0.2 Inspiration stack (applied per surface)
| Surface | Primary reference |
|---|---|
| Terminal | Warp Terminal, Kitty, iTerm2 (custom shell banner, blocks) |
| Window chrome / desktop | Real Linux DE + VSCode docking discipline |
| Command/launcher | Raycast, Spotlight, Warp command bar |
| Browser | Arc Browser (compact chrome, single tab, search in bar) |
| Learning cards/progress | TryHackMe paths, Hack The Box rank progress |
| Data/network views | Hack The Box machine view, Wireshark topology |
| Mood/finish | Mr. Robot (monospace, terminals, glitch, cyan-on-black) |
| Theme fidelity | VSCode theme system (per-surface theme scoping) |

### 0.3 Global tokens (existing, keep as the source of truth)
Dark default: bg `#0d1117` → card `#1c2230`, accent green `#22c55e`, text `#e6edf3`/`#9aa7b4`/`#64748b`, border `#2b3441`. Light theme mirrors it. Workspace surfaces stay dark-only by design (terminal authenticity) but *should* honor tokens for consistency (§ workspace weaknesses).

### 0.4 Typography hierarchy (global)
- **Display / Page title:** Inter, 800, −0.5 to −1px tracking, 28–48px. Landing hero is the only 48px moment.
- **Section title:** Inter, 700–800, 18–22px.
- **Card title / body:** Inter, 14–16px, 400–700.
- **Overline / label:** Inter, 11px, 700, uppercase, +0.04–0.06em.
- **Mono (commands, IPs, flags, code, timers):** JetBrains Mono / Fira Code. Reserved exclusively for "machine truth" (terminal, status bar, IPs, file paths, flags).

### 0.5 Color emphasis (global)
- **Green `#22c55e`** = success, completion, "the machine is alive" (online dot, progress, task checks, primary CTA).
- **Blue `#4da3ff`** = information, exploration, links in terminal, session IDs.
- **Yellow `#f5c518`** = flags, hints, warnings, "suspicious value".
- **Red `#ef4444`** = errors, blocked, shutdown, destructive.
- **Accent-per-template** = the cloned machine's brand color threads through workspace chrome (start menu, focused windows, prompt, taskbar).

### 0.6 Motion hierarchy (global)
1. **Micro (100–200ms):** hover states, border/bg tint, icon swap, button press.
2. **Small (250–400ms):** panel expand/collapse, window focus glow, progress bars, toast in.
3. **Medium (400–600ms ease):** window open/close, tab transitions, modal overlays.
4. **Cinematic (800–1500ms):** boot sequence steps, room-start "deploy" reveal, completion celebrations.
Rules: only motion that communicates state; never animate purely decorative elements at load; respect `prefers-reduced-motion`.

### 0.7 Sound philosophy
Silent by default. *Optional* audio layer (Settings toggle, default off, subtitled):
- Boot: low "power-up" hum (very quiet) per boot step tick.
- Command accepted: soft key click.
- Task complete: short two-note "success" chime (like a flag capture sound in CTF games).
- Room complete: fuller fanfare + flag "clink".
- Error: muted low buzz (never harsh).
Every sound must be disableable and must never be required for comprehension.

### 0.8 Status indicator language (global)
- Pulsing green dot = live/running.
- Amber dot = starting/pending.
- Red = error/blocked.
- Blue = informational.
- Lock icon = gated (level-locked rooms, locked tools).

### 0.9 Empty / loading / error / success standards (global)
- **Empty:** illustration-free, calm mono caption + a single suggested action.
- **Loading:** skeletons for lists; terminal-style `▍ running…` for commands; boot steps for room start.
- **Error:** red, actionable, recoverable ("Session expired → Restart"). Never dead-ends.
- **Success:** green check moment + progress/XP feedback within 300ms of the action.

---

# PART 1 — PAGE BLUEPRINTS

---

## 1. LANDING — `/`

### Field blueprint

| Field | Detail |
|---|---|
| **Page Name** | Landing / Home |
| **Purpose** | Convert visitors: explain the product in seconds, build credibility, drive to signup. |
| **Primary User** | The Career Changer ("Switcher") — no IT background, motivated, skeptical of "yet another tutorial site". |
| **Primary Goal** | Get the user to click "Get Started Free" and complete signup. |
| **User Journey** | Arrive → read hero (1s) → see proof (stats/features, 5s) → click Get Started → land in machine picker → first boot. |
| **Information Hierarchy** | 1) Value proposition 2) What you get 3) Scale/proof 4) Action (constant CTA thread). |
| **Sections (top to bottom)** | Sticky Nav → Hero → Stats band (overlap) → "Why Cyber Arena?" features grid → (Suggested) workspace teaser → (Suggested) footer. |
| **Every card** | *Existing:* 4 stat cards (Rooms 50+, Paths 4, Tools 10+, Templates 10); 6 feature cards (Cloneable Templates, Real Tool Behaviour, Guided Paths, Gamified Progress, Realistic Targets, Hints When Stuck). *Suggested:* 1 "live workspace" teaser card with mini animated terminal; 1 testimonial strip. |
| **Every widget** | *Suggested:* animated terminal demo widget (types `nmap -sV 10.10.20.15`), count-up numbers in stat cards. |
| **Every button** | Hero: "Get Started Free" (primary, arrow) + "Browse Rooms" (outline). Nav: theme toggle, Sign up. *Suggested:* scroll-triggered sticky CTA. |
| **Every modal** | None. *Suggested:* none (keep landing friction-free). |
| **Every dropdown** | None. |
| **Every table** | None. |
| **Every list** | Feature grid (6 cards). |
| **Every sidebar** | None. |
| **Every navigation item** | Logo; Rooms; Dashboard; Profile; theme toggle; Sign up / (XP + Lv + avatar + sign-out). |
| **Every toolbar** | Nav bar only. |
| **Every status indicator** | None on-page; Nav shows XP/Lv/avatar when signed in. |
| **Every empty state** | None applicable. |
| **Every loading state** | None (static). *Suggested:* hero terminal types on first paint (a single, short, delightful reveal). |
| **Every error state** | None. |
| **Every success state** | None on-page. |
| **Every animation opportunity** | Stat count-up on scroll into view; hero terminal typing loop; feature cards border-glow on hover; gradient drift on hero; sticky CTA fade-in. |
| **Every interaction** | Hover cards (border tint); click CTAs; theme toggle; nav. |
| **Every shortcut** | None. |
| **Desktop behavior** | 1000–1080px content column, centered; hero 88px top padding; 3-col features. |
| **Tablet behavior** | Stats 2-col; features 2-col; hero type shrinks to 34–38px; CTA buttons wrap. |
| **Mobile behavior** | Single column; hero 30px; features stack; CTAs full-width stacked; nav collapses to logo + signup (links into menu — see nav blueprint). |
| **Accessibility** | Contrast on gradient hero (verify light mode); hero terminal must not auto-move (pause on `prefers-reduced-motion`); focus-visible on CTAs; readable at 200% zoom. |
| **Performance** | Static page — target LCP < 1.2s; defer any demo animation to after first paint; no third-party fonts blocking; image-free (CSS gradients only). |
| **Suggested micro-interactions** | Arrow nudge on CTA hover; stat numbers count up (400ms ease-out); card border brightens + slight lift (translateY −2px) on hover. |
| **Suggested sound effects** | None on landing (or a faint typewriter tick on hero terminal, off by default). |
| **Visual inspiration** | TryHackMe landing (clean, confident), Arc browser site (typographic calm), Warp.dev landing (terminal-forward hero). |
| **Mood** | Confident, cinematic, quietly technical. Not flashy gaming; not dry enterprise. |
| **Color emphasis** | Green CTA + green "Simulation" highlight on the word; dark navy base with cyan-blue secondary accents. |
| **Spacing style** | Generous vertical rhythm (72–88px hero), 24px gutters, 14–16px radius cards, 20px card padding. |
| **Typography hierarchy** | 48px hero (800, −1px) → 28px section (800) → 16px card titles (700) → 14px body → 11px overlines. |
| **Motion hierarchy** | Hero terminal (cinematic, one loop) → stat count-up (medium) → hover states (micro). |
| **Recommended icons** | shield, terminal, cpu, search, star, spark, arrow (all existing). |
| **Expected user emotion** | "Oh — this is real, and it looks like a machine I can actually touch." |

### 1. Summary
A static, conversion-focused landing that sells simulation realism and instant-start with zero installs.

### 2. Detailed description
Fictional narrative woven in: "Clone a machine template — Kali, Ubuntu, Windows, or a vulnerable lab box — and master ethical hacking against simulated targets in your browser." The page proves capability through 6 feature cards and scale through a 4-stat band, then funnels to signup.

### 3. Wireframe description
```
┌──────────────────────────────────────────┐
│ Nav: <CYBERARENA/>  Rooms Dash Profile  ☀ Sign up │
├──────────────────────────────────────────┤
│       Learn Cybersecurity Through SIMULATION   │
│   No installs, no VMs. Clone a template…        │
│        [Get Started Free →]  [Browse Rooms]     │
│   (hero terminal demo, types nmap cmd)          │
├──────────────────────────────────────────┤
│  50+   4    10+    10   ← stat band (overlaps) │
│  Rooms Paths Tools Templates                    │
├──────────────────────────────────────────┤
│  Why Cyber Arena?                              │
│  [icon+title+desc] x 6 (3-col grid)            │
├──────────────────────────────────────────┤
│  (suggested) Live workspace teaser + footer    │
└──────────────────────────────────────────┘
```

### 4. Interaction flow
Scroll (hero→stats→features) → hover teasers → click Get Started Free → signup → machine picker → boot.

### 5. Premium UI recommendations
- Animated hero terminal that types a real command (`nmap -sV 10.10.20.15`) with a blinking block cursor and a soft glow.
- Count-up stat band.
- A "peek into the workspace" section: a tilted, perspective mini-desktop preview that subtly boots on scroll.
- Sticky bottom CTA after 60% scroll.
- Subtle grid/noise background for cinematic depth.

### 6. Inspiration references
TryHackMe (structure), Warp.dev (terminal-forward hero), Arc Browser site (restraint), Mr. Robot opening (cinematic dark mood).

---

## 2. SIGN UP — `/signup`

### Field blueprint

| Field | Detail |
|---|---|
| **Page Name** | Sign Up / Onboarding (welcome → email → password → machine clone) |
| **Purpose** | Create identity + make the product's first emotional decision: **which machine do you want to be?** |
| **Primary User** | New user, first 60 seconds, possibly on a phone. |
| **Primary Goal** | Complete signup and commit to a machine template with zero friction. |
| **User Journey** | Welcome → enter Gmail → create password → pick a template → land on Dashboard (first XP readout). |
| **Information Hierarchy** | 1) Who you are (email) 2) Proof of effort (password) 3) Identity choice (machine). |
| **Sections (top to bottom)** | Single centered card; steps swap inside: Header (brand + back) → divider → step content. Machine step: header → "Attack machines" group → "Vulnerable lab machines" group → helper note. |
| **Every card** | *Existing:* 1 auth card (460px). *Existing:* 10 template cards (Kali, Ubuntu, Debian, Parrot, Windows, AD / Metasploitable, Juice Shop, DVWA, VulnHub) with name, flavor, ≤5 app icons, chevron. |
| **Every widget** | Google `G` glyph (inline SVG); icon tiles; app-icon clusters. |
| **Every button** | "Sign up with Google" (brand-white); "Continue"; "Sign up"; template row cards (hover border = template color); back arrow. |
| **Every modal** | None. |
| **Every dropdown** | None. |
| **Every table** | None. |
| **Every list** | Template list (10 rows in 2 groups). |
| **Every sidebar** | None. |
| **Every navigation item** | Nav links + theme toggle (present but secondary). |
| **Every toolbar** | None (card is standalone). |
| **Every status indicator** | Step position (suggested: 4-dot stepper). |
| **Every empty state** | None applicable. |
| **Every loading state** | None. *Suggested:* brief "Cloning Kali…" screen on machine commit before dashboard (sets the simulation fiction). |
| **Every error state** | Inline red text: invalid Gmail; password < 6 chars. *Suggested:* shake on the field (200ms). |
| **Every success state** | Step advance; after machine pick → dashboard. *Suggested:* checkmark burst on template selection. |
| **Every animation opportunity** | Step content cross-fade/slide (250ms); template card hover border tint; selection check pop; stepper dot fill. |
| **Every interaction** | Type email → Continue → type password → Sign up → tap template card → redirect. |
| **Every shortcut** | Enter submits current step. |
| **Desktop behavior** | Centered 460px card; 10 rows readable; generous padding. |
| **Tablet behavior** | Same centered card; template rows comfortable. |
| **Mobile behavior** | Card goes near full-width (padding 24px); template rows keep density but font stays ≥14px; keyboard pushes content — ensure scroll. |
| **Accessibility** | Labels associated with inputs (`htmlFor`/`id`); error text linked via `aria-describedby`; focus states on all fields; template cards as real `<button>`s; `autocomplete` on email/current-password; not rely on color for selection (check + border). |
| **Performance** | Single page, no images; instant step swaps; target FCP < 1s. |
| **Suggested micro-interactions** | Input focus ring glow; Google button press shadow; template card lifts 1px + colored border on hover; selection check draws in (SVG stroke). |
| **Suggested sound effects** | Soft key click per keystroke (off by default); subtle "deploy" whoosh on template commit. |
| **Visual inspiration** | Raycast onboarding (single-column clarity), Linear invite flow (step elegance), HTB machine selection (grid identity). |
| **Mood** | Calm, focused, a little exciting — choosing a machine should feel like choosing a class in a game. |
| **Color emphasis** | Green primary actions; template brand colors pop on hover/selection. |
| **Spacing style** | 40px card padding, 20px divider margins, 14px inputs, 10–12px radius. |
| **Typography hierarchy** | 22px title (700) → 13–15px body → 11px group labels (uppercase). |
| **Motion hierarchy** | Step transitions (small) → card hover (micro) → selection check (small). |
| **Recommended icons** | shield, cpu, chevronRight, arrow, check (existing). |
| **Expected user emotion** | "This took under a minute and now I get to choose my hacker machine." |

### 1. Summary
A 4-step, single-card onboarding that ends in the emotional hook: cloning a machine.

### 2. Detailed description
The current flow simulates Google OAuth branding but is functionally email/password (localStorage). The blueprint keeps the step structure but makes machine selection the hero of the experience and adds a "clone" fiction at the end.

### 3. Wireframe description
```
┌──────────────────────────┐
│ [<-] [shield] Cyber Arena    │
│        Sign in to start hacking │
├──────────────────────────┤
│ (welcome)  [Google G] Sign up with Google  │
│ (email)    label + input + Continue       │
│ (password) label + input + Sign up        │
├──────────────────────────┤
│ (machine)  Clone a template               │
│            "Attack machines"              │
│            [cpu] Kali Linux          ›    │
│            [cpu] Ubuntu              ›    │
│            …6 rows                        │
│            "Vulnerable lab machines"      │
│            [cpu] Metasploitable      ›    │
│            …4 rows                        │
│  You can clone a different template later │
└──────────────────────────┘
```

### 4. Interaction flow
Tap Google (→email) → type Gmail → Continue → password → Sign up → template cards → tap Kali → redirect Dashboard.

### 5. Premium UI recommendations
- Rename or replace the faux-Google button; if keeping email flow, style it as "Continue with email" to avoid trust damage.
- Make template cards visual: show each wallpaper gradient as a mini preview thumbnail.
- Add a 4-step progress stepper (welcome → email → password → machine).
- On commit, a 900ms "Cloning snapshot…" cinematic before the dashboard (fires the boot fiction early).
- Preselect Kali; show a subtle "Recommended" tag.

### 6. Inspiration references
Linear (step clarity), Raycast (density), HTB machine catalog (identity per OS), Mr. Robot mood (the choice of machine = identity).

---

## 3. ROOMS BROWSER — `/rooms`

### Field blueprint

| Field | Detail |
|---|---|
| **Page Name** | Rooms Browser |
| **Purpose** | Catalog of 50 rooms organized into 4 level-gated learning paths, with per-user progress. |
| **Primary User** | Returning learner deciding their next room. |
| **Primary Goal** | Find the next unlocked room and start it in ≤3 clicks. |
| **User Journey** | See level → scan paths → expand current level → Start room → workspace boots. |
| **Information Hierarchy** | 1) Path identity + lock state 2) Progress toward path completion 3) Room detail 4) Action. |
| **Sections (top to bottom)** | Header (+ level/stat card) → guest banner (signed out) → path cards (4, expandable) → expanded room rows. |
| **Every card** | Level/stat card (Your level, Lv N, `n/40` rooms done); 4 path cards (icon tile, LEVEL badge, title, tagline, description, rooms·pts, progress bar, Start/Locked/Close); N room rows (ring, name, difficulty, category, minutes, points, Start/Replay). |
| **Every widget** | Progress bars; completion rings; difficulty color chips. |
| **Every button** | Path header (role=button); "Start Learning"/"Close"; per-room "Start"/"Replay"; guest "Sign up free"; theme toggle. |
| **Every modal** | None. *Suggested:* none here — room start is full-screen by design. |
| **Every dropdown** | None. *Suggested:* difficulty/category filter dropdown for scaling to 50 rooms. |
| **Every table** | None. |
| **Every list** | Expanded room lists (up to 10 per path). |
| **Every sidebar** | None. *Suggested:* sticky left rail: level, filters, "Continue" shortcut. |
| **Every navigation item** | Nav links + theme; within-page: expand path, room Start. |
| **Every toolbar** | None. *Suggested:* filter toolbar (Search, Category, Difficulty, OS) above paths. |
| **Every status indicator** | Level chip; locked chips; completed chip; progress %; difficulty colors; category colors. |
| **Every empty state** | (Latent) no rooms in a path → show a friendly placeholder. *Suggested:* filtered-no-results state. |
| **Every loading state** | None (server-rendered). *Suggested:* none needed; keep SSR. |
| **Every error state** | None. |
| **Every success state** | Path "Completed" chip; room replay state; ✓ rings. |
| **Every animation opportunity** | Smooth path expand/collapse (300ms height/opacity); progress bar fill (300ms); completion ring draw; room row hover tint. |
| **Every interaction** | Expand path; hover row; click Start; toggle theme. |
| **Every shortcut** | Enter/Space toggles a path card (existing); *Suggested:* number keys 1–4 jump to a path; "/" focuses search. |
| **Desktop behavior** | 1080px column; stacked cards; right-aligned stats; sticky level card optional. |
| **Tablet behavior** | Cards keep width; path header wraps gracefully; 2-col not needed. |
| **Mobile behavior** | Single column; header wraps; room rows become compact (hide minutes); Start button full-width within row; level card stacks. |
| **Accessibility** | Path headers keyboard operable (existing); color + text for difficulty/lock/completion; focus ring on rows; headings hierarchy (h1 page, h2 path, h3 room). |
| **Performance** | SSR static render; 50 rows hydrate quickly; lazy-mount expanded path content only on expand; no images. |
| **Suggested micro-interactions** | Path header chevron rotates on expand; locked cards dim + lock pulse on hover (to teach gating); progress bar fill on expand. |
| **Suggested sound effects** | Soft "whoosh" on expand; "click" on Start (both optional). |
| **Visual inspiration** | TryHackMe paths page (vertical track cards), Duolingo path (gated progression), HTB academy. |
| **Mood** | Gamey but disciplined — a skill tree you earn your way through. |
| **Color emphasis** | Path accent colors; green for unlocked/complete; red/amber difficulty chips as signal, not decoration. |
| **Spacing style** | 24px gutters; 24px card padding; 16px radius paths; 12px radius room rows; 10px gaps in lists. |
| **Typography hierarchy** | 30px page title (800) → 20px path title (800) → 15px room name (700) → 12–14px meta. |
| **Motion hierarchy** | Expand (medium 300ms) → progress fill (small) → hover (micro). |
| **Recommended icons** | globe, shield, terminal, flag, lock, check, chevron, star, search (existing). |
| **Expected user emotion** | "There's a clear path forward and it's respecting my level." |

### 1. Summary
The progression spine: 4 level-gated paths, 10 rooms each, with per-path progress and instant start.

### 2. Detailed description
Server reads `rooms/web/*` (metadata.yaml/room.json), client renders paths from `lib/paths.ts`. Level gating via `computeLevel`. The blueprint preserves this logic and upgrades the visual treatment and add discovery tooling.

### 3. Wireframe description
```
┌──────────────────────────────────────────────┐
│ Rooms  Pick a track…     [Your level Lv 1  12/40]│
├──────────────────────────────────────────────┤
│ (guest banner: Create a free account… [Sign up free])│
├──────────────────────────────────────────────┤
│ [icon] LEVEL 1  Cyber Foundations  [Completed?]  │
│  Zero prior knowledge…                        │
│  10 rooms · 1000 pts     [==========---]      │
│  [Start Learning ▾]                           │
│  ── expanded ──                               │
│  (✓) 1. Cyber Security Basics  EASY fund · 30min 100 [Start] │
│  ( ) 2. Linux Command Line …                  │
│  …                                            │
├──────────────────────────────────────────────┤
│ [icon] LEVEL 2  Web Exploitation  [Requires Lv 2 🔒]│
│  …                                            │
└──────────────────────────────────────────────┘
```

### 4. Interaction flow
Read level → expand unlocked path → scan rooms → Start → boot. Locked paths communicate "come back after Lv N".

### 5. Premium UI recommendations
- Add a filter toolbar (Search / Category / Difficulty / OS) — mandatory at 50 rooms.
- Sticky right "next up" mini-card: the next incomplete room in the current path.
- Smooth expand; animate progress bars into view.
- Path card header shows a thin colored progress ring on the icon tile.
- Add subtle per-room "tags" (e.g., `#sqli`, `#windows`) from room metadata.

### 6. Inspiration references
TryHackMe paths, Duolingo gated path, HTB academy tracks, Raycast result-row density.

---

## 4. ROOM WORKSPACE — `/rooms/[slug]`

The flagship. Covers the full field blueprint, then **every panel in detail** (per user request).

### Field blueprint

| Field | Detail |
|---|---|
| **Page Name** | Room Workspace (simulated desktop) |
| **Purpose** | Deliver the core simulation: a booting, cloned machine the learner controls with a terminal, browser, files, notes, and task tracking. |
| **Primary User** | The active learner mid-room, focused, possibly frustrated at a challenge. |
| **Primary Goal** | Complete all room tasks by interacting with the simulated machine; feel like a real operator, not a quiz-taker. |
| **User Journey** | Boot → banner/context → recon → exploit → capture → celebrate → next room. |
| **Information Hierarchy** | 1) What to do (task panel) 2) Machine output (terminal) 3) System state (top/status bars) 4) Tooling (start menu, icons). |
| **Sections (top to bottom)** | Boot overlay → Top bar (44px) → [Task panel 300px | Desktop] → Status bar (30px) → Taskbar (46px). Toasts top-right; start menu bottom-left. |
| **Every card** | Browser info cards (Server, Security, Hints); TaskPanel task cards; start-menu machine identity header. |
| **Every widget** | Terminal (with prompt, tabs, completion popover); browser chrome; files tree+preview; notes editor; settings rows; task panel; boot checklist; toast stack; start menu; desktop icons; status bar; taskbar. |
| **Every button** | Top bar: Reset, Hide/Show tasks, Fullscreen, theme, avatar; window chrome: min/max/close; taskbar: Start, window buttons, tray (bell, theme), clock; start menu items; terminal: tabs, scroll-lock, per-line copy, suggestions; browser: back/fwd/reload, +, "Go to host"; task panel: collapse, tabs, hint summaries; 7 desktop icons. |
| **Every modal** | None. *Suggested:* confirm-reset modal; shortcuts reference modal (Ctrl+?); "exit room" confirm. |
| **Every dropdown** | None. *Suggested:* start-menu already acts as a launcher menu (keep); add window-menu dropdown (Alt+Space) later. |
| **Every table** | None. *Suggested:* (optional) Files can add a detail columns view (owner/group/mode table) — currently inline mono text. |
| **Every list** | Start-menu groups (8); desktop icons (7); task panel tasks; hints list; files tree. |
| **Every sidebar** | Task panel (right, collapsible). |
| **Every navigation item** | Start menu groups: Favorites, Accessories, Development, Information Gathering, Web Applications, Password Attacks, Exploitation Tools, System. Desktop icons: Home, Terminal, Browser, Files, Notes, Settings, Lessons. |
| **Every toolbar** | Top bar (actions), Terminal tab bar, Browser chrome, Files explorer header. |
| **Every status indicator** | ● Simulation Running (pulse), Session active/Starting…, elapsed timer, status bar (IP/hostname/gateway/DNS/uptime), connection dot, live clock, difficulty chip, ✓ Complete, task rings, lock icons on locked tools. |
| **Every empty state** | Files "Select a file…"; "// empty file"; Logs "No events yet."; tasks "Loading tasks…". |
| **Every loading state** | Boot overlay; "Loading room…"; "Starting…" amber; "Connecting…" input placeholder; `▍ running…`; "Loading filesystem…"; "Loading tasks…". |
| **Every error state** | Start-failed toast; terminal red error lines; session expired message; browser "This site can't be reached"; files fetch error; shutdown warn toast. |
| **Every success state** | Simulation Running chip; task completion toast + checkmark + ✓ terminal line; "✓ Complete" + "Room complete" toast with XP; connected green dot. |
| **Every animation opportunity** | Boot steps (340ms each, pop-in); overlay fade (500ms); pulse dot (1.8s); toast slide-in (250ms); panel width (250ms); window focus glow (150ms); task check draw (300ms); progress bars (400ms); terminal autoscroll (smooth). |
| **Every interaction** | Run commands; open/close/min/max/focus windows; drag/resize; expand files; select files; type notes; toggle theme/fullscreen; reset; start-menu launch; hint expand; tab switches; copy lines; navigate browser; collapse panel. |
| **Every shortcut** | Terminal: Enter, ↑/↓, Tab (complete), Ctrl+L (clear), Ctrl+C (interrupt). *Suggested:* Ctrl+Shift+T (new terminal tab), Alt+Tab (window switcher), Ctrl+\\ (command palette), F11 fullscreen, Ctrl+Shift+N (new notes), Ctrl+Shift+F (open files). |
| **Desktop behavior** | Full chrome as designed; multi-window; drag/resize; focus via click. |
| **Tablet behavior** | Workspace chrome too tall; suggest a "zoom/scale" mode where the desktop scales to fit (like RDP display scaling) or a mobile-optimized layout (see below). |
| **Mobile behavior** | *Suggested layout:* split-screen — task panel (top 40%) + terminal (bottom 60%); browser/files/notes open as full-screen sheet; boot simplified (3 steps); status bar collapsed to essentials (IP + clock); tap-to-type on terminal focuses input. |
| **Accessibility** | Terminal input focusable; all windows reachable by keyboard; color+icon for status; toasts announced (`role="status"`/`aria-live`); focus ring on window controls; reduced-motion disables pulse/boot animation speed; text resizes without breaking windows (min window sizes). |
| **Performance** | In-memory engine, sub-second command round-trips; render only visible windows; lazy-load Browser/Files data on open; virtualization if terminal history grows; keep boot under 3s. |
| **Suggested micro-interactions** | Prompt caret blink; command run: input line "pushes" into scroll; completion ring fills when a task passes; window focus glow; task panel collapse chevron rotates; toast progress mini-bar. |
| **Suggested sound effects** | Boot ticks (quiet), command "accept", task-complete chime, flag-capture fanfare, error buzz (all optional/off by default). |
| **Visual inspiration** | Warp Terminal (block terminal), Arc (browser chrome), VSCode (panel discipline), real Linux DEs (window manager), Mr. Robot (boot/monochrome terminals). |
| **Mood** | "You are alone with a machine. It is watching you work." — cinematic, focused, slightly tense but safe. |
| **Color emphasis** | Template accent color threads chrome; green = alive/progress; blue = network/info; yellow = flags/hints. |
| **Spacing style** | 44/30/46px fixed chrome bars; 16px window padding; 12–14px radius windows; mono 13.5px terminal. |
| **Typography hierarchy** | Chrome labels 11–12px (600–800); terminal 13.5px mono; task titles 13–14px; room name 14px (800). |
| **Motion hierarchy** | Cinematic boot → medium window/panel/expansion → small completion/progress → micro hover/caret. |
| **Recommended icons** | terminal, browser, folder, notepad, settings, cpu, flag, search, bell, start, lock, check, copy, spark (all existing). |
| **Expected user emotion** | "I'm inside the machine now." — flow state; satisfaction per completed task; safety (reset always available). |

### 1. Summary
A full simulated desktop where the room is won by operating a real-feeling machine.

### 2. Detailed description
Server boots a room (start API) → returns machine hostname + tasks. Client plays a 7-step boot, opens the terminal maximized, and orchestrates windows, task completion (from exec responses), toasts, reset, and branding from the user's cloned template. All state is session-scoped; the browser app is currently a static target mock.

### 3. Wireframe description
```
┌──────────────────────────────────────────────────────────────┐
│ [flag] Cyber Security Basics [EASY]        ●Running [Session active] [00:12] Reset HideTasks FS ☀ [AV]│
├──────────────┬───────────────────────────────────────────────┤
│ TASK PANEL   │  desktop (template wallpaper)                  │
│ (300px)      │  ├─ icons: Home Term Browser Files Notes Settings Lessons │
│ room name    │  │                                               │
│ EASY · 30min │  ┌───────────────────────────────┐  ┌─────────┐ │
│ ✓ 5/5 tasks  │  │ Terminal ─▢▢×                 │  │         │ │
│ 100/100 pts  │  │ ●Terminal1 | Logs      🔓     │  │ Browser │ │
│ [=======100%]│  │ kali@target:~$ nmap -sV …     │  │ (tiled) │ │
│ machine strip│  │ …output…                      │  │         │ │
│ [Tasks|Hints]│  └───────────────────────────────┘  └─────────┘ │
│ ○task1 ✓2 …  │                                               │
├──────────────┴───────────────────────────────────────────────┤
│ IP 10.10.20.15 Host target GW 10.10.20.1 DNS 10.10.20.10 Up 00:12 ●Connected 14:03:22 │
├──────────────────────────────────────────────────────────────┤
│ [Start ▸] [Terminal][Browser]                        🔔 ☀ 14:03 │
└──────────────────────────────────────────────────────────────┘
```

### 4. Interaction flow
Boot → auto-open terminal → run recon → tasks complete (toasts + panel) → open Browser/Files/Notes as needed → all tasks done → "Room complete" toast → exit via Lessons/Home icon or reset to replay.

### 5. Premium UI recommendations
- **Real browser:** wire the `browser-simulator` (HttpClient/CookieJar/NetworkLog) so `curl` and the browser agree on the same simulated web app.
- **Command palette** (Ctrl+\\): fuzzy search over commands, app opens, room actions, shortcuts — Raycast-in-the-terminal.
- **Session persistence:** restore windows, terminal history, and task state on reload.
- **Window manager polish:** Alt+Tab switcher, snap/quarter tiling, double-click-title maximize (exists), window motion easing.
- **Network explorer panel:** a future "Network" app showing ARP/ports/routes visually (HTB/Wireshark vibe).
- **Completion celebration:** a brief full-desktop flag capture overlay (fanfare) on final task.
- Theme the workspace from tokens (currently hard-coded dark hex).

### 6. Inspiration references
TryHackMe (task/hint panel), Hack The Box (machine UI + terminal), VSCode (panels/docking/shortcuts), Raycast (command palette), Arc Browser (chrome), Warp Terminal (blocks + prompt), Mr. Robot (boot + terminal drama).

---

### 4A. WORKSPACE PANELS — INDIVIDUAL DETAIL

Each panel below documents: Role, Contents, Interactions, States, Suggested upgrades.

#### 4A.1 Desktop
- **Role:** The stage — wallpaper + window layer + icon layer.
- **Contents:** Template gradient wallpaper; 7 desktop icons (single/double-click opens); absolutely-positioned windows; resize-tracking via `ResizeObserver`.
- **Interactions:** Click background clears window focus; double-click icon opens app; drag/resize windows; fullscreen.
- **States:** Booted/not; focus per window; maximized overlay.
- **Suggested upgrades:** Right-click context menu (New Terminal, New Notes, Settings, Refresh desktop); icon label selection; snap guides; wallpaper subtle parallax/drift; multi-desktop (workspaces).

#### 4A.2 Task Panel (right, collapsible)
- **Role:** The mission HUD — "what am I doing and how am I doing?"
- **Contents:** Room name + difficulty chip + minutes; `n/tasks` + `score/pts`; progress bar; ✓ Complete; machine strip (clone → target); Tasks/Hints tabs; task cards (title, description, +pts, completion ring); `<details>` hints.
- **Interactions:** Collapse/expand (chevron); tab switch; hint expand; (future) per-task hint cost.
- **States:** Loading; empty; partial; complete; collapsed (0-width with transition).
- **Suggested upgrades:** Resizable panel; task auto-scroll-to-current; "next objective" highlight; sticky completed checklist; hint-cost deduction feedback.

#### 4A.3 Terminal
- **Role:** Primary control surface — where the room is actually won.
- **Contents:** Tab bar (Terminal 1 | Logs, scroll-lock); banner (distro/kernel, welcome, `ip addr` with `10.10.20.15`); prompt `machine@target:~/`; ANSI parser; syntax highlight (years, IPs, URLs, `CA{…}` flags, paths); copy-per-line; input row with Tab-completion popover; `▍ running…`.
- **Interactions:** Type/Enter/↑↓/Tab/Ctrl+L/Ctrl+C; click-to-focus; scroll-lock toggle; tab switch; copy.
- **States:** Connecting (disabled, amber placeholder); running (spinner line); error (✖ red); completion lines (✓ system); empty (banner only).
- **Suggested upgrades:** Multiple terminal tabs (Ctrl+Shift+T) with per-tab cwd; block "run" button; command palette; inline clickable IPs/URLs; persisted scrollback; timestamps in Logs.

#### 4A.4 Browser
- **Role:** Recon/web surface for target interaction.
- **Contents:** Chrome (back/forward/reload, URL bar with lock+star, tab strip with +); target page (Apache banner card, HTTP-only card, hint card, curl example) or connection-refused error page.
- **Interactions:** Enter URL (normalizes http://); reload returns to target; + "new tab" (currently decorative); Go-to-host recovery button.
- **States:** Target page; error page.
- **Suggested upgrades:** Real simulated browsing via `browser-simulator`; per-tab history; back/forward functional; cookies/session visible; devtools-ish "view source"; network log drawer.

#### 4A.5 Files
- **Role:** Filesystem explorer on the *target* machine (educational: see what you're hunting for).
- **Contents:** Split: tree (42%) + preview (flex). Tree: folders/files with chevron + mode column; preview: path, owner/group/mode, line-numbered content, flag highlighting, "// empty file".
- **Interactions:** Expand/collapse dirs; click file → preview; hover tint; selection highlight.
- **States:** Loading; error; empty preview prompt; no-FS room.
- **Suggested upgrades:** Breadcrumb path bar; tabs of recently viewed files; open-in-terminal (cwd); refresh; column-sortable detail view; copy path.

#### 4A.6 Notes
- **Role:** Personal scratchpad — the learner's own memory, autosaved per room.
- **Contents:** Header ("Notes — autosaved"); textarea with markdown-flavored placeholder; mono font.
- **Interactions:** Type (autosave to localStorage `cyber-arena:notes:{slug}`).
- **States:** Saved indicator.
- **Suggested upgrades:** Markdown preview toggle; timestamp; export/copy; multiple notes; quick-snippet insertion from terminal (e.g., copy flag → paste).

#### 4A.7 Settings
- **Role:** Workspace preferences + environment truth.
- **Contents:** Appearance (theme toggle); Machine template readout; Room readout; simulation disclaimer box.
- **Interactions:** Theme toggle.
- **Suggested upgrades:** Sound toggle; font size; density; command palette shortcut customization; session info (IP, session id).

#### 4A.8 Status Bar
- **Role:** Persistent machine ground-truth strip.
- **Contents:** IP `10.10.20.15` (accent), hostname, gateway, DNS, uptime (timer), connection dot, live clock.
- **Interactions:** None (informational).
- **Suggested upgrades:** Click IP to copy; hover for interface details; port/connection activity indicator; template hostname.

#### 4A.9 Boot Screen (Simulation Loading Screen)
- **Role:** The fiction's "power on" — builds anticipation and masks session start latency.
- **Contents:** Shield logo + "Cyber Arena · Simulated Lab · {machine}"; 7 boot steps (✓ pop-in); gradient progress bar; mono current-step text.
- **Interactions:** None (attract).
- **States:** Running (340ms/step, ~2.9s); done (fade out 500ms).
- **Suggested upgrades:** Skip on repeat visits; per-template boot flavor text (Kali/Windows variants); subtle scanline/vignette; respect reduced-motion (single fade).

#### 4A.10 Notifications (toasts)
- **Role:** System feedback — completions, warnings, errors, info.
- **Contents:** Stack top-right; 4 kinds (success/info/warn/error) with icon + colored left border; auto-dismiss 4.5s; max ~4.
- **Interactions:** None (auto-dismiss). *Suggested:* click to focus related surface; manual dismiss; pause on hover.
- **Suggested upgrades:** Notification center (bell opens history); `aria-live` polite announcements; action buttons on toasts.

#### 4A.11 Top Navigation (top bar)
- **Role:** Global room chrome — identity + state + quick actions.
- **Contents:** Room name + difficulty chip; ● Simulation Running pulse; Session active/Starting; elapsed timer; Reset / Hide tasks / Fullscreen / theme / avatar.
- **Interactions:** Reset (new runId → reboot); collapse panel; fullscreen; theme; avatar→profile.
- **States:** Loading name; connected/starting.
- **Suggested upgrades:** Breadcrumb (Rooms → room name); copy-room-URL; XP ticker; timer pause on tab-hide.

#### 4A.12 Window Manager
- **Role:** Orchestrates floating windows (open/focus/min/max/close/drag/resize/z-order).
- **Contents:** Per-app window state; focus stack; default cascade placement; max rect; minimize→taskbar.
- **Interactions:** Click to focus; title-bar drag; corner resize; double-click maximize; taskbar focus/restore/minimize; desktop clear focus.
- **States:** Focused/unfocused; minimized (hidden, taskbar only); maximized; cascaded overlap.
- **Suggested upgrades:** Alt+Tab switcher; snap regions; window bounds persist; animation on open/close; session restore.

#### 4A.13 Floating panels / popovers
- **Contents:** Terminal Tab-completion popover; start menu (launcher); toasts (overlay); boot overlay (full-screen).
- **Interactions:** Completion popover click-to-insert; start menu click-to-launch (app/locked/command/restart/shutdown); backdrop click closes start menu.
- **States:** Open/closed; locked items.
- **Suggested upgrades:** Unified overlay layer + focus trap + Esc-to-close; command palette as a first-class floating panel.

#### 4A.14 Start Menu (launcher)
- **Role:** The desktop's app launcher + in-room system actions.
- **Contents:** Machine identity header (name + "Cloned snapshot · hostname"); 8 groups (Favorites, Accessories, Development, Information Gathering, Web Applications, Password Attacks, Exploitation Tools, System); item kinds: app / locked (🔒) / command (launches into terminal) / restart / shutdown.
- **Interactions:** Click item → open window / warn locked / inject command / reset / warn "simulation".
- **Suggested upgrades:** Search box (fuzzy); recent apps; keyboard-first navigation (arrow keys); template-branded accent; pin/unpin.

---

## 5. DASHBOARD — `/dashboard`

### Field blueprint

| Field | Detail |
|---|---|
| **Page Name** | Dashboard |
| **Purpose** | Answer "where am I and what's next?" with stats + path progress. |
| **Primary User** | Returning learner checking progress. |
| **Primary Goal** | See progress and click straight back into learning. |
| **User Journey** | Read stats → see current path → Continue learning → rooms/workspace. |
| **Information Hierarchy** | 1) Current level/path 2) Numeric stats 3) Per-path progress. |
| **Sections (top to bottom)** | `> Dashboard` → stat grid (4) → current-path card → learning paths list. |
| **Every card** | 4 stat cards (Total XP, Rooms Completed, Hacker Level, Attack Machine); current-path card; 4 path-progress rows. |
| **Every widget** | Progress bars; stat icon tiles. |
| **Every button** | "Continue learning" (accent); guest "Sign up free". |
| **Every modal** | None. |
| **Every dropdown** | None. |
| **Every table** | None. |
| **Every list** | Learning paths progress list (4). |
| **Every sidebar** | None. |
| **Every navigation item** | Nav links + theme. |
| **Every toolbar** | None. |
| **Every status indicator** | XP value; rooms n/40; Lv; machine name; per-path %; completed check. |
| **Every empty state** | Guest state ("Start your journey"). |
| **Every loading state** | None (sync from context). |
| **Every error state** | None. |
| **Every success state** | Completed paths accent-tinted; progress fills animate. |
| **Every animation opportunity** | Stat count-up on mount; progress bars fill (300ms); machine card icon pulse. |
| **Every interaction** | Continue learning; guest signup. |
| **Every shortcut** | None. |
| **Desktop behavior** | 1000px column; 4-col stats; current path; stacked path rows. |
| **Tablet behavior** | Stats 2-col. |
| **Mobile behavior** | Stats 2-col→1-col; current-path card stacks; CTA full-width. |
| **Accessibility** | Color+text for levels/completion; focus states on CTAs; logical heading order. |
| **Performance** | Sync-rendered from context — trivially fast; no images. |
| **Suggested micro-interactions** | Stat numbers count up; "Continue learning" arrow slides on hover; current-path bar accent sweep. |
| **Suggested sound effects** | None (informational). |
| **Visual inspiration** | VSCode welcome/home, Duolingo progress, HTB dashboard (rank + machines). |
| **Mood** | "Mission control" — calm overview with a clear next action. |
| **Color emphasis** | Green = forward progress; path accent colors for bars; machine template color for its stat. |
| **Spacing style** | 40px gutters; 24px card padding; 14px radius. |
| **Typography hierarchy** | 28px page title (800) → 18px section (700) → 24px stat values (800) → 13–14px meta. |
| **Motion hierarchy** | Stat count (medium) → progress fill (small) → hover (micro). |
| **Recommended icons** | star, flag, shield, cpu, arrow, spark (existing). |
| **Expected user emotion** | "I'm progressing and it's clear what to do next." |

### 1. Summary
A lean progress hub; the "continue learning" funnel.

### 2. Detailed description
Derives everything from auth context (XP, completed rooms, level via `computeLevel`, machine template). Guests see zeroed stats + a signup card.

### 3. Wireframe description
```
> Dashboard
[star Total XP 1200] [flag Rooms 12/40] [shield Lv 2] [cpu Kali]
────────────────────────────────────────────
[Level 2 · Web Exploitation]
  7/10 rooms completed          70%
  [=============------------]
  [Continue learning →]
────────────────────────────────────────────
Learning paths
  Cyber Foundations          100% ████████
  Web Exploitation           70%  ██████─
  OS & Privilege Escalation  0%   █──────
  Web Security Fundamentals  0%   ───────
```

### 4. Interaction flow
Land → read stats → current path → Continue learning → rooms/room.

### 5. Premium UI recommendations
- "Resume last room" hero action with last-room name + thumbnail.
- XP trend sparkline (7-day) — first real chart.
- Fix "Rooms Completed" denominator to the actual catalog (50) or path total (40) consistently.
- Rank + progress-to-next-rank (mirror profile) for motivation.
- Weekly goal ring.

### 6. Inspiration references
HTB (rank/progress), Duolingo (streaks), VSCode home, Notion dashboard calmness.

---

## 6. PROFILE — `/profile`

### Field blueprint

| Field | Detail |
|---|---|
| **Page Name** | Profile |
| **Purpose** | Identity + machine control ("Cloned template") + journey + account. |
| **Primary User** | Signed-in learner personalizing and reviewing. |
| **Primary Goal** | Switch attack machine and review progress. |
| **User Journey** | See identity → switch machine (instant) → scan journey → manage account. |
| **Information Hierarchy** | 1) Identity + rank 2) Machine control 3) Progress 4) Account. |
| **Sections (top to bottom)** | `> Profile` → user card → cloned template grid → your journey → account (confirm sign-out). |
| **Every card** | User card (initials avatar, name, email, XP, rank, joined, rooms, level tile); 10 template cards (active highlighted); journey card; account card. |
| **Every widget** | Avatar initials; app-icon clusters per template; progress bars. |
| **Every button** | Template clone cards; Sign out / Confirm sign out / Cancel. |
| **Every modal** | None (inline confirm). *Suggested:* modal confirm for sign-out. |
| **Every dropdown** | None. |
| **Every table** | None. |
| **Every list** | Template grid (2 groups); path progress list (4). |
| **Every sidebar** | None. |
| **Every navigation item** | Nav links + theme. |
| **Every toolbar** | None. |
| **Every status indicator** | Active template check; XP; rank; Lv; path completion checks; % bars. |
| **Every empty state** | Guest "You're not signed in". |
| **Every loading state** | None (sync). |
| **Every error state** | None. |
| **Every success state** | Active template 2px border + check; theme transition. |
| **Every animation opportunity** | Template card hover lift + border tint; active check pop; progress fill. |
| **Every interaction** | Select machine (persists to workspace); sign out confirm; theme toggle. |
| **Every shortcut** | None. |
| **Desktop behavior** | 960px column; user card row; 2-col+ template grid (auto-fit 200px); journey; account. |
| **Tablet behavior** | Template grid 2–3 col; user card wraps. |
| **Mobile behavior** | Single column; user card stacks; template cards full-width; account actions stack. |
| **Accessibility** | Template cards are buttons with visible active state (border+check, not color alone); contrast on rank chips; focus rings. |
| **Performance** | Sync from context; instant machine switch; no images. |
| **Suggested micro-interactions** | Active template subtle glow; card lift on hover; check draws in; rank badge shimmer on next-rank near. |
| **Suggested sound effects** | Soft "clone" whoosh when switching machines (optional). |
| **Visual inspiration** | GitHub profile (identity layout), Steam profile (identity/status), HTB profile (ranks), Raycast settings rows. |
| **Mood** | Personal, mechanical, "this is my loadout". |
| **Color emphasis** | Template brand colors (active machine); accent for XP/level; red only for sign-out. |
| **Spacing style** | 24–28px card padding; 16px radius; grid gaps 12px. |
| **Typography hierarchy** | 30px title (800) → 24px name (800) → 18px section (700) → 13–14px meta. |
| **Motion hierarchy** | Template switch (small) → progress fill (small) → hover (micro). |
| **Recommended icons** | user, cpu, star, check, spark, flag, shield (existing). |
| **Expected user emotion** | "This is my hacker identity, and I can change my weapon whenever I want." |

### 1. Summary
Identity, machine switching, and journey review in one page.

### 2. Detailed description
Machine templates come from `ATTACK_TEMPLATES`/`LAB_TEMPLATES`; selection calls `selectMachine` (persisted, affects workspace branding). Rank thresholds: Newbie 0 → Script Kiddie 500 → Pentester 1500 → Security Analyst 3500 → Offensive Expert 6000 → Elite Hacker 10000.

### 3. Wireframe description
```
> Profile
┌────────────────────────────────────────────┐
│ [AB]  A. Bello        [Lv 2]              │
│ a.bello@gmail.com                          │
│ 1200 XP · Rank: Pentester · Joined 2026    │
│ 12 rooms completed                          │
├────────────────────────────────────────────┤
│ Cloned template                             │
│ "Attack machines"                           │
│ [cpu] Kali ✓   [cpu] Ubuntu   [cpu] Debian │
│ [cpu] Parrot   [cpu] Windows  [cpu] AD     │
│ "Vulnerable lab machines"                   │
│ [cpu] Metasploitable …                      │
├────────────────────────────────────────────┤
│ Your journey · currently Web Exploitation   │
│ Cyber Foundations ████████ 100% ✓           │
│ Web Exploitation  ██████─  70%              │
│ …                                            │
├────────────────────────────────────────────┤
│ Account · a.bello@gmail.com   [Sign out]   │
└────────────────────────────────────────────┘
```

### 4. Interaction flow
View identity → tap a different template → instant active highlight (workspace will brand on next room) → scan journey → Sign out (confirm) → back to guest.

### 5. Premium UI recommendations
- Template cards with wallpaper thumbnails (same upgrade as signup).
- Next-rank progress bar + "260 XP to Pentester".
- Editable display name + avatar upload.
- Certificates/achievements section (future).
- Per-path room checklists (names, not just counts).
- Modal sign-out confirm.

### 6. Inspiration references
GitHub profile, Steam profile, HTB profile/ranks, Raycast settings rows.

---

## 7. CROSS-PAGE BEHAVIOR MATRIX (responsive + global)

| Concern | Landing | Signup | Rooms | Workspace | Dashboard | Profile |
|---|---|---|---|---|---|---|
| **Desktop** | 3-col features | 460px card | stacked cards 1080 | full desktop | 4-col stats | 2–3 col templates |
| **Tablet** | 2-col | same card | same | scale/zoom mode | 2-col stats | 3-col templates |
| **Mobile** | 1-col, stacked CTAs | near-full card | compact rows | split task/terminal + sheets | 1-col | 1-col |
| **Global nav** | full | full | full | workspace chrome (no global nav) | full | full |
| **Theme** | tokens | tokens | tokens | dark-by-design | tokens | tokens |
| **Shortcuts** | — | Enter | Enter/Space, (n 1-4, / search) | terminal suite + palette | — | — |

---

## 8. GLOBAL NAVIGATION BLUEPRINT (proposal)
- **Marketing/app shell:** keep Nav. Mobile: collapse links into a sheet (hamburger) — logo + CTA remain visible.
- **Workspace:** no global nav (full-screen simulation). Provide "Exit to Rooms" via start menu/System + desktop Lessons icon + a top-bar breadcrumb (Rooms / room) in a future iteration.
- **Primary nav language:** Rooms (learning), Dashboard (progress), Profile (identity). Consider adding a "Progress"/"Stats" tab later for analytics.

---

## 9. FUTURE SURFACES NOTED (for Stitch planning)
Administration, Community (leaderboards), Analytics (charts), Documentation (help/lessons viewer), Developer (command palette/API). See `UI_ARCHITECTURE.md` Part 4 gaps.

---

*End of UX Blueprint. Companion: `UI_ARCHITECTURE.md` (what exists), `docs/UIUX-DESIGN-SPEC.md` (product spec).*
