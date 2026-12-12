// ============================================================================
// SIMULATION ENGINE - Integration Tests
// ============================================================================

import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { SimulationEngine } from '../src/engine/SimulationEngine.js';
import { Machine } from '../src/virtual/Machine.js';
import type { MachineDefinition } from '../src/types/machine.js';

function createTestMachineDef(): MachineDefinition {
  return {
    id: 'test-machine-1' as any,
    name: 'Test Target',
    hostname: 'target',
    os: 'linux',
    interfaces: [
      { name: 'eth0', ip: '10.10.20.15', netmask: '255.255.255.0' },
    ],
    ports: [
      { number: 22, protocol: 'tcp', state: 'open', service: 'ssh', version: 'OpenSSH 8.2p1', banner: 'SSH-2.0-OpenSSH_8.2p1' },
      { number: 80, protocol: 'tcp', state: 'open', service: 'http', version: 'Apache/2.4.41', banner: 'Apache/2.4.41 (Ubuntu)' },
    ],
    services: [
      {
        id: 'ssh-1' as any,
        name: 'openssh',
        displayName: 'OpenSSH Server',
        version: '8.2p1',
        port: 22,
        protocol: 'tcp',
        state: 'listening',
        banner: 'SSH-2.0-OpenSSH_8.2p1',
        vulnerabilityIds: [],
      },
      {
        id: 'http-1' as any,
        name: 'apache',
        displayName: 'Apache HTTP Server',
        version: '2.4.41',
        port: 80,
        protocol: 'tcp',
        state: 'listening',
        banner: 'Apache/2.4.41 (Ubuntu)',
        vulnerabilityIds: ['vuln-sqli' as any],
      },
    ],
    filesystem: {
      name: '/',
      type: 'directory',
      permissions: { owner: 'root', group: 'root', mode: 'drwxr-xr-x' },
      size: 0,
      modifiedAt: Date.now(),
      children: [
        {
          name: 'home',
          type: 'directory',
          permissions: { owner: 'root', group: 'root', mode: 'drwxr-xr-x' },
          size: 0,
          modifiedAt: Date.now(),
          children: [
            {
              name: 'admin',
              type: 'directory',
              permissions: { owner: 'admin', group: 'admin', mode: 'drwxr-xr-x' },
              size: 0,
              modifiedAt: Date.now(),
              children: [
                {
                  name: 'user.txt',
                  type: 'file',
                  permissions: { owner: 'admin', group: 'admin', mode: '-rw-r--r--' },
                  content: 'CYBER{test_flag_value_123}',
                  size: 26,
                  modifiedAt: Date.now(),
                },
              ],
            },
          ],
        },
        {
          name: 'etc',
          type: 'directory',
          permissions: { owner: 'root', group: 'root', mode: 'drwxr-xr-x' },
          size: 0,
          modifiedAt: Date.now(),
          children: [
            {
              name: 'passwd',
              type: 'file',
              permissions: { owner: 'root', group: 'root', mode: '-rw-r--r--' },
              content: 'root:x:0:0:root:/root:/bin/bash\nadmin:x:1000:1000::/home/admin:/bin/bash',
              size: 60,
              modifiedAt: Date.now(),
            },
          ],
        },
      ],
    },
    users: [
      {
        username: 'root',
        uid: 0,
        gid: 0,
        homeDirectory: '/root',
        shell: '/bin/bash',
        password: 'toor',
        isSudo: true,
        groups: ['root'],
        environment: { PATH: '/usr/local/bin:/usr/bin:/bin' },
      },
      {
        username: 'admin',
        uid: 1000,
        gid: 1000,
        homeDirectory: '/home/admin',
        shell: '/bin/bash',
        password: 'password123',
        isSudo: false,
        groups: ['admin', 'sudo'],
        environment: {},
      },
    ],
    databases: [],
    vulnerabilities: [
      {
        id: 'vuln-sqli' as any,
        name: 'SQL Injection',
        description: 'Login form vulnerable to SQL injection',
        severity: 'high',
        category: 'injection',
        location: 'POST /login',
        parameters: ['username', 'password'],
        prerequisites: ['port:80', 'service:apache'],
        exploitAction: 'Bypass authentication via SQL injection',
        flagId: 'flag-user' as any,
      },
    ],
    flags: [
      {
        id: 'flag-user' as any,
        name: 'user.txt',
        value: 'CYBER{test_flag_value_123}',
        type: 'user',
        points: 200,
        location: '/home/admin/user.txt',
        isCaptured: false,
      },
    ],
    objectives: [
      {
        id: 'obj-1',
        type: 'capture-flag',
        description: 'Capture user.txt flag',
        target: 'flag-user',
        isCompleted: false,
        points: 200,
      },
    ],
    firewallRules: [],
    dns: [],
    environment: { LANG: 'en_US.UTF-8' },
    installedApps: ['nmap', 'curl', 'vim', 'nano'],
  };
}

describe('SimulationEngine', () => {
  let engine: SimulationEngine;

  beforeEach(() => {
    engine = new SimulationEngine();
    engine.registerMachine(createTestMachineDef());
  });

  it('should register machine definitions', () => {
    const machines = engine.listMachines();
    assert.equal(machines.length, 1);
    assert.equal(machines[0].name, 'Test Target');
  });

  it('should create sessions', () => {
    const session = engine.createSession('test-machine-1' as any, 'user-1' as any);
    assert.ok(session.getId().startsWith('session-'));
    assert.equal(session.getUserId(), 'user-1');
  });

  it('should provide isolated machine copies per session', () => {
    const session1 = engine.createSession('test-machine-1' as any, 'user-1' as any);
    const session2 = engine.createSession('test-machine-1' as any, 'user-2' as any);

    // Modify session1's filesystem
    session1.getMachine().fs.writeFile('/home/admin/test.txt', 'session1 data');

    // session2 should not see the change
    assert.equal(session2.getMachine().fs.exists('/home/admin/test.txt'), false);
  });

  it('should execute built-in commands', async () => {
    const session = engine.createSession('test-machine-1' as any, 'user-1' as any);

    const result = await session.executeCommand('whoami');
    assert.equal(result.success, true);
    assert.equal(result.output, 'root'); // Default user
  });

  it('should execute ls command', async () => {
    const session = engine.createSession('test-machine-1' as any, 'user-1' as any);

    const result = await session.executeCommand('ls /');
    assert.equal(result.success, true);
    assert.ok(result.output.includes('home'));
    assert.ok(result.output.includes('etc'));
  });

  it('should execute cat command', async () => {
    const session = engine.createSession('test-machine-1' as any, 'user-1' as any);

    const result = await session.executeCommand('cat /etc/passwd');
    assert.equal(result.success, true);
    assert.ok(result.output.includes('root:x:0:0'));
  });

  it('should execute pwd command', async () => {
    const session = engine.createSession('test-machine-1' as any, 'user-1' as any);

    const result = await session.executeCommand('pwd');
    assert.equal(result.success, true);
    assert.equal(result.output, '/home');
  });

  it('should execute hostname command', async () => {
    const session = engine.createSession('test-machine-1' as any, 'user-1' as any);

    const result = await session.executeCommand('hostname');
    assert.equal(result.success, true);
    assert.equal(result.output, 'target');
  });

  it('should handle unknown commands', async () => {
    const session = engine.createSession('test-machine-1' as any, 'user-1' as any);

    const result = await session.executeCommand('nonexistent');
    assert.equal(result.success, false);
    assert.ok(result.output.includes('command not found'));
  });

  it('should track command history', async () => {
    const session = engine.createSession('test-machine-1' as any, 'user-1' as any);

    await session.executeCommand('whoami');
    await session.executeCommand('pwd');
    await session.executeCommand('ls');

    assert.equal(session.getCommandHistory().length, 3);
  });

  it('should get engine stats', () => {
    const stats = engine.getStats();
    assert.equal(stats.registeredMachines, 1);
    assert.equal(stats.activeSessions, 0);
  });

  it('should destroy sessions', () => {
    const session = engine.createSession('test-machine-1' as any, 'user-1' as any);
    const sessionId = session.getId();

    engine.destroySession(sessionId, 'completed');
    assert.equal(engine.getSession(sessionId), undefined);
  });

  it('should capture flags', async () => {
    const session = engine.createSession('test-machine-1' as any, 'user-1' as any);

    // Read the flag file
    const result = await session.executeCommand('cat /home/admin/user.txt');
    assert.equal(result.success, true);
    assert.equal(result.output.trim(), 'CYBER{test_flag_value_123}');
  });
});

describe('Machine', () => {
  it('should track captured flags', () => {
    const machine = new Machine(createTestMachineDef());

    assert.equal(machine.getCapturedFlags().length, 0);

    const flag = machine.captureFlag('flag-user' as any);
    assert.ok(flag);
    assert.equal(flag.isCaptured, true);
    assert.equal(machine.getCapturedFlags().length, 1);
  });

  it('should not capture same flag twice', () => {
    const machine = new Machine(createTestMachineDef());

    machine.captureFlag('flag-user' as any);
    const second = machine.captureFlag('flag-user' as any);
    assert.equal(second, null);
    assert.equal(machine.getCapturedFlags().length, 1);
  });

  it('should check completion', () => {
    const machine = new Machine(createTestMachineDef());

    assert.equal(machine.isComplete(), false);

    machine.completeObjective('obj-1');
    assert.equal(machine.isComplete(), true);
  });

  it('should clone independently', () => {
    const machine = new Machine(createTestMachineDef());
    const clone = machine.clone();

    machine.captureFlag('flag-user' as any);

    assert.equal(machine.getCapturedFlags().length, 1);
    assert.equal(clone.getCapturedFlags().length, 0);
  });
});

describe('VirtualDatabase', () => {
  it('should execute SELECT queries', () => {
    const { VirtualDatabase } = require('../src/virtual/VirtualDatabase.js');
    const db = new VirtualDatabase([
      {
        engine: 'mysql',
        port: 3306,
        name: 'testdb',
        username: 'root',
        tables: [
          {
            name: 'users',
            columns: ['id', 'username', 'password'],
            rows: [
              [1, 'admin', 'secret123'],
              [2, 'user', 'pass456'],
            ],
          },
        ],
      },
    ]);

    const result = db.executeQuery('testdb', "SELECT * FROM users");
    assert.equal(result.success, true);
    assert.equal(result.rows.length, 2);
    assert.equal(result.columns.length, 3);
  });

  it('should handle SHOW TABLES', () => {
    const { VirtualDatabase } = require('../src/virtual/VirtualDatabase.js');
    const db = new VirtualDatabase([
      {
        engine: 'mysql',
        port: 3306,
        name: 'testdb',
        tables: [
          { name: 'users', columns: ['id'], rows: [] },
          { name: 'posts', columns: ['id'], rows: [] },
        ],
      },
    ]);

    const result = db.executeQuery('testdb', 'SHOW TABLES');
    assert.equal(result.success, true);
    assert.equal(result.rows.length, 2);
  });

  it('should return error for unknown database', () => {
    const { VirtualDatabase } = require('../src/virtual/VirtualDatabase.js');
    const db = new VirtualDatabase([]);

    const result = db.executeQuery('nonexistent', 'SELECT * FROM users');
    assert.equal(result.success, false);
    assert.ok(result.error?.includes('Unknown database'));
  });
});
