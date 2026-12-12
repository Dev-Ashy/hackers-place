// ============================================================================
// NMAP TOOL PLUGIN - Simulated Nmap port scanner
// ============================================================================
// Reads port/service data from the machine's VirtualNetwork.
// Supports common nmap flags: -sV, -sS, -sT, -p, -Pn, -A, -O, --script
// Output format matches real nmap 7.91+ output.
// ============================================================================

import type { ToolPlugin } from '../../../types/plugins.js';
import type { CommandDefinition, CommandResult, CommandContext } from '../../../types/command.js';
import type { SimulationEngine } from '../../../engine/SimulationEngine.js';
import type { Port } from '../../../types/machine.js';

export class NmapTool implements ToolPlugin {
  manifest = {
    id: 'tool-nmap',
    name: 'nmap',
    version: '7.91',
    type: 'tool' as const,
    author: 'cyber-arena',
    description: 'Network port scanner',
    dependencies: [],
    conflicts: [],
  };

  async initialize(): Promise<void> {}
  async destroy(): Promise<void> {}

  getCommands(): CommandDefinition[] {
    return [{
      name: 'nmap',
      aliases: ['nmap'],
      description: 'Network exploration tool and security / port scanner',
      usage: 'nmap [options] <target>',
      category: 'network',
      options: [
        { name: 'sV', short: '-sV', type: 'boolean', description: 'Probe open ports to determine service/version info' },
        { name: 'sS', short: '-sS', type: 'boolean', description: 'TCP SYN stealth scan (default)' },
        { name: 'sT', short: '-sT', type: 'boolean', description: 'TCP connect scan' },
        { name: 'sU', short: '-sU', type: 'boolean', description: 'UDP scan' },
        { name: 'p', short: '-p', type: 'string', description: 'Port range (e.g., 80, 22,80,445, 1-1024)' },
        { name: 'Pn', short: '-Pn', type: 'boolean', description: 'Treat all hosts as online (skip host discovery)' },
        { name: 'A', short: '-A', type: 'boolean', description: 'Enable OS detection, version detection, script scanning, and traceroute' },
        { name: 'O', short: '-O', type: 'boolean', description: 'Enable OS detection' },
        { name: 'T', short: '-T', type: 'string', description: 'Timing template (0-5)' },
      ],
      examples: [
        'nmap 10.10.20.15',
        'nmap -sV 10.10.20.15',
        'nmap -sV -p 22,80,445 10.10.20.15',
        'nmap -A -p- 10.10.20.15',
      ],
    }];
  }

  async executeCommand(
    commandName: string,
    rawInput: string,
    context: CommandContext,
    engine: SimulationEngine
  ): Promise<CommandResult> {
    const startTime = Date.now();

    // Find the active session to get machine reference
    const session = engine.getSession(context.sessionId);
    if (!session) {
      return { success: false, output: 'Error: no active session', exitCode: 1, stateChanges: [], duration: 0 };
    }

    const machine = session.getMachine();
    const parsed = this.parse(rawInput);

    // Validate target
    if (!parsed.target) {
      return {
        success: true,
        output: 'Nmap 7.91 ( https://nmap.org )\nYou probably want -Pn if you really want to scan something.',
        exitCode: 0,
        stateChanges: [],
        duration: Date.now() - startTime,
      };
    }

    // Resolve target IP
    const targetIp = machine.network.resolveDns(parsed.target) ?? parsed.target;

    // Parse port specification
    const ports = this.parsePortSpec(parsed.flags['-p'] as string | undefined);

    // Determine scan type
    const scanType = this.getScanType(parsed.flags);

    // Perform the scan
    const scanResults = machine.network.nmapScan(targetIp, ports);

    // Filter to open ports if not showing all
    const showAll = '-p-' in parsed.flags || parsed.flags['-p'] === '1-65535';
    const results = showAll ? scanResults : scanResults;

    // Build output
    const output = this.formatOutput(results, targetIp, parsed, scanType);

    // Record state changes
    const openPorts = results.filter(p => p.state === 'open').map(p => p.number);
    const stateChanges = openPorts.length > 0 ? [{
      type: 'port-scan' as const,
      description: `Discovered ${openPorts.length} open port(s) on ${targetIp}`,
      data: { target: targetIp, ports: openPorts },
      timestamp: Date.now(),
    }] : [];

    // Simulate scan duration
    const duration = Math.min(5000, Math.max(200, results.length * 100 + Math.random() * 500));

    return {
      success: true,
      output,
      exitCode: 0,
      stateChanges,
      duration: Math.floor(duration),
    };
  }

  help(): string {
    return `Nmap 7.91 ( https://nmap.org )
Usage: nmap [options] <target>

Common options:
  -sV        Probe open ports to determine service/version info
  -sS        TCP SYN stealth scan (default)
  -sT        TCP connect scan
  -p <ports> Specify ports (e.g., 80, 22,80,445, 1-1024, or - for all)
  -Pn        Treat all hosts as online (skip host discovery)
  -A         Enable OS detection, version detection, script scanning
  -O         OS detection
  -T<0-5>    Timing template (0=paranoid, 5=insane)

Examples:
  nmap 10.10.20.15
  nmap -sV 10.10.20.15
  nmap -sV -p 22,80,445 10.10.20.15
  nmap -A -p- 10.10.20.15`;
  }

  // ---------------------------------------------------------------------------
  // Parsing
  // ---------------------------------------------------------------------------

  private parse(raw: string): { target: string | undefined; flags: Record<string, string | boolean> } {
    const tokens = raw.trim().split(/\s+/).slice(1); // Skip "nmap"
    const flags: Record<string, string | boolean> = {};
    const args: string[] = [];

    let i = 0;
    while (i < tokens.length) {
      const token = tokens[i];
      if (token.startsWith('-')) {
        const flagName = token.slice(1);
        if (flagName === 'p' || flagName === 'T') {
          // Next token is the value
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

  private parsePortSpec(spec: string | undefined): number[] | undefined {
    if (!spec || spec === '-') return undefined;

    const ports: number[] = [];
    for (const part of spec.split(',')) {
      if (part.includes('-')) {
        const [start, end] = part.split('-').map(Number);
        for (let p = start; p <= end; p++) ports.push(p);
      } else {
        ports.push(parseInt(part));
      }
    }
    return ports.length > 0 ? ports : undefined;
  }

  private getScanType(flags: Record<string, string | boolean>): string {
    if ('-sS' in flags) return 'SYN Stealth Scan';
    if ('-sT' in flags) return 'TCP Connect Scan';
    if ('-sU' in flags) return 'UDP Scan';
    return 'SYN Stealth Scan';
  }

  // ---------------------------------------------------------------------------
  // Output Formatting
  // ---------------------------------------------------------------------------

  private formatOutput(
    ports: Port[],
    targetIp: string,
    parsed: { target: string | undefined; flags: Record<string, string | boolean> },
    scanType: string
  ): string {
    const lines: string[] = [];

    // Header
    lines.push('Starting Nmap 7.91 ( https://nmap.org )');
    lines.push(`Nmap scan report for ${parsed.target ?? targetIp} (${targetIp})`);
    lines.push('Host is up (0.0043s latency).');

    // OS Detection (if -A or -O)
    if ('-A' in parsed.flags || '-O' in parsed.flags) {
      lines.push('');
      lines.push('Device type: General purpose');
      lines.push('Running: Linux 4.X|5.X');
      lines.push('OS CPE: cpe:/o:linux:linux_kernel:5.4');
      lines.push('Aggressive OS guesses: Linux 5.4 (97%), Linux 5.0 - 5.4 (96%)');
    }

    // Port table
    const openPorts = ports.filter(p => p.state === 'open');
    const closedPorts = ports.filter(p => p.state === 'closed');
    const filteredPorts = ports.filter(p => p.state === 'filtered');

    if (openPorts.length > 0) {
      lines.push('');
      lines.push('PORT     STATE SERVICE  VERSION');

      for (const port of openPorts) {
        const portStr = `${port.number}/${port.protocol}`.padEnd(9);
        const service = (port.service ?? 'unknown').padEnd(8);
        const version = port.version ?? '';
        lines.push(`${portStr}${service}${version}`);
      }
    }

    if (filteredPorts.length > 0) {
      lines.push('');
      for (const port of filteredPorts) {
        const portStr = `${port.number}/${port.protocol}`.padEnd(9);
        lines.push(`${portStr}filtered http`);
      }
    }

    // Script results (if -A)
    if ('-A' in parsed.flags && openPorts.length > 0) {
      lines.push('');
      lines.push('Service detection performed. Please report any incorrect results.');
      lines.push('https://nmap.org/submit/');
    }

    // Footer
    lines.push('');
    const totalPorts = ports.length;
    lines.push(`Nmap done: 1 IP address (1 host up) scanned in ${(Math.random() * 10 + 2).toFixed(2)} seconds`);

    return lines.join('\n');
  }
}
