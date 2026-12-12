// ============================================================================
// SSH TOOL - Secure shell / user authentication simulation
// ============================================================================

import { createToolPlugin, type ToolConfig } from '../../types.js';
import type { ToolPlugin, PluginContext } from '@cyber-arena/simulation-engine/types/plugins';
import type { CommandDefinition, CommandResult, CommandContext } from '@cyber-arena/simulation-engine/types/command';
import type { SimulationEngine } from '@cyber-arena/simulation-engine/engine/SimulationEngine';

const sshConfig: ToolConfig = {
  id: 'tool-ssh',
  name: 'ssh',
  version: '1.0.0',
  author: 'cyber-arena',
  description: 'Remote login and command execution',
  commands: [
    {
      name: 'ssh',
      description: 'Open a remote shell',
      usage: 'ssh [options] user@host',
      category: 'system',
      options: [
        { name: 'p', short: '-p', type: 'number', description: 'Port to connect to' },
        { name: 'l', short: '-l', type: 'string', description: 'Specify user' },
      ],
      examples: ['ssh admin@10.10.20.15', 'ssh -p 2222 user@10.10.20.15'],
      minArgs: 1,
    },
  ],
};

function parse(raw: string): { user: string; host: string; port: number | undefined; flags: Record<string, string | boolean> } {
  const tokens = raw.trim().split(/\s+/).slice(1);
  const flags: Record<string, string | boolean> = {};
  const args: string[] = [];
  let i = 0;
  while (i < tokens.length) {
    const token = tokens[i];
    if (token.startsWith('-')) {
      const flagName = token.slice(1);
      if (flagName === 'p' || flagName === 'l') {
        flags[token] = tokens[++i] ?? true;
      } else {
        flags[token] = true;
      }
    } else {
      args.push(token);
    }
    i++;
  }
  const target = args[0] ?? '';
  const atIndex = target.indexOf('@');
  let user = 'root';
  let host = target;
  if (atIndex !== -1) {
    user = target.substring(0, atIndex);
    host = target.substring(atIndex + 1);
  }
  return { user, host, port: flags['-p'] ? Number(flags['-p']) : undefined, flags };
}

class SshToolAdapter {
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
    const targetIp = machine.network.resolveDns(parsed.host) ?? parsed.host;
    try {
      const authenticated = machine.users.authenticate(parsed.user, '');
      if (!authenticated) {
        return { success: false, output: `Permission denied, please try again.`, exitCode: 1, stateChanges: [], duration: Date.now() - startTime };
      }
      const output = this.formatSshOutput(parsed.user, parsed.host, parsed.port, authenticated);
      const stateChanges = [{
        type: 'user-authenticated' as const,
        description: `User '${parsed.user}' authenticated on ${targetIp}`,
        data: { user: parsed.user, target: targetIp },
        timestamp: Date.now(),
      }];
      return { success: true, output, exitCode: 0, stateChanges, duration: Date.now() - startTime };
    } catch {
      return { success: false, output: `ssh: Could not resolve hostname ${parsed.host}`, exitCode: 1, stateChanges: [], duration: Date.now() - startTime };
    }
  }

  private formatSshOutput(user: string, host: string, port: number | undefined, result: any): string {
    const connectionInfo = port ? `${host}:${port}` : host;
    const lines: string[] = [];
    lines.push(`Welcome to ${connectionInfo}`);
    lines.push(`Last login: ${new Date().toLocaleString()} from 10.10.20.1 on port ${port ?? 22}`);
    lines.push('');
    lines.push(`[${user}@${host}]$ `);
    return lines.join('\n');
  }
}

export function createSshTool(): ToolPlugin {
  const adapter = new SshToolAdapter();
  return createToolPlugin(sshConfig, adapter);
}