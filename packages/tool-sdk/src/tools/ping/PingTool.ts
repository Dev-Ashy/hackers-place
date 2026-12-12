// ============================================================================
// PING TOOL - ICMP echo request simulator
// ============================================================================

import { createToolPlugin, type ToolConfig } from '../../types.js';
import type { ToolPlugin, PluginContext } from '@cyber-arena/simulation-engine/types/plugins';
import type { CommandDefinition, CommandResult, CommandContext } from '@cyber-arena/simulation-engine/types/command';
import type { SimulationEngine } from '@cyber-arena/simulation-engine/engine/SimulationEngine';

const pingConfig: ToolConfig = {
  id: 'tool-ping',
  name: 'ping',
  version: '1.0.0',
  author: 'cyber-arena',
  description: 'Send ICMP echo requests to check host reachability',
  commands: [
    {
      name: 'ping',
      description: 'Send ICMP echo requests',
      usage: 'ping [options] <host>',
      category: 'network',
      options: [
        { name: 'c', short: '-c', type: 'number', description: 'Stop after N replies' },
        { name: 'i', short: '-i', type: 'number', description: 'Wait N seconds between pings' },
        { name: 'W', short: '-W', type: 'number', description: 'Timeout for each reply in seconds' },
      ],
      examples: ['ping 10.10.20.15', 'ping -c 4 10.10.20.15'],
      minArgs: 1,
    },
  ],
};

function parse(raw: string): { target: string | undefined; flags: Record<string, string | boolean> } {
  const tokens = raw.trim().split(/\s+/).slice(1);
  const flags: Record<string, string | boolean> = {};
  const args: string[] = [];
  let i = 0;
  while (i < tokens.length) {
    const token = tokens[i];
    if (token.startsWith('-')) {
      const flagName = token.slice(1);
      if (flagName === 'c' || flagName === 'i' || flagName === 'W') {
        flags[token] = tokens[++i] ?? true;
      } else {
        flags[token] = true;
      }
    } else {
      args.push(token);
    }
    i++;
  }
  return { target: args[0], flags };
}

class PingToolAdapter {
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
    if (!parsed.target) {
      return { success: false, output: 'Usage: ping [options] <host>', exitCode: 1, stateChanges: [], duration: Date.now() - startTime };
    }
    const targetIp = machine.network.resolveDns(parsed.target) ?? parsed.target;
    try {
      const result = machine.network.ping(targetIp);
      const output = this.formatPingOutput(result.success, parsed.target ?? targetIp);
      return { success: true, output, exitCode: 0, stateChanges: [], duration: Date.now() - startTime };
    } catch {
      const output = `ping: ${parsed.target ?? targetIp}: Host unreachable`;
      return { success: false, output, exitCode: 1, stateChanges: [], duration: Date.now() - startTime };
    }
  }

  private formatPingOutput(reachable: boolean, target: string): string {
    const lines: string[] = [];
    lines.push(`PING ${target} (${target}) 56(84) bytes of data.`);
    if (reachable) {
      lines.push(`64 bytes from ${target}: icmp_seq=1 ttl=64 time=0.123 ms`);
      lines.push(`64 bytes from ${target}: icmp_seq=2 ttl=64 time=0.098 ms`);
      lines.push('');
      lines.push(`--- ${target} ping statistics ---`);
      lines.push('2 packets transmitted, 2 received, 0% packet loss');
    } else {
      lines.push(`Request timeout for icmp_seq 1`);
      lines.push('');
      lines.push(`--- ${target} ping statistics ---`);
      lines.push('2 packets transmitted, 0 received, 100% packet loss');
    }
    return lines.join('\n');
  }
}

export function createPingTool(): ToolPlugin {
  const adapter = new PingToolAdapter();
  return createToolPlugin(pingConfig, adapter);
}