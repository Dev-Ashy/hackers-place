# Testing Guide

Cyber Arena uses Node's built-in test runner (`node --test`) with `tsx` for TypeScript. No test framework dependency.

## Running the Suites

```bash
# from repo root
npm test             # simulation-engine only
npm run test:all     # every package via turbo

# per package
cd packages/simulation-engine && npm test          # tests/**/*.test.ts
cd packages/browser-simulator && npm test          # tests/*.test.mjs
cd packages/tool-sdk && npm test
cd packages/vulnerability-sdk && npm test
```

Watch mode (engine):

```bash
cd packages/simulation-engine && npm run test:watch
```

## Where Tests Live

| Package | Location | Focus |
|---------|----------|-------|
| simulation-engine | `packages/simulation-engine/tests/` | engine, virtual systems, rooms, persistence |
| browser-simulator | `packages/browser-simulator/tests/` | HTTP client, cookies, storage, rendering |
| tool-sdk | `packages/tool-sdk/tests/` | tool plugins, registry |
| vulnerability-sdk | `packages/vulnerability-sdk/tests/` | detectors, registry |

## Engine Test Files

| File | Covers |
|------|--------|
| `SimulationEngine.test.ts` | engine lifecycle, sessions, commands |
| `VirtualFileSystem.test.ts` | filesystem operations, permissions |
| `EventBus.test.ts` | event emission/subscription |
| `Phase2-Integration.test.ts` | cross-system flows |
| `E2E-Student-Journey.test.ts` | end-to-end: recon → exploit → flag → scoring |
| `LearningPath-Rooms.test.ts` | learning-path registration + room listing |
| `Persistence-Recovery-Audit.test.ts` | state persistence, recovery/restart, multi-user isolation, serverless, performance |

**Baseline: 158 engine tests passing** (114 core + 21 learning-path/rooms + 21 persistence/recovery + 2 demo-room).

## Running a Single Test File

```bash
cd packages/simulation-engine
node --import tsx --test tests/Persistence-Recovery-Audit.test.ts
```

## Running One Test / Filtering

```bash
node --import tsx --test tests/SimulationEngine.test.ts --test-name-pattern "nmap"
```

`--test-name-pattern` takes a regex matched against test names.

## WSL / Windows Note

`npm install` on `/mnt/c` mounts is unreliable. If you hit `ENOTEMPTY` or hangs:

- install/run from a Linux-native path (`/tmp`), or
- run installs on the Windows side and execute tests there.

When running from a Linux-native copy, a standalone `tsx` install can replace the workspace one:

```bash
# load tsx from an isolated install
node --import /path/to/tsx/dist/loader.mjs --test tests/*.test.ts
```

## Writing Tests

Follow the existing style:

```ts
import { test } from 'node:test';
import assert from 'node:assert/strict';

test('simulates a command', async () => {
  const engine = new SimulationEngine();
  const session = engine.createSession(machineDefinition, 'u1');
  const res = await session.executeCommand('ls');
  assert.equal(res.exitCode, 0);
});
```

Guidelines:

- One room fixture per test (reuse `rooms/web/*` JSON or build minimal definitions inline).
- For persistence tests, use real `rooms/web/sqli-basics/room.json` for realism.
- Assert on machine state (flags/objectives), not just command output.
- Keep performance tests tolerant (`performance.now()` based, generous bounds) to avoid flakiness on CI.

## Type Checking

```bash
npm run typecheck:all
# or per package
cd packages/simulation-engine && npm run typecheck
```
