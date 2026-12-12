// ============================================================================
// GOBUSTER TOOL - Directory/file brute-force for web applications
// ============================================================================

import { createToolPlugin, type ToolConfig } from '../../types.js';
import type { ToolPlugin, PluginContext } from '@cyber-arena/simulation-engine/types/plugins';
import type { CommandDefinition, CommandResult, CommandContext } from '@cyber-arena/simulation-engine/types/command';
import type { SimulationEngine } from '@cyber-arena/simulation-engine/engine/SimulationEngine';

const gobusterConfig: ToolConfig = {
  id: 'tool-gobuster',
  name: 'gobuster',
  version: '1.0.0',
  author: 'cyber-arena',
  description: 'Directory/file brute-forcing tool',
  commands: [
    {
      name: 'gobuster',
      description: 'Brute-force URIs and directories',
      usage: 'gobuster dir -u <url> -w <wordlist> [options]',
      category: 'web',
      options: [
        { name: 'u', short: '-u', type: 'string', description: 'Target URL' },
        { name: 'w', short: '-w', type: 'string', description: 'Wordlist file path' },
        { name: 't', short: '-t', type: 'number', description: 'Number of concurrent workers' },
      ],
      examples: ['gobuster dir -u http://10.10.20.15 -w /usr/share/wordlists/common.txt', 'gobuster dir -u http://10.10.20.15 -w wordlist.txt -t 10'],
      minArgs: 1,
    },
  ],
};

function parse(raw: string): { url: string | undefined; wordlist: string | undefined; threads: number; flags: Record<string, string | boolean> } {
  const tokens = raw.trim().split(/\s+/).slice(1);
  const flags: Record<string, string | boolean> = {};
  const args: string[] = [];
  let i = 0;
  while (i < tokens.length) {
    const token = tokens[i];
    if (token.startsWith('-')) {
      const flagName = token.slice(1);
      if (flagName === 'u' || flagName === 'w') {
        flags[token] = tokens[++i] ?? true;
      } else if (flagName === 't') {
        flags[token] = tokens[++i] ?? true;
      } else {
        flags[token] = true;
      }
    } else {
      args.push(token);
    }
    i++;
  }
  return {
    url: flags['-u'] as string | undefined,
    wordlist: flags['-w'] as string | undefined,
    threads: flags['-t'] ? Number(flags['-t']) : 10,
    flags,
  };
}

class GobusterToolAdapter {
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
    if (!parsed.url) {
      return { success: false, output: 'Error: URL required (-u)', exitCode: 1, stateChanges: [], duration: Date.now() - startTime };
    }
    const webApp = machine.getWebApp();
    if (!webApp) {
      return { success: false, output: `gobuster: No web application found on ${parsed.url}`, exitCode: 1, stateChanges: [], duration: Date.now() - startTime };
    }
    const paths = this.simulateDirectoryScan(webApp, parsed.url, parsed.threads);
    const output = this.formatGobusterOutput(paths, parsed.url);
    return { success: true, output, exitCode: 0, stateChanges: paths.filter(p => p.found).map(p => ({
      type: 'custom' as const,
      description: `Found directory: ${p.path}`,
      data: { path: p.path, status: p.status },
      timestamp: Date.now(),
    })), duration: Math.min(10000, Math.max(200, paths.length * 50 + Math.random() * 200)) };
  }

  private simulateDirectoryScan(webApp: any, url: string, threads: number): Array<{ path: string; status: number; found: boolean }> {
    const commonPaths = ['/admin', '/login', '/config', '/backup', '/api', '/.git', '/robots.txt', '/.env', '/wp-admin', '/uploads'];
    const results: Array<{ path: string; status: number; found: boolean }> = [];
    const config = webApp.getConfig ? webApp.getConfig() : null;
    const knownPaths = config ? (config.pages || []).map((p: any) => p.path) : [];
    const knownSet = new Set(knownPaths);
    for (const path of commonPaths) {
      const found = knownSet.has(path);
      results.push({ path, status: found ? 200 : 404, found });
    }
    return results;
  }

  private formatGobusterOutput(paths: Array<{ path: string; status: number; found: boolean }>, url: string): string {
    const lines: string[] = [];
    lines.push(`=============================================================`);
    lines.push(`GoBuster directory/file scanner`);
    lines.push(`=============================================================`);
    lines.push(`URL:            ${url}`);
    lines.push(`Threads:        10`);
    lines.push('');
    for (const p of paths) {
      if (p.found) {
        lines.push(`/${p.path}          (Status: ${p.status})`);
      }
    }
    lines.push('');
    lines.push(`Finished`);
    return lines.join('\n');
  }
}

export function createGobusterTool(): ToolPlugin {
  const adapter = new GobusterToolAdapter();
  return createToolPlugin(gobusterConfig, adapter);
}