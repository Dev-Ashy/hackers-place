# Authoring Rooms

Rooms are the content of Cyber Arena. Each room is a folder under `rooms/web/` and describes one target machine, its vulnerabilities, flags, objectives, and tasks.

Two formats are supported:

1. **Legacy JSON** — a single `room.json` (what most existing rooms use).
2. **Room SDK bundle** — a directory with `metadata.yaml`, `machine.yaml`, `vulnerabilities.yaml`, `hints.yaml`, etc., loaded by `RoomLoader`.

## Reference Room

Start from `rooms/web/sqli-basics/` — the canonical, fully-commented example. It exercises every section of the schema.

## The `RoomDefinition` Shape

| Field | Type | Purpose |
|-------|------|---------|
| `id` | `string` | Stable machine-level id (e.g. `room-sqli-basics`) |
| `name`, `slug`, `description` | `string` | Display metadata |
| `difficulty` | `easy\|medium\|hard\|insane` | Difficulty label |
| `category` | `string` | e.g. `web`, `network` |
| `estimatedMinutes`, `points` | `number` | UX + scoring hints |
| `requiredSkills`, `learningOutcomes` | `string[]` | Metadata for learning paths |
| `allowedTools` | `string[]` | Tool names the student may use |
| `machine` | `object` | The target machine definition (below) |
| `webApp` | `object` | Optional HTTP web app (pages, login forms) |
| `tasks` | `RoomTask[]` | Graded tasks with hints |

## Machine Definition

The `machine` object mirrors `MachineDefinition` from the engine:

- `id`, `name`, `hostname`, `os` — identity
- `interfaces` — `{ name, ip, netmask }`
- `ports` — `{ number, protocol, state, service, version, banner }`
- `services` — `{ id, name, displayName, version, port, protocol, state, banner, vulnerabilityIds }`
- `filesystem` — recursive directory tree with `permissions { owner, group, mode }`, `content` for files, `size`, `modifiedAt`
- `users` — `{ username, uid, gid, homeDirectory, shell, password, isSudo, groups, environment }`
- `databases` — `{ engine, port, name, username, password, tables: [{ name, columns, rows }] }`
- `vulnerabilities` — `{ id, name, description, severity, category, location, parameters, prerequisites, exploitAction, flagId }`
- `flags` — `{ id, name, value, type: user|root|hidden, points, location, isCaptured }`
- `objectives` — `{ id, type: capture-flag, target: flagId, description, isCompleted, points }`
- `firewallRules`, `dns`, `environment`, `installedApps`

> **Flag values** should always look like `CYBER{...}`. Use `generateFlag()` (engine) to produce valid values.

## Web App

The optional `webApp` block binds an HTTP surface to the machine:

- `hostname`, `port`
- `pages[]` — each with `path`, `type`, and type-specific fields:
  - `static` → `content` (HTML string)
  - `sqli-login` → `loginQuery`, `database`, `table`, and `loginFormHtml` / `failHtml` / `dashboardHtml`

A `sqli-login` page executes `loginQuery` against the machine's `VirtualDatabase`, interpolating `{username}` / `{password}`. A payload like `' OR 1=1 --` demonstrates the injection and returns the dashboard.

## Tasks & Grading

Each task:

```json
{
  "id": "task-3",
  "title": "Test the Login Form",
  "description": "…",
  "hints": ["hint 1", "hint 2", "…"],
  "points": 100,
  "completion": {
    "type": "flag-captured",
    "target": "flag-1"
  }
}
```

Completion types:

| Type | `target` meaning |
|------|------------------|
| `command-executed` | regex matched against the command string (e.g. `nmap.*10\\.10\\.20\\.15`) |
| `flag-captured` | a flag id that must be captured |
| `vulnerability-exploited` | a vulnerability id |
| `objective-completed` | an objective id |

`RoomEngine.checkTaskCompletion()` marks tasks, and each task awards `points` into the session score. Hints are revealed progressively via `getHint(sessionId, taskId, hintIndex)`.

## Authoring with the SDK

The programmatic SDK (`packages/simulation-engine/src/room-sdk/`) provides:

```ts
import { RoomLoader, generateRoom, scaffoldRoom } from '@cyber-arena/simulation-engine';

const loader = new RoomLoader('./rooms/web');   // load SDK bundles
loader.isSdkRoom(slug);                          // true if SDK format
const bundle = loader.loadRoom(slug);            // RoomBundle
loader.validate(bundle);                         // ValidationResult
const def = loader.toRoomDefinition(bundle);     // RoomDefinition
```

`generateRoom(template)` and `scaffoldRoom(...)` help bootstrap new rooms.

## Validation & Testing a New Room

1. Create the folder + `room.json` (or SDK bundle).
2. Add a test that loads it via `RoomLoader`/`JSON.parse` and asserts the structure.
3. Start it through `RoomEngine` in a test and simulate the intended attack to confirm the flag is reachable and tasks complete.
4. Add the room to `web-app` room listings (see [Web Application](web-app.md)).

> Copy `rooms/web/sqli-basics/` as a template for your first room, then change the machine, flags, and tasks.
