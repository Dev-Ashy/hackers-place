# Simulation Engine API

`@cyber-arena/simulation-engine` is the platform-agnostic core. Everything below is exported from `src/index.ts`. It is consumed directly from source (no build step) via `file:` dependencies.

## Core Classes

### SimulationEngine

```ts
import { SimulationEngine } from '@cyber-arena/simulation-engine';

const engine = new SimulationEngine();
```

- `createSession(def: MachineDefinition, userId?: string)` → `SimulationSession` — deep-clones the definition; each session gets an isolated machine.
- `getSession(sessionId)` → `SimulationSession | undefined`
- `destroy()` — tear down all sessions (used in serverless/restart flows)
- `pluginRegistry` — register tool plugins
- `commandProcessor` — routes commands to tools / shell built-ins

### SimulationSession

```ts
const session = engine.createSession(def, 'student-1');
await session.executeCommand('nmap -sV 10.10.20.15');
session.getState();          // JSON-cloned snapshot (commandsRun, flags, etc.)
session.getMachine();        // the live Machine instance
session.getId();
```

- `executeCommand(cmd)` → `{ success, output, exitCode }` — the primary entry point for terminal input.
- `getState()` — returns a **deep clone** of `SimulationState`; mutations are not persisted back (cache is derived).
- `getCommandHistory()` — previously run commands.

### Machine (Virtual Machine)

```ts
import { Machine } from '@cyber-arena/simulation-engine';
```

- Constructed from `MachineDefinition`; exposes `fs`, `network`, `services`, `users`, `database`, flags, objectives, vulnerabilities.
- `toDefinition()` → full serialization (the persistence snapshot source).
- `setWebApp(app)` / web-app attachment (see RoomEngine).
- `captureFlag(id)` → `string | null` (returns flag value once, then `null` — deduplicated).
- `completeObjective(id)` → `boolean` (idempotent — `false` once already completed).
- `switchUser(username)` → change `currentUser` for privilege-state simulations.

### RoomEngine

```ts
const roomEngine = new RoomEngine(engine);
roomEngine.loadRoom(def: RoomDefinition);
const instance = roomEngine.startRoom(def.id, userId);
```

- `startRoom(roomDefId, userId)` → `RoomInstance` (`{ session, totalScore, tasks }`).
- `checkTaskCompletion(sessionId, command)` → newly completed `RoomTask[]` (grades after each command).
- `getActiveRoom(sessionId)` → room progress incl. `totalScore`.
- `getHint(sessionId, taskId, hintIndex)` → progressive hint string.
- Internally attaches the `webApp` block to the session's machine.

### CommandProcessor & ToolPlugins

```ts
import { NmapTool, CurlTool } from '@cyber-arena/simulation-engine';

engine.pluginRegistry.register(new NmapTool(), engine);
engine.commandProcessor.registerTool(new NmapTool());
```

Tools implement the `ToolPlugin` interface (see [Tools](tools.md)).

## Optional Modules

### Persistence

```ts
import { MemoryAdapter } from '@cyber-arena/simulation-engine';

const store = new MemoryAdapter();
await store.save(key, snapshot);       // PersistenceAdapter contract
const snap = await store.load(key);
await store.delete(key);
```

See [Persistence & Recovery](persistence.md).

### Gamification

```ts
import { XpSystem, AchievementSystem, LearningPathManager, Leaderboard } from '@cyber-arena/simulation-engine';
```

See [Gamification](gamification.md).

### Auth & Progress

```ts
import { AuthManager, ProgressTracker } from '@cyber-arena/simulation-engine';
```

- `AuthManager` — registration/login tokens, in-memory (swap for real DB in prod).
- `ProgressTracker` — per-user progress across rooms.

### Flag System

```ts
import { generateFlag, validateFlag, hashFlag, createFlag } from '@cyber-arena/simulation-engine';
```

`generateFlag()` produces `CYBER{...}` values; `validateFlag()` checks them.

## Virtual Systems (advanced)

Each is constructible and inspectable directly:

- `VirtualFileSystem` — `readFile`, `writeFile`, `ls`, tree walk; permission-aware.
- `VirtualNetwork` — interfaces, `getState()`, port/service registry.
- `VirtualServices` — start/stop/list services, banners.
- `VirtualUsers` — accounts, `switchUser`, sudo checks; note: `currentUser` is **not** serialized in `getAllCloned()` (see Persistence audit).
- `VirtualDatabase` — engines, tables, `query()`; supports mutations that survive serialization.
- `VirtualWebApp` — HTTP handler backing `sqli-login` pages.

## Events

```ts
import { EventBus } from '@cyber-arena/simulation-engine';
bus.on('flag.captured', (e) => …);   // events: commands, flags, tasks, xp, etc.
```

Event names are defined in `src/types/events.ts`. Grading, XP, and achievements subscribe here — extendable without touching the room engine.

## Full Example: Headless Run

```ts
import { SimulationEngine, RoomEngine, NmapTool, CurlTool } from '@cyber-arena/simulation-engine';
import { readFileSync } from 'node:fs';

const engine = new SimulationEngine();
engine.pluginRegistry.register(new NmapTool(), engine);
engine.commandProcessor.registerTool(new NmapTool());

const roomEngine = new RoomEngine(engine);
const def = JSON.parse(readFileSync('rooms/web/sqli-basics/room.json', 'utf-8'));
roomEngine.loadRoom(def);

const room = roomEngine.startRoom(def.id, 'demo-user');
console.log((await room.session.executeCommand('nmap -sV 10.10.20.15')).output);
```
