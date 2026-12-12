# OS_SIMULATION_ARCHITECTURE.md — From Command Simulator to Operating System Simulator

**Purpose:** The architectural blueprint for evolving Cyber Arena from a *command simulator* (terminal → engine → output) into a full *operating system simulator* where the terminal is just one application, every app is a peer over one shared machine state, and everything serializes to JSON.

**Grounding:** Everything in this document references code that already exists in the repo (verified against source). New/modified pieces are marked `NEW`. Companion docs: `ARCHITECTURE.md`, `UI_ARCHITECTURE.md`, `UX_BLUEPRINT.md`, `docs/UIUX-DESIGN-SPEC.md`.

---

## 1. The Core Shift

### 1.1 Today (command simulator)

```
Browser → Frontend → [Terminal] → Simulation Engine → Command Output
```

The terminal is the **only** window into the machine. The UI renders what commands print. The machine state is implicitly whatever the last command revealed.

### 1.2 Target (operating system simulator)

```
Browser
 └─ Cyber Arena Frontend (web-app)
     └─ Desktop OS Layer (client — ephemeral chrome)
         Desktop · Taskbar · Launcher · Overview · Notifications UI ·
         Window Manager · Clipboard UI · Boot/Lock/Login screens
             │
             ▼  (one shared, serializable state + events)
     Simulation OS Layer (server — the machine + kernel services)
         VirtualFileSystem · VirtualUsers · VirtualNetwork · VirtualServices ·
         VirtualDatabase · VirtualWebApp ·
         NEW: ProcessManager · PackageManager · ServiceManager ·
              NotificationStore · Clipboard · ThemeManager · Scheduler ·
              HistoryStore · DesktopConfig · StateStore
             │
             ▼
     Existing Simulation Engine (CommandProcessor, RoomEngine, plugins)
```

**The single rule:** the machine is state; apps are consumers. The terminal, the file explorer, the settings panel, the browser, and the system monitor all read and write the **same** machine state. `ps aux` in the terminal and "System Monitor" both call `processManager.getProcesses()`.

### 1.3 Principles

1. **Don't simulate commands. Simulate an operating system.** Commands become thin readers/writers over state, exactly like real syscalls.
2. **One source of truth.** Every mutation flows through the OS services; nothing is faked independently in a component.
3. **Everything is JSON.** Any point in the machine can be serialized, stored, and restored.
4. **The UI must never reveal the simulation.** The fiction is a real machine; only the Settings app's disclaimer and the boot screen acknowledge it.
5. **Your own identity, not a clone.** Cyber Arena Desktop is *inspired by* GNOME/KDE/Windows but is its own product (§11).

---

## 2. What Already Exists (the backend you already own)

The engine already models nearly every OS subsystem. This is the strongest possible starting position — the missing work is mostly *exposing* this as shared mutable state + building the desktop chrome.

| OS subsystem | Existing code (verified) | Capability today |
|---|---|---|
| Filesystem | `VirtualFileSystem` (`virtual/VirtualFileSystem.ts`) | `readFile`, `writeFile`, `mkdir`, `rm`, `ls(showHidden)`, `exists`, `getSize`, `chmod`, `chown`, `find`, `getAllPaths`, `resolvePath` (`~`, `.`, `..`), `clone` |
| Users & permissions | `VirtualUsers` (`virtual/VirtualUsers.ts`) | `authenticate`, `switchUser`, `canSudo`, `getCurrentUser`, `getAll`, per-user `setEnvironment` |
| Network | `VirtualNetwork` (`virtual/VirtualNetwork.ts`) | interfaces, open ports, `setPortState`, `resolveDns`/`reverseDns`, `isAllowed`, `ping`, `nmapScan`, connections |
| Services | `VirtualServices` (`virtual/VirtualServices.ts`) | `getById/ByPort/ByName/All`, running-state readout (used by `Machine.getState`) |
| Database | `VirtualDatabase` (`virtual/VirtualDatabase.ts`) | schemas, tables, rows, `executeQuery`, `simulateInjection` |
| Web app | `VirtualWebApp` + `webapp-templates` + `VulnerableWebsite` | request routing, sessions, cookies, templates, vulnerable pages |
| Browser engine | `browser-simulator` package (NOT wired to UI) | `Browser`, `HttpClient`, `CookieJar`, `History`, `SessionStorage`, `LocalStorage`, `DownloadSimulator`, `NetworkLog`, HTML→text/link/form extraction |
| Flags/objectives/vulns | `Machine` + `FlagSystem` | capture, validate (constant-time), hash, objectives, vulnerability prereqs |
| Session isolation | `Machine.clone()` | deep-clone per student (no VMs) |
| **Serialization** | `Machine.toDefinition()` + `Machine.getState()` + `StateManager` | full machine ⇄ JSON round-trip; event-sourced history + snapshots + restore |
| Installed apps | `Machine.getInstalledApps()` / `hasApp()` | app registry exists; no package-manager commands yet |
| Gamification | `XpSystem`, `AchievementSystem`, `LearningPathManager`, `Leaderboard` | XP, levels, achievements, leaderboards (unused by UI so far) |
| Auth / Persistence | `AuthManager`, `PersistenceAdapter`, `MemoryAdapter` | user auth; pluggable storage backends |
| Room/training | `RoomEngine`, `RoomLoader`, `Room SDK` | tasks, hints, scoring, objective checks, `checkTaskCompletion` |

### 2.1 Honest gaps (what's missing)

| Missing | Detail |
|---|---|
| **Process table** | `Machine.startProcess()` returns a PID but stores nothing — no `ps`/`top`/System Monitor backing. |
| **Package manager** | `installedApps` exists but no `apt`/`snap`/`flatpak` commands mutate it. |
| **Service control** | `VirtualServices` reads config/running state; `systemctl start/stop/enable` semantics are partial. |
| **Desktop state** | `desktop.json`, dock favorites, panel prefs, wallpaper/theme/accent — all client-only today. |
| **Notification store** | Toasts are ephemeral React state; no `notificationStore` the OS/apps can push to. |
| **Clipboard** | No simulated clipboard shared between apps/terminal. |
| **Scheduler** | `crontab`/`run-cron` exist as room extensions; no general scheduler service. |
| **Explorer mutations** | VFS supports CRUD but the Files UI only reads; no rename/move/copy/paste/drag/properties wiring. |
| **Browser wiring** | `browser-simulator` is built and tested but not connected to the UI; the in-app browser is a static mock. |
| **Persistence hookup** | `toDefinition`/`StateManager` exist; nothing persists a room session across reloads/visits. |

---

## 3. Target Architecture

### 3.1 Two layers, one contract

**Layer A — Desktop OS Layer (client, `web-app`, ephemeral chrome):**
Window manager state, open apps, taskbar, launcher, overview, notification UI, boot/lock/login stages, drag/resize/snap. Ephemeral *except* where it must survive reload (window layout, pinned apps, wallpaper/theme) — that part serializes too.

**Layer B — Simulation OS Layer (server, `simulation-engine`, machine semantics):**
Everything with meaning inside the machine: files, users, processes, services, packages, network, web apps, notifications, clipboard, scheduler, themes, history. One `SimulatedOS` facade owns/coordinates the subsystems and exposes:
- a single **read** API (`getState()` → one serializable bundle)
- a single **mutation** API (commands + OS service methods)
- a single **event stream** (using the existing `EventBus`)

### 3.2 `SimulatedOS` facade (NEW)

```
class SimulatedOS {
  machine: Machine;            // existing: fs, users, network, services, database, webApp
  processes:   ProcessManager;     // NEW
  packages:    PackageManager;     // NEW
  services:    ServiceManager;     // wraps VirtualServices + systemctl semantics
  notifications: NotificationStore; // NEW
  clipboard:   Clipboard;           // NEW
  desktop:     DesktopConfig;       // NEW — desktop.json
  scheduler:   Scheduler;           // NEW — cron jobs
  history:     HistoryStore;        // NEW — command, browser, file recents
  stateStore:  StateStore;          // NEW — save/resume bundles
  state:       MachineState;        // existing
  eventBus:    EventBus;            // existing — all mutations emit events
}
```

### 3.3 The shared state contract (the core deliverable)

A single serializable bundle that is the whole machine:

```jsonc
// SimulatedOSState — extension of MachineDefinition (already serializable)
{
  // Existing MachineDefinition fields (id, hostname, os, interfaces, ports,
  // services, filesystem, users, databases, vulnerabilities, flags,
  // objectives, environment, installedApps, enforcePermissions, domain, ...)
  "filesystem": { /* VFS root — already round-trips via toDefinition */ },
  "users": [ /* MachineUser[] — already round-trips */ ],
  "installedApps": ["nmap", "curl", "firefox"],

  // NEW — OS services
  "processes":    [{ "pid": 1001, "name": "sshd", "command": "/usr/sbin/sshd -D",
                     "user": "root", "state": "running", "cpu": 0.1, "mem": 2.3 }],
  "packages":     [{ "name": "nginx", "version": "1.18.0", "state": "installed",
                     "source": "apt" }],
  "services":     [{ "name": "ssh", "port": 22, "running": true, "enabled": true,
                     "status": "active (running)" }],
  "notifications":[{ "id": "n-1", "kind": "success", "title": "Package installed",
                     "message": "nginx 1.18.0 installed", "at": 1712_345_678 }],
  "clipboard":    { "text": "flag{fake}" },
  "desktop":      { "icons": ["Home","Terminal","Firefox","Files","Trash"],
                    "dock": ["terminal","files","browser","settings"],
                    "wallpaper": "kali", "accent": "#3f86c9", "theme": "dark" },
  "scheduler":    [{ "minute": "*", "hour": "*/5", "command": "/opt/cleanup.sh",
                     "user": "root", "lastRun": null }],
  "history":      { "commands": ["nmap -sV 10.10.10.20"], "browser": ["http://10.10.10.20"],
                    "files": ["/etc/passwd"] }
}
```

**Event contract (reuse `EventBus`):** every mutation emits an event that any app can subscribe to —
`file-changed`, `process-started/stopped`, `package-installed/removed`, `service-restarted`, `user-switched`, `flag-captured`, `objective-completed`, `notification-pushed`, `desktop-changed`, `clipboard-changed`, `state-restored`.

**The rule that makes `ps aux` == System Monitor true:** terminal commands and GUI apps call the *same* OS service methods. The CommandProcessor becomes a thin adapter: `ps` → `processManager.getProcesses()`, `apt install` → `packageManager.install()`, `chmod` → `machine.fs.chmod()` (already true today).

---

## 4. OS Service Registry — data contracts & consumers

| Service | Where | Commands that touch it | Apps that read it |
|---|---|---|---|
| **ProcessManager** (NEW) | engine `os/ProcessManager` | `ps`, `top`, `kill`, `jobs`, `bg/fg` | Terminal; System Monitor; taskbar "running apps" hint |
| **PackageManager** (NEW) | engine `os/PackageManager` | `apt update/install/remove/purge`, `snap`, `flatpak` → mutate `installedApps` | Terminal; "Software" app (NEW) |
| **ServiceManager** (NEW) | engine `os/ServiceManager` wrapping `VirtualServices` | `systemctl start/stop/enable/disable/status`, `service` | Terminal; Settings → Services |
| **NotificationStore** (NEW) | engine `os/NotificationStore` | `notify-send` | Notification Center (replaces ephemeral toasts as source of truth) |
| **Clipboard** (NEW) | engine `os/Clipboard` | `xclip`, `pbcopy` | Terminal copy; Files copy/paste; Notes |
| **ThemeManager** (NEW) | engine `os/ThemeManager` | `gsettings set org.gnome.desktop.interface ...` | Settings → Appearance; wallpapers; accent |
| **Scheduler** (NEW) | engine `os/Scheduler` | `crontab -e`, `run-cron` (already exists in part) | Terminal; System Monitor timers |
| **NetworkManager** (NEW) | engine `os/NetworkManager` wrapping `VirtualNetwork` | `nmcli`, `iwconfig`, `ip link set` | Settings → Network; status bar link state |
| **HistoryStore** (NEW) | engine `os/HistoryStore` | shell history, browser history, file recents | Terminal ↑ history; Browser; Files recents |
| **DesktopConfig** (NEW) | client-side but serialized (`desktop.json`) | — (UI-driven) | Workspace chrome: icons, dock, panel, wallpaper |
| **StateStore** (NEW) | engine `persistence/` + `StateManager` | `save`, `restore`, `snapshot` | Boot/resume; Reset (snapshot restore) |

---

## 5. App-by-App Data Contracts

| App | UI (today) | Backing (today) | Needed change | New API surface |
|---|---|---|---|---|
| **Terminal** | `TerminalApp` | `/api/rooms/[slug]/exec` → `CommandProcessor` | Keep. Add: process-aware `ps/top`, package/service commands, clipboard integration. | existing `/exec` |
| **Files** | `FilesApp` (read-only tree + preview) | `GET /filesystem` → `getRoomFilesystem` → VFS root | Add rename/move/copy/paste/drag/properties/hidden/bookmarks/search/tabs; write path (`/home/user/...`). | `POST /fs/op` (`{op, path, target, content}`) |
| **Browser** | `BrowserApp` (static mock) | none | Wire `browser-simulator` (`HttpClient`, `CookieJar`, `History`, `DownloadSimulator`, `NetworkLog`) to the machine's `VirtualWebApp`. | `POST /browse` (proxy), `GET /browse/tabs`, downloads |
| **Settings** | `SettingsApp` (theme + readouts + disclaimer) | client theme | Expand to Ubuntu-style categories (Appearance, Keyboard, Mouse, Displays, Network, Power, Users, Privacy, Sound, Date & Time, Storage, About) — each writes OS state. | `GET/POST /settings` |
| **System Monitor** (NEW) | — | — | Processes, CPU/mem, network, storage, services, timers — reads `ProcessManager`, `NetworkManager`, `VirtualServices`, `Scheduler`. | `GET /system` |
| **Software** (NEW) | — | — | Browse/install/remove simulated packages → `PackageManager`. | `GET/POST /packages` |
| **Network** (NEW) | status bar only | `VirtualNetwork` | Wi-Fi/ethernet/VPN/IP/gateway/DNS panel. | `GET/POST /network` |
| **Notifications** | ephemeral toast stack | React state | Notification Center backed by `NotificationStore`; apps push via events. | `GET/DELETE /notifications` |
| **Notes** | `NotesApp` (localStorage) | browser storage | Option: persist to VFS (`/home/{user}/notes.md`) so the machine owns it. | via `/fs/op` |
| **TaskPanel** | `TaskPanel` (tasks/hints/score) | `/start`, `/exec`, `/hint` + `RoomEngine` | Keep as the training dock; subscribe to `flag-captured`/`objective-completed` events instead of only parsing exec responses. | existing + `/os/events` |
| **Desktop chrome** | `WorkspaceShell`, `DesktopWindow`, taskbar, start menu, boot | local state | Persist window layout/dock/wallpaper/accent in `desktop.json`; add overview, snap, Alt+Tab. | `GET/POST /desktop` |

---

## 6. Wires & API Surface (summary)

**Existing routes** (keep): `POST /start`, `POST /exec`, `GET /hint`, `GET /filesystem`.

**New routes (one per OS service):**
```
GET  /os/state            → full SimulatedOSState snapshot (auth by sessionId)
GET  /os/events           → SSE/stream (or poll) of EventBus events
POST /fs/op               → rename | move | copy | paste | write | mkdir | rm | chmod | chown | properties
GET  /packages · POST /packages   → list / install / remove
GET  /system              → processes, cpu, mem, net, storage, services, timers
GET  /network · POST /network     → links, wifi, vpn, ip, gw, dns
GET  /settings · POST /settings   → appearance, input, displays, power, users, privacy, sound, datetime, storage, about
GET  /notifications · POST /notifications · DELETE /notifications
GET  /clipboard · POST /clipboard
GET  /browse              → navigate / tabs / history / downloads (proxy to browser-simulator)
GET  /desktop · POST /desktop     → icons, dock, wallpaper, accent, panel
POST /save · POST /restore        → StateStore
```

**Client architecture:** a single `DesktopStore` (e.g., zustand or reducer) in `web-app` mirrors the server bundle; components subscribe to slices. Server remains authoritative for machine semantics; the store only re-renders.

---

## 7. Persistence & Save State — the killer feature

The serialization primitives already exist (`Machine.toDefinition()`, `StateManager` snapshots, `PersistenceAdapter`). The change is to serialize the **whole OS bundle** (§3.3), not just the machine.

- **Save:** `StateStore.save(sessionId)` → `{ machine: toDefinition(), os: {...services}, desktop, browser: {tabs, history}, notes }` → JSON → `PersistenceAdapter` (Memory now; DB later).
- **Resume:** boot screen → detect saved state → restore → desktop exactly where the learner left off (windows open, terminal scrollback, task checkmarks, browser tabs, notifications, wallpaper).
- **Reset:** restore to the pristine clone (already how `runId` reset works).
- **Snapshot triggers:** debounced autosave (e.g., 2s after change) + explicit snapshots on task complete, flag capture, and room complete.
- **Why it's the differentiator:** TryHackMe gives you a terminal + browser. Cyber Arena gives you a *machine you left running*.

---

## 8. Boot / Login / Lock / Session Flow

1. **BIOS boot** (existing 7-step overlay, extend): "Loading firmware… Loading kernel… Mounting root… Loading users… Loading services… Starting Cyber Arena Desktop… Ready." — per-template flavor text (Kali/Ubuntu/Windows variants), skip on repeat visits.
2. **Login screen** (NEW): user picker from `VirtualUsers.getAll()` + password → `VirtualUsers.authenticate()` → desktop as that user. Defaults to the template's primary user.
3. **Lock screen** (NEW): `Super+L` → clock + avatar → unlock.
4. **Desktop**: `desktop.json` drives icons/dock/wallpaper/accent.
5. **Shutdown/Restart** (exist as start-menu items): restart = new `runId` (resume preserved if autosaved); shutdown = return to rooms (not a real power-off, per fiction).

---

## 9. Milestone Plan Mapped to Packages & Files

Each milestone is independently shippable and builds on the previous.

### M1 — Desktop Foundation (client; ~70% exists)
**Goal:** the desktop *feels* like an OS.
- Extend `WorkspaceShell`/`DesktopWindow`: window **snap** (left/right/quarter), **Alt+Tab** switcher, window open/close animations, focus ring polish.
- **GNOME-style Overview** (NEW): `Super` key → app grid + search (fuzzy) over desktop apps/commands.
- **Notification Center** (NEW): replace ephemeral toasts with a panel + store; bell opens history.
- `DesktopConfig` (`desktop.json`): persist icons, dock, wallpaper, accent.
- **Files to touch:** `packages/web-app/src/components/workspace/*`; add `components/workspace/DesktopStore.ts`.
- **Exit criteria:** full window manager with snap/alt-tab; launcher overview; notification center; desktop preferences persist across reload.

### M2 — Core Applications (client + wiring)
**Goal:** every app is a real peer over machine state.
- **Browser:** wire `browser-simulator` → `VirtualWebApp`; real tabs, history, downloads, cookies; replace static `BrowserApp` mock.
- **Files:** full explorer — rename/move/copy/paste/drag, properties, hidden files, bookmarks, search, tabs; read+write through `/fs/op`.
- **Settings:** expand to category panels that write OS state.
- **Notes:** persist to VFS home dir.
- **Text editor / Downloads:** new windows reading VFS + `DownloadSimulator`.
- **Files to touch:** `browser-simulator` (keep), `web-app` Files/Browser/Settings/Notes, new `/fs/op` + `/browse` routes in `app/api/`.
- **Exit criteria:** browser renders the simulated web app identically to `curl`; explorer mutates the filesystem the terminal sees; downloads land in VFS.

### M3 — Operating System Layer (engine — the heart)
**Goal:** one shared state; `ps aux` == System Monitor.
- Add `os/` services: `ProcessManager`, `PackageManager`, `ServiceManager`, `NotificationStore`, `Clipboard`, `ThemeManager`, `Scheduler`, `HistoryStore`.
- **`SimulatedOS` facade** over `Machine` + services; single `getState()`/`save()`/`restore()`; wire `EventBus`.
- CommandProcessor gains adapters: `ps/top/kill`, `apt/snap/flatpak`, `systemctl/service`, `notify-send`, `xclip`, `gsettings`.
- **Files to touch:** `packages/simulation-engine/src/os/*` (new), `Machine.ts`, `CommandProcessor.ts`, `SimulationSession.ts`, `persistence/*`.
- **Exit criteria:** serialized bundle round-trips; `apt install nginx` → app available to `hasApp` + Software app + `/etc/nginx` appears; `systemctl restart ssh` reflected in services + status bar.

### M4 — Training Integration (client + engine)
**Goal:** the classroom is docked in the OS, not bolted on.
- Keep `TaskPanel` as a dock; subscribe to events (`flag-captured`, `objective-completed`, `task-*`).
- Hints with cost; scoring updates pushed via events; "Room complete" celebration overlay.
- **Files to touch:** `TaskPanel.tsx`, `WorkspaceShell.tsx`, `RoomEngine` event emission.
- **Exit criteria:** tasks complete from any app action (not only terminal), XP/score updates live, celebration on finish.

### M5 — Advanced Realism (client + engine)
**Goal:** cinematic system behavior.
- Login + lock screens (`VirtualUsers.authenticate`), BIOS boot flavor, system monitor, networking panel, logs viewer (`/var/log`), snapshot management UI.
- **Files to touch:** new `app/login`, `app/lock` overlays; `SystemMonitorApp`, `NetworkApp`, `LogsApp` in workspace.
- **Exit criteria:** full session lifecycle (boot→login→desktop→lock); system monitor mirrors terminal `ps/top`.

### M6 — Polish
**Goal:** production-grade.
- Accessibility (keyboard nav of all chrome, focus rings, `prefers-reduced-motion`, screen-reader labels on toasts/windows).
- Performance (only render focused/visible windows; virtualize long lists; delta sync not full-state).
- Offline support, responsive/zoom layout for tablet/mobile (split task+terminal layout).
- Documentation + tests (engine tests already strong; add UI component tests).
- **Exit criteria:** Lighthouse ≥90 on app pages; full keyboard operability; mobile usable; test suite green.

---

## 10. Non-Goals & Design Decisions (what NOT to build)

Agreed with the product direction — **no pixel-perfect clones of Ubuntu/GNOME/KDE/Windows**:

1. **Maintenance burden:** thousands of UI details that don't improve learning.
2. **Identity:** Cyber Arena must become recognizable, not a facsimile.

**Instead:** a *Cyber Arena Desktop* — GNOME-inspired overview, Kali-inspired dark theme, VS Code-quality explorer, professional terminal, clean window animations, own icons/colors/branding. The 95–99% "feels real" bar comes from **behavioral fidelity** (filesystem reality, shared state, believable boot/login/settings), not from pixel matching.

---

## 11. Risks & Guardrails

| Risk | Guardrail |
|---|---|
| Client/server state divergence | Single source of truth (`SimulatedOS.getState()`); events for push; delta sync |
| Large serialized state | Snapshot the whole bundle only on milestones; send deltas on change; debounced autosave |
| Task completion breaks | Keep `RoomEngine.checkTaskCompletion` authoritative server-side; apps only *cause* state, never award |
| Scope creep / monolith | Milestone gates; each milestone ships independently |
| OS chrome a11y burden | M6 explicit; keyboard-first window manager from M1 |
| Performance of many windows | Render-only-visible; virtualize; stack windows on mobile |
| Persistence backends | `PersistenceAdapter` interface already abstracts Memory → swap DB later |

---

## 12. The Killer Feature (tl;dr)

> Cyber Arena doesn't hand you a terminal. It hands you an **operating system** — one shared, serializable machine state where the terminal, file explorer, browser, settings, package manager, system monitor, notifications, and clipboard are all peers. The learner's *every* action — `apt install`, dragging a file, restarting SSH, changing the wallpaper, downloading in Firefox — mutates the same JSON machine, and the room's objectives observe that state to award flags, tasks, and XP. Then the whole machine saves and resumes exactly where the learner left it.

TryHackMe gives you a terminal + browser. Cyber Arena gives you a machine that is still running when you come back.

---

*End of OS_SIMULATION_ARCHITECTURE.md. Companion docs: `UI_ARCHITECTURE.md` (frontend inventory), `UX_BLUEPRINT.md` (UX design), `docs/UIUX-DESIGN-SPEC.md` (product spec), `ARCHITECTURE.md` (system design).*
