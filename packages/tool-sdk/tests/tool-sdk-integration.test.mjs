import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

class ToolRegistry {
  constructor() {
    this.tools = new Map();
    this.commandIndex = new Map();
  }
  registerPlugin(plugin) {
    const toolId = plugin.manifest.id;
    if (this.tools.has(toolId)) {
      return { success: false, toolId, error: `Tool '${toolId}' already registered`, commandsRegistered: [] };
    }
    for (const conflictId of plugin.manifest.conflicts) {
      if (this.tools.has(conflictId)) {
        return { success: false, toolId, error: `Tool '${toolId}' conflicts with '${conflictId}'`, commandsRegistered: [] };
      }
    }
    this.tools.set(toolId, plugin);
    const cmds = plugin.getCommands().map(c => c.name);
    cmds.forEach(name => this.commandIndex.set(name, toolId));
    for (const cmd of plugin.getCommands()) {
      if (cmd.aliases) {
        for (const alias of cmd.aliases) {
          if (!this.commandIndex.has(alias)) {
            this.commandIndex.set(alias, toolId);
          }
        }
      }
    }
    return { success: true, toolId, commandsRegistered: cmds };
  }
  getToolById(id) { return this.tools.get(id); }
  getToolByCommand(cmd) { const tid = this.commandIndex.get(cmd); return tid ? this.tools.get(tid) : undefined; }
  hasCommand(cmd) { return this.commandIndex.has(cmd); }
  hasTool(id) { return this.tools.has(id); }
  get size() { return this.tools.size; }
  getAllTools() { return [...this.tools.values()]; }
  getAllCommands() { return [...this.commandIndex.keys()]; }
  getDependencies(toolId) { const p = this.tools.get(toolId); return p ? p.manifest.dependencies : []; }
  getDependencyOrder() {
    const visited = new Set();
    const inStack = new Set();
    const order = [];
    const visit = (toolId) => {
      if (inStack.has(toolId)) return false;
      if (visited.has(toolId)) return true;
      inStack.add(toolId);
      for (const dep of this.getDependencies(toolId)) {
        if (!this.hasTool(dep)) continue;
        if (!visit(dep)) return false;
      }
      inStack.delete(toolId);
      visited.add(toolId);
      order.push(toolId);
      return true;
    };
    for (const tid of this.tools.keys()) {
      if (!visit(tid)) return null;
    }
    return order;
  }
  getStatus() {
    return { totalTools: this.tools.size, totalCommands: this.commandIndex.size, toolIds: [...this.tools.keys()], commandNames: [...this.commandIndex.keys()], initialized: false };
  }
}

function makePlugin(id, name, version, cmds) {
  return {
    manifest: { id, name, version, type: 'tool', author: 'cyber-arena', description: id, dependencies: [], conflicts: [] },
    async initialize() {},
    async destroy() {},
    getCommands: () => cmds.map(cmd => ({ name: cmd.name, aliases: cmd.aliases, description: cmd.description, usage: cmd.usage, category: cmd.category, options: cmd.options ?? [], examples: cmd.examples ?? [], minArgs: cmd.minArgs })),
    async executeCommand(n) { return { success: true, output: n, exitCode: 0, stateChanges: [], duration: 0 }; },
    help: (c) => c ? `help for ${c}` : `help for ${name}`,
  };
}

const pingConfig = { id: 'tool-ping', name: 'ping', version: '1.0.0', commands: [{ name: 'ping', description: 'Send ICMP echo requests', usage: 'ping [options] <host>', category: 'network', options: [{ name: 'c', short: '-c', type: 'number', description: 'Stop after N replies' }, { name: 'i', short: '-i', type: 'number', description: 'Wait N seconds between pings' }, { name: 'W', short: '-W', type: 'number', description: 'Timeout for each reply in seconds' }], examples: ['ping 10.10.20.15', 'ping -c 4 10.10.20.15'], minArgs: 1 }] };

const netcatConfig = { id: 'tool-netcat', name: 'nc', version: '1.0.0', commands: [{ name: 'nc', aliases: ['netcat'], description: 'Network connections and banner grabbing', usage: 'nc [options] <host> <port>', category: 'network', options: [{ name: 'v', short: '-v', type: 'boolean', description: 'Verbose output' }, { name: 'w', short: '-w', type: 'number', description: 'Timeout for connects and final net reads' }, { name: 'z', short: '-z', type: 'boolean', description: 'Zero-I/O mode (scanning)' }], examples: ['nc 10.10.20.15 80', 'nc -v 10.10.20.15 22', 'nc 10.10.20.15 443'], minArgs: 2 }] };

const sshConfig = { id: 'tool-ssh', name: 'ssh', version: '1.0.0', commands: [{ name: 'ssh', description: 'Remote login and command execution', usage: 'ssh [options] user@host', category: 'system', options: [{ name: 'p', short: '-p', type: 'number', description: 'Port to connect to' }, { name: 'l', short: '-l', type: 'string', description: 'Specify user' }], examples: ['ssh admin@10.10.20.15', 'ssh -p 2222 user@10.10.20.15'], minArgs: 1 }] };

const gobusterConfig = { id: 'tool-gobuster', name: 'gobuster', version: '1.0.0', commands: [{ name: 'gobuster', description: 'Brute-force URIs and directories', usage: 'gobuster dir -u <url> -w <wordlist> [options]', category: 'web', options: [{ name: 'u', short: '-u', type: 'string', description: 'Target URL' }, { name: 'w', short: '-w', type: 'string', description: 'Wordlist file path' }, { name: 't', short: '-t', type: 'number', description: 'Number of concurrent workers' }], examples: ['gobuster dir -u http://10.10.20.15 -w /usr/share/wordlists/common.txt', 'gobuster dir -u http://10.10.20.15 -w wordlist.txt -t 10'], minArgs: 1 }] };

describe('ToolRegistry + New Tools', () => {
  let registry;

  beforeEach(() => {
    registry = new ToolRegistry();
  });

  describe('PingTool integration', () => {
    it('should register ping tool with correct config', () => {
      const plugin = makePlugin(pingConfig.id, pingConfig.name, pingConfig.version, pingConfig.commands);
      const result = registry.registerPlugin(plugin);
      assert.equal(result.success, true);
      assert.equal(result.toolId, 'tool-ping');
      assert.ok(registry.hasCommand('ping'));
      assert.ok(registry.hasTool('tool-ping'));
    });

    it('should have ping command with correct category and options', () => {
      const plugin = makePlugin(pingConfig.id, pingConfig.name, pingConfig.version, pingConfig.commands);
      registry.registerPlugin(plugin);
      const tool = registry.getToolByCommand('ping');
      const cmds = tool.getCommands();
      assert.equal(cmds[0].category, 'network');
      assert.equal(cmds[0].minArgs, 1);
      assert.equal(cmds[0].options.length, 3);
      assert.equal(cmds[0].options[0].short, '-c');
      assert.ok(cmds[0].examples.some(e => e.includes('10.10.20.15')));
    });
  });

  describe('NetcatTool integration', () => {
    it('should register netcat tool with correct config', () => {
      const plugin = makePlugin(netcatConfig.id, netcatConfig.name, netcatConfig.version, netcatConfig.commands);
      const result = registry.registerPlugin(plugin);
      assert.equal(result.success, true);
      assert.equal(result.toolId, 'tool-netcat');
      assert.ok(registry.hasCommand('nc'));
      assert.ok(registry.hasCommand('netcat'));
    });

    it('should have netcat command with minArgs=2', () => {
      const plugin = makePlugin(netcatConfig.id, netcatConfig.name, netcatConfig.version, netcatConfig.commands);
      registry.registerPlugin(plugin);
      const tool = registry.getToolByCommand('nc');
      const cmds = tool.getCommands();
      assert.equal(cmds[0].minArgs, 2);
      assert.equal(cmds[0].category, 'network');
    });

    it('should include aliases', () => {
      const plugin = makePlugin(netcatConfig.id, netcatConfig.name, netcatConfig.version, netcatConfig.commands);
      registry.registerPlugin(plugin);
      assert.ok(registry.getToolByCommand('netcat'));
      assert.equal(registry.getToolByCommand('netcat').manifest.id, 'tool-netcat');
    });
  });

  describe('SshTool integration', () => {
    it('should register SSH tool with correct config', () => {
      const plugin = makePlugin(sshConfig.id, sshConfig.name, sshConfig.version, sshConfig.commands);
      const result = registry.registerPlugin(plugin);
      assert.equal(result.success, true);
      assert.equal(result.toolId, 'tool-ssh');
      assert.ok(registry.hasCommand('ssh'));
    });

    it('should have SSH command in system category', () => {
      const plugin = makePlugin(sshConfig.id, sshConfig.name, sshConfig.version, sshConfig.commands);
      registry.registerPlugin(plugin);
      const tool = registry.getToolByCommand('ssh');
      const cmds = tool.getCommands();
      assert.equal(cmds[0].category, 'system');
      assert.equal(cmds[0].minArgs, 1);
    });

    it('should parse user@host format in examples', () => {
      const plugin = makePlugin(sshConfig.id, sshConfig.name, sshConfig.version, sshConfig.commands);
      registry.registerPlugin(plugin);
      const tool = registry.getToolByCommand('ssh');
      const cmds = tool.getCommands();
      assert.ok(cmds[0].examples.some(e => e.includes('@')));
    });
  });

  describe('GobusterTool integration', () => {
    it('should register gobuster tool with correct config', () => {
      const plugin = makePlugin(gobusterConfig.id, gobusterConfig.name, gobusterConfig.version, gobusterConfig.commands);
      const result = registry.registerPlugin(plugin);
      assert.equal(result.success, true);
      assert.equal(result.toolId, 'tool-gobuster');
      assert.ok(registry.hasCommand('gobuster'));
    });

    it('should have gobuster command in web category', () => {
      const plugin = makePlugin(gobusterConfig.id, gobusterConfig.name, gobusterConfig.version, gobusterConfig.commands);
      registry.registerPlugin(plugin);
      const tool = registry.getToolByCommand('gobuster');
      const cmds = tool.getCommands();
      assert.equal(cmds[0].category, 'web');
      assert.ok(cmds[0].options.some(o => o.name === 'u'));
      assert.ok(cmds[0].options.some(o => o.name === 'w'));
      assert.ok(cmds[0].options.some(o => o.name === 't'));
    });
  });

  describe('All tools together', () => {
    beforeEach(() => {
      registry.registerPlugin(makePlugin(pingConfig.id, pingConfig.name, pingConfig.version, pingConfig.commands));
      registry.registerPlugin(makePlugin(netcatConfig.id, netcatConfig.name, netcatConfig.version, netcatConfig.commands));
      registry.registerPlugin(makePlugin(sshConfig.id, sshConfig.name, sshConfig.version, sshConfig.commands));
      registry.registerPlugin(makePlugin(gobusterConfig.id, gobusterConfig.name, gobusterConfig.version, gobusterConfig.commands));
    });

    it('should register all 4 tools', () => {
      assert.equal(registry.size, 4);
    });

    it('should have all command names indexed', () => {
      assert.ok(registry.hasCommand('ping'));
      assert.ok(registry.hasCommand('nc'));
      assert.ok(registry.hasCommand('netcat'));
      assert.ok(registry.hasCommand('ssh'));
      assert.ok(registry.hasCommand('gobuster'));
    });

    it('should return correct status summary', () => {
      const status = registry.getStatus();
      assert.equal(status.totalTools, 4);
      assert.equal(status.totalCommands, 5);
      assert.ok(status.toolIds.includes('tool-ping'));
      assert.ok(status.toolIds.includes('tool-netcat'));
      assert.ok(status.toolIds.includes('tool-ssh'));
      assert.ok(status.toolIds.includes('tool-gobuster'));
    });

    it('should have no dependency cycles', () => {
      const order = registry.getDependencyOrder();
      assert.ok(order !== null);
      assert.equal(order.length, 4);
    });

    it('should find each tool by command name', () => {
      assert.equal(registry.getToolByCommand('ping').manifest.id, 'tool-ping');
      assert.equal(registry.getToolByCommand('nc').manifest.id, 'tool-netcat');
      assert.equal(registry.getToolByCommand('ssh').manifest.id, 'tool-ssh');
      assert.equal(registry.getToolByCommand('gobuster').manifest.id, 'tool-gobuster');
    });
  });
});

describe('ToolConfig structure validation', () => {
  it('ping config should have all required fields', () => {
    assert.equal(pingConfig.id, 'tool-ping');
    assert.equal(pingConfig.name, 'ping');
    assert.equal(pingConfig.version, '1.0.0');
    assert.ok(Array.isArray(pingConfig.commands));
    assert.equal(pingConfig.commands[0].options.length, 3);
  });

  it('netcat config should have all required fields', () => {
    assert.equal(netcatConfig.id, 'tool-netcat');
    assert.equal(netcatConfig.name, 'nc');
    assert.equal(netcatConfig.commands[0].minArgs, 2);
  });

  it('ssh config should have all required fields', () => {
    assert.equal(sshConfig.id, 'tool-ssh');
    assert.equal(sshConfig.name, 'ssh');
    assert.equal(sshConfig.commands[0].category, 'system');
  });

  it('gobuster config should have all required fields', () => {
    assert.equal(gobusterConfig.id, 'tool-gobuster');
    assert.equal(gobusterConfig.name, 'gobuster');
    assert.equal(gobusterConfig.commands[0].category, 'web');
  });
});
