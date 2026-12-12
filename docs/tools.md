# Tools

Tools are how students interact with the simulated target. They live in two places:

1. **Built-in engine tools** — `packages/simulation-engine/src/tools/builtin/` (nmap, curl).
2. **Tool SDK** — `packages/tool-sdk/` (ping, netcat, ssh, gobuster + registry + helpers).

## Built-in Tools

| Tool | File | Purpose |
|------|------|---------|
| `NmapTool` | `simulation-engine/src/tools/builtin/nmap/NmapTool.ts` | Port/service scanning against `VirtualNetwork` |
| `CurlTool` | `simulation-engine/src/tools/builtin/curl/CurlTool.ts` | HTTP requests against the machine's `VirtualWebApp` |

Both implement the `ToolPlugin` interface and are registered on the engine:

```ts
import { NmapTool, CurlTool } from '@cyber-arena/simulation-engine';

engine.pluginRegistry.register(new NmapTool(), engine);
engine.commandProcessor.registerTool(new NmapTool());
engine.pluginRegistry.register(new CurlTool(), engine);
engine.commandProcessor.registerTool(new CurlTool());
```

## Shell Built-ins

The command processor also recognizes standard shell built-ins: `ls`, `cd`, `pwd`, `cat`, `echo`, `whoami`, `id`, `hostname`, `uname`, `ifconfig`, `ip`, `ps`, `find`, `grep`, `head`, `tail`, `clear`, `help`, and more. These operate on the session's `VirtualFileSystem` and `VirtualUsers`.

## Tool SDK

`@cyber-arena/tool-sdk` provides reusable, tested tool plugins plus the registry:

```ts
import { ToolRegistry, createPingTool, createNetcatTool, createSshTool, createGobusterTool } from '@cyber-arena/tool-sdk';
import type { ToolPlugin } from '@cyber-arena/tool-sdk';

const registry = new ToolRegistry();
registry.register(createPingTool());
```

Available factories:

- `createPingTool()` — ICMP simulation against the network
- `createNetcatTool()` — connect/listen on ports
- `createSshTool()` — SSH login simulation (uses `VirtualUsers` passwords)
- `createGobusterTool()` — directory brute-force against the web app

### Plugin Shape

A tool plugin implements `ToolPlugin` (from `simulation-engine` types) with a manifest (`name`, `description`, `usage`, `permissions`), command parsing, and an `execute`/`run` hook that can read/write the session machine and return `{ output, exitCode, success }`.

### `createToolPlugin` Helper

```ts
import { createToolPlugin } from '@cyber-arena/tool-sdk';

const myTool = createToolPlugin({
  name: 'mytool',
  description: '…',
  usage: 'mytool <arg>',
  async run(ctx, args) {
    return { success: true, exitCode: 0, output: '…' };
  },
});
```

## Writing a Custom Tool

1. Implement the `ToolPlugin` interface (or use `createToolPlugin`).
2. Register it on the engine as shown above.
3. Add the tool name to the room's `allowedTools` in `room.json` so rooms advertise it.
4. Cover it with a test — see the engine/tool test suites in `packages/simulation-engine/tests/`.

> Tool output is plain text returned to the terminal. Multi-line output and banners are fine — escape newlines in strings where needed.
