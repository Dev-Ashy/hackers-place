# Cyber Arena — UI/UX Design Specification

**Version:** 1.0
**Status:** Design reference for the simulation-first workspace redesign
**Scope:** Product vision, design system, information architecture, every page, every component, every room, all user flows, gamification model, accessibility, and a prioritized implementation backlog.
**Companion docs:** `ARCHITECTURE.md` (system design), `PRD.md` (product requirements), `PROJECT_STATUS.md` (room batches).

---

## 1. Overview & Product Vision

### 1.1 What this product is

Cyber Arena is a **cybersecurity learning platform built entirely on simulation**. There are no VMs, no containers, and no real cloud infrastructure for the learner. Every machine, filesystem, service, network, and vulnerability is a deterministic, in-memory simulation that is deep-cloned per student session. The learner experiences this as a real Linux/Windows desktop they have been given access to — a "cloned machine template" — and their job is to complete rooms by running commands, poking web apps, and capturing flags.

**Design mandate:** the UI must *never* reveal that the environment is simulated. Every interaction should feel like a genuine operating system: boot logs, a window manager, a real-feeling terminal, a browser with chrome chrome, a files explorer, and a task panel that looks like a managed lab console.

### 1.2 Product pillars

| Pillar | Meaning in UX |
|---|---|
| **Simulation-first** | Everything the learner touches is a believable machine. No "simulated" or "demo" framing in the experience. |
| **Desktop realism** | Windows can be dragged, resized, minimized, maximized. Boot sequence plays on entry. Status bars show IP/hostname/uptime like a real console. |
| **Progressive disclosure** | Rooms are level-gated; paths unlock as you level up; hints are paid, escalating nudges rather than spoilers. |
| **Gamified mastery** | XP, levels, ranks, progress bars, completion states, and replay encourage continuous progress. |
| **Zero install, instant start** | A room starts in seconds. Templates "clone" instantly. Nothing to download. |
| **Deterministic & safe** | Every learner gets an isolated identical snapshot; a Reset returns the machine to a pristine clone. |

### 1.3 Primary user

**The Career Changer / "Switcher"** (per PRD): no IT background, motivated, learns by doing. They sign up with Gmail, pick an attack machine in 30 seconds, and are guided from `whoami` to exploitation capstones by level-gated learning paths. The entire product is designed so this user never reads a manual before touching a terminal.

### 1.4 Current product state (context for this spec)

- **50 rooms** in `rooms/web` (41 SDK `metadata.yaml` bundles + 9 legacy `room.json` rooms).
- **4 learning paths** gating rooms across 4 levels (10 rooms each).
- **10 cloneable machine templates** (`kali`, `ubuntu`, `debian`, `parrot`, `windows`, `ad` = attack; `metasploitable`, `juice-shop`, `dvwa`, `vulnhub` = lab).
- **6 packages:** `web-app` (Next.js UI), `simulation-engine`, `tool-sdk`, `vulnerability-sdk`, `browser-simulator`, `shared` (stub).
- **Redesign commit `3112b1b`:** introduced templates + template picker, full desktop workspace shell (boot, window manager, terminal/browser/files/notes/settings apps), task panel, status/top bars, notifications.

---

## 2. Design Principles

| # | Principle | Applied as |
|---|---|---|
| 1 | **The machine is the hero** | Wallpaper, hostname, terminal prompt, and status bar all reflect the user's selected template. |
| 2 | **Fiction consistency** | Never surface engine details. Errors read like OS errors (`bash: cmd: command not found`, `No such file or directory`), not "simulation failed". |
| 3 | **One room = one desktop** | The room workspace *is* the desktop. No modal wizard between the learner and the terminal. |
| 4 | **Difficulty is legible** | Color-coded difficulty (easy/medium/hard/insane) everywhere a room is listed. |
| 5 | **Progress is always visible** | Task panel, top-bar chip, dashboard bars, profile journey — no screen shows a room without context. |
| 6 | **Safe failure** | Wrong commands never crash anything; Reset is always one click away and clearly communicated ("Snapshot restored"). |
| 7 | **Low-ceremony onboarding** | Signup asks for machine choice, not a syllabus. First room works with zero prerequisites. |
| 8 | **Consistency over novelty** | One icon set, one token system, one spacing rhythm across marketing, app, and workspace surfaces. |

---

## 3. Information Architecture & Routing

### 3.1 Route map

| Route | Page | Auth | Renderer |
|---|---|---|---|
| `/` | Landing | public | Client component |
| `/signup` | Sign up + machine template picker | public (redirects authed) | Client |
| `/rooms` | Room browser (learning paths) | public; per-path locking for guests | Server → Client (RoomsBrowser) |
| `/rooms/[slug]` | Room workspace (desktop) | public; progress wired when authed | Server → WorkspaceShell |
| `/dashboard` | Learner dashboard | public; guest state variant | Client |
| `/profile` | Profile + template cloning + journey | guest state variant | Client |

### 3.2 API surface (workspace backing)

| Endpoint | Method | Purpose |
|---|---|---|
| `/api/rooms/[slug]/start` | POST | Create session; returns room meta + machine hostname + tasks |
| `/api/rooms/[slug]/exec` | POST | Run one command; returns output/exitCode + newly completed tasks + score |
| `/api/rooms/[slug]/hint` | GET | Fetch a hint by task + index |
| `/api/rooms/[slug]/filesystem` | GET | Target machine's file tree for the Files app |

### 3.3 Navigation model

- **Marketing/app shell:** sticky top nav (64px) — logo `<CYBERARENA/>`, links (Rooms, Dashboard, Profile), theme toggle, XP/level pill, avatar, sign-out.
- **Workspace:** no global nav. Top bar (simulation chip, timer, reset/fullscreen/theme/avatar), status bar (IP, hostname, gateway, DNS, uptime, clock), taskbar (running windows), start menu (template apps), desktop icons, collapsible task panel.
- **Breadcrumb-less by design:** the room is a full-screen, self-contained environment; "back to Rooms" lives in the start menu/panel rather than a header bar.

---

## 4. Design Tokens & Theme System

Single source of truth: CSS custom properties in `globals.css`, consumed by every component (no hard-coded hex in components except icon/semantic colors that map to tokens).

### 4.1 Core tokens

| Token | Purpose | Notes |
|---|---|---|
| `--bg-primary` | Page / desktop base | Dark: near-black; Light: near-white |
| `--bg-secondary` | Nav, panels | Elevated surface |
| `--bg-card` | Cards, windows | Elevated surface + 1px `--border` |
| `--bg-inset` | Inset lists (expanded paths) | Deepest surface |
| `--text-primary` / `--text-secondary` / `--text-muted` | Typography hierarchy | Muted for hints/limits |
| `--border` | Hairlines | `1px solid` everywhere |
| `--accent` | Primary brand action | Green call-to-action across surfaces |
| `--accent-blue` `--accent-yellow` `--accent-purple` `--accent-cyan` `--accent-red` | Semantic accents | Icons, charts, difficulty |
| `--shadow` | Card elevation | Subtle, consistent |
| `--accent-red` | Destructive | Sign out, danger |

### 4.2 Semantic color contracts

| Concept | Color |
|---|---|
| Easy | `#22c55e` |
| Medium | `#f59e0b` |
| Hard | `#f97316` |
| Insane | `#ef4444` |
| Path Lv1 (Cyber Foundations) | `#22c55e` |
| Path Lv2 (Web Exploitation) | `#3b82f6` |
| Path Lv3 (OS & Privesc) | `#8b5cf6` |
| Path Lv4 (Web Security Fundamentals) | `#f59e0b` |
| Online / running | pulsing green dot |

### 4.3 Theme behavior

- `theme.tsx` provider persists preference (localStorage), toggles `dark`/`light` class.
- Nav toggle = sun/moon; workspace top bar toggle mirrors it.
- Templates supply **wallpapers** as CSS gradients tuned to the distro brand (e.g., Kali blue glow, Ubuntu ember, Debian crimson, Windows azure, AD indigo, lab greens/ambers/reds).

### 4.4 Typography & spacing

- Headings: 800 weight, tight tracking (`-0.5px` to `-1px`), 20–48px.
- Body: 14px default, 13px secondary, 11–12px overlines/labels (uppercase, letter-spaced for section labels).
- Spacing rhythm: 4px base; cards 14–16px radius; inline padding 12–20px; page gutters 24px; max content width 960–1080px for app pages.
- Mono face reserved for terminal/command surfaces only.

---

## 5. Component Inventory

### 5.1 Shared building blocks (`components/`)

| Component | Role |
|---|---|
| `icons.tsx` | Inline SVG icon system; `Icon name={IconName}` + color/size/strokeWidth. Icons: terminal, browser, folder, settings, star, shield, flag, lock, check, chevron, arrow, cpu, search, spark, globe, user, moon, sun, x, python, vscode, burp, tools, notepad. |
| `Nav.tsx` | Sticky app nav (logo, links, theme, auth state). |
| `RoomsBrowser.tsx` | Path-gated room list (see §6.3). |
| `theme.tsx` / `auth.tsx` | Providers for theme + Google-OAuth session, level, XP, template. |

### 5.2 Workspace component tree (`components/workspace/`)

```
WorkspaceShell
├── BootOverlay            (7-step boot log, ~340ms/step, fade out)
├── TopBar                 (simulation chip ●, "Session active", timer, Reset, fullscreen, theme, avatar)
├── StatusBar              (IP 10.10.20.15, hostname, gateway 10.10.20.1, DNS 10.10.20.10, uptime, clock)
├── DesktopIcons           (template apps, double-click to open)
├── StartMenu              (START_GROUPS grouped app list; locked apps → "not available" toast)
├── Taskbar                (open windows, click to focus/restore)
├── TaskPanel              (collapsible 300px: diff badge, progress %, score, tasks, hints, machine strip)
├── WindowManager          (per-app state, focus z-order, runId-based reset)
│   ├── DesktopWindow      (drag, resize, min/max/close, focus, WindowRect)
│   ├── TerminalApp        (see 5.3)
│   ├── BrowserApp         (chrome chrome + target page)
│   ├── FilesApp           (tree from /filesystem)
│   ├── NotesApp           (localStorage scratchpad)
│   └── SettingsApp        (display/theme/session controls)
└── Toasts                 (completions, notifications, resets)
```

### 5.3 TerminalApp behaviors

- Backed by `POST /api/rooms/[slug]/exec`.
- Shell-feel: prompt `machine@target:~$` (uses the *attack box* template hostname), ANSI output parsing, command history (↑/↓), Tab autocomplete, `Ctrl+L` clear, `Ctrl+C`.
- Two tabs: **Terminal 1** (interactive) and **Logs**.
- Per-line copy affordance; banner prints the target IP (`10.10.20.15` for the demo target) on start.
- Error paths mimic bash: `command not found`, exit code 127 when a command is blocked by the room's `allowedTools`.

### 5.4 Machine template model (`lib/templates.ts`)

| Field | Description |
|---|---|
| `id` | `TemplateId` union (10 values) |
| `name`, `os`, `flavor` | Display identity |
| `group` | `attack` \| `lab` (drives picker sections) |
| `tag` | "Attack box" / "Vulnerable lab" |
| `color`, `hostname`, `wallpaper` | Branding injected into workspace |
| `apps[]` | Desktop icons + start-menu entries (vary per template) |

App sets: Kali (Terminal, Browser, Burp Suite, Python, Tools, Files, Settings), Ubuntu (Firefox, Terminal, Python, Burp, VS Code, Tools), Debian (Terminal, Browser, Text Editor, Files, Tools, Settings), Parrot (Terminal, Browser, Python, Tools, Files, Settings), Windows (Terminal, Edge, Explorer, Notepad, Tools, Settings), AD (Terminal, Edge, Explorer, Notepad, AD Tools, Settings), lab boxes (Browser, Terminal, Tools).

---

## 6. Pages & Screens

### 6.1 Landing `/`

- Hero: "Learn Cybersecurity Through **Simulation**" + sub-line about cloning machine templates with zero VMs.
- CTAs: "Get Started Free" (→ signup) and "Browse Rooms".
- Stats band (overlap hero): 50+ Rooms, 4 Learning Paths, 10+ Tools Simulated, 10 Templates.
- Features grid (6): Cloneable Machine Templates, Real Tool Behaviour, Guided Learning Paths, Gamified Progress, Realistic Targets, Hints When Stuck.

### 6.2 Signup `/signup` (auth + template picker)

Flow: Google OAuth → profile form → **clone a machine template** (the picker replaces the old 4-distro radio list). Template cards render: color chip, name, flavor, apps (icons + count), tag (Attack box / Vulnerable lab). Default selection = Kali. Selection persists to the user record (`machineId: TemplateId | null`).

### 6.3 Rooms browser `/rooms`

- Header: "Rooms" + level chip ("Your level", completed count badge).
- Guest banner: sign-up CTA explaining progress/level/unlock benefits.
- **Path cards** (one per learning path): color icon tile, LEVEL badge, title, tagline, description, stats (N rooms · N pts), progress bar, "Start Learning"/"Close"/"Locked" control.
  - Locked when `level < path.level` (lock icon + "Requires Level N", non-interactive).
  - "Completed" state when all path rooms done.
- Expanded card lists path rooms in order: completion ring (✓/index), name, difficulty (colored), category (colored), ~minutes, points, "Start"/"Replay" CTA.

### 6.4 Dashboard `/dashboard`

- Stat grid (4): Total XP, Rooms Completed `n/40`, Hacker Level, Attack Machine (name + template color).
- Current path card: title, room progress bar, "Continue learning".
- Guest state: "Start your journey" card (sign-up CTA).
- Learning paths list: all 4 paths with per-path progress bars and Lv badges.

### 6.5 Profile `/profile`

- User card: gradient initials avatar, name/email, XP, rank, joined date, rooms completed, level tile.
- **Cloned template** section: two groups (Attack machines / Vulnerable lab machines), grid of clone cards; active template highlighted (2px color border + check); click to `selectMachine(id)`; tooltip "Clone {name}".
- Your journey: current path summary + per-path progress.
- Account: email + sign out with two-step confirm ("Confirm sign out" / "Cancel").
- Guest state: sign-in prompt card.

### 6.6 Room workspace `/rooms/[slug]` — the centerpiece

Entry behavior:
1. Server page loads `WorkspaceShell`.
2. **Boot sequence** plays (~2.4s, 7 lines) building believable tension, then fades to desktop.
3. Desktop renders the **template branding** (wallpaper + hostname), a pulsing green "● Simulation Running" chip, and the target machine's identity in the status bar.

Chrome layout:

| Region | Contents |
|---|---|
| Top bar | Simulation chip, "Session active", elapsed timer (`formatElapsed`), Reset, Fullscreen, theme, avatar |
| Status bar | Target IP `10.10.20.15`, hostname, gateway `10.10.20.1`, DNS `10.10.20.10`, uptime, live clock |
| Desktop | Icons per template; double-click launches apps |
| Task panel (right) | Collapsible 300px; diff badge (hint available), progress %, score, task checklist with per-task state, hint tiers, machine identity strip |
| Taskbar | Running windows; click to focus/restore |

Key interactions:
- **Reset** remounts the workspace with a new `runId` (fresh boot, fresh session) — communicated as restoring the snapshot.
- **Fullscreen** toggles immersive mode.
- **Task completion** pushes a toast and updates the panel live (server returns `newTasks` + `score` on the exec response).
- **Locked template apps** show "not available in this room" toasts rather than dead buttons.

### 6.7 Terminal / Browser / Files / Notes / Settings (in-workspace)

- **Terminal:** primary tool surface (§5.3).
- **Browser:** chrome (address bar, back/forward/reload) loading the room target (e.g., `http://10.10.20.15`); renders the target page; unknown hosts show a believable error page.
- **Files:** expandable tree from `GET /filesystem`; icons for dirs/files; breadcrumb path; the target machine's file layout (e.g., `/home/analyst/flag.txt`).
- **Notes:** per-room scratchpad persisted to localStorage (`cyber-arena:notes:{slug}`) — survives refresh, resets with the room if user clears.
- **Settings:** theme, display density, session info, reset.

---

## 7. Core User Flows

### 7.1 New user → first flag (happy path)

1. Landing → "Get Started Free".
2. Google sign-in → machine picker → pick **Kali** (default) → account created.
3. `/rooms` → Cyber Foundations (Lv 1, unlocked) → **Cyber Security Basics** → Start.
4. Boot sequence → desktop (Kali wallpaper, `kali@kali` prompt).
5. Task panel shows 5 objectives; hints are one click away.
6. `whoami`, `ls -la /home/analyst`, `cat` briefings, read the flag.
7. Task panel checkmarks animate; toast + XP; score accumulates.
8. Dashboard/Profile reflect the completed room; next room unlocks in-path.

### 7.2 Level gating / progression

- `computeLevel(completedRooms)` scans paths; completing all 10 rooms of a path raises level to `path.level + 1` (capped at 4).
- Locked paths render dimmed with "Requires Level N"; the only way up is finishing rooms.

### 7.3 Template cloning

- Signup (initial) or Profile ("Cloned template") → select any template → instant re-skin of the attack box (wallpaper, hostname, app set) for all future rooms.
- Room **targets are unaffected** — templates only change the attack box, never the target machine defined by `machine.yaml`/`room.json`.

### 7.4 Hint consumption

- Task panel "Hint" reveals progressive tiers; each hint is index-addressable (`GET /hint?taskId&index`); SDK rooms model hint *cost* (e.g., 3/5 points) as a future gamification lever.

### 7.5 Reset / recovery

- Reset → new `runId` → fresh boot → pristine clone of both attack box and target; user is never stranded in a broken state.

### 7.6 Session expiry / errors

- Server returns `"Session expired. Reload the page."` on a stale `sessionId`; the workspace detects it and prompts a fresh start.

---

## 8. Workspace Experience Detail

### 8.1 Window manager

- `AppId` set: terminal, browser, files, notes, settings.
- State: `Partial<Record<AppId, Win>> | null`; `openWindow(appId)` default-sizes + centers; focus z-order management; desktop windows are draggable (title bar), resizable (edge handles), and support minimize/maximize/close.
- All sizing constrained to the viewport; fullscreen toggle lifts a window above chrome.

### 8.2 Believability details

- Boot log lines are OS-flavored (kernel/init messages), not product-flavored.
- Terminal banner prints the target IP once on start.
- Status bar uptime ticks; clock ticks.
- Pulsing "Simulation Running" chip keeps the state legible.

### 8.3 Task panel

| Element | Behavior |
|---|---|
| Collapse rail | 300px panel; collapses to a thin rail with expand affordance |
| Diff badge | Pulsing "new" indicator when a hint is available |
| Progress | `%` bar = completedTasks/totalTasks |
| Score | Current score / max from room definition |
| Task list | Each task: title, description, state (pending/complete), hint affordance |
| Machine strip | Target hostname + IP + OS for grounding |

---

## 9. Room Content & Simulation Coverage

### 9.1 Room formats

- **SDK bundle** (41 rooms): `metadata.yaml`, `machine.yaml`, `objectives.yaml`, `flags.yaml`, `hints.yaml`, `tools.yaml`, `vulnerabilities.yaml`, optional `webapp.yaml`, `lesson.md`. Loaded via `RoomLoader` → validated `RoomBundle` → `RoomDefinition`.
- **Legacy `room.json`** (9 rooms): single self-contained file; the loader transparently falls back to it.

### 9.2 RoomDefinition & task model

```
RoomDefinition { id, name, slug, description, difficulty, category,
  estimatedMinutes, points, author, requiredSkills, learningOutcomes,
  allowedTools, machine, webApp?, tasks[] }
RoomTask { id, title, description, hints[], points,
  completion: { type, target } }
```
Completion types: `command-executed` (regex against command), `flag-captured` (machine flags), `vulnerability-exploited`, `objective-completed`. Scoring is additive over task points; max = `definition.points`.

### 9.3 Example room anatomy (SDK — `cyber-basics`)

- Machine `training-station` (linux, `eth0 10.10.10.20`), ssh OpenSSH 8.2p1, user `analyst`.
- Filesystem: `/home/analyst/flag.txt` (`CA{w31c0me_t0_cyb3r_s3cur1ty}`), `todo.txt`, `/etc/shieldcorp/briefings/cia-triad.txt`, `threat-actors.txt`.
- 5 objectives: `whoami` (10) → `ls -la` (15) → read CIA briefing (20) → flag `CA{kn0w_y0ur_adversary}` (25) → onboarding flag (30).
- `tools.yaml`: allowed `[whoami cat ls cd pwd head tail grep echo clear]`, restricted `[rm dd shutdown]`.
- Vuln `verbose-banner` (low, info disclosure on 22).

### 9.4 Example legacy room (`demo-first-hack`)

- Target `demo-target` 10.10.20.10, ports 22 + 80 (Apache 2.4.41), db `demoapp` (users table), sqli-login page whose dashboard reveals flag `CYBER{d3m0_f1rst_h4ck_0k}`.
- 4 tasks: nmap recon (25) → curl home (25) → SQLi bypass (50) → capture flag (50).

### 9.5 Full room inventory (50)

#### Cyber Foundations — Lv 1 (10)
| Room | OS | Focus |
|---|---|---|
| Cyber Security Basics | linux | CIA triad, threat actors, onboarding flags |
| Linux Command Line | linux | FS layout, navigation, grep/find |
| Networking Fundamentals | linux | OSI, IP, TCP/UDP, ports, DNS |
| HTTP Request Engineering | linux | Request/response anatomy, headers, status codes |
| Web Servers & Apps | linux | LAMP stack, sessions, cookies |
| OSINT Reconnaissance | linux | Methodology, Google dorking, pivot |
| Network Discovery | linux | Host discovery, ICMP, ARP, mapping |
| Bash Scripting | linux | Variables, loops, conditionals, automation |
| Hashing & Password Security | linux | Hash functions, salts, rainbow tables, cracking |
| Crypto Fundamentals | linux | Symmetric vs asymmetric, TLS, certs, base64 |

#### Web Exploitation — Lv 2 (10)
| Room | OS | Focus |
|---|---|---|
| HTTP Requests & Responses | linux | Methods, status codes, headers, redirects |
| Cookies & Sessions | linux | Set-Cookie, replay, session fixation |
| Authentication & Authorization | linux | Default creds, IDOR, privilege escalation |
| SQL Injection Basics | linux | Login bypass via comment-out |
| SQL Injection Advanced | linux | ORDER BY column count, UNION extraction |
| XSS Reflected | linux | Input reflection, script payload execution |
| XSS Stored | linux | Guestbook persistence, admin session steal |
| CSRF | linux | Forged money transfer without CSRF token |
| File Upload Vulnerabilities | linux | PHP webshell upload → RCE → flag |
| Web Exploitation Lab | linux | Capstone chain: SQLi → access control → upload → RCE |

#### OS & Privilege Escalation — Lv 3 (10)
| Room | OS | Focus |
|---|---|---|
| Linux Fundamentals | linux | Kernel info, system accounts, processes |
| Linux File Permissions | linux | rwx bits, groups, chmod |
| Linux Users & Groups | linux | Enumeration, su, credential leaks |
| Linux SUID Privesc | linux | Misconfigured setuid binaries |
| Linux Cron Exploitation | linux | Writable cron scripts, root backdoor |
| Linux Privesc Lab | linux | Capstone: web account → sudo misconfig → root |
| Windows Fundamentals | linux→win | whoami, ver, systeminfo, dir, type |
| Windows Permissions | windows | ACLs, icacls, grant yourself access |
| Windows Services | windows | sc config, unquoted service path, planted binary |
| Windows Privilege Escalation | windows | Stored creds, admin password in script, switch user |

#### Web Security Fundamentals — Lv 4 (10)
| Room | OS | Focus |
|---|---|---|
| HTTP Fundamentals | linux | curl interaction, methods, headers, status |
| Linux Fundamentals | linux | (refresher) |
| Nmap Basics | linux | Port scanning, service detection |
| Dir Enumeration | linux | gobuster, hidden dirs |
| SQLi Basics | linux | Login bypass + flag capture |
| XSS Basics | linux | Reflected & stored identification |
| CSRF Basics | linux | Missing-token forgery |
| File Upload Basics | linux | Unrestricted upload risk |
| Auth Bypass | linux | Enumeration + cookie manipulation + SQLi |
| Final Capstone | linux | Recon → hidden endpoints → multi-vuln → final flag |

#### Cross-track bonus / standalone (10)
| Room | OS | Focus |
|---|---|---|
| Demo: Your First Hack | linux | 10-minute guided first flag |
| Active Directory Fundamentals | windows | Domains, forests, DC, OUs |
| Kerberos Fundamentals | windows | kinit/klist, ticket-based access |
| LDAP Enumeration | windows | ldapsearch, users, groups, service accounts |
| SMB Authentication | windows | Share enumeration, connect, restricted files |
| Domain Enumeration Challenge | windows | Guided AD assessment, user→backup→admin |
| Incident Response | linux | Alert triage, rogue process, containment |
| Log Analysis | linux | Server logs, brute-force traces |
| Malware Analysis | linux | Static analysis, strings, beacon address |
| Network Traffic Analysis | linux | pcap triage, exfiltration, embedded flag |
| Threat Hunting | linux | Hypothesis-driven host hunt, persistence |

> The 4 paths reference a subset (40 rooms); the remaining rooms (AD/Kerberos/LDAP/SMB/blue-team/traffic/hunting/malware) surface as standalone content for future paths.

### 9.6 Simulated tools (registered in the engine)

`nmap` (NmapTool), `curl` (CurlTool), `ping`, `nc`/`netcat`, `ssh` (tool-sdk factories), `gobuster dir` (wordlist bruteforce vs virtual web app), plus shell builtins (ls, cd, cat, pwd, whoami, grep, find, head, tail, echo, clear, uname, ip, ifconfig, ps, smbclient, ldapsearch, klist, kinit, icacls, sc, etc. per room).

### 9.7 Simulated web apps

VirtualWebApp serves pages with real request routing, session cookies, and a database; page types: `static`, `sqli-login`, `vuln-website` templates, SDK `template` builds. Flags embedded in pages are auto-captured on curl/response.

### 9.8 Vulnerability SDK coverage

Detectors shipped: SQLi, XSS, CSRF, SSRF, Command Injection, File Upload — each with detection patterns (input-reflection, error-leakage, timing, behavioral) and exploit steps; rooms surface them via `vulnerabilities.yaml`.

---

## 10. Gamification & Progress Model

| Mechanic | Definition | Where surfaced |
|---|---|---|
| XP | Accumulated from completed room points (task-based scoring) | Nav pill, dashboard stat, profile |
| Level | `computeLevel`: complete all rooms of a path → level+1; max 4 | Nav pill, dashboard, profile, path locking |
| Rank | XP thresholds: Newbie 0 · Script Kiddie 500 · Pentester 1500 · Security Analyst 3500 · Offensive Expert 6000 · Elite Hacker 10000 | Profile |
| Completion | Per-room checkmark; per-path "Completed" state; replay allowed | Rooms browser, dashboard, profile |
| Hints | Progressive, index-addressable, cost-modelled in SDK | Task panel |
| Score | In-session cumulative task points | Task panel |
| Timer | Session elapsed | Workspace top bar |

---

## 11. Non-Functional UX, Accessibility & Performance

### 11.1 Performance budget
- Boot sequence ≤ 3s, then desktop interactive.
- Command round-trips feel sub-second on LAN dev; server is in-memory (deep-cloned machines), no per-command disk I/O.
- Rooms index page is a static server render (filesystem read once at request); client only hydrates the interactive browser.
- All CSS inline styles / tokens — no runtime style-injection.

### 11.2 Accessibility
- Color not the only signal: difficulty also conveyed by text labels; completion also via ✓ icons; status also by text.
- Interactive card headers are `role="button"` with keyboard handlers (Enter/Space).
- Icon buttons carry `aria-label`/`title` (theme toggle, sign-out, window controls).
- Focus states rely on border/background contrast; contrast validated against dark + light tokens.
- Theme toggle is fully functional in both modes; wallpapers stay low-contrast behind text.

### 11.3 Resilience
- Every user action that mutates state is idempotent in the UI: Reset generates a new `runId`; stale-session errors offer reload; notes persist independently of the machine.
- No crash can corrupt state: window manager state is in-memory and rebuilt on boot.
- Server-side singleton engine with per-user `sessionId` isolation keeps learners fully separated.

### 11.4 Security posture (product-facing)
- Flags validated in constant time; hashed via sha256; room completion only via the engine's authoritative checks (never client-side).

---

## 12. Implementation Backlog & Priority Matrix

### 12.1 Status legend
`[x] Done` · `[~] Partial` · `[ ] Planned`

### 12.2 Backlog (P0 → P3)

**P0 — Foundation (complete in commit `3112b1b`)**
- [x] Machine template system (10 templates, picker in signup/profile, branding/hostname/apps in workspace)
- [x] Full desktop workspace shell (boot, window manager, taskbar, start menu, desktop icons, toasts)
- [x] Terminal, Browser, Files, Notes, Settings app windows
- [x] Collapsible task panel with tasks/hints/progress/score
- [x] Top bar + status bar (IP/hostname/gateway/DNS/uptime/clock)
- [x] `/filesystem` API route + Files app tree
- [x] Typecheck + build green; live API verified

**P1 — Experience hardening**
- [ ] Interactive browser: adopt `browser-simulator` package (HttpClient, CookieJar, NetworkLog) for real in-room browsing instead of static page rendering — closes the "static Browser tab" gap
- [ ] Hint cost deduction UI (consume hint cost from task points, per SDK `hints.yaml` cost)
- [ ] Command palette / search in start menu
- [ ] Session persistence across reloads (restore open windows, terminal history, task state)
- [ ] Mobile/tablet fallback layout for the workspace (zoom/scale window mode)
- [ ] Accessibility audit pass: full keyboard navigation of workspace, focus rings, ARIA for windows

**P2 — Content & engagement**
- [ ] Add remaining standalone rooms (AD/Kerberos/LDAP/SMB/blue-team/traffic/hunting/malware) into new paths or Lv-gated side tracks
- [ ] Lesson viewer in workspace (render `lesson.md` as a readable in-workspace pane)
- [ ] Multi-target rooms (attack box → network of 2–3 targets)
- [ ] Achievements/badges surface (per-path, per-technique)
- [ ] Streak + daily challenge entry points
- [ ] Leaderboards (optional, per-path) with privacy toggle

**P3 — Polish & scale**
- [ ] Window snapping + tiling, per-app settings persistence
- [ ] Custom wallpaper/theming per user
- [ ] Voiceover/gamepad-free accessibility parity
- [ ] Workspace telemetry (completion paths, hint usage) for learning analytics
- [ ] i18n foundation (tokenized strings pass)

### 12.3 Priority rationale
- P1 Interactive browser is the highest-leverage next step: it makes recon rooms (curl-reliant flows) fully believable in the desktop metaphor and uses an already-shipped, tested package.
- Hint cost UI closes the loop on the SDK's hint economy already present in authored rooms.
- Persistence across reloads removes the single most likely learner frustration (lost terminal state).

---

*End of specification. Maintained alongside `ARCHITECTURE.md`, `PRD.md`, and `PROJECT_STATUS.md`.*
