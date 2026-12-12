# Mermaid Diagrams

Architecture and flow diagrams for Cyber Arena, written in [Mermaid](https://mermaid.js.org/).

Render them with any Mermaid tool: GitHub markdown preview, `mermaid-cli`, or VS Code's *Markdown Preview Mermaid Support*.

## Index

| Diagram | File | What it shows |
|---------|------|---------------|
| Architecture overview | `architecture.mmd` | Full component map: web-app → engine → virtual systems |
| Command flow | `command-flow.mmd` | Sequence of a terminal command end-to-end (incl. grading) |
| Machine model | `machine-model.mmd` | Class diagram of `Machine`, virtual systems, engine, session |
| Persistence / serverless | `persistence.mmd` | Save snapshot → destroy → restore in a fresh worker |
| Room lifecycle | `room-lifecycle.mmd` | Author → load → clone → student play → grading |
| Session state | `session-state.mmd` | State machine from idle → scanning → flag captured → completed |
| Gamification | `gamification.mmd` | EventBus fan-out to XP, achievements, leaderboard, progress |
| Deployment | `deployment.mmd` | Serverless topology with shared Redis/content store |

## Rendering Locally

```bash
# with mermaid-cli
npx -y @mermaid-js/mermaid-cli -i docs/diagrams/architecture.mmd -o docs/diagrams/architecture.svg
```

Or embed directly in GitHub-flavored markdown:

````md
```mermaid
%% paste the .mmd contents here %%
```
````

## Keeping Diagrams Honest

Diagrams describe **current implementation**, not vision. If you change the architecture, update the matching `.mmd` here in the same PR (see [Contributing](../contributing.md)).
