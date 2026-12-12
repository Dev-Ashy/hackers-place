# Changelog

All notable changes to Cyber Arena are documented here.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- Persistence & Recovery audit suite (`tests/Persistence-Recovery-Audit.test.ts`, 21 tests) covering state persistence, server-restart recovery, multi-user isolation, serverless operation, and performance at 10/50/100 sessions.
- Demo Room (`rooms/web/demo-first-hack/`) — a guided first-hack experience (recon → web → SQLi → flag) with its own test suite (`tests/DemoRoom.test.ts`).
- Documentation set (13 files): README, architecture, getting-started, room-authoring, simulation-engine API, tools, vulnerabilities, browser-simulator, web-app, testing, persistence, gamification, contributing.
- Mermaid diagrams (`docs/diagrams/`) for architecture, command flow, machine model, persistence, room lifecycle, session state, gamification, and deployment.
- Developer experience: `tsconfig.json` (workspace references), `.editorconfig`, `.nvmrc`, `.gitignore`, `scripts/scaffold-room.mts`, and npm scripts (`scaffold:room`, `test:persistence`, `test:persistence:profile`, `test:engine:watch`).
- `PERSISTENCE_AUDIT_REPORT.md` and `CODE_AUDIT.md` audit reports.

### Changed
- Learning path registration: `LearningPathManager.registerDefaultPaths()` seeds the "Web Security Fundamentals" path (10 steps); `/rooms` page renders the learning path and sorts rooms by step.
- `Machine` now guards against `undefined` `definition.databases` (defaults to empty array) instead of throwing.
- `simulation-engine` is consumed directly from `src/index.ts` (no build step) via `file:` dependency from web-app.
- Root `package.json`: removed `packageManager` field.

### Fixed
- Terminal output highlighting no longer injects unescaped command output into the DOM (XSS hardening) — `escapeHtml()` applied before regex highlighting in `packages/web-app/src/components/Terminal.tsx`.
- Persistence test bug: `restoreSession` now awaits machine switch-user replay before assertions.
- Performance suite now awaits saves and measures per-session restore timing.

### Security
- Hardened terminal rendering against stored XSS from simulated output (see CODE_AUDIT CRIT-1).

### Remaining (documented)
- Public `restoreSession`/`restoreRoom` API not yet added (see PERSISTENCE_AUDIT_REPORT GAP-1).
- API routes not yet authenticated (CODE_AUDIT CRIT-2).
- `AuthManager` uses demo-grade hashing (CODE_AUDIT CRIT-3).

## [0.1.0] - 2026-07-30

### Added
- Simulation engine: machines, virtual filesystem, network, services, users, databases, web app.
- Room engine with task grading and hint system; 10 web rooms (`rooms/web/`).
- Built-in tools (nmap, curl), tool SDK (ping, netcat, ssh, gobuster), vulnerability SDK (sqli, xss, csrf, ssrf, command-injection, file-upload).
- Next.js web app: landing, dashboard, profile, room browser, terminal workspace, API routes (`start`, `exec`, `hint`).
- Browser simulator package (HTTP client, cookies, history, storage, downloads).
- Gamification: XP, achievements, learning paths, leaderboard.
- Persistence adapter interface + in-memory `MemoryAdapter`.
- Core test suites: engine, filesystem, event bus, phase-2 integration, E2E student journey.
