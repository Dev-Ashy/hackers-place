# Getting Started

This guide walks you from a fresh clone to running the platform and the full test suite.

## Prerequisites

- **Node.js ≥ 20** (developed against v22)
- A package manager — **bun** recommended, npm works as fallback
- For the web-app: nothing extra needed; Next.js runs via `next dev`

> **Windows note (WSL):** `npm install` is unreliable on `/mnt/c` mounts (9p is slow and can hit `ENOTEMPTY`). If you use WSL, run installs and tests from a native-Linux location or install on the Windows side.

## 1. Install Dependencies

```bash
# from the repo root
bun install
# or
npm install
```

This installs the monorepo workspaces (`packages/*`). The `simulation-engine` package is consumed as a `file:` dependency by the other packages, so no separate build step is required — it is imported directly from `src/`.

## 2. Run the Tests

```bash
# engine only (fastest feedback)
npm test

# everything, via turbo
npm run test:all

# type checking
npm run typecheck:all
```

The engine test suite uses `node --test` with `tsx` as the loader:

```bash
cd packages/simulation-engine
npm test                          # runs tests/**/*.test.ts
npm run test:watch                # re-run on change
```

Expected baseline (engine): **158 passing tests** — 114 core + 21 learning-path/rooms + 21 persistence/recovery audit + 2 demo-room.

## 3. Run the Web App

```bash
npm run dev
# starts http://localhost:3000 (Next.js App Router)
```

The dev server uses the in-memory engine manager in `packages/web-app/src/lib/engine.ts`. Rooms are loaded from `../../rooms/web/` relative to the package.

Open the landing page → `/rooms` to browse rooms → click a room to start a terminal session.

## 4. Project Tour

| Path | What it is |
|------|-----------|
| `packages/simulation-engine/src/engine/` | `SimulationEngine`, `SimulationSession`, command processor, event bus, state manager |
| `packages/simulation-engine/src/virtual/` | `Machine`, `VirtualFileSystem`, `VirtualNetwork`, `VirtualServices`, `VirtualUsers`, `VirtualDatabase`, `VirtualWebApp` |
| `packages/simulation-engine/src/room-engine/` | `RoomEngine` — starts rooms, grades tasks, awards score |
| `packages/simulation-engine/src/room-sdk/` | Room authoring toolkit (YAML SDK + legacy `room.json` loader) |
| `packages/simulation-engine/src/persistence/` | `MemoryAdapter` (in-memory snapshot store) |
| `packages/simulation-engine/src/gamification/` | XP, achievements, learning paths, leaderboard |
| `rooms/web/` | Room content — one directory per room |
| `packages/web-app/` | Next.js frontend + API routes |

## 5. First Room End-to-End

The `sqli-basics` room is the reference exercise:

1. `npm run dev` → open `/rooms/sqli-basics`
2. `nmap -sV 10.10.20.15` — discover ports 22 (ssh) and 80 (http)
3. `curl http://10.10.20.15/` — find the `/login` link
4. `curl -X POST -d "username=' OR 1=1 --&password=x" http://10.10.20.15/login` — bypass auth
5. The dashboard reveals the flag `CYBER{...}`; capture it, tasks complete, score is awarded

## Common Issues

| Symptom | Fix |
|---------|-----|
| `Cannot find module 'tsx'` | run `npm install` from the package or repo root; do not rely on a global install |
| `bun: command not found` (WSL) | install on Windows side and run from there, or `npm install` in a Linux-native path |
| `ENOTEMPTY` during `npm install` | clear `node_modules` on the mount and install from a `/tmp` copy |
| Port 3000 busy | `npm run dev` → `npx next dev --port 3001` |
