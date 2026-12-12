# TURBO_FIX_REPORT.md

## Turbo / TypeScript Fix Report

### Root Cause

`turbo run typecheck` (and `test:all`, `build:all`) were failing for two independent reasons:

1. **Turbo could not resolve the workspace root.** Turbo requires a `packageManager` field
   (via `devEngines.packageManager` or the legacy `packageManager` key) in the root
   `package.json`. The field was missing, producing:
   `Could not resolve workspace. Missing devEngines.packageManager or legacy packageManager field in package.json.`

2. **The `package-lock.json` was stale.** It contained no `@cyber-arena/*` workspace packages,
   so npm could not link the monorepo packages, and downstream typecheck/build tasks surfaced a
   large backlog of pre-existing TypeScript errors across all five workspaces.

---

### Fixes Applied

#### 1. Root `package.json` — packageManager declaration
- Added `"packageManager": "npm@11.15.0"` (matches the installed npm version).
- **Why:** This is the field Turbo reads to identify the workspace root and package manager.
  After adding it, Turbo resolves correctly:
  `Packages in scope: @cyber-arena/browser-simulator, @cyber-arena/simulation-engine, @cyber-arena/tool-sdk, @cyber-arena/vulnerability-sdk, @cyber-arena/web-app`

#### 2. `package-lock.json` — regenerated
- The committed lock file (132 lines) had **zero** `@cyber-arena/*` entries. It was regenerated
  so all 5 workspace packages are recorded (verified: 5 `node_modules/@cyber-arena/*` entries,
  root devDependencies `bun`, `turbo`, `typescript`).
- Originals preserved under `backup_locks/` (`package-lock.json.backup`, `bun.lock.backup`).
- `npm ci --dry-run` now completes cleanly.

#### 3. `packages/simulation-engine/package.json` — subpath exports
- The root export `"."` already pointed at `./src/index.ts`, but consumers import deep subpaths
  like `@cyber-arena/simulation-engine/engine/SimulationSession`. Those were not declared, so
  TypeScript (Node16 resolution) reported `TS2307: Cannot find module ...`.
- Added exports for the subpaths actually used:
  - `./engine/SimulationEngine`
  - `./engine/SimulationSession`
  - `./types/command`
  - `./types/plugins`
  - `./virtual/Machine`
  - `./virtual/VirtualWebApp`

#### 4. TypeScript error fixes

**simulation-engine**
- `gamification/AchievementSystem.ts` — `criterion.target` is `number | string`; comparisons now use `Number(criterion.target)` (6 sites).
- `gamification/XpSystem.ts` — renamed getter `thresholds` → `levelThresholds` (conflicted with the private field).
- `room-engine/RoomEngine.ts` — removed duplicate `database?: string` in `WebAppPage`.
- `tools/builtin/curl/CurlTool.ts` — `session.getMachine().filesystem` → `.fs` (Machine exposes `fs`).
- `virtual/VirtualDatabase.ts` — renamed private `getTable(name)` → `findTable(name)` (collided with public `getTable(dbName, tableName)`).
- `virtual/VirtualWebApp.ts` — widened `WebPage.method` and `HttpRequest.method` to include `PUT | DELETE | OPTIONS`; `staticPage()` gained an optional `contentType` param (default `text/html`).
- `virtual/webapp-templates.ts` — `/logout` now returns a real 302 via a full page handler; CSRF session marker uses `{ done: true }` (Map value must be a Record); 4-arg `staticPage` calls (text/plain robots/flag pages) compile via the new contentType param.
- `virtual/VirtualNetwork.ts` — added `openConnection(targetIp, port)` returning a `{ read(): string }` banner reader (used by the nc tool).
- `engine/CommandProcessor.ts` — `ls -l` permission handling uses optional chaining (`node.permissions?.mode` / `?.owner`).
- `index.ts` — `PersistenceAdapter`/`StorageBackend` re-exported with `export type` (isolatedModules); `MemoryAdapter` as value; added `export type` for `RoomDefinition` and related room types.

**browser-simulator**
- `history.ts` — added missing `getIndex()`.
- `Browser.ts` — `refresh()` made async (matches `goto(): Promise<BrowserResponse>`).
- `httpClient.ts` — request `method` cast to the HTTP method union; raw form body string parsed into the form Record the engine expects; added `cookies`/`ip` to satisfy `HttpRequest`.

**tool-sdk**
- `types.ts` — `createToolPlugin` manifest annotated `PluginManifest & { type: 'tool' }`.
- `tools/gobuster|netcat|ping|ssh/*` — configs annotated `: ToolConfig` (so `category` literals type-check against `CommandCategory`).
- `tools/ssh/SshTool.ts` — `machine.users.authenticate(user, password)` takes 2 args and returns `boolean` (was called with 3 and `.success`); `stateChanges` uses `as const`.
- `tools/ping/PingTool.ts` — passes `result.success` to `formatPingOutput`.

**vulnerability-sdk**
- `vulnerabilities/sql-injection/index.ts` — added the required `getHints(engine, sessionId)` method.

**web-app**
- `tsconfig.json` — added `baseUrl: "."` and `paths: { "@/*": ["./src/*"] }` so `@/lib/engine`, `@/components/Terminal`, etc. resolve.
- Cleared a stale/corrupted `.next/dev/types/routes.d.ts` (TS1128) that was blocking local typecheck (build output is gitignored and regenerated on `next build`).

### Vercel production build fixes
- `packages/web-app/next.config.js` — added `webpack: config.resolve.extensionAlias = { ".js": [".ts", ".tsx", ".js"] }` so Next.js (webpack) can resolve simulation-engine's `.js`-suffixed imports to `.ts` sources under `transpilePackages`. This fixed `Module not found: Can't resolve './engine/SimulationEngine.js'` (and friends).
- Next.js 15 async `params` — `src/app/api/rooms/[slug]/{exec,hint,start}/route.ts` and `src/app/rooms/[slug]/page.tsx` now type their `params` as `Promise<{ slug: string }>` and `await` them (Next 15 route/page signature requirement).
- `turbo.json` — added `".next/**"` to the `build` task `outputs` (next to `"dist/**"`). Without it, turbo cached the web-app build but did not persist `.next`, causing Vercel's `The Next.js output directory ".next" was not found` error. The full `next build` now passes and all 7 routes generate.

---

### Validation

All five workspaces pass `tsc --noEmit`:

```
simulation-engine: EXIT 0
browser-simulator:  EXIT 0
tool-sdk:           EXIT 0
vulnerability-sdk:  EXIT 0
web-app:            EXIT 0
```

Test suites (run with `node --import tsx --test` / `node --test`):

```
simulation-engine:  177 tests, 177 pass, 0 fail
browser-simulator:   42 tests,  42 pass, 0 fail
tool-sdk:            19 tests,  19 pass, 0 fail
vulnerability-sdk:   22 tests,  22 pass, 0 fail
```

`npm ci --dry-run` completes without errors; the regenerated lock file contains all workspace packages.

### Notes

- Platform-specific binaries (Turbo's `@turbo/windows-64`, esbuild's `@esbuild/win32-x64`)
  are present because `node_modules` was copied from a Windows machine. On Windows (the
  development/CI target) they work normally; only Linux-local verification needed the matching
  Linux binaries, which were installed into `node_modules` (gitignored) and do not affect the repo.
- The stale/corrupted `.next` folder is build output and was removed; it regenerates on `next build`.

## Files Modified

1. `package.json` — added `packageManager: npm@11.15.0`
2. `package-lock.json` — regenerated with workspace packages
3. `packages/simulation-engine/package.json` — subpath exports
4. `packages/simulation-engine/src/...` — type fixes (see list above)
5. `packages/browser-simulator/src/...` — type fixes
6. `packages/tool-sdk/src/...` — type fixes
7. `packages/vulnerability-sdk/src/...` — type fixes
8. `packages/web-app/tsconfig.json` — `@/*` path alias
9. `packages/web-app/next.config.js` — webpack extensionAlias (`.js` → `.ts`) for transpiled packages
10. `packages/web-app/src/app/api/rooms/[slug]/*/route.ts` + `src/app/rooms/[slug]/page.tsx` — async `params` (Next 15)
11. `turbo.json` — added `.next/**` to build task outputs
