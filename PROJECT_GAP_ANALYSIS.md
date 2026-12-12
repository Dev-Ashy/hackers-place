# Cyber Arena — Project Gap Analysis & Implementation Roadmap

**Version:** 1.0.0
**Date:** July 24, 2026
**Status:** Active
**Reference:** PRD.md (single source of truth)

---

## Table of Contents

- [Part 1: Current Implementation Audit](#part-1-current-implementation-audit)
- [Part 2: Missing Systems](#part-2-missing-systems)
- [Part 3: Known Bugs & Technical Debt](#part-3-known-bugs--technical-debt)
- [Part 4: MVP Definition](#part-4-mvp-definition)
- [Part 5: Implementation Roadmap](#part-5-implementation-roadmap)
- [Part 6: PRD Challenges & Recommendations](#part-6-prd-challenges--recommendations)
- [Part 7: Room Quality Score System](#part-7-room-quality-score-system)
- [Part 8: Development Priorities](#part-8-development-priorities)

---

# Part 1: Current Implementation Audit

## 1.1 Simulation Engine (`packages/simulation-engine/`)

### Status: Foundation Built — 65% of MVP Simulation Layer

| Component | File | Status | Quality | Notes |
|---|---|---|---|---|
| **SimulationEngine** | `engine/SimulationEngine.ts` | ✅ Exists | Medium | Orchestrates sessions, plugins, command processing. Works but has `as any` bypasses in web app. |
| **SimulationSession** | `engine/SimulationSession.ts` | ✅ Exists | Medium | Per-user session. Deep-clones machine definitions. Works for single-session. |
| **CommandProcessor** | `engine/CommandProcessor.ts` | ✅ Exists | Medium | 18 builtins (ls, cd, cat, echo, whoami, id, hostname, uname, ifconfig, ps, find, grep, head, tail, pwd, clear, help, mkdir, touch). Missing: rm, cp, mv, chmod, chown, wget, ping, traceroute, nslookup, dig, netstat, ss, tar, grep -v, env, export, history, man, which, type, exit, jobs, fg, bg, kill. |
| **EventBus** | `engine/EventBus.ts` | ✅ Exists | Good | Pub/sub system. Records events even without handlers. Clean implementation. |
| **PluginRegistry** | `engine/PluginRegistry.ts` | ✅ Exists | Good | Plugin lifecycle management. Works with tools. |
| **StateManager** | `engine/StateManager.ts` | ✅ Exists | Partial | Only handles 9 of 16 `StateChangeType` variants. Missing: filesystem-write, filesystem-delete, database-query, process-start, process-kill, custom. |

### Missing from Simulation Engine (PRD §7)

| PRD Requirement | Status | Gap |
|---|---|---|
| Process Manager (PID, PPID, CPU%, MEM%) | ❌ Missing | No process simulation at all |
| Memory Model (/proc/meminfo) | ❌ Missing | No memory simulation |
| CPU Simulation (load average) | ❌ Missing | No CPU simulation |
| ARP Table Simulation | ❌ Missing | No ARP simulation |
| Routing Table Simulation | ❌ Missing | No routing simulation |
| DNS Resolution Simulation | ❌ Missing | No DNS simulation |
| Firewall Rule Simulation (iptables) | ❌ Missing | Firewall rules defined but not enforced on connections |
| TCP Handshake Simulation (SYN/SYN-ACK/ACK) | ❌ Missing | No TCP state machine |
| TLS Handshake Simulation | ❌ Missing | No HTTPS simulation |
| FTP Service Simulation | ❌ Missing | No FTP |
| SMB Service Simulation | ❌ Missing | No SMB |
| RDP Service Simulation | ❌ Missing | No RDP |
| PostgreSQL Service Simulation | ❌ Missing | No PostgreSQL |
| Process Hierarchy (init→sshd→bash) | ❌ Missing | No process tree |

## 1.2 Virtual Systems

| Component | Status | Quality | Notes |
|---|---|---|---|
| **VirtualFileSystem** | ✅ Exists | Good | Full POSIX-like filesystem. Supports directories, files, permissions, links, find, grep. Missing: symbolic links, hard links, file type indicators beyond dir/file, chmod/chown commands, pipe/redirect support. |
| **VirtualNetwork** | ✅ Exists | Partial | Basic port/service model. nmapScan() has bug: always scans local IP, ignores targetIp parameter. No TCP state machine, no DNS, no ARP, no routing, no actual packet simulation. |
| **VirtualServices** | ✅ Exists | Partial | HTTP, SSH, FTP service definitions. HTTP handles basic requests. SSH has banner/auth simulation. Missing: actual TCP connection handling, service-specific protocol simulation. |
| **VirtualUsers** | ✅ Exists | Medium | User management with UID/GID, groups, passwords. Bug: getState() strips passwords, breaking Machine.clone(). |
| **VirtualDatabase** | ✅ Exists | Good | MySQL simulation with CREATE, INSERT, SELECT, UPDATE, DELETE, DROP, UNION, subqueries, SSQL comment stripping. Enhanced with error-based injection. Bug: getState() strips passwords. |
| **VirtualWebApp** | ✅ Exists | Good | HTTP request/response routing, sessions, cookies, page handlers. SQLi page handler exists. Missing: XSS pages, CSRF pages, SSRF pages, file upload pages, command injection pages, SSRF pages. |
| **Machine** | ✅ Exists | Good | Deep-clones all subsystems. Bug: does not include VirtualWebApp in toDefinition(), so clone() loses web app. |
| **VulnerableWebsite** | ✅ Exists | Good | 10-page vulnerable website generator. Created by task agent. Not yet wired into engine imports. |

## 1.3 Tool System

| Component | Status | Quality | Notes |
|---|---|---|---|
| **Tool Base Class** | ✅ Exists | Good | Plugin interface with name, description, version, commands, execute(). |
| **NmapTool** | ✅ Exists | Partial | Basic port scanning simulation. Returns hardcoded results. Missing: service version detection, OS detection, NSE scripts, timing flags, output formats. |
| **CurlTool** | ✅ Exists | Partial | Basic HTTP requests. Missing: POST data, headers, cookies, SSL options, redirects, output formatting. |

### Tools Required by PRD §4 (Room Database) but Missing

| Tool | Priority | Rooms Needing It |
|---|---|---|
| `nmap` | ✅ Exists (partial) | Nmap rooms, all recon |
| `curl` | ✅ Exists (partial) | Web security rooms |
| `gobuster` / `feroxbuster` | ❌ Missing | Directory brute-force rooms |
| `sqlmap` | ❌ Missing | Advanced SQLi rooms |
| `hydra` | ❌ Missing | Password attack rooms |
| `netcat` | ❌ Missing | Networking rooms, reverse shells |
| `wget` | ❌ Missing | File download rooms |
| `ping` | ❌ Missing | Network connectivity |
| `traceroute` | ❌ Missing | Network path analysis |
| `nslookup` / `dig` | ❌ Missing | DNS enumeration rooms |
| `ssh` | ❌ Missing | Remote access rooms |
| `ftp` | ❌ Missing | FTP exploitation rooms |
| `nikto` | ❌ Missing | Web vulnerability scanning |
| `dirb` | ❌ Missing | Directory enumeration |
| `enum4linux` | ❌ Missing | SMB enumeration |
| `john` / `hashcat` | ❌ Missing | Password cracking rooms |
| `metasploit` | ❌ Missing | Exploitation rooms (Phase 3+) |
| `burpsuite` | ❌ Missing | Web security rooms |

## 1.4 Vulnerability System

| Component | Status | Quality | Notes |
|---|---|---|---|
| **SqliVulnerability** | ✅ Exists | Good | Login bypass, UNION-based, error-based, comment stripping. Bug: hardcoded IP 10.10.20.15. |

### Vulnerabilities Required by PRD §4 but Missing

| Vulnerability | Status | Rooms Needing It |
|---|---|---|
| SQL Injection | ✅ Exists | SQLi rooms |
| XSS (Reflected) | ❌ Missing | XSS rooms |
| XSS (Stored) | ❌ Missing | XSS rooms |
| XSS (DOM-based) | ❌ Missing | XSS rooms |
| CSRF | ❌ Missing | CSRF rooms |
| SSRF | ❌ Missing | SSRF rooms |
| XXE | ❌ Missing | XXE rooms |
| Command Injection | ❌ Missing | Command injection rooms |
| File Upload | ❌ Missing | File upload rooms |
| Path Traversal / LFI | ❌ Missing | File inclusion rooms |
| IDOR | ❌ Missing | Access control rooms |
| Insecure Deserialization | ❌ Missing | Deserialization rooms |
| JWT Attacks | ❌ Missing | Authentication rooms |
| OAuth Attacks | ❌ Missing | Auth rooms |
| Buffer Overflow | ❌ Missing | Binary exploitation rooms (Phase 3+) |
| Privilege Escalation (Linux) | ❌ Missing | Privesc rooms |
| Privilege Escalation (Windows) | ❌ Missing | Privesc rooms |
| Active Directory Attacks | ❌ Missing | AD rooms (Phase 3+) |

## 1.5 Room Engine & SDK

| Component | Status | Quality | Notes |
|---|---|---|---|
| **RoomEngine** | ✅ Exists | Medium | Room loading, task completion checking, hints, progress. Bug: checkTaskCompletion parameter naming misleading (receives command, not output). |
| **RoomLoader** | ✅ Exists | Good | YAML/MD parser, validation, bundle generation. Bug: toRoomDefinition() returns `any` instead of `RoomDefinition`. |
| **Room Generator** | ✅ Exists | Good | generateRoom() and scaffoldRoom() functions. |
| **Room Types** | ✅ Exists | Good | Full type system: RoomBundle, RoomMetadata, RoomMachine, etc. |

### Room Engine Gaps

| PRD Requirement | Status | Gap |
|---|---|---|
| Room Definition Format (YAML) | ✅ Exists | Complete |
| Machine Definition | ✅ Exists | Complete |
| Vulnerability Definition | ✅ Exists | Complete |
| Objective System | ✅ Exists | Complete |
| Hint System | ✅ Exists | Complete |
| Flag System | ✅ Exists | Complete |
| Tool Permissions | ✅ Exists | Complete |
| Web App Templates | ⚠️ Partial | Only `vuln-sqli` template exists |
| Network Scenarios (multi-machine) | ❌ Missing | Single-machine only |
| Story/Theme System | ❌ Missing | No narrative system |
| Scoring Model | ⚠️ Partial | Basic points only |
| Achievement Triggers | ❌ Missing | No room-level achievement triggers |
| Asset Management | ⚠️ Partial | Assets directory exists but no management |
| Room Versioning | ❌ Missing | No version tracking |
| Content Authoring Workflow | ❌ Missing | No review/publish pipeline |

## 1.6 Web Application (`packages/web-app/`)

### Status: UI Shell — 40% of MVP Frontend

| Page | Status | Quality | Notes |
|---|---|---|---|
| **Landing Page** (/) | ✅ Exists | Basic | Hero section, features. Missing: social proof, testimonials, pricing cards. |
| **Room Browser** (/rooms) | ✅ Exists | Basic | Reads room.json files. Missing: filters, search, sort, grid/list toggle. |
| **Room Workspace** (/rooms/[slug]) | ✅ Exists | Basic | Renders Terminal component. Missing: browser panel, file explorer, notes, task panel, resizable layout. |
| **Dashboard** (/dashboard) | ✅ Exists | Basic | Stats cards. Missing: charts, continue learning, recommendations. |
| **Profile** (/profile) | ✅ Exists | Basic | Skill radar chart, achievements. Missing: activity timeline, certificates, share buttons. |
| **Terminal Component** | ✅ Exists | Basic | Command input/output, task tracking. Missing: command history (up/down), tab completion, copy/paste, split view, color output. |
| **Engine Manager** | ✅ Exists | Working | In-memory session store. Uses SDK loader with legacy fallback. |

### Missing Frontend Pages (PRD §6)

| Page | Priority | Status |
|---|---|---|
| Authentication (Sign Up/Login/Reset/MFA) | Critical | ❌ Missing |
| Onboarding Flow | Critical | ❌ Missing |
| Learning Paths Browser | Critical | ❌ Missing |
| Course/Lesson View | Critical | ❌ Missing |
| Browser Simulator | Critical | ❌ Missing |
| Burp Suite Lite | Critical | ❌ Missing |
| File Explorer | Critical | ❌ Missing |
| Network Topology View | Important | ❌ Missing |
| Progress Analytics | Important | ❌ Missing |
| Achievements Gallery | Important | ❌ Missing |
| Leaderboards | Important | ❌ Missing |
| Certificates Page | Important | ❌ Missing |
| Notes System | Important | ❌ Missing |
| Bookmarks System | Important | ❌ Missing |
| Settings | Important | ❌ Missing |
| Admin Dashboard | Future | ❌ Missing |
| Instructor View | Future | ❌ Missing |
| Search | Important | ❌ Missing |
| Notifications Center | Important | ❌ Missing |
| Community/Forums | Future | ❌ Missing |
| Writeups Section | Future | ❌ Missing |
| Help/Support | Important | ❌ Missing |
| What's New/Changelog | Future | ❌ Missing |

## 1.7 Learning Engine

### Status: ❌ Does Not Exist

| PRD Requirement | Status |
|---|---|
| Course Structure (Courses→Modules→Lessons→Exercises) | ❌ Missing |
| Learning Paths | ❌ Missing |
| Lesson Types (concept, demo, exercise, assessment) | ❌ Missing |
| Exercise Types (quiz, hands-on, code review) | ❌ Missing |
| Assessment Engine (auto-grading) | ❌ Missing |
| Certificate System | ❌ Missing |
| Career Paths (Penetration Tester, SOC Analyst) | ❌ Missing |
| Recommendation Engine | ❌ Missing |
| Adaptive Learning | ❌ Missing |
| Spaced Repetition | ❌ Missing |
| Skill Tree Visualization | ❌ Missing |
| Competency Framework | ❌ Missing |

## 1.8 Gamification

### Status: ❌ Does Not Exist

| PRD Requirement | Status |
|---|---|
| XP System | ❌ Missing |
| Level System (1-100) | ❌ Missing |
| Achievements/Badges (50+) | ❌ Missing |
| Daily Challenges | ❌ Missing |
| Weekly Challenges | ❌ Missing |
| Streaks | ❌ Missing |
| Leaderboards | ❌ Missing |
| Unlockables | ❌ Missing |
| Season Pass | ❌ Missing |
| Anti-Gaming Measures | ❌ Missing |

## 1.9 AI Features

### Status: ❌ Does Not Exist

| PRD Requirement | Status |
|---|---|
| AI Tutor | ❌ Missing |
| AI Hint System | ❌ Missing |
| AI Feedback Engine | ❌ Missing |
| AI Mentor | ❌ Missing |
| AI Walkthrough Generator | ❌ Missing |
| AI Challenge Generator | ❌ Missing |
| AI Room Builder | ❌ Missing |
| AI Assessment Engine | ❌ Missing |
| AI Study Planner | ❌ Missing |
| AI Code Reviewer | ❌ Missing |
| AI Report Generator | ❌ Missing |

## 1.10 Community Features

### Status: ❌ Does Not Exist

| PRD Requirement | Status |
|---|---|
| Forums | ❌ Missing |
| Comments | ❌ Missing |
| Direct Messaging | ❌ Missing |
| Teams | ❌ Missing |
| Study Groups | ❌ Missing |
| Competitions/CTFs | ❌ Missing |
| Events Calendar | ❌ Missing |
| Mentorship Program | ❌ Missing |
| Writeup Repository | ❌ Missing |
| Moderation Tools | ❌ Missing |
| Reputation System | ❌ Missing |

## 1.11 Backend Infrastructure

### Status: ❌ Does Not Exist

| PRD Requirement | Status |
|---|---|
| PostgreSQL Database | ❌ Missing (in-memory only) |
| Redis Cache | ❌ Missing |
| Authentication Service | ❌ Missing |
| Authorization (RBAC/ABAC) | ❌ Missing |
| API Gateway | ❌ Missing (basic Next.js API routes only) |
| WebSocket Server | ❌ Missing |
| Elasticsearch | ❌ Missing |
| S3 Storage | ❌ Missing |
| Rate Limiting | ❌ Missing |
| Monitoring (Prometheus/Grafana) | ❌ Missing |
| CI/CD Pipeline | ❌ Missing |
| Containerization (Docker/K8s) | ❌ Missing |

## 1.12 Content

### Status: 1 Room (Proof of Concept)

| Category | Required (MVP) | Exists | Gap |
|---|---|---|---|
| Linux Basics | 5 rooms | 0 | -5 |
| Windows Basics | 3 rooms | 0 | -3 |
| Networking | 3 rooms | 0 | -3 |
| Nmap | 3 rooms | 0 | -3 |
| Web Security (OWASP) | 5 rooms | 1 (SQLi) | -4 |
| **Total MVP** | **20 rooms** | **1 room** | **-19** |

---

# Part 2: Missing Systems

## 2.1 Critical for MVP

These systems MUST exist for the platform to function as a learning experience.

| # | System | Why Critical | Effort |
|---|---|---|---|
| 1 | **Authentication System** | Users can't save progress without accounts | Medium |
| 2 | **Browser Simulator** | Web security rooms are useless without it | High |
| 3 | **Tool SDK** (Nmap, Curl, Gobuster, Netcat, etc.) | Rooms need tools to function | High |
| 4 | **Vulnerability SDK** (XSS, CSRF, SSRF, etc.) | Only SQLi exists; need 5+ for MVP | High |
| 5 | **Learning Paths** | Core differentiator; users need progression | Medium |
| 6 | **Room Content** (20 rooms) | Only 1 room exists | High |
| 7 | **Progress Persistence** | In-memory only; lost on restart | Medium |
| 8 | **Gamification (basic)** | XP, levels, achievements for engagement | Medium |
| 9 | **Enhanced Terminal** | Command history, tab completion, colors | Medium |
| 10 | **File Explorer Component** | Users need to browse target filesystem | Medium |
| 11 | **Room Workspace Layout** | Resizable panels, tab switching | Medium |
| 12 | **Lesson Content System** | Markdown rendering in rooms | Low |

## 2.2 Important (Post-MVP)

| # | System | Why Important | Effort |
|---|---|---|---|
| 13 | **Burp Suite Lite** | Web security rooms need request inspection | High |
| 14 | **Network Topology View** | Visual network understanding | Medium |
| 15 | **Notes System** | Users take notes during rooms | Low |
| 16 | **Bookmarks** | Save rooms for later | Low |
| 17 | **Search** | Find rooms quickly | Medium |
| 18 | **Notifications** | Engagement (streak reminders, achievements) | Medium |
| 19 | **Leaderboards** | Competition drives engagement | Medium |
| 20 | **Settings Page** | Theme, accessibility, account | Low |
| 21 | **Help/Support** | Reduce support burden | Low |
| 22 | **Progress Analytics** | Charts, skill radar, time tracking | Medium |
| 23 | **Responsive Design** | Mobile/tablet support | Medium |
| 24 | **Streaks** | Daily engagement driver | Low |

## 2.3 Future (Phase 2-3)

| System | Phase |
|---|---|
| AI Tutor | Phase 2 |
| AI Hints (rule-based) | Phase 2 |
| Teams | Phase 2 |
| Community Forums | Phase 2 |
| Content Authoring SDK | Phase 2 |
| Admin Dashboard | Phase 2 |
| Certificates | Phase 2 |
| Spaced Repetition | Phase 2 |
| Adaptive Learning | Phase 2 |
| PWA / Offline Mode | Phase 3 |

## 2.4 Optional (Phase 4-5)

| System | Phase |
|---|---|
| Native Mobile Apps | Phase 4 |
| White-label | Phase 5 |
| LMS Integration | Phase 4 |
| Enterprise SSO/SAML | Phase 4 |
| Marketplace | Phase 4 |
| FedRAMP Compliance | Phase 5 |
| Multi-language Support | Phase 5 |

---

# Part 3: Known Bugs & Technical Debt

## 3.1 Critical Bugs (Must Fix Before MVP)

| # | Bug | File | Impact |
|---|---|---|---|
| 1 | **Malformed property name** `管道redirects` (Chinese characters) | `types/command.ts:17` | Type system broken for redirects |
| 2 | **Password loss on clone** — `VirtualUsers.getState()` strips passwords | `virtual/VirtualUsers.ts:109-113` | Machine.clone() loses user passwords |
| 3 | **Database password loss on clone** — `VirtualDatabase.getState()` strips passwords | `virtual/VirtualDatabase.ts:195-201` | Machine.clone() loses DB passwords |
| 4 | **Inconsistent flag values** between `room.json`, `flags.yaml`, `machine.yaml`, and `VulnerableWebsite.ts` | Multiple files | Flag validation fails when switching formats |
| 5 | **Hardcoded IP in SQLi exploit** `10.10.20.15` | `vulns/builtin/sqli/SqliVulnerability.ts:105` | Exploit targets wrong address for non-default IPs |
| 6 | **Nmap scans always local** — ignores targetIp parameter | `virtual/VirtualNetwork.ts:166-171` | Remote target scanning is faked |

## 3.2 Architectural Issues (Should Fix)

| # | Issue | File | Impact |
|---|---|---|---|
| 7 | **`as any` bypass** in web app engine manager | `web-app/src/lib/engine.ts:28-31` | Bypasses type safety; may miss initialization |
| 8 | **Promise constructor anti-pattern** in execCommand() | `web-app/src/lib/engine.ts:92-115` | Error swallowing, poor stack traces |
| 9 | **`RoomLoader.toRoomDefinition()` returns `any`** | `room-sdk/loader.ts:342` | Lost type safety |
| 10 | **VirtualWebApp not in Machine.toDefinition()** | `virtual/Machine.ts` | Clone() loses web app |
| 11 | **`~` resolves to `/home` not user home** | `virtual/VirtualFileSystem.ts` | `cd ~` goes to wrong directory |
| 12 | **echo only matches uppercase env vars** | `engine/CommandProcessor.ts:352` | `$path`, `${VAR}` not handled |
| 13 | **Firewall rules bypassed** when no sourceIp | `virtual/VirtualNetwork.ts:124-136` | Security model incomplete |

## 3.3 Minor Issues (Fix When Convenient)

| # | Issue | File |
|---|---|---|
| 14 | Dead code: `-la`/`-al` flag checks in builtinLs() | `engine/CommandProcessor.ts:266-267` |
| 15 | `builtinEcho()` only handles uppercase env vars | `engine/CommandProcessor.ts:352` |
| 16 | Duplicate CSS file `styles/globals.css` | `web-app/src/styles/` |
| 17 | `sqliLoginPage()` exported but partially unused | `virtual/VirtualWebApp.ts` |
| 18 | Test path dependency on CWD | `tests/Phase2-Integration.test.ts:20-23` |
| 19 | 8 of 16 StateChangeType variants silently ignored | `engine/StateManager.ts` |
| 20 | `RoomEngine.setupWebApp()` uses `any[]` for pages | `room-engine/RoomEngine.ts:294` |

---

# Part 4: MVP Definition

## 4.1 What Is the MVP?

The MVP is the **smallest complete product** that allows a student to:

1. **Create an account** → Sign up with email
2. **Choose a learning path** → See available paths, pick one
3. **Start a room** → Click "Start" and enter the lab
4. **Read a lesson** → See learning content alongside the lab
5. **Use simulated tools** → nmap, curl, basic shell commands
6. **Attack a vulnerable target** → SQLi login bypass, directory enumeration
7. **Complete objectives** → Tasks marked as done
8. **Capture flags** → Flags validated and displayed
9. **Receive feedback** → "Room completed! +200 XP"
10. **Track progress** → Dashboard shows completed rooms, XP, level

## 4.2 MVP Feature Set

### Simulation Layer
- Virtual filesystem (exists — fix bugs)
- Virtual network with basic port scanning (exists — fix targetIp bug)
- Virtual database with SQL injection (exists — fix hardcoded IP)
- Virtual web app with HTTP routing (exists — extend)
- 18 built-in commands (exists — add 5 more critical ones)
- Nmap tool simulation (exists — improve)
- Curl tool simulation (exists — improve)
- Session management with deep cloning (exists — fix password loss)

### Web App
- Authentication (email/password)
- Room browser with filters
- Room workspace with resizable panels
- Terminal with command history, basic tab completion
- Browser simulator (basic HTML rendering)
- File explorer (view target filesystem)
- Task panel (objectives checklist)
- Lesson panel (markdown rendering)
- Progress tracking (room completion, XP)
- Basic gamification (XP, levels, achievements)
- Dashboard with stats
- Profile page

### Content
- 5 Linux Basics rooms
- 3 Networking rooms
- 2 Nmap rooms
- 5 Web Security rooms (SQLi, XSS, CSRF, SSRF, Command Injection)
- 3 Directory Enumeration rooms
- 2 General Recon rooms
- **Total: 20 rooms**

### Infrastructure
- PostgreSQL for persistent data
- Redis for sessions/cache
- Basic API routes (Next.js)
- Docker for local development

## 4.3 What the MVP Does NOT Include

- AI features (all)
- Community features (all)
- Enterprise features
- Mobile app
- Offline mode
- Advanced gamification (season pass, streaks)
- Burp Suite Lite
- Network topology view
- Certificates
- Content authoring tools
- Multi-machine rooms
- Windows simulation
- Advanced tools (sqlmap, hydra, metasploit)
- Advanced vulnerabilities (buffer overflow, deserialization, XXE)

---

# Part 5: Implementation Roadmap

## Phase 1: Core Learning Experience (Months 1-3)

**Goal:** A student can sign up, pick a path, hack a room, capture a flag, see their progress.

### Sprint 1: Bug Fixes & Foundation (Weeks 1-2)

| Task | Priority | Effort |
|---|---|---|
| Fix malformed property name `管道redirects` | Critical | 1h |
| Fix password loss on VirtualUsers/VirtualDatabase clone | Critical | 4h |
| Fix inconsistent flag values (standardize to `CA{...}`) | Critical | 2h |
| Fix hardcoded IP in SqliVulnerability | Critical | 1h |
| Fix Nmap targetIp parameter | Critical | 2h |
| Fix `~` path resolution to user home | Medium | 1h |
| Fix echo env var matching (uppercase + lowercase + ${}) | Medium | 1h |
| Clean up duplicate CSS files | Low | 30m |
| Fix RoomLoader.toRoomDefinition() return type | Medium | 1h |
| Add VirtualWebApp to Machine.toDefinition() | Medium | 2h |

### Sprint 2: Enhanced Terminal & Basic Tools (Weeks 3-4)

| Task | Priority | Effort |
|---|---|---|
| Add command history (up/down arrows) | Critical | 3h |
| Add basic tab completion (files, directories) | Critical | 4h |
| Add color output support (ANSI codes) | Medium | 3h |
| Add `rm` command | Critical | 2h |
| Add `cp` command | Medium | 2h |
| Add `mv` command | Medium | 2h |
| Add `chmod` command | Critical | 3h |
| Add `ping` command | Critical | 2h |
| Add `traceroute` command | Medium | 2h |
| Add `nslookup`/`dig` command | Critical | 3h |
| Add `wget` command | Medium | 2h |
| Add `env`/`export` commands | Medium | 2h |
| Add `history` command | Low | 1h |
| Add pipe/redirect support (`|`, `>`, `>>`) | Critical | 6h |

### Sprint 3: Browser Simulator & Web Security (Weeks 5-8)

| Task | Priority | Effort |
|---|---|---|
| Build Browser Simulator component | Critical | 8h |
| Address bar with URL input | Critical | 2h |
| HTML page rendering (basic) | Critical | 6h |
| Form submission (GET/POST) | Critical | 4h |
| Cookie display | Medium | 2h |
| Response viewer (headers, status) | Medium | 3h |
| Build XSS Vulnerability module | Critical | 6h |
| Build CSRF Vulnerability module | Critical | 6h |
| Build SSRF Vulnerability module | Critical | 6h |
| Build Command Injection Vulnerability module | Critical | 6h |
| Build File Upload Vulnerability module | Critical | 4h |
| Extend VirtualWebApp with XSS/CSRF/SSRF/Upload pages | Critical | 8h |

### Sprint 4: Authentication & Persistence (Weeks 9-10)

| Task | Priority | Effort |
|---|---|---|
| Set up PostgreSQL schema (users, progress, rooms) | Critical | 6h |
| Build auth system (signup, login, session) | Critical | 8h |
| Add JWT token management | Critical | 4h |
| Persist room progress to database | Critical | 4h |
| Persist XP and level to database | Critical | 3h |
| Add "Remember me" functionality | Medium | 2h |

### Sprint 5: Gamification & Learning Paths (Weeks 11-12)

| Task | Priority | Effort |
|---|---|---|
| Build XP system (earn from rooms, bonuses) | Critical | 4h |
| Build level system (1-100, titles, unlocks) | Critical | 4h |
| Build achievement system (10 starter achievements) | Critical | 6h |
| Build learning path data model | Critical | 4h |
| Create "Pre-Security" learning path | Critical | 3h |
| Create "Jr Penetration Tester" learning path | Critical | 3h |
| Display learning path progress | Critical | 4h |

### Sprint 6: Content Creation — 20 Rooms (Weeks 13-18)

| Category | Rooms | Effort |
|---|---|---|
| Linux Basics | 5 rooms | 15h |
| Networking | 3 rooms | 9h |
| Nmap | 2 rooms | 6h |
| Web Security | 5 rooms | 20h |
| Directory Enumeration | 3 rooms | 9h |
| General Recon | 2 rooms | 6h |
| **Total** | **20 rooms** | **65h** |

### Phase 1 Deliverables
- ✅ Bug-free simulation engine
- ✅ Enhanced terminal with history, tab completion, pipes
- ✅ Browser simulator with HTML rendering
- ✅ 5 new vulnerability modules
- ✅ Authentication system
- ✅ PostgreSQL persistence
- ✅ Basic gamification (XP, levels, 10 achievements)
- ✅ 2 learning paths
- ✅ 20 rooms across 6 domains
- ✅ Dashboard with progress

---

## Phase 2: Tool Ecosystem (Months 4-6)

**Goal:** Comprehensive tool suite making rooms feel like real hacking.

### Tools to Build

| Tool | Rooms Needing It | Effort |
|---|---|---|
| Gobuster/Feroxbuster | Directory brute-force | 6h |
| SQLMap | Advanced SQLi | 8h |
| Hydra | Password attacks | 6h |
| Netcat | Networking, reverse shells | 4h |
| SSH client | Remote access | 4h |
| FTP client | FTP exploitation | 3h |
| Nikto | Web vulnerability scanning | 4h |
| Dirb | Directory enumeration | 3h |
| Enum4linux | SMB enumeration | 4h |
| John the Ripper | Password cracking | 6h |
| WhatWeb | Technology fingerprinting | 3h |
| Subfinder | Subdomain enumeration | 4h |
| Wireshark (basic) | Packet analysis | 6h |

### Additional Room Content

| Category | New Rooms | Total |
|---|---|---|
| Linux Advanced | +3 | 8 |
| Password Attacks | +4 | 4 |
| Web Security Advanced | +5 | 10 |
| Network Attacks | +3 | 3 |
| Cryptography Basics | +3 | 3 |
| Steganography | +2 | 2 |
| **Total New** | **+20** | **40** |

### Additional Features

| Feature | Effort |
|---|---|
| Burp Suite Lite (request inspector, repeater) | 16h |
| File Explorer component | 6h |
| Network Topology View | 8h |
| Room workspace resizable panels | 6h |
| Notes system | 4h |
| Bookmarks | 3h |
| Search (rooms) | 4h |
| Settings page | 4h |
| Responsive design pass | 8h |
| Leaderboards | 6h |
| Streaks | 3h |
| More achievements (25+) | 6h |

---

## Phase 3: Content Expansion (Months 7-9)

**Goal:** 100 rooms across all major domains.

### Room Targets

| Domain | Current | Target |
|---|---|---|
| Linux | 8 | 15 |
| Windows | 0 | 8 |
| Networking | 3 | 8 |
| Web Security | 10 | 25 |
| Reconnaissance | 4 | 12 |
| Cryptography | 3 | 8 |
| Forensics | 0 | 8 |
| Steganography | 2 | 4 |
| Password Attacks | 4 | 6 |
| System Exploitation | 0 | 6 |
| **Total** | **34** | **100** |

### New Features

| Feature | Effort |
|---|---|
| Multi-machine rooms | 16h |
| Network segmentation simulation | 12h |
| Windows simulation (basic) | 20h |
| Advanced scoring model | 6h |
| Room quality scoring system | 8h |
| Content authoring wizard (no-code room creation) | 20h |
| Community writeups | 12h |
| Team features (basic) | 12h |
| Achievement expansion (50+ total) | 8h |
| Daily/weekly challenges | 8h |

---

## Phase 4: Instructor Platform (Months 10-12)

**Goal:** Universities and bootcamps can use Cyber Arena for courses.

### Features

| Feature | Effort |
|---|---|
| Instructor dashboard | 16h |
| Classroom management | 12h |
| Assignment system | 12h |
| Grading tools | 8h |
| Student analytics | 8h |
| LMS integration (Canvas, Blackboard) | 20h |
| Bulk enrollment | 6h |
| Progress reports | 8h |
| Live monitoring (see student screens) | 12h |
| Communication tools | 6h |

---

## Phase 5: Enterprise Platform (Months 13-18)

**Goal:** Enterprise sales with full admin and compliance features.

### Features

| Feature | Effort |
|---|---|
| Enterprise admin dashboard | 20h |
| Team management | 12h |
| SSO/SAML integration | 16h |
| Custom learning paths | 8h |
| Skill gap analysis | 12h |
| Compliance reporting (SOC 2, ISO 27001) | 16h |
| API (REST) | 20h |
| White-label options | 20h |
| Custom room creation (enterprise) | 12h |
| Advanced analytics | 12h |
| Billing management | 12h |

---

# Part 6: PRD Challenges & Recommendations

## 6.1 Unrealistic Assumptions

### Assumption 1: "500,000 users in Year 1"
**Challenge:** Without funding, marketing budget, or existing brand, acquiring 500K users in Year 1 is extremely aggressive. TryHackMe took 3+ years to reach this.
**Recommendation:** Target 10,000-25,000 users in Year 1 as a bootstrapped project. Adjust to 100K with seed funding.

### Assumption 2: "$2M ARR in Year 1"
**Challenge:** Requires ~1,000 Pro subscribers at $19.99/mo. Without marketing, brand, or proven content, this is optimistic.
**Recommendation:** Focus on user growth and retention in Year 1. Monetization follows.

### Assumption 3: "200 rooms in Year 1"
**Challenge:** Each room requires 4-8 hours of content creation (vulnerability design, testing, lesson writing, hint crafting). 200 rooms = 800-1600 hours = 4-8 person-months of content creation alone.
**Recommendation:** Start with 20-50 high-quality rooms. Quality > quantity.

### Assumption 4: "Enterprise customers in Year 1"
**Challenge:** Enterprise sales cycles are 3-12 months. Without SOC 2 compliance, case studies, or brand recognition, enterprise sales in Year 1 is unrealistic.
**Recommendation:** Enterprise features in Phase 5 (Month 13+). Focus on individual learners first.

### Assumption 5: "Browser-side simulation scales infinitely"
**Challenge:** While the simulation runs in the browser, the server still needs to manage sessions, validate flags, persist progress, and serve content. At 100K concurrent users, server scaling becomes real.
**Recommendation:** Design for server-side scaling from day one. Use edge functions and CDN aggressively.

## 6.2 Architecture Recommendations

### Recommendation 1: Move to Server-Side Simulation for MVP
**Current:** Simulation engine runs entirely in the browser via Next.js API routes.
**Issue:** Flag validation, session management, and state persistence require server-side logic anyway. Browser-side execution adds complexity without clear benefit at MVP stage.
**Proposed:** Run simulation engine on the server. Send only command input/output to the browser. This simplifies:
- Flag validation (server-side, tamper-proof)
- Session persistence (no client-side state sync)
- Multi-device access (session is server-side)
- Anti-cheat (all logic server-side)

### Recommendation 2: Adopt the Room SDK as Primary Format
**Current:** Both `room.json` (legacy) and YAML SDK format exist.
**Issue:** Dual format creates maintenance burden and inconsistency.
**Proposed:** Deprecate `room.json`. Use YAML SDK as the only format. All new rooms use SDK. Migrate existing room.json.

### Recommendation 3: Implement a Tool Plugin Architecture
**Current:** Tools are hardcoded in the engine.
**Issue:** Adding new tools requires code changes.
**Proposed:** Formalize the tool plugin system. Each tool is a self-contained module with:
- `metadata.yaml` (name, description, commands, help text)
- `execute.ts` (command handler)
- Tool-specific behavior definitions
This enables community-contributed tools and faster content creation.

### Recommendation 4: Separate Simulation Engine into Own Package
**Current:** `packages/simulation-engine` contains everything.
**Issue:** Engine, room SDK, tools, vulns all in one package. Hard to test, hard to extend.
**Proposed:** Split into:
- `@cyber-arena/engine` — Core simulation
- `@cyber-arena/tools` — Tool implementations
- `@cyber-arena/vulns` — Vulnerability modules
- `@cyber-arena/room-sdk` — Room loading/parsing
- `@cyber-arena/content` — Room definitions

### Recommendation 5: Start with PostgreSQL + Redis from Day One
**Current:** In-memory session store.
**Issue:** Lost on restart. No multi-device. No analytics.
**Proposed:** PostgreSQL for persistent data, Redis for sessions. Set up in Sprint 4.

---

# Part 7: Room Quality Score System

## 7.1 Quality Dimensions

Every room should be evaluated on 7 dimensions, each scored 1-10.

| Dimension | Weight | Description |
|---|---|---|
| **Learning Clarity** | 20% | Are learning objectives clear? Is the lesson well-written? Can a beginner follow along? |
| **Difficulty Accuracy** | 15% | Does the assigned difficulty (easy/medium/hard) match actual difficulty? |
| **Technical Realism** | 15% | Does the scenario reflect real-world vulnerabilities and attack patterns? |
| **Hint Quality** | 15% | Are hints progressive? Do they guide without giving away? Are they accurate? |
| **Assessment Quality** | 10% | Do objectives test understanding, not just recall? Are flags in logical locations? |
| **Beginner Friendliness** | 15% | Can a newcomer to this topic complete the room? Is there sufficient context? |
| **Real-World Relevance** | 10% | Would this skill be used in an actual pentest/SOC role? |

## 7.2 Scoring Rubric

| Score | Label | Description |
|---|---|---|
| 9-10 | Exceptional | Best-in-class. Could be published as a reference. |
| 7-8 | Good | Solid content. Minor improvements possible. |
| 5-6 | Acceptable | Functional but needs work. Common issues. |
| 3-4 | Below Standard | Significant problems. Needs revision before publish. |
| 1-2 | Unacceptable | Broken, misleading, or harmful. Do not publish. |

## 7.3 Quality Gate

No room publishes unless:

| Metric | Minimum Score |
|---|---|
| Overall Average | ≥ 7.0 |
| Learning Clarity | ≥ 6.0 |
| Difficulty Accuracy | ≥ 5.0 |
| Technical Realism | ≥ 6.0 |
| No dimension below | 4.0 |

## 7.4 Quality Score Example

```yaml
# Room: SQL Injection Basics
qualityScores:
  learningClarity: 8
  difficultyAccuracy: 7
  technicalRealism: 8
  hintQuality: 7
  assessmentQuality: 7
  beginnerFriendliness: 8
  realWorldRelevance: 9
  overallAverage: 7.7
  reviewer: "content-team"
  reviewDate: "2026-07-24"
  status: "approved"
  notes: "Excellent intro to SQLi. Hints could be more progressive."
```

## 7.5 Automated Quality Checks

| Check | Automated? | Description |
|---|---|---|
| Flag is reachable | ✅ Yes | Engine validates flag can be captured |
| All hints are accurate | ⚠️ Semi | Hints tested against solution path |
| Estimated time ±20% | ✅ Yes | Track actual completion times |
| No dead ends | ✅ Yes | All objectives completable |
| Lesson content length | ✅ Yes | Minimum 500 words |
| Commands work as documented | ⚠️ Semi | Automated command testing |
| Accessible to screen readers | ⚠️ Semi | Automated accessibility audit |

---

# Part 8: Development Priorities

## Immediate Next Steps (In Order)

Based on this gap analysis, the recommended development order is:

### Priority 1: Fix Critical Bugs (1-2 days)
Fix the 6 critical bugs identified in Part 3. These affect correctness of existing functionality.

### Priority 2: Tool SDK (1-2 weeks)
Build the tool plugin architecture and implement the 6 most critical tools:
1. Enhanced Nmap (service detection, OS detection)
2. Enhanced Curl (POST, headers, cookies)
3. Gobuster (directory brute-force)
4. Ping / Traceroute / nslookup (network tools)
5. Netcat (connection testing)
6. SSH (remote access)

### Priority 3: Browser Simulator (1-2 weeks)
Build the browser component that renders simulated web applications. This is the bridge between "terminal simulation" and "real hacking experience."

### Priority 4: Vulnerability SDK (2-3 weeks)
Implement 5 new vulnerability modules:
1. XSS (Reflected + Stored)
2. CSRF
3. SSRF
4. Command Injection
5. File Upload / Path Traversal

### Priority 5: Enhanced Terminal (1 week)
Command history, tab completion, pipe/redirect support, color output.

### Priority 6: Authentication & Persistence (1-2 weeks)
PostgreSQL setup, user accounts, session persistence.

### Priority 7: Learning Paths & Gamification (1-2 weeks)
XP system, levels, achievements, learning path data model.

### Priority 8: Room Content (2-3 weeks)
Create 20 rooms across 6 domains.

### Priority 9: Room Workspace Polish (1 week)
Resizable panels, file explorer, task panel, lesson panel.

### Priority 10: Dashboard & Profile (1 week)
Progress charts, stats, achievements display.

---

## Total Estimated Effort for MVP

| Category | Hours |
|---|---|
| Bug fixes | 16h |
| Tool SDK (6 tools) | 40h |
| Browser Simulator | 30h |
| Vulnerability SDK (5 vulns) | 36h |
| Enhanced Terminal | 24h |
| Auth & Persistence | 30h |
| Learning Paths & Gamification | 28h |
| Room Content (20 rooms) | 65h |
| Room Workspace | 20h |
| Dashboard & Profile | 16h |
| **Total** | **~305h** |

At 20h/week, this is approximately **15 weeks (4 months)** for a single developer.

---

*This document is a living reference. Update as implementation progresses.*
