// ============================================================================
// COMMAND PROCESSOR - Routes commands to the appropriate handler
// ============================================================================
// Parses raw terminal input, validates against allowed commands,
// routes to the correct tool/plugin, and returns formatted output.
// ============================================================================

import { createHash } from 'node:crypto';
import type { CommandResult, CommandContext, StateChange } from '../types/command.js';
import type { ToolPlugin } from '../types/plugins.js';
import type { SimulationEngine } from './SimulationEngine.js';
import type { SimulationSession } from './SimulationSession.js';

export class CommandProcessor {
  private builtins: Map<string, BuiltinHandler>;
  private tools: Map<string, ToolPlugin>;
  private aliases: Map<string, string>;

  constructor() {
    this.builtins = new Map();
    this.tools = new Map();
    this.aliases = new Map();

    // Register built-in shell commands
    this.registerBuiltins();
  }

  // ---------------------------------------------------------------------------
  // Tool/Command Registration
  // ---------------------------------------------------------------------------

  registerTool(tool: ToolPlugin): void {
    const commands = tool.getCommands();
    for (const cmd of commands) {
      this.tools.set(cmd.name, tool);
      if (cmd.aliases) {
        for (const alias of cmd.aliases) {
          this.aliases.set(alias, cmd.name);
        }
      }
    }
  }

  unregisterTool(toolName: string): void {
    for (const [name, tool] of this.tools) {
      if (tool.manifest.name === toolName) {
        this.tools.delete(name);
      }
    }
  }

  getRegisteredCommands(): string[] {
    return [
      ...this.builtins.keys(),
      ...this.tools.keys(),
    ];
  }

  /**
   * Names of every registered builtin command (regardless of room allow-list).
   */
  getBuiltinCommandNames(): string[] {
    return [...this.builtins.keys()];
  }

  /**
   * Commands contributed by registered tool plugins (nmap, curl, …).
   * These are the "real Linux tools" that should be usable in every room
   * unless a room explicitly restricts them.
   */
  getRegisteredToolCommands(): string[] {
    return [...this.tools.keys()];
  }

  // ---------------------------------------------------------------------------
  // Command Execution
  // ---------------------------------------------------------------------------

  /**
   * Process a raw command string and return the result.
   */
  async process(rawInput: string, session: SimulationSession): Promise<CommandResult> {
    const startTime = Date.now();
    const trimmed = rawInput.trim();

    if (!trimmed) {
      return { success: true, output: '', exitCode: 0, stateChanges: [], duration: 0 };
    }

    // Parse the command
    const parsed = this.parse(trimmed);

    // Resolve aliases
    const commandName = this.aliases.get(parsed.name) ?? parsed.name;

    // Build context
    const context: CommandContext = {
      sessionId: session.getId(),
      currentDirectory: session.getMachine().fs.getCurrentDirectory(),
      currentUser: session.getMachine().users.getCurrentUsername(),
      environment: session.getEnvironment(),
      history: session.getCommandHistory(),
      flagsCaptured: session.getCapturedFlagIds(),
    };

    // Resolve an executable file (absolute path, ./name, or PATH lookup) so
    // rooms can simulate running setuid binaries and scripts.
    const executable = this.resolveExecutable(commandName, session);

    // Check if command is allowed for this room (executable files bypass the
    // allow-list — they are the thing the room asks you to run).
    if (!session.isCommandAllowed(commandName) && !executable) {
      return {
        success: false,
        output: `bash: ${commandName}: command not found`,
        exitCode: 127,
        stateChanges: [],
        duration: Date.now() - startTime,
      };
    }

    // Route to handler
    let result: CommandResult;

    // Check builtins first
    const builtin = this.builtins.get(commandName);
    if (builtin) {
      try {
        result = await builtin(parsed, session);
      } catch (err: any) {
        result = {
          success: false,
          output: err.message ?? 'Unknown error',
          exitCode: 1,
          stateChanges: [],
          duration: Date.now() - startTime,
        };
      }
    } else {
      // Check tools
      const tool = this.tools.get(commandName);
      if (tool) {
        try {
          result = await tool.executeCommand(commandName, trimmed, context, session.getEngine());
        } catch (err: any) {
          result = {
            success: false,
            output: err.message ?? 'Tool execution failed',
            exitCode: 1,
            stateChanges: [],
            duration: Date.now() - startTime,
          };
        }
      } else {
        // Unknown command: if it resolved to an executable file, run it.
        if (executable) {
          result = this.executeFile(executable, session);
        } else {
          result = {
            success: false,
            output: `bash: ${commandName}: command not found`,
            exitCode: 127,
            stateChanges: [],
            duration: Date.now() - startTime,
          };
        }
      }
    }

    result.duration = Date.now() - startTime;
    return result;
  }

  // ---------------------------------------------------------------------------
  // Command Parser
  // ---------------------------------------------------------------------------

  parse(raw: string): ParsedCommand {
    const tokens = this.tokenize(raw);
    const name = tokens[0] ?? '';
    const args: string[] = [];
    const flags: Record<string, string | boolean> = {};

    let i = 1;
    while (i < tokens.length) {
      const token = tokens[i];

      if (token.startsWith('-')) {
        if (token.startsWith('--')) {
          // Long flag: --flag or --flag=value
          const eqIndex = token.indexOf('=');
          if (eqIndex > 0) {
            flags[token.slice(2, eqIndex)] = token.slice(eqIndex + 1);
          } else {
            // Check if next token is the value
            if (i + 1 < tokens.length && !tokens[i + 1].startsWith('-')) {
              flags[token.slice(2)] = tokens[++i];
            } else {
              flags[token.slice(2)] = true;
            }
          }
        } else {
          // Short flag: -v or -f value
          if (token.length > 2) {
            // Combined flags: -sV -> -s -V
            for (let j = 1; j < token.length; j++) {
              flags['-' + token[j]] = true;
            }
          } else {
            // Check if next token is the value
            if (i + 1 < tokens.length && !tokens[i + 1].startsWith('-')) {
              flags[token] = tokens[++i];
            } else {
              flags[token] = true;
            }
          }
        }
      } else {
        args.push(token);
      }
      i++;
    }

    return { raw, name, args, flags };
  }

  private tokenize(input: string): string[] {
    const tokens: string[] = [];
    let current = '';
    let inSingle = false;
    let inDouble = false;
    let escaped = false;

    for (let i = 0; i < input.length; i++) {
      const char = input[i];
      if (escaped) {
        current += char;
        escaped = false;
        continue;
      }
      if (char === '\\') {
        const next = input[i + 1];
        // Only treat backslash as an escape when it escapes something that
        // would otherwise be a token delimiter (space, quote, another
        // backslash). Otherwise preserve it so Windows paths (C:\Users\...)
        // survive tokenization intact.
        if (next && (next === ' ' || next === "'" || next === '"' || next === '\\')) {
          escaped = true;
          continue;
        }
        current += char;
        continue;
      }
      if (char === "'" && !inDouble) {
        inSingle = !inSingle;
        continue;
      }
      if (char === '"' && !inSingle) {
        inDouble = !inDouble;
        continue;
      }
      if (char === ' ' && !inSingle && !inDouble) {
        if (current) {
          tokens.push(current);
          current = '';
        }
        continue;
      }
      current += char;
    }
    if (current) tokens.push(current);
    return tokens;
  }

  // ---------------------------------------------------------------------------
  // Built-in Commands
  // ---------------------------------------------------------------------------

  private registerBuiltins(): void {
    this.builtins.set('ls', (cmd, session) => this.builtinLs(cmd, session));
    this.builtins.set('cd', (cmd, session) => this.builtinCd(cmd, session));
    this.builtins.set('pwd', (_cmd, session) => this.builtinPwd(session));
    this.builtins.set('cat', (cmd, session) => this.builtinCat(cmd, session));
    this.builtins.set('echo', (cmd, session) => this.builtinEcho(cmd, session));
    this.builtins.set('whoami', (_cmd, session) => this.builtinWhoami(session));
    this.builtins.set('id', (_cmd, session) => this.builtinId(session));
    this.builtins.set('hostname', (cmd, session) => this.builtinHostname(cmd, session));
    this.builtins.set('uname', (cmd, session) => this.builtinUname(cmd, session));
    this.builtins.set('ifconfig', (_cmd, session) => this.builtinIfconfig(session));
    this.builtins.set('ipconfig', (_cmd, session) => this.builtinIpconfig(session));
    this.builtins.set('ip', (cmd, session) => this.builtinIp(cmd, session));
    this.builtins.set('ps', (_cmd, session) => this.builtinPs(session));
    this.builtins.set('clear', (_cmd, _session) => ({
      success: true, output: '\x1b[2J\x1b[H', exitCode: 0, stateChanges: [], duration: 0,
    }));
    this.builtins.set('help', (_cmd, session) => this.builtinHelp(session));
    this.builtins.set('find', (cmd, session) => this.builtinFind(cmd, session));
    this.builtins.set('grep', (cmd, session) => this.builtinGrep(cmd, session));
    this.builtins.set('head', (cmd, session) => this.builtinHead(cmd, session));
    this.builtins.set('tail', (cmd, session) => this.builtinTail(cmd, session));
    this.builtins.set('wc', (cmd, session) => this.builtinWc(cmd, session));
    this.builtins.set('base64', (cmd, session) => this.builtinBase64(cmd, session));
    this.builtins.set('md5sum', (cmd, session) => this.builtinHash(cmd, session, 'md5'));
    this.builtins.set('sha1sum', (cmd, session) => this.builtinHash(cmd, session, 'sha1'));
    this.builtins.set('sha256sum', (cmd, session) => this.builtinHash(cmd, session, 'sha256'));
    // Batch 3 — Operating Systems: Linux user/permission/suid/cron primitives
    this.builtins.set('su', (cmd, session) => this.builtinSu(cmd, session));
    this.builtins.set('sudo', (cmd, session) => this.builtinSudo(cmd, session));
    this.builtins.set('chmod', (cmd, session) => this.builtinChmod(cmd, session));
    this.builtins.set('chown', (cmd, session) => this.builtinChown(cmd, session));
    this.builtins.set('touch', (cmd, session) => this.builtinTouch(cmd, session));
    this.builtins.set('mkdir', (cmd, session) => this.builtinMkdir(cmd, session));
    this.builtins.set('rm', (cmd, session) => this.builtinRm(cmd, session));
    this.builtins.set('cp', (cmd, session) => this.builtinCp(cmd, session));
    this.builtins.set('mv', (cmd, session) => this.builtinMv(cmd, session));
    this.builtins.set('history', (_cmd, session) => this.builtinHistory(session));
    this.builtins.set('top', (_cmd, session) => this.builtinTop(session));
    this.builtins.set('groups', (cmd, session) => this.builtinGroups(cmd, session));
    this.builtins.set('crontab', (cmd, session) => this.builtinCrontab(cmd, session));
    this.builtins.set('run-cron', (_cmd, session) => this.builtinRunCron(session));
    // Batch 3 — Windows command surface
    this.builtins.set('dir', (cmd, session) => this.builtinDir(cmd, session));
    this.builtins.set('type', (cmd, session) => this.builtinType(cmd, session));
    this.builtins.set('ver', (_cmd, session) => this.builtinVer(session));
    this.builtins.set('systeminfo', (_cmd, session) => this.builtinSysteminfo(session));
    this.builtins.set('net', (cmd, session) => this.builtinNet(cmd, session));
    this.builtins.set('sc', (cmd, session) => this.builtinSc(cmd, session));
    this.builtins.set('icacls', (cmd, session) => this.builtinIcacls(cmd, session));
    this.builtins.set('tasklist', (_cmd, session) => this.builtinTasklist(session));

    // ---- Batch 4/5 — Active Directory + Blue Team --------------------------
    this.builtins.set('ldapsearch', (cmd, session) => this.builtinLdapsearch(cmd, session));
    this.builtins.set('smbclient', (cmd, session) => this.builtinSmbclient(cmd, session));
    this.builtins.set('smbmap', (cmd, session) => this.builtinSmbmap(cmd, session));
    this.builtins.set('klist', (_cmd, session) => this.builtinKlist(session));
    this.builtins.set('kinit', (cmd, session) => this.builtinKinit(cmd, session));
    this.builtins.set('strings', (cmd, session) => this.builtinStrings(cmd, session));
    this.builtins.set('file', (cmd, session) => this.builtinFile(cmd, session));
    this.builtins.set('tshark', (cmd, session) => this.builtinTshark(cmd, session));
  }

  private builtinLs(cmd: ParsedCommand, session: SimulationSession): CommandResult {
    const showHidden = '-a' in cmd.flags || '-la' in cmd.flags || '-al' in cmd.flags;
    const showLong = '-l' in cmd.flags || '-la' in cmd.flags || '-al' in cmd.flags;
    const target = cmd.args[0] ?? '.';

    try {
      const node = session.getMachine().fs.getNode(target);
      if (!node) {
        return { success: false, output: `ls: cannot access '${target}': No such file or directory`, exitCode: 2, stateChanges: [], duration: 0 };
      }
      if (node.type === 'directory' && !this.canRead(node, session)) {
        return { success: false, output: `ls: cannot open directory '${target}': Permission denied`, exitCode: 2, stateChanges: [], duration: 0 };
      }
      const nodes = session.getMachine().fs.ls(target, showHidden);
      const lines = nodes.map((node) => {
        if (showLong) {
          const perms = node.permissions?.mode ?? (node.type === 'directory' ? 'drwxr-xr-x' : '-rw-r--r--');
          const owner = node.permissions?.owner ?? 'root';
          const size = String(node.size ?? 0).padStart(8);
          const date = node.modifiedAt ? new Date(node.modifiedAt).toLocaleDateString() : 'N/A';
          return `${perms} ${owner} ${size} ${date} ${node.name}`;
        }
        return node.name;
      });

      return {
        success: true,
        output: lines.join('\n'),
        exitCode: 0,
        stateChanges: [],
        duration: 0,
      };
    } catch (err: any) {
      return {
        success: false,
        output: `ls: ${err.message}`,
        exitCode: 2,
        stateChanges: [],
        duration: 0,
      };
    }
  }

  private builtinCd(cmd: ParsedCommand, session: SimulationSession): CommandResult {
    const target = cmd.args[0] ?? '~';
    try {
      session.getMachine().fs.setCurrentDirectory(target);
      return { success: true, output: '', exitCode: 0, stateChanges: [], duration: 0 };
    } catch (err: any) {
      return {
        success: false,
        output: `cd: ${err.message}`,
        exitCode: 1,
        stateChanges: [],
        duration: 0,
      };
    }
  }

  private builtinPwd(session: SimulationSession): CommandResult {
    return {
      success: true,
      output: session.getMachine().fs.getCurrentDirectoryDisplay(),
      exitCode: 0,
      stateChanges: [],
      duration: 0,
    };
  }

  private builtinCat(cmd: ParsedCommand, session: SimulationSession): CommandResult {
    if (cmd.args.length === 0) {
      return { success: false, output: 'cat: missing file operand', exitCode: 1, stateChanges: [], duration: 0 };
    }

    const outputs: string[] = [];
    let errored = false;
    for (const arg of cmd.args) {
      try {
        const node = session.getMachine().fs.getNode(arg);
        if (!node) throw new Error(`${arg}: No such file or directory`);
        if (node.type !== 'file') throw new Error(`${arg}: Is a directory`);
        if (!this.canRead(node, session)) throw new Error(`${arg}: Permission denied`);
        const content = session.getMachine().fs.readFile(arg);
        outputs.push(content);
      } catch (err: any) {
        errored = true;
        outputs.push(`cat: ${err.message}`);
      }
    }

    return {
      success: !errored,
      output: outputs.join('\n'),
      exitCode: errored ? 1 : 0,
      stateChanges: [],
      duration: 0,
    };
  }

  private builtinEcho(cmd: ParsedCommand, session: SimulationSession): CommandResult {
    const expand = (s: string) => s.replace(/\$([A-Z_]+)/g, (_m, v) => session.getMachine().getEnv(v) ?? '');

    // Support `echo <text> > <file>` and `echo <text> >> <file>` so students
    // can write scripts (used by the cron-exploitation room).
    const gt = cmd.args.indexOf('>');
    const gtgt = cmd.args.indexOf('>>');
    if (gt !== -1 || gtgt !== -1) {
      const sep = gtgt !== -1 ? gtgt : gt;
      const path = cmd.args[sep + 1];
      if (!path) return { success: false, output: 'echo: missing redirect target', exitCode: 1, stateChanges: [], duration: 0 };
      const content = cmd.args.slice(0, sep).join(' ').replace(/\$([A-Z_]+)/g, (_m, v) => session.getMachine().getEnv(v) ?? '');
      try {
        if (!this.canWritePath(path, session)) {
          return { success: false, output: `echo: ${path}: Permission denied`, exitCode: 1, stateChanges: [], duration: 0 };
        }
        const existing = session.getMachine().fs.exists(path) ? session.getMachine().fs.readFile(path) : '';
        session.getMachine().fs.writeFile(path, existing + content + '\n', this.createFileOwner(session));
        return { success: true, output: '', exitCode: 0, stateChanges: [], duration: 0 };
      } catch (err: any) {
        return { success: false, output: `echo: ${err.message}`, exitCode: 1, stateChanges: [], duration: 0 };
      }
    }

    const output = cmd.args.join(' ').replace(/\$([A-Z_]+)/g, (_m, v) => session.getMachine().getEnv(v) ?? '');
    return { success: true, output, exitCode: 0, stateChanges: [], duration: 0 };
  }

  private builtinWhoami(session: SimulationSession): CommandResult {
    return {
      success: true,
      output: session.getMachine().users.getCurrentUsername(),
      exitCode: 0,
      stateChanges: [],
      duration: 0,
    };
  }

  private builtinId(session: SimulationSession): CommandResult {
    const user = session.getMachine().users.getCurrentUser();
    if (!user) {
      return { success: true, output: 'uid=0(root)', exitCode: 0, stateChanges: [], duration: 0 };
    }
    return {
      success: true,
      output: `uid=${user.uid}(${user.username}) gid=${user.gid}(${user.username}) groups=${user.groups.join(',')}`,
      exitCode: 0,
      stateChanges: [],
      duration: 0,
    };
  }

  private builtinHostname(cmd: ParsedCommand, session: SimulationSession): CommandResult {
    const machine = session.getMachine();
    if ('-I' in cmd.flags || '-all-ip-addresses' in cmd.flags) {
      // `hostname -I` is a Linux-only flag: print every non-loopback address.
      if (machine.os !== 'linux') return this.commandNotFound('hostname -I', session);
      const ips = machine.network
        .getInterfaces()
        .map((i) => i.ip)
        .filter((ip) => ip && !ip.startsWith('127.'));
      return {
        success: true,
        output: ips.length > 0 ? ips.join(' ') : machine.network.getPrimaryIp(),
        exitCode: 0,
        stateChanges: [],
        duration: 0,
      };
    }
    return {
      success: true,
      output: machine.hostname,
      exitCode: 0,
      stateChanges: [],
      duration: 0,
    };
  }

  private builtinUname(cmd: ParsedCommand, session: SimulationSession): CommandResult {
    const machine = session.getMachine();
    if (machine.os !== 'linux') return this.commandNotFound('uname', session);
    if ('-a' in cmd.flags) {
      return {
        success: true,
        output: `Linux ${machine.hostname} 6.8.0-generic #45 SMP x86_64 x86_64 x86_64 GNU/Linux`,
        exitCode: 0,
        stateChanges: [],
        duration: 0,
      };
    }
    return {
      success: true,
      output: 'Linux',
      exitCode: 0,
      stateChanges: [],
      duration: 0,
    };
  }

  private builtinIfconfig(session: SimulationSession): CommandResult {
    const machine = session.getMachine();
    if (machine.os !== 'linux') return this.commandNotFound('ifconfig', session);

    const lines: string[] = [];
    for (const iface of machine.network.getInterfaces()) {
      if (iface.name === 'lo') {
        lines.push('lo: flags=73<UP,LOOPBACK,RUNNING>  mtu 65536');
        lines.push('        inet 127.0.0.1  netmask 255.0.0.0');
        lines.push('        loop  txqueuelen 1000  (Local Loopback)');
        continue;
      }
      const mac = iface.mac ?? '02:00:00:00:00:00';
      const broadcast = this.broadcastFor(iface.ip, iface.netmask);
      lines.push(`${iface.name}: flags=4163<UP,BROADCAST,RUNNING,MULTICAST>  mtu 1500`);
      lines.push(`        inet ${iface.ip}  netmask ${iface.netmask}  broadcast ${broadcast}`);
      lines.push(`        ether ${mac}  txqueuelen 1000  (Ethernet)`);
    }

    return {
      success: true,
      output: lines.join('\n'),
      exitCode: 0,
      stateChanges: [],
      duration: 0,
    };
  }

  private builtinIp(cmd: ParsedCommand, session: SimulationSession): CommandResult {
    const machine = session.getMachine();
    if (machine.os !== 'linux') return this.commandNotFound('ip', session);

    const sub = cmd.args[0];
    if (sub === 'addr' || sub === 'a' || sub === undefined) {
      const lines: string[] = [];
      machine.network.getInterfaces().forEach((iface, idx) => {
        const index = idx + 1;
        if (iface.name === 'lo') {
          lines.push(`${index}: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536 qdisc noqueue state UNKNOWN group default qlen 1000`);
          lines.push('    link/loopback 00:00:00:00:00:00 brd 00:00:00:00:00:00');
          lines.push('    inet 127.0.0.1/8 scope host lo');
          lines.push('       valid_lft forever preferred_lft forever');
          return;
        }
        const mac = iface.mac ?? '02:00:00:00:00:00';
        const cidr = this.prefixLength(iface.netmask);
        const broadcast = this.broadcastFor(iface.ip, iface.netmask);
        lines.push(`${index}: ${iface.name}: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc fq_codel state UP group default qlen 1000`);
        lines.push(`    link/ether ${mac} brd ff:ff:ff:ff:ff:ff`);
        lines.push(`    inet ${iface.ip}/${cidr} brd ${broadcast} scope global dynamic noprefixroute ${iface.name}`);
        lines.push('       valid_lft forever preferred_lft forever');
      });
      lines.push('');
      return {
        success: true,
        output: lines.join('\n'),
        exitCode: 0,
        stateChanges: [],
        duration: 0,
      };
    }

    return {
      success: true,
      output: 'Usage: ip [ addr | route | link ]',
      exitCode: 0,
      stateChanges: [],
      duration: 0,
    };
  }

  private builtinIpconfig(session: SimulationSession): CommandResult {
    const machine = session.getMachine();
    if (machine.os === 'linux') return this.commandNotFound('ipconfig', session);

    const blocks = machine.network.getInterfaces().map((iface) => {
      const isLoopback = /loopback/i.test(iface.name);
      const ip = iface.ip ?? (isLoopback ? '127.0.0.1' : '127.0.0.1');
      const netmask = iface.netmask ?? '255.0.0.0';
      const gateway = iface.gateway ?? '';
      const gatewayLine = isLoopback
        ? ''
        : gateway
          ? `   Default Gateway . . . . . . . . . : ${gateway}`
          : '';
      return `\n${iface.name}\n\n   Connection-specific DNS Suffix  . :\n   Link-local IPv6 Address . . . . . : fe80::${iface.name.length}%${iface.name.length}\n   IPv4 Address. . . . . . . . . . . : ${ip}\n   Subnet Mask . . . . . . . . . . : ${netmask}\n${gatewayLine}`;
    });
    return {
      success: true,
      output: `\nWindows IP Configuration\n${blocks.join('\n')}`,
      exitCode: 0,
      stateChanges: [],
      duration: 0,
    };
  }

  // ---------------------------------------------------------------------------
  // Platform helpers
  // ---------------------------------------------------------------------------

  /**
   * Deterministic "command not found" for a command that does not exist on the
   * session's platform (e.g. ipconfig on Linux, ifconfig on Windows).
   */
  private commandNotFound(command: string, session: SimulationSession): CommandResult {
    const isWindows = session.getMachine().os !== 'linux';
    return {
      success: false,
      output: isWindows
        ? `'${command}' is not recognized as an internal or external command,\noperable program or batch file.`
        : `bash: ${command}: command not found`,
      exitCode: 127,
      stateChanges: [],
      duration: 0,
    };
  }

  private ipv4ToInt(ip: string): number {
    const parts = ip.split('.').map(Number);
    return ((parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3]) >>> 0;
  }

  private intToIpv4(n: number): string {
    return `${(n >>> 24) & 255}.${(n >>> 16) & 255}.${(n >>> 8) & 255}.${n & 255}`;
  }

  private prefixLength(netmask: string): number {
    let mask = this.ipv4ToInt(netmask);
    let bits = 0;
    while (mask) {
      bits += mask & 1;
      mask >>>= 1;
    }
    return bits;
  }

  private broadcastFor(ip: string, netmask: string): string {
    const mask = this.ipv4ToInt(netmask);
    return this.intToIpv4((this.ipv4ToInt(ip) & mask) | (~mask >>> 0));
  }

  private builtinPs(session: SimulationSession): CommandResult {
    if (session.getMachine().os !== 'linux') return this.commandNotFound('ps', session);
    return {
      success: true,
      output: `  PID TTY          TIME CMD
    1 pts/0    00:00:00 bash
  ${1000 + Math.floor(Math.random() * 100)} pts/0    00:00:00 ps`,
      exitCode: 0,
      stateChanges: [],
      duration: 0,
    };
  }

  private builtinFind(cmd: ParsedCommand, session: SimulationSession): CommandResult {
    // Parse from the raw command because the tokenizer folds `-name` into
    // short combined flags (-n -a -m -e). Use whitespace splitting only; the
    // patterns used in rooms are single tokens.
    const rawTokens = cmd.raw.split(/\s+/).filter((t) => t.length > 0).map((t) =>
      (t.startsWith('"') && t.endsWith('"')) || (t.startsWith("'") && t.endsWith("'")) ? t.slice(1, -1) : t
    );
    let searchPath = '.';
    let pattern: string | undefined;
    for (let i = 1; i < rawTokens.length; i++) {
      const t = rawTokens[i];
      if (t === '-name' && rawTokens[i + 1]) {
        pattern = rawTokens[i + 1];
        i++;
      } else if (!t.startsWith('-') && searchPath === '.') {
        searchPath = t;
      }
    }

    try {
      const allPaths = session.getMachine().fs.getAllPaths();
      let filtered = allPaths.filter((p) => p.startsWith(session.getMachine().fs.resolvePath(searchPath)));
      if (pattern) {
        const regex = new RegExp('^' + pattern.replace(/\*/g, '.*').replace(/\?/g, '.') + '$');
        filtered = filtered.filter((p) => regex.test(p.split('/').pop() ?? ''));
      }

      return {
        success: true,
        output: filtered.join('\n'),
        exitCode: 0,
        stateChanges: [],
        duration: 0,
      };
    } catch (err: any) {
      return {
        success: false,
        output: `find: ${err.message}`,
        exitCode: 1,
        stateChanges: [],
        duration: 0,
      };
    }
  }

  private builtinGrep(cmd: ParsedCommand, session: SimulationSession): CommandResult {
    const pattern = cmd.args[0];
    const filePath = cmd.args[1];

    if (!pattern || !filePath) {
      return { success: false, output: 'grep: missing arguments', exitCode: 1, stateChanges: [], duration: 0 };
    }

    try {
      const content = session.getMachine().fs.readFile(filePath);
      const lines = content.split('\n').filter((line) => {
        try {
          return new RegExp(pattern).test(line);
        } catch {
          return line.includes(pattern);
        }
      });

      return {
        success: true,
        output: lines.join('\n'),
        exitCode: lines.length > 0 ? 0 : 1,
        stateChanges: [],
        duration: 0,
      };
    } catch (err: any) {
      return {
        success: false,
        output: `grep: ${err.message}`,
        exitCode: 2,
        stateChanges: [],
        duration: 0,
      };
    }
  }

  private builtinHead(cmd: ParsedCommand, session: SimulationSession): CommandResult {
    const lines = parseInt(cmd.flags['-n'] as string) ?? 10;
    const filePath = cmd.args[cmd.args.length - 1];

    if (!filePath) {
      return { success: false, output: 'head: missing file operand', exitCode: 1, stateChanges: [], duration: 0 };
    }

    try {
      const content = session.getMachine().fs.readFile(filePath);
      return {
        success: true,
        output: content.split('\n').slice(0, lines).join('\n'),
        exitCode: 0,
        stateChanges: [],
        duration: 0,
      };
    } catch (err: any) {
      return {
        success: false,
        output: `head: ${err.message}`,
        exitCode: 1,
        stateChanges: [],
        duration: 0,
      };
    }
  }

  private builtinTail(cmd: ParsedCommand, session: SimulationSession): CommandResult {
    const lines = parseInt(cmd.flags['-n'] as string) ?? 10;
    const filePath = cmd.args[cmd.args.length - 1];

    if (!filePath) {
      return { success: false, output: 'tail: missing file operand', exitCode: 1, stateChanges: [], duration: 0 };
    }

    try {
      const content = session.getMachine().fs.readFile(filePath);
      const allLines = content.split('\n');
      return {
        success: true,
        output: allLines.slice(-lines).join('\n'),
        exitCode: 0,
        stateChanges: [],
        duration: 0,
      };
    } catch (err: any) {
      return {
        success: false,
        output: `tail: ${err.message}`,
        exitCode: 1,
        stateChanges: [],
        duration: 0,
      };
    }
  }

  private builtinWc(cmd: ParsedCommand, session: SimulationSession): CommandResult {
    const files = cmd.args.filter((a) => !a.startsWith('-'));
    if (files.length === 0) {
      return { success: false, output: 'wc: missing file operand', exitCode: 1, stateChanges: [], duration: 0 };
    }
    const out: string[] = [];
    let total = 0;
    for (const f of files) {
      try {
        const content = session.getMachine().fs.readFile(f);
        const lines = content === '' ? 0 : content.split('\n').length;
        const words = content.trim() === '' ? 0 : content.trim().split(/\s+/).length;
        const chars = content.length;
        out.push(`${lines} ${words} ${chars} ${f}`);
        total += lines;
      } catch (err: any) {
        out.push(`wc: ${err.message}`);
      }
    }
    return { success: true, output: out.join('\n') + (files.length > 1 ? `\n${total} total` : ''), exitCode: 0, stateChanges: [], duration: 0 };
  }

  private builtinBase64(cmd: ParsedCommand, session: SimulationSession): CommandResult {
    const decode = '-d' in cmd.flags || '--decode' in cmd.flags || '-D' in cmd.flags;
    const fileArgs = cmd.args.filter((a) => !a.startsWith('-'));
    // The tokenizer may consume a following path as the flag's value (e.g.
    // `base64 -d /path/file` -> flags['-d'] = '/path/file'). Recover it.
    const consumed = typeof cmd.flags['-d'] === 'string' ? cmd.flags['-d'] : undefined;
    const candidates = [...fileArgs, ...(consumed ? [consumed] : [])];

    const doDecode = (data: string): string => {
      const cleaned = data.replace(/\s+/g, '');
      return Buffer.from(cleaned, 'base64').toString('utf-8');
    };
    const doEncode = (data: string): string => Buffer.from(data, 'utf-8').toString('base64');

    const fromString = (data: string): string => {
      const base = decode ? doDecode(data) : doEncode(data);
      return base;
    };

    // Prefer file operands when a readable file is given.
    for (const c of candidates) {
      try {
        const content = session.getMachine().fs.readFile(c);
        return { success: true, output: content.split('\n').map((line) => line === '' ? '' : fromString(line)).join('\n'), exitCode: 0, stateChanges: [], duration: 0 };
      } catch {
        /* not a readable file; fall through */
      }
    }

    const inline = cmd.args.filter((a) => !a.startsWith('-')).join(' ') || (consumed ?? '');
    return { success: true, output: fromString(inline), exitCode: 0, stateChanges: [], duration: 0 };
  }

  private builtinHash(cmd: ParsedCommand, session: SimulationSession, algo: string): CommandResult {
    const out: string[] = [];
    for (const f of cmd.args.filter((a) => !a.startsWith('-'))) {
      try {
        const content = session.getMachine().fs.readFile(f);
        const digest = createHash(algo).update(content, 'utf-8').digest('hex');
        out.push(`${digest}  ${f}`);
      } catch (err: any) {
        out.push(`${algo}sum: ${err.message}`);
      }
    }
    return { success: true, output: out.join('\n'), exitCode: 0, stateChanges: [], duration: 0 };
  }

  private builtinHelp(session: SimulationSession): CommandResult {
    const commands = this.getRegisteredCommands().sort();
    return {
      success: true,
      output: `Available commands:\n\n` +
        commands.map((c) => `  ${c}`).join('\n') +
        `\n\nType <command> --help for more information.`,
      exitCode: 0,
      stateChanges: [],
      duration: 0,
    };
  }

  // ===========================================================================
  // Batch 3 — Operating Systems
  // ===========================================================================

  // ---- shared permission / execution helpers -------------------------------

  /**
   * POSIX read check. Root bypasses. Only applies when the machine opted in
   * via `enforcePermissions: true` in machine.yaml.
   */
  private canRead(node: any, session: SimulationSession): boolean {
    const machine = session.getMachine();
    if (!machine.isPermissionsEnforced()) return true;
    const user = machine.users.getCurrentUser();
    if (!user || user.username === 'root') return true;
    const mode = node.permissions?.mode ?? '644';
    const owner = node.permissions?.owner ?? 'root';
    const group = node.permissions?.group ?? 'root';
    const bits = this.parseModeBits(mode);
    if (!bits) return true;
    const can = (groupBits: string) => !!groupBits && groupBits.includes('r');
    if (owner === user.username) return can(bits[0]);
    if (user.groups.includes(group)) return can(bits[1]);
    return can(bits[2]);
  }

  private canWrite(node: any, session: SimulationSession): boolean {
    const machine = session.getMachine();
    if (!machine.isPermissionsEnforced()) return true;
    const user = machine.users.getCurrentUser();
    if (!user || user.username === 'root') return true;
    const mode = node.permissions?.mode ?? '644';
    const owner = node.permissions?.owner ?? 'root';
    const group = node.permissions?.group ?? 'root';
    const bits = this.parseModeBits(mode);
    if (!bits) return true;
    const can = (groupBits: string) => !!groupBits && groupBits.includes('w');
    if (owner === user.username) return can(bits[0]);
    if (user.groups.includes(group)) return can(bits[1]);
    return can(bits[2]);
  }

  private canExecute(node: any, session: SimulationSession): boolean {
    const machine = session.getMachine();
    if (!machine.isPermissionsEnforced()) return true;
    const user = machine.users.getCurrentUser();
    if (!user || user.username === 'root') return true;
    const mode = node.permissions?.mode ?? '644';
    const owner = node.permissions?.owner ?? 'root';
    const group = node.permissions?.group ?? 'root';
    const bits = this.parseModeBits(mode);
    if (!bits) return true;
    const can = (groupBits: string) => !!groupBits && (groupBits.includes('x') || groupBits.includes('s'));
    if (owner === user.username) return can(bits[0]);
    if (user.groups.includes(group)) return can(bits[1]);
    return can(bits[2]);
  }

  /**
   * Owner/group for nodes created by the shell so new files and directories
   * belong to the acting user. `mode` defaults to '644' (rw-r--r--).
   */
  private createFileOwner(
    session: SimulationSession,
    mode: string = '644'
  ): { owner?: string; group?: string; mode?: string } {
    const user = session.getMachine().users.getCurrentUser();
    if (!user) return {};
    return { owner: user.username, group: (user.groups ?? [])[0] ?? user.username, mode };
  }

  /**
   * Whether the current user may write a path — the file itself if it exists,
   * otherwise the containing directory (the write/create permission).
   */
  private canWritePath(path: string, session: SimulationSession): boolean {
    const machine = session.getMachine();
    if (!machine.isPermissionsEnforced()) return true;
    const user = machine.users.getCurrentUser();
    if (!user || user.username === 'root') return true;
    const fs = machine.fs;
    const resolved = fs.resolvePath(path);
    const node = fs.getNode(resolved);
    if (node) return this.canWrite(node, session);
    const parts = resolved.split('/').filter(Boolean);
    parts.pop();
    const parent = '/' + parts.join('/');
    const parentNode = fs.getNode(parent);
    if (!parentNode) return true;
    return this.canWrite(parentNode, session);
  }

  /**
   * Whether the current user may create/remove entries in a path's parent
   * directory (needed for mkdir/touch-into/rm/mv).
   */
  private canWriteParent(path: string, session: SimulationSession): boolean {
    const machine = session.getMachine();
    if (!machine.isPermissionsEnforced()) return true;
    const user = machine.users.getCurrentUser();
    if (!user || user.username === 'root') return true;
    const fs = machine.fs;
    const resolved = fs.resolvePath(path);
    const parts = resolved.split('/').filter(Boolean);
    parts.pop();
    const parent = '/' + parts.join('/');
    const parentNode = fs.getNode(parent);
    if (!parentNode) return true;
    return this.canWrite(parentNode, session);
  }

  private parseModeBits(mode: string): string[] | null {
    // numeric "644" / "4755"
    if (/^[0-7]{3,4}$/.test(mode)) {
      const digits = mode.slice(-3).split('');
      return digits.map((d) => {
        const n = parseInt(d, 10);
        const r = (n & 4) ? 'r' : '';
        const w = (n & 2) ? 'w' : '';
        const x = (n & 1) ? 'x' : '';
        return r + w + x;
      });
    }
    // symbolic "rwxr-xr-x" / "rwsr-xr-x" / "-rw-r--r--" (with type char)
    if (mode.length >= 9) {
      let m = mode;
      // Strip the leading file-type character (- d l) if present.
      if (m.length === 10 && /^[-dDlLbBcCsSpP]/.test(m[0])) m = m.slice(1);
      const owner = m.slice(0, 3).replace(/[sS]/g, 'x');
      const group = m.slice(3, 6).replace(/[sS]/g, 'x');
      const other = m.slice(6, 9).replace(/[tT]/g, 'x');
      return [owner, group, other];
    }
    return null;
  }

  /**
   * Resolve a command token to an executable file on the machine: absolute
   * path, ./name, or a lookup in the standard PATH dirs.
   */
  private resolveExecutable(name: string, session: SimulationSession): { node: any; path: string } | null {
    if (!name || name === 'help' || name === 'clear') return null;
    const fs = session.getMachine().fs;
    const pathDirs = ['/usr/local/sbin', '/usr/local/bin', '/usr/sbin', '/usr/bin', '/sbin', '/bin'];
    const candidates: string[] = [];
    if (name.includes('/')) {
      candidates.push(name);
    } else {
      candidates.push(`./${name}`, ...pathDirs.map((d) => `${d}/${name}`));
    }
    for (const c of candidates) {
      if (!fs.exists(c)) continue;
      const node = fs.getNode(c);
      if (!node || node.type !== 'file') continue;
      const mode = node.permissions?.mode ?? '';
      const executable = /^[0-7]{3,4}$/.test(mode)
        ? (parseInt(mode.slice(-1), 10) & 1) === 1
        : mode.includes('x') || mode.includes('s');
      if (executable) return { node, path: c };
    }
    return null;
  }

  /**
   * Run an executable file. If it carries the setuid bit and is owned by a
   * different user, the run is presented as that user (used by the SUID rooms).
   */
  private executeFile(exe: { node: any; path: string }, session: SimulationSession): CommandResult {
    if (!this.canExecute(exe.node, session)) {
      return {
        success: false,
        output: `bash: ${exe.path}: Permission denied`,
        exitCode: 126,
        stateChanges: [],
        duration: 0,
      };
    }
    const mode = exe.node.permissions?.mode ?? '';
    const owner = exe.node.permissions?.owner ?? 'root';
    const suid = /^[0-7]{4}$/.test(mode)
      ? parseInt(mode[0], 10) >= 4
      : mode.includes('s');
    const current = session.getMachine().users.getCurrentUsername();
    const header = suid && owner !== current
      ? `uid=0(root) gid=0(root) groups=0(root)\n# running as ${owner} via setuid ${exe.path}\n`
      : `# ${exe.path}\n`;
    return {
      success: true,
      output: header + (exe.node.content ?? ''),
      exitCode: 0,
      stateChanges: [],
      duration: 0,
    };
  }

  // ---- Linux: users & permissions ------------------------------------------

  private builtinSu(cmd: ParsedCommand, session: SimulationSession): CommandResult {
    const user = cmd.args[0];
    if (!user) return { success: false, output: 'su: missing username', exitCode: 1, stateChanges: [], duration: 0 };
    const users = session.getMachine().users;
    const target = users.getByUsername(user);
    if (!target) return { success: false, output: `su: user ${user} does not exist`, exitCode: 1, stateChanges: [], duration: 0 };
    const current = users.getCurrentUser();
    if (current?.username === user) return { success: true, output: `su: already ${user}`, exitCode: 0, stateChanges: [], duration: 0 };

    const password = cmd.args[1];
    if (current?.username !== 'root' && target.password && password !== target.password) {
      return { success: false, output: `su: Authentication failure`, exitCode: 1, stateChanges: [], duration: 0 };
    }
    users.switchUser(user);
    // Drop into the target user's home directory so ~ and pwd follow the user.
    const fs = session.getMachine().fs;
    try {
      fs.setCurrentDirectory(target.homeDirectory ?? `~/${user}`);
      fs.setHomeDirectory(target.homeDirectory ?? `~/${user}`);
    } catch {
      // fall back to the previous directory if the home does not exist in the tree
    }
    return { success: true, output: `${user}@${session.getMachine().hostname}:~$`, exitCode: 0, stateChanges: [], duration: 0 };
  }

  private async builtinSudo(cmd: ParsedCommand, session: SimulationSession): Promise<CommandResult> {
    const raw = cmd.raw.replace(/^sudo\s+/, '').trim();
    if (!raw) return { success: false, output: 'sudo: no command given', exitCode: 1, stateChanges: [], duration: 0 };
    const users = session.getMachine().users;
    const current = users.getCurrentUser();
    if (!current || (!current.isSudo && current.username !== 'root')) {
      return { success: false, output: `${current?.username ?? '?'} is not in the sudoers file`, exitCode: 1, stateChanges: [], duration: 0 };
    }
    // Support `sudo -u <user> <command>` to run as a different user.
    let runAs = 'root';
    let rest = raw;
    const asUser = raw.match(/^-u\s+(\S+)\s+(.*)$/);
    if (asUser) {
      runAs = asUser[1];
      rest = asUser[2];
    }
    if (!rest) return { success: false, output: 'sudo: no command given', exitCode: 1, stateChanges: [], duration: 0 };
    const previous = current.username;
    users.switchUser(runAs);
    let result: CommandResult;
    try {
      result = await this.process(rest, session);
    } finally {
      users.switchUser(previous);
    }
    result.output = `${runAs}# ${rest}\n` + result.output;
    return result;
  }

  private builtinChmod(cmd: ParsedCommand, session: SimulationSession): CommandResult {
    const mode = cmd.args[0];
    const path = cmd.args[1];
    if (!mode || !path) return { success: false, output: 'chmod: usage chmod <mode> <file>', exitCode: 1, stateChanges: [], duration: 0 };
    try {
      const node = session.getMachine().fs.getNode(path);
      if (!node) return { success: false, output: `chmod: cannot access '${path}': No such file or directory`, exitCode: 1, stateChanges: [], duration: 0 };
      const machine = session.getMachine();
      const user = machine.users.getCurrentUser();
      const owner = node.permissions?.owner ?? 'root';
      if (machine.isPermissionsEnforced() && user && user.username !== 'root' && user.username !== owner) {
        return { success: false, output: `chmod: changing permissions of '${path}': Operation not permitted`, exitCode: 1, stateChanges: [], duration: 0 };
      }
      session.getMachine().fs.chmod(path, mode);
      return { success: true, output: `chmod: ${mode} ${path}`, exitCode: 0, stateChanges: [], duration: 0 };
    } catch (err: any) {
      return { success: false, output: err.message, exitCode: 1, stateChanges: [], duration: 0 };
    }
  }

  private builtinChown(cmd: ParsedCommand, session: SimulationSession): CommandResult {
    const owner = cmd.args[0];
    const path = cmd.args[1];
    if (!owner || !path) return { success: false, output: 'chown: usage chown <owner> <file>', exitCode: 1, stateChanges: [], duration: 0 };
    try {
      const machine = session.getMachine();
      const user = machine.users.getCurrentUser();
      if (machine.isPermissionsEnforced() && (!user || user.username !== 'root')) {
        return { success: false, output: `chown: changing ownership of '${path}': Operation not permitted`, exitCode: 1, stateChanges: [], duration: 0 };
      }
      session.getMachine().fs.chown(path, owner);
      return { success: true, output: `chown: ${path} now owned by ${owner}`, exitCode: 0, stateChanges: [], duration: 0 };
    } catch (err: any) {
      return { success: false, output: err.message, exitCode: 1, stateChanges: [], duration: 0 };
    }
  }

  private builtinTouch(cmd: ParsedCommand, session: SimulationSession): CommandResult {
    const path = cmd.args[0];
    if (!path) return { success: false, output: 'touch: missing file operand', exitCode: 1, stateChanges: [], duration: 0 };
    try {
      if (!this.canWritePath(path, session)) {
        return { success: false, output: `touch: ${path}: Permission denied`, exitCode: 1, stateChanges: [], duration: 0 };
      }
      const existing = session.getMachine().fs.exists(path) ? session.getMachine().fs.readFile(path) : '';
      session.getMachine().fs.writeFile(path, existing, this.createFileOwner(session));
      return { success: true, output: '', exitCode: 0, stateChanges: [], duration: 0 };
    } catch (err: any) {
      return { success: false, output: err.message, exitCode: 1, stateChanges: [], duration: 0 };
    }
  }

  private builtinMkdir(cmd: ParsedCommand, session: SimulationSession): CommandResult {
    const path = cmd.args[0];
    if (!path) return { success: false, output: 'mkdir: missing operand', exitCode: 1, stateChanges: [], duration: 0 };
    try {
      if (!this.canWriteParent(path, session)) {
        return { success: false, output: `mkdir: cannot create directory '${path}': Permission denied`, exitCode: 1, stateChanges: [], duration: 0 };
      }
      session.getMachine().fs.mkdir(path, this.createFileOwner(session, '755'));
      return { success: true, output: '', exitCode: 0, stateChanges: [], duration: 0 };
    } catch (err: any) {
      return { success: false, output: err.message, exitCode: 1, stateChanges: [], duration: 0 };
    }
  }

  /**
   * rm [-r|-f|-rf] <path> — remove a file or directory (recursive with -r).
   */
  private builtinRm(cmd: ParsedCommand, session: SimulationSession): CommandResult {
    const flags = cmd.flags;
    const recursive = '-r' in flags || '-R' in flags || '-rf' in flags || '-fr' in flags;
    const fileArgs = this.fileArgsFromRaw(cmd);
    if (fileArgs.length === 0) return { success: false, output: 'rm: missing operand', exitCode: 1, stateChanges: [], duration: 0 };
    const out: string[] = [];
    let errored = false;
    for (const path of fileArgs) {
      try {
        if (!this.canWriteParent(path, session)) {
          throw new Error(`rm: cannot remove '${path}': Permission denied`);
        }
        session.getMachine().fs.rm(path, recursive);
      } catch (err: any) {
        errored = true;
        out.push(err.message);
      }
    }
    return { success: !errored, output: out.join('\n'), exitCode: errored ? 1 : 0, stateChanges: [], duration: 0 };
  }

  /**
   * Extract the positional (non-flag) args straight from the raw command.
   * The parser greedily treats the token after a short flag as that flag's
   * value (so `rm -r /path` would swallow `/path`); boolean-flag commands
   * like rm/cp/mv need the true positional args instead.
   */
  private fileArgsFromRaw(cmd: ParsedCommand): string[] {
    return this.tokenize(cmd.raw).slice(1).filter((t) => !t.startsWith('-'));
  }

  /** cp <src> <dst> — copy a file or directory. */
  private builtinCp(cmd: ParsedCommand, session: SimulationSession): CommandResult {
    const fileArgs = this.fileArgsFromRaw(cmd);
    if (fileArgs.length < 2) return { success: false, output: 'cp: missing destination file operand', exitCode: 1, stateChanges: [], duration: 0 };
    const [from, ...rest] = fileArgs;
    const to = rest.join(' ');
    try {
      const srcNode = session.getMachine().fs.getNode(from);
      if (!srcNode) return { success: false, output: `cp: cannot stat '${from}': No such file or directory`, exitCode: 1, stateChanges: [], duration: 0 };
      if (!this.canRead(srcNode, session)) {
        return { success: false, output: `cp: cannot read '${from}': Permission denied`, exitCode: 1, stateChanges: [], duration: 0 };
      }
      if (!this.canWriteParent(to, session)) {
        return { success: false, output: `cp: cannot create '${to}': Permission denied`, exitCode: 1, stateChanges: [], duration: 0 };
      }
      session.getMachine().fs.copy(from, to);
      return { success: true, output: '', exitCode: 0, stateChanges: [], duration: 0 };
    } catch (err: any) {
      return { success: false, output: err.message, exitCode: 1, stateChanges: [], duration: 0 };
    }
  }

  /** mv <src> <dst> — move or rename a file/directory. */
  private builtinMv(cmd: ParsedCommand, session: SimulationSession): CommandResult {
    const fileArgs = this.fileArgsFromRaw(cmd);
    if (fileArgs.length < 2) return { success: false, output: 'mv: missing destination file operand', exitCode: 1, stateChanges: [], duration: 0 };
    const [from, ...rest] = fileArgs;
    const to = rest.join(' ');
    try {
      if (!this.canWriteParent(from, session)) {
        return { success: false, output: `mv: cannot remove '${from}': Permission denied`, exitCode: 1, stateChanges: [], duration: 0 };
      }
      if (!this.canWriteParent(to, session)) {
        return { success: false, output: `mv: cannot move to '${to}': Permission denied`, exitCode: 1, stateChanges: [], duration: 0 };
      }
      session.getMachine().fs.move(from, to);
      return { success: true, output: '', exitCode: 0, stateChanges: [], duration: 0 };
    } catch (err: any) {
      return { success: false, output: err.message, exitCode: 1, stateChanges: [], duration: 0 };
    }
  }

  private builtinHistory(session: SimulationSession): CommandResult {
    const hist = session.getCommandHistory();
    if (hist.length === 0) return { success: true, output: '', exitCode: 0, stateChanges: [], duration: 0 };
    const width = String(hist.length).length;
    return {
      success: true,
      output: hist.map((c, i) => `${String(i + 1).padStart(width)}  ${c}`).join('\n'),
      exitCode: 0,
      stateChanges: [],
      duration: 0,
    };
  }

  private builtinTop(session: SimulationSession): CommandResult {
    if (session.getMachine().os !== 'linux') return this.commandNotFound('top', session);
    const machine = session.getMachine();
    const services = machine.services.getRunning();
    const base = [
      ['systemd', '1'],
      ['network-manager', '1000'],
      ['sshd', '1001'],
      ['apache2', '1002'],
      ['terminal', '1003'],
      ['desktop-session', '1004'],
    ];
    const lines = base.map(([name, pid], i) => {
      const cpu = (i * 7 + 3) % 45 + 0.1;
      const mem = (i * 11 + 8) % 40 + 0.2;
      return `${String(pid).padStart(5)} ${name.padEnd(26)} ${cpu.toFixed(1).padStart(7)} ${mem.toFixed(1).padStart(7)}`;
    });
    const svcNote = services.length ? `serving: ${services.map((s: any) => s.name).join(', ')}` : '';
    return {
      success: true,
      output: `top - simulated load ${(Math.random() * 2 + 0.3).toFixed(2)}\nTasks: ${4 + services.length} total\n%Cpu(s): ${(Math.random() * 18 + 2).toFixed(1)} us\nMiB Mem : 4096.0 total, 3151.2 free\n\n  PID  COMMAND                     CPU%    MEM%\n${lines.join('\n')}${svcNote ? `\n${svcNote}` : ''}`,
      exitCode: 0,
      stateChanges: [],
      duration: 0,
    };
  }

  private builtinGroups(cmd: ParsedCommand, session: SimulationSession): CommandResult {
    const user = cmd.args[0];
    const users = session.getMachine().users;
    const u = user ? users.getByUsername(user) : users.getCurrentUser();
    if (!u) return { success: false, output: `groups: ${user}: no such user`, exitCode: 1, stateChanges: [], duration: 0 };
    return { success: true, output: `${u.username} : ${u.groups.join(' ')}`, exitCode: 0, stateChanges: [], duration: 0 };
  }

  // ---- Linux: cron ----------------------------------------------------------

  private builtinCrontab(cmd: ParsedCommand, session: SimulationSession): CommandResult {
    const fs = session.getMachine().fs;
    if (cmd.args[0] === '-l') {
      try {
        const content = fs.readFile('/etc/crontab');
        return { success: true, output: content, exitCode: 0, stateChanges: [], duration: 0 };
      } catch (err: any) {
        return { success: false, output: `crontab: ${err.message}`, exitCode: 1, stateChanges: [], duration: 0 };
      }
    }
    return { success: true, output: 'Usage: crontab -l', exitCode: 0, stateChanges: [], duration: 0 };
  }

  /**
   * Simulate the next cron run: execute every non-comment line of the crontab
   * script as root. Supports `cat <path>` (prints the file, root bypasses the
   * permission check) and plain output/echo lines. This is what makes the
   * cron-exploitation room playable: students edit the job script, then trigger
   * a run.
   */
  private builtinRunCron(session: SimulationSession): CommandResult {
    const fs = session.getMachine().fs;
    try {
      const crontab = fs.readFile('/etc/crontab');
      const tokens = crontab.split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#')).join(' ').split(/\s+/);
      const scriptPath = tokens.find((t) => t.startsWith('/'));
      if (!scriptPath) return { success: false, output: 'cron: no job scripts scheduled', exitCode: 1, stateChanges: [], duration: 0 };

      const script = fs.getNode(scriptPath);
      if (!script || script.type !== 'file') return { success: false, output: `cron: ${scriptPath} not found`, exitCode: 1, stateChanges: [], duration: 0 };

      const lines = (script.content ?? '').split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));
      const out: string[] = [`cron: root run of ${scriptPath}`, 'root:'];
      for (const line of lines) {
        const cat = line.match(/^cat\s+(\S+)/);
        if (cat) {
          try {
            out.push(fs.readFile(cat[1]));
          } catch (err: any) {
            out.push(`cat: ${cat[1]}: ${err.message}`);
          }
        } else {
          out.push(line.replace(/^echo\s+/, ''));
        }
      }
      return { success: true, output: out.join('\n'), exitCode: 0, stateChanges: [], duration: 0 };
    } catch (err: any) {
      return { success: false, output: `cron: ${err.message}`, exitCode: 1, stateChanges: [], duration: 0 };
    }
  }

  // ---- Windows command surface ---------------------------------------------

  private builtinDir(cmd: ParsedCommand, session: SimulationSession): CommandResult {
    const target = cmd.args[0] ?? '.';
    try {
      const fs = session.getMachine().fs;
      const nodes = fs.ls(target, false);
      const lines = nodes.map((n: any) => {
        const date = n.modifiedAt ? new Date(n.modifiedAt).toLocaleDateString('en-US') : '08/06/2026';
        if (n.type === 'directory') return `${date}  02:00 PM    <DIR>          ${n.name}`;
        return `${date}  02:00 PM    ${String(n.size ?? 0).padStart(12)}    ${n.name}`;
      });
      const display = fs.formatPath(fs.resolvePath(target));
      return { success: true, output: ` Volume in drive C is LAB\n Directory of ${display}\n\n${lines.join('\n')}`, exitCode: 0, stateChanges: [], duration: 0 };
    } catch (err: any) {
      return { success: false, output: `File Not Found`, exitCode: 1, stateChanges: [], duration: 0 };
    }
  }

  private builtinType(cmd: ParsedCommand, session: SimulationSession): CommandResult {
    const path = cmd.args[0];
    if (!path) return { success: false, output: 'The syntax of the command is incorrect.', exitCode: 1, stateChanges: [], duration: 0 };
    try {
      const node = session.getMachine().fs.getNode(path);
      if (!node) throw new Error(`Cannot find the file specified.`);
      if (node.type !== 'file') throw new Error('Access is denied.');
      if (!this.canRead(node, session)) throw new Error('Access is denied.');
      return { success: true, output: session.getMachine().fs.readFile(path), exitCode: 0, stateChanges: [], duration: 0 };
    } catch (err: any) {
      return { success: false, output: `type: ${err.message}`, exitCode: 1, stateChanges: [], duration: 0 };
    }
  }

  private builtinVer(session: SimulationSession): CommandResult {
    if (session.getMachine().os === 'linux') return this.commandNotFound('ver', session);
    return { success: true, output: '\nMicrosoft Windows [Version 10.0.19045.4046]', exitCode: 0, stateChanges: [], duration: 0 };
  }

  private builtinSysteminfo(session: SimulationSession): CommandResult {
    const m = session.getMachine();
    if (m.os === 'linux') return this.commandNotFound('systeminfo', session);
    return {
      success: true,
      output: `Host Name:                 ${m.hostname}
OS Name:                   Microsoft Windows 10 Pro
OS Version:                10.0.19045 N/A Build 19045
System Type:               x64-based PC
Hotfix(s):                 0 Hotfix(s) Installed.`,
      exitCode: 0, stateChanges: [], duration: 0,
    };
  }

  private builtinTasklist(session: SimulationSession): CommandResult {
    if (session.getMachine().os === 'linux') return this.commandNotFound('tasklist', session);
    const svcs = session.getMachine().services.getRunning();
    const lines = svcs.length
      ? svcs.map((s: any, i: number) => `${String(1000 + i).padStart(4)}  ${s.displayName ?? s.name}          ${s.version ?? '1.0.0'}   Running`)
      : ['   1  svchost.exe         0.01   Running'];
    return { success: true, output: '\nImage Name                     PID  Session Name   Mem Usage\n========================= ======== ================ ============\n' + lines.join('\n'), exitCode: 0, stateChanges: [], duration: 0 };
  }

  private builtinNet(cmd: ParsedCommand, session: SimulationSession): CommandResult {
    if (session.getMachine().os === 'linux') return this.commandNotFound('net', session);
    const sub = cmd.args[0]?.toLowerCase();
    const arg = cmd.args[1];
    const users = session.getMachine().users.getAll();
    if (sub === 'user' && arg) {
      const u = users.find((x: any) => x.username === arg || x.username.toLowerCase() === arg.toLowerCase());
      if (!u) return { success: true, output: `The user name could not be found.`, exitCode: 0, stateChanges: [], duration: 0 };
      return {
        success: true,
        output: `User name                    ${u.username}
Full Name                    ${u.username} (simulated)
Comment
User's comment
Country/region code          000 (System Default)
Account active               Yes
Local Group Memberships      ${u.groups.join(', ')}
Global Group memberships     *None
The command completed successfully.`,
        exitCode: 0, stateChanges: [], duration: 0,
      };
    }
    if (sub === 'user') {
      const lines = users.map((u: any) => `\\${u.username.padEnd(22)} ${u.groups.join(', ')}`).join('\n');
      return {
        success: true,
        output: `\nUser accounts for \\\\${session.getMachine().hostname}\n\n${lines}\n\nThe command completed successfully.`,
        exitCode: 0, stateChanges: [], duration: 0,
      };
    }
    if (sub === 'localgroup') {
      const groups = Array.from(new Set(users.flatMap((u: any) => u.groups)));
      return {
        success: true,
        output: `\nAliases for \\\\${session.getMachine().hostname}\n\n${groups.map((g) => `*${g}`).join('\n')}\nThe command completed successfully.`,
        exitCode: 0, stateChanges: [], duration: 0,
      };
    }
    return { success: true, output: 'The syntax of this command is: NET [ ACCOUNTS | USER | LOCALGROUP ]', exitCode: 0, stateChanges: [], duration: 0 };
  }

  private builtinSc(cmd: ParsedCommand, session: SimulationSession): CommandResult {
    const m = session.getMachine();
    if (m.os === 'linux') return this.commandNotFound('sc', session);
    const sub = cmd.args[0]?.toLowerCase();
    const svcName = cmd.args[1];

    if (sub === 'query') {
      const running = m.services.getRunning();
      const lines = running.length
        ? running.map((s: any) => `SERVICE_NAME: ${s.name}\n        TYPE               : 10  WIN32_OWN_PROCESS\n        STATE              : 4  RUNNING\n        WIN32_EXIT_CODE    : 0  (0x0)\n`)
        : ['SERVICE_NAME: UpdateSvc\n        TYPE               : 10  WIN32_OWN_PROCESS\n        STATE              : 4  RUNNING\n'];
      return { success: true, output: '\n' + lines.join('\n') + 'The command completed successfully.', exitCode: 0, stateChanges: [], duration: 0 };
    }

    if (sub === 'qc' && svcName) {
      const svc = m.services.getByName(svcName);
      if (!svc) return { success: true, output: `[SC] EnumQueryServicesStatus:OpenService FAILED 1060:\nThe specified service does not exist as an installed service.`, exitCode: 0, stateChanges: [], duration: 0 };
      const binPath = m.getServiceBinPath(svcName) ?? (svc.startCommand ?? `C:\\Program Files\\${svc.displayName ?? svc.name}\\${svc.name}.exe`);
      return {
        success: true,
        output: `[SC] QueryServiceConfig SUCCESS

SERVICE_NAME: ${svcName}
        TYPE               : 10  WIN32_OWN_PROCESS
        START_TYPE         : 2   AUTO_START
        BINARY_PATH_NAME   : ${binPath}
        SERVICE_START_NAME : LocalSystem`,
        exitCode: 0, stateChanges: [], duration: 0,
      };
    }

    if (sub === 'config' && svcName) {
      const pathIdx = cmd.args.indexOf('binPath');
      if (pathIdx === -1 || !cmd.args[pathIdx + 1]) return { success: false, output: '[SC] ChangeServiceConfig FAILED 87: The parameter is incorrect.', exitCode: 1, stateChanges: [], duration: 0 };
      const binPath = cmd.args[pathIdx + 1];
      m.setServiceBinPath(svcName, binPath);
      return { success: true, output: `[SC] ChangeServiceConfig SUCCESS`, exitCode: 0, stateChanges: [], duration: 0 };
    }

    if ((sub === 'start' || sub === 'restart') && svcName) {
      const svc = m.services.getByName(svcName);
      if (!svc) return { success: true, output: `[SC] StartService FAILED 1060:\nThe specified service does not exist as an installed service.`, exitCode: 0, stateChanges: [], duration: 0 };
      const binPath = m.getServiceBinPath(svcName) ?? (svc.startCommand ?? `C:\\Program Files\\${svc.name}\\${svc.name}.exe`);
      // Unquoted-path exploit: strip quotes, normalize C:\ -> /, take the first
      // space-separated segment and append .exe. If the attacker planted a file
      // there, the service executes it as SYSTEM and reveals the admin flag.
      const raw = binPath.replace(/"/g, '');
      const isUnquoted = raw.includes(' ') && !binPath.includes('"');
      const normalized = raw.replace(/\\/g, '/').replace(/^[A-Za-z]:/, '');
      const firstSeg = normalized.split(/\s+/)[0] ?? '';
      const candidate = firstSeg.endsWith('.exe') ? firstSeg : firstSeg + '.exe';
      const planted = session.getMachine().fs.getNode(candidate);
      const flag = session.getMachine().getFlags().find((f) => f.id === 'flag-system');
      const flagText = flag ? flag.value : '';
      if (planted && planted.type === 'file' && isUnquoted) {
        return { success: true, output: `[SC] StartService SUCCESS\n\nSERVICE_NAME: ${svcName}\n        STATE              : 4  RUNNING\n\nSYSTEM executed ${candidate} from an unquoted service path.\nAdmin flag: ${flagText}`, exitCode: 0, stateChanges: [], duration: 0 };
      }
      return { success: true, output: `[SC] StartService SUCCESS\n\nSERVICE_NAME: ${svcName}\n        STATE              : 4  RUNNING`, exitCode: 0, stateChanges: [], duration: 0 };
    }

    return { success: true, output: '[SC] usage: sc [query|qc|config|start|stop|restart] <service> [binPath= <path>]', exitCode: 0, stateChanges: [], duration: 0 };
  }

  private builtinIcacls(cmd: ParsedCommand, session: SimulationSession): CommandResult {
    if (session.getMachine().os === 'linux') return this.commandNotFound('icacls', session);
    const path = cmd.args[0];
    const isGrant = cmd.args.includes('/grant') || cmd.args.some((a) => a.startsWith('('));
    if (!path) return { success: false, output: 'The system cannot find the file specified.', exitCode: 1, stateChanges: [], duration: 0 };
    if (isGrant) {
      const node = session.getMachine().fs.getNode(path);
      if (!node) return { success: false, output: `icacls ${path} : The system cannot find the file specified.`, exitCode: 1, stateChanges: [], duration: 0 };
      session.getMachine().fs.chmod(path, 'rwxrwxrwx');
      return { success: true, output: `processed file: ${path}\nSuccessfully processed 1 files; Failed processing 0 files`, exitCode: 0, stateChanges: [], duration: 0 };
    }
    const node = session.getMachine().fs.getNode(path);
    if (!node) return { success: false, output: `${path} : The system cannot find the file specified.`, exitCode: 1, stateChanges: [], duration: 0 };
    const owner = node.permissions?.owner ?? 'BUILTIN\\Administrators';
    return {
      success: true,
      output: `${path} ${owner}:(F)\nBUILTIN\\Users:(R)\nBUILTIN\\Users:(W)\n\nSuccessfully processed 1 files; Failed processing 0 files`,
      exitCode: 0, stateChanges: [], duration: 0,
    };
  }

  // ===========================================================================
  // Batch 4/5 — Active Directory
  // ===========================================================================

  private ldapBase(entries: any[]): string {
    if (!entries.length) return '';
    const parts = (entries[0].dn ?? '').split(',').slice(-1)[0] ?? '';
    return parts;
  }

  private builtinLdapsearch(cmd: ParsedCommand, session: SimulationSession): CommandResult {
    const entries = session.getMachine().getLdapEntries();
    if (!entries.length) return { success: false, output: 'ldapsearch: no LDAP directory configured on this host', exitCode: 1, stateChanges: [], duration: 0 };

    let base = typeof cmd.flags['-b'] === 'string' ? (cmd.flags['-b'] as string).toLowerCase() : '';
    if (!base) base = cmd.args.find((a) => a.toLowerCase().startsWith('dc='))?.toLowerCase() ?? '';
    const filter = cmd.args.find((a) => a.startsWith('(') || (a.includes('=') && !a.toLowerCase().startsWith('dc='))) ?? '';

    const matchBase = (dn: string) => {
      const d = dn.toLowerCase();
      if (!base) return true;
      return d.endsWith(base) || d.includes(base);
    };
    const matchFilter = (attrs: Record<string, string>) => {
      if (!filter) return true;
      const m = filter.replace(/^\(/, '').replace(/\)$/, '').split('=', 2);
      if (m.length !== 2) return true;
      const [key, val] = [m[0].toLowerCase(), m[1].toLowerCase()];
      return Object.entries(attrs).some(([k, v]) => k.toLowerCase() === key && v.toLowerCase().includes(val));
    };

    const hits = entries.filter((e) => matchBase(e.dn) && matchFilter(e.attributes));
    if (!hits.length) return { success: true, output: '# numResponses: 1\n# numEntries: 0', exitCode: 0, stateChanges: [], duration: 0 };

    const out: string[] = ['# extended LDIF', '#', `# LDAPv3`, `# base <${base || this.ldapBase(entries)}> with scope subtree`, `# filter: (objectClass=*)`, '#', '# Search result', `# numResponses: ${hits.length + 1}`, `# numEntries: ${hits.length}`];
    for (const e of hits) {
      out.push('', `dn: ${e.dn}`);
      for (const oc of e.objectClass ?? []) out.push(`objectClass: ${oc}`);
      for (const [k, v] of Object.entries(e.attributes ?? {})) out.push(`${k}: ${v}`);
    }
    return { success: true, output: out.join('\n'), exitCode: 0, stateChanges: [], duration: 0 };
  }

  private smbShareAllowed(share: any, session: SimulationSession, preferredUser?: string): boolean {
    const acc = (share.access ?? []).map((a: string) => a.toLowerCase());
    if (acc.includes('everyone')) return true;
    const allUsers = session.getMachine().users.getAllCloned();
    const pick = preferredUser ? allUsers.find((u) => u.username.toLowerCase() === preferredUser.toLowerCase()) : null;
    const user = pick ?? session.getMachine().users.getCurrentUser();
    if (!user) return false;
    if (acc.includes(user.username.toLowerCase())) return true;
    if (user.groups?.some((g) => acc.includes(String(g).toLowerCase()))) return true;
    // A valid Kerberos ticket grants access to protected shares.
    if (acc.some((a: string) => a.includes('admin') || a.includes('protected') || a.includes('domain admins'))) {
      return session.getMachine().hasValidTicket();
    }
    return false;
  }

  private builtinSmbclient(cmd: ParsedCommand, session: SimulationSession): CommandResult {
    const lv = cmd.flags['-L'];
    let listShares = lv === true || (typeof lv === 'string' && lv !== '');
    let unc = cmd.args.find((a) => a.startsWith('//')) ?? '';
    if (!unc && typeof lv === 'string' && lv.startsWith('//')) unc = lv;
    if (!unc) return { success: false, output: 'Usage: smbclient [-L] //server/share [-U user] [-c "get <file>"]', exitCode: 1, stateChanges: [], duration: 0 };

    const shareName = unc.split('/').filter(Boolean).slice(1).join('/').toLowerCase();
    const shares = session.getMachine().getSmbShares();

    if (listShares) {
      if (!shares.length) return { success: true, output: 'Sharename       Type      Comment\n---------       ----      -------', exitCode: 0, stateChanges: [], duration: 0 };
      const lines = shares.map((s) => `${s.name.padEnd(15)} Disk      ${s.host}`);
      return { success: true, output: ['Sharename       Type      Comment\n---------       ----      -------', ...lines, '', 'SMB1 disabled -- no workgroup available'].join('\n'), exitCode: 0, stateChanges: [], duration: 0 };
    }

    const share = shares.find((s) => s.name.toLowerCase() === shareName);
    if (!share) return { success: false, output: `tree connect failed: NT_STATUS_BAD_NETWORK_NAME`, exitCode: 1, stateChanges: [], duration: 0 };
    const preferUser = typeof cmd.flags['-U'] === 'string' ? (cmd.flags['-U'] as string) : undefined;
    if (!this.smbShareAllowed(share, session, preferUser)) return { success: false, output: `tree connect failed: NT_STATUS_ACCESS_DENIED`, exitCode: 1, stateChanges: [], duration: 0 };

    // -c "get <file>"
    const cValue = cmd.flags['-c'];
    let getFile = '';
    if (typeof cValue === 'string') {
      const m = cValue.match(/^get\s+(\S+)/);
      if (m) getFile = m[1];
      else if (cValue.startsWith('get ')) getFile = cValue.slice(4).trim();
    }
    if (getFile) {
      const file = share.files.find((f) => f.name.toLowerCase() === getFile.toLowerCase());
      if (!file) return { success: false, output: `NT_STATUS_OBJECT_NAME_NOT_FOUND opening remote file ${getFile}`, exitCode: 1, stateChanges: [], duration: 0 };
      return { success: true, output: `getting file \\\\${share.host}\\${share.name}\\${file.name} of ${file.content.length} bytes\n${file.content}`, exitCode: 0, stateChanges: [], duration: 0 };
    }

    const lines = share.files.map((f) => `${String(f.content.length).padStart(8)}  ${f.name}`);
    return { success: true, output: `smb: \\> ls\n  .                                   D        0  Sat Jan 10 12:00:00 2026\n  ..                                  D        0  Sat Jan 10 12:00:00 2026\n${lines.map((l) => `  ${l}`).join('\n')}\n\nsmb: \\>`, exitCode: 0, stateChanges: [], duration: 0 };
  }

  private builtinSmbmap(cmd: ParsedCommand, session: SimulationSession): CommandResult {
    const shares = session.getMachine().getSmbShares();
    const out: string[] = ['[+] IP: 10.10.40.0:445\tName: unknown', `[+] Finding open SMB ports....`, `[+] User SMB session establishd on ${'10.10.40.0'}...`, `[+] IP: 10.10.40.0:445\tName: ${session.getMachine().hostname}`];
    const preferUser = typeof cmd.flags['-U'] === 'string' ? (cmd.flags['-U'] as string) : undefined;
    for (const s of shares) {
      if (!this.smbShareAllowed(s, session, preferUser)) continue;
      out.push(`\t\\${s.host}\\${s.name}`);
      for (const f of s.files) out.push(`\t\t\\${s.host}\\${s.name}\\${f.name}\tREAD,WRITE`);
    }
    out.push('\n[!] Done, retrieved 0 files.');
    return { success: true, output: out.join('\n'), exitCode: 0, stateChanges: [], duration: 0 };
  }

  private builtinKlist(session: SimulationSession): CommandResult {
    const principal = session.getMachine().getKrbPrincipal();
    if (!principal) {
      return { success: true, output: 'klist: No credentials cache found (filename: /tmp/krb5cc_1000)', exitCode: 0, stateChanges: [], duration: 0 };
    }
    const krb = session.getMachine().getKerberos();
    const realm = krb?.realm ?? '';
    const lifetime = krb?.ticketLifetime ?? '8h';
    return {
      success: true,
      output: `Ticket cache: FILE:/tmp/krb5cc_1000\nDefault principal: ${principal}\n\nValid starting       Expires              Service principal\n2026-08-06T09:00:00  2026-08-06T17:00:00  krbtgt/${realm}@${realm}\n\n${principal}@${realm} ticket age 0s, renew until ${'2026-08-07T09:00:00'} (${lifetime})`,
      exitCode: 0, stateChanges: [], duration: 0,
    };
  }

  private builtinKinit(cmd: ParsedCommand, session: SimulationSession): CommandResult {
    const krb = session.getMachine().getKerberos();
    if (!krb) return { success: false, output: 'kinit: Cannot find KDC for requested realm', exitCode: 1, stateChanges: [], duration: 0 };
    const principal = cmd.args[0] ?? '';
    if (!principal) return { success: false, output: 'Usage: kinit [username[@REALM]]', exitCode: 1, stateChanges: [], duration: 0 };
    const user = principal.split('@')[0];
    const realm = principal.includes('@') ? principal.split('@')[1].toUpperCase() : krb.realm;
    session.getMachine().setKrbPrincipal(`${user}@${realm}`);
    return { success: true, output: `Password for ${user}@${realm}:\nNew ticket in cache (filename: /tmp/krb5cc_1000)`, exitCode: 0, stateChanges: [], duration: 0 };
  }

  // ===========================================================================
  // Batch 4/5 — Blue Team analysis tools
  // ===========================================================================

  private builtinStrings(cmd: ParsedCommand, session: SimulationSession): CommandResult {
    const f = cmd.args.find((a) => !a.startsWith('-'));
    if (!f) return { success: false, output: 'Usage: strings <file>', exitCode: 1, stateChanges: [], duration: 0 };
    try {
      const content = session.getMachine().fs.readFile(f);
      const printable = content.match(/[\x20-\x7e]{4,}/g) ?? [];
      return { success: true, output: printable.join('\n'), exitCode: 0, stateChanges: [], duration: 0 };
    } catch (err: any) {
      return { success: false, output: `strings: ${err.message}`, exitCode: 1, stateChanges: [], duration: 0 };
    }
  }

  private builtinFile(cmd: ParsedCommand, session: SimulationSession): CommandResult {
    const f = cmd.args.find((a) => !a.startsWith('-'));
    if (!f) return { success: false, output: 'Usage: file <path>', exitCode: 1, stateChanges: [], duration: 0 };
    try {
      const node = session.getMachine().fs.getNode(f);
      if (!node) throw new Error(`${f}: No such file or directory`);
      if (node.type !== 'file') throw new Error(`${f}: Is a directory`);
      const content = session.getMachine().fs.readFile(f);
      let type = 'ASCII text';
      if (content.startsWith('MZ')) type = 'PE32 executable (console) Intel 80386, for MS Windows';
      else if (content.startsWith('ELF')) type = 'ELF 64-bit LSB executable, x86-64, dynamically linked, not stripped';
      else if (content.includes('PK\x03\x04')) type = 'Zip archive data';
      else if (content.startsWith('%PDF')) type = 'PDF document';
      else if (content.startsWith('#!')) type = 'POSIX shell script, ASCII text executable';
      return { success: true, output: `${f}: ${type}`, exitCode: 0, stateChanges: [], duration: 0 };
    } catch (err: any) {
      return { success: false, output: `file: ${err.message}`, exitCode: 1, stateChanges: [], duration: 0 };
    }
  }

  private builtinTshark(cmd: ParsedCommand, session: SimulationSession): CommandResult {
    const f = (typeof cmd.flags['-r'] === 'string' ? cmd.flags['-r'] : cmd.args[0]) ?? '';
    if (!f) return { success: false, output: 'Usage: tshark -r <capture.pcap>', exitCode: 1, stateChanges: [], duration: 0 };
    try {
      const content = session.getMachine().fs.readFile(f);
      const lines = content.split('\n').filter((l) => l.trim());
      const out: string[] = [`reading from file ${f}, capture file size ${content.length} bytes`, '', `Frame  Time        Source           Destination      Protocol Length Info`];
      lines.forEach((line, i) => {
        out.push(`${String(i + 1).padEnd(5)} ${line}`);
      });
      out.push('', `${lines.length} packets captured`);
      return { success: true, output: out.join('\n'), exitCode: 0, stateChanges: [], duration: 0 };
    } catch (err: any) {
      return { success: false, output: `tshark: ${err.message}`, exitCode: 1, stateChanges: [], duration: 0 };
    }
  }
}

// ---------------------------------------------------------------------------
// Internal Types
// ---------------------------------------------------------------------------

interface ParsedCommand {
  raw: string;
  name: string;
  args: string[];
  flags: Record<string, string | boolean>;
}

type BuiltinHandler = (cmd: ParsedCommand, session: SimulationSession) => Promise<CommandResult> | CommandResult;
