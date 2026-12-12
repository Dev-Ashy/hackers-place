# Web Application

`@cyber-arena/web-app` is the Next.js (App Router) frontend. It serves the student-facing UI and the API routes that wrap the simulation engine.

## Stack

- Next.js 15 (App Router), React 19, TypeScript
- Depends on `@cyber-arena/simulation-engine` via `file:../simulation-engine`

## Running

```bash
npm run dev
# http://localhost:3000
```

The dev server uses the **in-memory engine manager** in `packages/web-app/src/lib/engine.ts` (no database). It:

- lazily creates a singleton `SimulationEngine` + `RoomEngine`
- registers tool plugins (nmap, curl) on startup
- caches loaded `RoomDefinition`s in `roomCache`
- loads rooms from `../../rooms/web/` (SDK bundles preferred, `room.json` fallback)

## Routes

| Route | File | Purpose |
|-------|------|---------|
| `/` | `src/app/page.tsx` | Landing page |
| `/dashboard` | `src/app/dashboard/page.tsx` | Student dashboard |
| `/profile` | `src/app/profile/page.tsx` | Profile / progress |
| `/rooms` | `src/app/rooms/page.tsx` | Room browser (lists learning paths + rooms) |
| `/rooms/[slug]` | `src/app/rooms/[slug]/page.tsx` | Room detail + terminal |
| `/api/rooms/[slug]/start` | `src/app/api/rooms/[slug]/start/route.ts` | Start a room session |
| `/api/rooms/[slug]/exec` | `src/app/api/rooms/[slug]/exec/route.ts` | Execute a command |
| `/api/rooms/[slug]/hint` | `src/app/api/rooms/[slug]/hint/route.ts` | Reveal a hint |

## Engine Integration

`src/lib/engine.ts` exposes the server-side API used by the routes:

```ts
startRoom(slug, userId?)      // → { sessionId, room }
execCommand(slug, sessionId, command)  // → { success, output, exitCode, newTasks?, score? }
getHint(slug, sessionId, taskId, hintIndex)  // → hint
getRoomInfo(slug)             // → metadata for the room browser
```

`execCommand` grades tasks after each command (`roomEngine.checkTaskCompletion`) and includes `newTasks` + `score` when something completes.

## Components

- `src/components/Terminal.tsx` — the command-line terminal UI that POSTs to `/exec` and renders output.

## Room Browser & Learning Paths

`/rooms` renders the registered learning path (see [Gamification](gamification.md)) and sorts rooms by difficulty. It reads room metadata via `getRoomInfo` (SDK rooms) / the legacy `room.json` parser.

## Production Notes

- The in-memory `engine.ts` store is **dev-only**. For production, persist sessions via the `PersistenceAdapter` (see [Persistence & Recovery](persistence.md)) and run the engine in a serverless/stateless layer, or move session ownership server-side with Redis.
- Sessions created by `startRoom` live in the dev-server process; a server restart drops them (expected).
- `@cyber-arena/simulation-engine` is consumed from source; make sure `node_modules` is installed for the workspace before `next dev`.

## Adding a Room to the UI

1. Drop the room folder into `rooms/web/`.
2. Verify it loads: `getRoomInfo(slug)` or `startRoom(slug)` succeeds.
3. Restart `next dev` if the room cache predates the new room.
