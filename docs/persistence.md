# Persistence & Recovery

The engine can **run without permanently running machines**. Every session serializes to a persistence layer; a fresh process reconstructs it losslessly. This is the foundation for serverless deployment and horizontal scaling.

## The Model

- **Machine-as-truth.** `Machine.toDefinition()` serializes the full target: filesystem, network, services, users, databases, flags, objectives, vulnerabilities, firewall, DNS, environment.
- **Snapshot-per-session.** `SimulationEngine.createSession()` deep-clones a `MachineDefinition`. Save the resulting `toDefinition()` + session metadata; restore by re-registering it into a fresh engine.
- **Derived state.** `SimulationState` (discovery cache) is JSON-cloned from the machine — it is not authoritative; grading reads the machine.

## PersistenceAdapter

```ts
import { MemoryAdapter } from '@cyber-arena/simulation-engine';

const store = new MemoryAdapter();
await store.save('session:abc', snapshot);   // { key, value, timestamp }
const snap = await store.load('session:abc');
await store.delete('session:abc');
store.listKeys();                             // string[]
await store.clear();
```

`PersistenceAdapter` (interface) has 5 methods: `save`, `load`, `delete`, `listKeys`, `clear`. Swap `MemoryAdapter` for Redis/Postgres/S3 with no engine changes.

## What's Verified (21 tests in `Persistence-Recovery-Audit.test.ts`)

**State persistence** — snapshots reflect:
- flag capture (`capturedBy`, `capturedAt`)
- objective completion
- filesystem writes (e.g. `/tmp/notes.txt`)
- database mutations (INSERTs)

**Recovery after server restart** — after `engine.destroy()` + fresh engine:
- flag file contents identical; `/tmp` files intact
- open ports, services (apache, openssh), DB (`webapp`), users
- vulnerability present; flag can't be re-captured (`null`); objective can't be re-completed (`false`)
- score and completed tasks preserved
- web app re-attached; SQLi still works

**Multi-user isolation** — student A exploiting doesn't affect student B; 5 and 100 concurrent clones are independent.

**Serverless** — full request/restart cycles produce identical state; zero running machines between requests; corrupted snapshots tolerated.

**Performance** — see table below.

## Performance (WSL2, Node v22)

| Users | Load (ms) | Save (ms) | Restore (ms) | Heap Delta |
|------:|----------:|----------:|-------------:|-----------:|
| 10    | 3.0       | 7.9       | 26.1         | +1.22 MB   |
| 50    | 28.4      | 19.6      | 351.9        | +1.20 MB   |
| 100   | 78.3      | 14.5      | 273.3        | +5.07 MB   |

- ~27 KB heap/session, ~0.73 ms/session creation, ~0.13 ms to serialize.
- Restore is the slowest path (re-runs cold boot: plugins + clone + web-app rebuild) but stays well within interactive limits.

## Known Gaps (from `PERSISTENCE_AUDIT_REPORT.md`)

1. **No official restore API.** `restoreSession`/`restoreRoom` are not exposed; restore logic currently lives in tests. (HIGH)
2. **`currentUser` not serialized.** `VirtualUsers.getAllCloned()` omits the active user; restore defaults to the first user. Workaround: carry `currentUser` in session metadata. (MEDIUM)
3. **Web-app runtime state not serialized.** Students re-login after restart (cookies/sessions are fresh). (MEDIUM)
4. **Double deep-clone** on serialization; `StateManager.getState()` clones per call. (LOW)

Full details + recommended architecture + a Windows benchmark script: see `PERSISTENCE_AUDIT_REPORT.md` (repo root).

## Recommended Architecture (Serverless)

```
API / Serverless (stateless workers)
        │ REST
        ▼
  Session Store (Redis/Postgres) ◄── save snapshot after each command
        │ JSON: machine definition + session meta
        ▼
  Simulation Engine (ephemeral)
    startRoom() → run → serialize → store
    restoreRoom() ← load ← deserialize
```

Because snapshots are self-contained and worker startup is deterministic, any worker can serve any session. Flag/objective operations are idempotent on restore, preventing double-scoring under retries.

## Quick Restore Pattern

```ts
import { SimulationEngine, RoomEngine } from '@cyber-arena/simulation-engine';

// SAVE
const snapshot = session.getMachine().toDefinition();
const meta = { currentUser: machine.users.getCurrentUsername(), cwd: '…', score, completedTasks };
await store.save(`session:${session.getId()}`, { snapshot, meta });

// RESTORE (fresh process)
const engine = new SimulationEngine();
const roomEngine = new RoomEngine(engine);
const restored = engine.createSession(snapshot, userId);
// re-register plugins, re-attach webApp, replay currentUser/cwd from meta
```
