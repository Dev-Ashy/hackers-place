# Contributing

Thanks for contributing to Cyber Arena. This guide covers conventions, workflow, and quality gates.

## Repo Overview

- **Monorepo** (`packages/*`, `pnpm-workspace.yaml`) — managed with turbo.
- `simulation-engine` is consumed from **source** via `file:` deps (no build required).
- Tests use `node --test` + `tsx`; no Jest/Vitest.

## Workflow

1. **Branch** — `fix/<topic>` or `feat/<topic>`.
2. **Change** — keep changes focused.
3. **Test** — run the relevant package suite (see below).
4. **Type-check** — `npm run typecheck:all`.
5. **Document** — update `docs/` when behavior or public API changes.
6. **PR** — reference the issue/milestone (e.g. Phase 3).

## Quality Gates

```bash
npm run test:all        # all packages
npm run typecheck:all   # all packages
```

Engine baseline: **158 tests passing** (114 core + 21 learning-path/rooms + 21 persistence/recovery + 2 demo-room). Never lower the passing count.

## Conventions

### Code

- TypeScript strict; follow existing file style (class exports, JSDoc on public APIs).
- **No inline comments unless they explain non-obvious intent.** (Project default — mirror the codebase.)
- Name exports consistently: classes `PascalCase`, factories `camelCase` prefixed `create*`, helpers `camelCase`.
- New virtual systems/tools/vulnerabilities belong in their package (see `docs/tools.md`, `docs/vulnerabilities.md`).

### Rooms

- Copy `rooms/web/sqli-basics/` as a template.
- Flags always use the `CYBER{...}` format.
- Every room must be testable: add a test that loads it and validates structure + a playable path to the flag.

### Tests

- `node:test` + `node:assert/strict`.
- One concern per test; descriptive names.
- Use real room fixtures where realism matters (persistence, E2E); inline minimal definitions otherwise.
- Keep performance assertions tolerant to avoid CI flakiness.

## Adding a New Package

1. Scaffold `packages/<name>/` with `package.json`, `tsconfig.json`, `src/`, `tests/`.
2. Add it to the workspace (root `package.json` `workspaces` + `pnpm-workspace.yaml`).
3. Wire turbo scripts (`build`/`test`/`typecheck`/`clean`) in its `package.json`.
4. Add a `docs/` page describing it and link from `README.md`.
5. Ensure it passes `test:all` and `typecheck:all`.

## Documentation

- Docs live in `docs/`; each major area has its own page (engine, tools, vulns, rooms, persistence, web-app, testing, gamification).
- The root `README.md` indexes them — update it when the set changes.
- Substantive behavioral docs also exist at the repo root (`ARCHITECTURE.md`, `PRD.md`, `PROJECT_GAP_ANALYSIS.md`, `PHASE2-PLAN.md`, `PERSISTENCE_AUDIT_REPORT.md`) — link, don't duplicate.

## Reporting Bugs

Include:

- package + file + line
- reproduction steps (room + commands)
- expected vs actual output
- environment (OS, Node version, WSL?)

Known-gap tracker: see `PERSISTENCE_AUDIT_REPORT.md` §4 and `PROJECT_GAP_ANALYSIS.md` Part 3.
