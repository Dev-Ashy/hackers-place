// ============================================================================
// NETCAT TOOL - Network connection and banner grabbing
// ============================================================================

import { createToolPlugin, type ToolConfig } from '../../types.js';
import type { ToolPlugin, PluginContext } from '@cyber-arena/simulation-engine/types/plugins';
import type { CommandDefinition, CommandResult, CommandContext } from '@cyber-arena/simulation-engine/types/command';
import type { SimulationEngine } from '@cyber-arena/simulation-engine/engine/SimulationEngine';

const netcatConfig: ToolConfig = {
  id: 'tool-netcat',
  name: 'nc',
  version: '1.0.0',
  author: 'cyber-arena',
  description: 'Network connections and banner grabbing',
  commands: [
    {
      name: 'nc',
      aliases: ['netcat'],
      description: 'Read and write network connections',
      usage: 'nc [options] <host> <port>',
      category: 'network',
      options: [
        { name: 'v', short: '-v', type: 'boolean', description: 'Verbose output' },
        { name: 'w', short: '-w', type: 'number', description: 'Timeout for connects and final net reads' },
        { name: 'z', short: '-z', type: 'boolean', description: 'Zero-I/O mode (scanning)' },
      ],
      examples: ['nc 10.10.20.15 80', 'nc -v 10.10.20.15 22', 'nc 10.10.20.15 443'],
      minArgs: 2,
    },
  ],
};

function parse(raw: string): { host: string | undefined; port: number | undefined; flags: Record<string, string | boolean> } {
  const tokens = raw.trim().split(/\s+/).slice(1);
  const flags: Record<string, string | boolean> = {};
  const args: string[] = [];
  let i = 0;
  while (i < tokens.length) {
    const token = tokens[i];
    if (token.startsWith('-')) {
      const flagName = token.slice(1);
      if (flagName === 'w') {
        flags[token] = tokens[++i] ?? true;
      } else {
        flags[token] = true;
      }
    } else {
      args.push(token);
    }
    i++;
  }
  const host = args[0];
  const port = args[1] ? parseInt(args[1]) : undefined;
  return { host, port, flags };
}

class NetcatToolAdapter {
  async initialize(_ctx: PluginContext): Promise<void> {}
  async destroy(): Promise<void> {}

  async execute(
    commandName: string,
    rawInput: string,
    context: CommandContext,
    engine: SimulationEngine
  ): Promise<CommandResult> {
    const startTime = Date.now();
    const session = engine.getSession(context.sessionId);
    if (!session) {
      return { success: false, output: 'Error: no active session', exitCode: 1, stateChanges: [], duration: 0 };
    }
    const machine = session.getMachine();
    const parsed = parse(rawInput);
    if (!parsed.host || parsed.port === undefined) {
      return { success: false, output: 'Usage: nc [options] <host> <port>', exitCode: 1, stateChanges: [], duration: Date.now() - startTime };
    }
    const targetIp = machine.network.resolveDns(parsed.host) ?? parsed.host;
    try {
      const connection = machine.network.openConnection(targetIp, parsed.port);
      const banner = connection.read();
      const output = this.formatNetcatOutput(targetIp, parsed.port, banner, parsed.flags);
      return { success: true, output, exitCode: 0, stateChanges: [{
        type: 'network-connection',
        description: `Connected to ${targetIp}:${parsed.port}`,
        data: { target: targetIp, port: parsed.port },
        timestamp: Date.now(),
      }], duration: Date.now() - startTime };
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Connection refused';
      return { success: false, output: `nc: connect to ${targetIp} port ${parsed.port} (tcp) failed: ${msg}`, exitCode: 1, stateChanges: [], duration: Date.now() - startTime };
    }
  }

  private formatNetcatOutput(host: string, port: number, banner: string, flags: Record<string, string | boolean>): string {
    const lines: string[] = [];
    if (flags['-v']) {
      lines.push(`Connection to ${host} ${port} port [tcp/*] succeeded!`);
    }
    if (banner) {
      lines.push(banner);
    }
    return lines.join('\n') || '';
  }
}

export function createNetcatTool(): ToolPlugin {
  const adapter = new NetcatToolAdapter();
  return createToolPlugin(netcatConfig, adapter);
}