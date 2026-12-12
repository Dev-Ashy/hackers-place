# Cyber Arena

Next-generation cybersecurity learning platform. Students attack **simulated machines** — full virtual filesystems, networks, services, databases, and web apps — entirely in-process. No real VMs, no containers, no per-student infrastructure.

- **Zero infrastructure per student.** A session is a deep-cloned `Machine` definition in memory. 10,000 concurrent students ≈ 270 MB of state.
- **Deterministic and safe.** Nothing real is touched. Flags, exploitation, and scoring are all simulated.
- **Serverless-ready.** Sessions serialize to a persistence layer and restore losslessly in a new process (see [Persistence](docs/persistence.md)).

## Quick Start

```bash
# from the repo root
bun install          # or: npm install
npm run dev          # starts web-app on http://localhost:3000
npm run test:all     # runs every test suite across packages
```

Open http://localhost:3000 → the landing page links to `/rooms`, `/dashboard`, and `/profile`.

## Repository Layout

| Path | Purpose |
|------|---------|
| `packages/simulation-engine/` | Core engine: machines, network, filesystem, databases, tools, flags, scoring, persistence, gamification |
| `packages/web-app/` | Next.js (App Router) frontend + API routes |
| `packages/browser-simulator/` | In-engine HTTP browser (cookies, history, storage, downloads) for attacking web apps |
| `packages/tool-sdk/` | Reusable tool plugins (ping, netcat, ssh, gobuster, …) |
| `packages/vulnerability-sdk/` | Reusable vulnerability detectors (sqli, xss, csrf, ssrf, file-upload, command-injection) |
| `rooms/web/` | Room content (one folder per room, `room.json` or SDK YAML bundle) |

## Testing

```bash
npm run test        # simulation-engine suite (node --test + tsx)
npm run test:all    # all packages via turbo
npm run typecheck:all
```

## Documentation

- [Getting Started](docs/getting-started.md)
- [Architecture](docs/architecture.md)
- [Authoring Rooms](docs/room-authoring.md)
- [Simulation Engine API](docs/simulation-engine.md)
- [Tools](docs/tools.md)
- [Vulnerabilities](docs/vulnerabilities.md)
- [Browser Simulator](docs/browser-simulator.md)
- [Web Application](docs/web-app.md)
- [Testing Guide](docs/testing.md)
- [Persistence & Recovery](docs/persistence.md)
- [Gamification](docs/gamification.md)
- [Contributing](docs/contributing.md)
- [Mermaid Diagrams](docs/diagrams/README.md)

## Status

Phase 2 (core simulation + rooms + web shell) is complete. Phase 3 (docs, diagrams, DX, code audit, release prep) is in progress. See `PHASE2-PLAN.md` for the milestone history.
"# cyber-arena" 
