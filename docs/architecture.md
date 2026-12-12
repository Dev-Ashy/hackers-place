# Architecture

> Full deep-dive: [`ARCHITECTURE.md`](../ARCHITECTURE.md) (in the repo root). This is the condensed operational view.

## Core Idea

Cyber Arena does **not** run real VMs or containers. Every "machine" a student attacks is an in-memory object graph (filesystem, network, services, users, databases, web app) that simulates the behavior of the real thing. Exploits like SQL injection are detected against simulated request handling, and flags are rewarded from a simulated filesystem.

This is what makes the platform cheap to run at scale, deterministic for grading, and safe by construction.

## Packages

```
                     ┌─────────────────────────────┐
                     │  packages/web-app (Next.js) │  UI + API routes
                     └──────────────┬──────────────┘
                                    │ @cyber-arena/simulation-engine (file:)
                                    ▼
┌──────────────────────────────────────────────────────────────┐
│  simulation-engine  (the brain)                               │
│  engine/     SimulationEngine · SimulationSession · commands  │
│  virtual/    Machine · VFS · VNetwork · VServices · VUsers ·  │
│              VDatabase · VWebApp                              │
│  room-engine/ RoomEngine — start rooms, grade tasks, score    │
│  room-sdk/   RoomLoader · generateRoom · scaffoldRoom          │
│  persistence/ PersistenceAdapter · MemoryAdapter               │
│  gamification/ XpSystem · Achievements · LearningPath ·        │
│              Leaderboard                                       │
│  flags/ · auth/ · progress/ · tools/ · vulns/                  │
└──────────────┬──────────────────────────────┬─────────────────┘
               │ file:                       │ file:
               ▼                             ▼
   ┌─────────────────────────┐   ┌────────────────────────────┐
   │ browser-simulator       │   │ tool-sdk / vulnerability-sdk│
   │ HTTP client w/ cookies  │   │ reusable plugins & detectors│
   │ history, storage, dl    │   └────────────────────────────┘
   └─────────────────────────┘
```

## The Machine Model

`Machine` is the source of truth. A `MachineDefinition` (from `rooms/*/room.json` or the SDK) is deep-cloned by `SimulationEngine.createSession()` per student. The machine owns:

- `VirtualFileSystem` — tree of directories/files with permissions
- `VirtualNetwork` — interfaces, IPs, port states, banners
- `VirtualServices` — listening services (ssh, apache, …) and their vulnerability bindings
- `VirtualUsers` — accounts, UIDs, sudo, environment; `currentUser` tracks the active identity
- `VirtualDatabase` — engine, schemas/tables/rows
- `VirtualWebApp` — the HTTP-facing app (attached by `RoomEngine`)
- flags, objectives, vulnerabilities, firewall rules, DNS, env vars

Every mutable subsystem offers `toDefinition()`/`getState()` style serialization so the whole machine round-trips through JSON.

## Request → Response Flow

```
Terminal input
   │  session.executeCommand(cmd)
   ▼
SimulationSession ──► CommandProcessor ──► registered ToolPlugin
                                        │
                              reads/writes the session's Machine
                                        │
   ┌────────────────────────────────────┘
   ▼
roomEngine.checkTaskCompletion(sessionId, cmd)
   └─► grades against machine state (flags/objectives)
       └─► awards score, emits events (EventBus)
```

## Session & State

- `SimulationEngine` holds live sessions keyed by session id; `getSession(id)` retrieves them.
- `SimulationState` is a JSON-cloned discovery cache (ports seen, flags captured, objectives completed, command history). It is **derived**; grading always reads the machine.
- Events flow through `EventBus` (commands run, flags captured, tasks completed, XP earned).

## Room Grading

`RoomEngine` loads a `RoomDefinition`, exposes `startRoom(defId, userId)`, and grades `RoomTask`s via `completion.type`:
- `command-executed` — command matches a regex target
- `flag-captured` — a specific flag was captured
- `vulnerability-exploited` / `objective-completed`

`checkTaskCompletion()` returns the tasks newly completed by a command, and `getActiveRoom(sessionId)` yields total score.

## Persistence & Serverless

Sessions are fully serializable (`Machine.toDefinition()` + session metadata). The `PersistenceAdapter` interface isolates the storage backend; `MemoryAdapter` is the in-memory reference implementation. Snapshots can be re-registered into a fresh engine to reconstruct a session losslessly — no running machines required between requests.

See [Persistence & Recovery](persistence.md) and `PERSISTENCE_AUDIT_REPORT.md` (in the repo root).

## Key Design Decisions

1. **Machine-as-truth** — never grade off the discovery cache.
2. **Clone per student** — deep-clone definitions; no shared mutable state between users (verified by isolation tests).
3. **Simulated over real** — cost, safety, determinism.
4. **Source-only consumption** — `simulation-engine` is consumed from `src/` via `file:` deps; no build required.
5. **Swapable storage** — persistence backends plug in behind one interface.
