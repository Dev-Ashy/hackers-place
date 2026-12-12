// ============================================================================
// SDK ROOM PIPELINE TEST
// Exercises the full SDK room lifecycle: generateRoom -> RoomLoader.loadRoom
// -> validate -> toRoomDefinition -> RoomEngine.startRoom -> webApp template
// expansion -> command execution -> flag auto-capture -> task completion.
// ============================================================================

import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { SimulationEngine } from '../src/engine/SimulationEngine.js';
import { RoomEngine } from '../src/room-engine/RoomEngine.js';
import { RoomLoader, generateRoom, type RoomTemplate } from '../src/room-sdk/index.js';
import { NmapTool } from '../src/tools/builtin/nmap/NmapTool.js';
import { CurlTool } from '../src/tools/builtin/curl/CurlTool.js';

const FLAG = 'CYBER{sdk_pipeline_ok}';
const TARGET_IP = '10.20.30.40';
let roomsDir: string;

function buildTemplate(): RoomTemplate {
  return {
    metadata: {
      id: 'room-sdk-pipeline', name: 'SDK Pipeline', slug: 'sdk-pipeline',
      description: 'End to end SDK room pipeline', difficulty: 'easy', category: 'web',
      tags: ['test'], estimatedMinutes: 30, points: 100, author: 'test',
      version: '1.0.0', requiredSkills: [], learningOutcomes: ['Learn the pipeline'],
    },
    machine: {
      id: 'machine-sdk-pipeline', name: 'SDK Target', hostname: 'sdk-target', os: 'linux',
      interfaces: [{ name: 'eth0', ip: TARGET_IP, netmask: '255.255.255.0' }],
      ports: [
        { number: 22, protocol: 'tcp', state: 'open', service: 'ssh', version: 'OpenSSH 8.2', banner: 'SSH-2.0-OpenSSH_8.2p1' },
        { number: 80, protocol: 'tcp', state: 'open', service: 'http', version: 'Apache/2.4.41', banner: 'Apache/2.4.41 (Ubuntu)' },
      ],
      services: [],
      users: [
        { username: 'admin', uid: 1000, gid: 1000, homeDirectory: '/home/admin', shell: '/bin/bash', password: 'admin', isSudo: true, groups: ['admin', 'sudo'], environment: {} },
      ],
      filesystem: {
        type: 'directory', name: '/', children: [
          { type: 'directory', name: 'home', children: [
            { type: 'directory', name: 'admin', children: [
              { type: 'file', name: 'user.txt', content: FLAG, size: FLAG.length, modifiedAt: 1, permissions: { owner: 'admin', group: 'admin', mode: '644' } },
            ] },
          ] },
        ],
      },
      databases: [
        {
          engine: 'mysql', port: 3306, name: 'webapp', username: 'root', password: 'root',
          tables: [
            { name: 'users', columns: ['id', 'username', 'password', 'email', 'role'], rows: [
              [1, 'admin', 'SuperSecret', 'admin@sdk.local', 'admin'],
              [2, 'guest', 'guest', 'guest@sdk.local', 'user'],
            ] },
          ],
        },
      ],
      firewallRules: [], dns: [], environment: { PATH: '/usr/bin:/bin' }, installedApps: ['nmap', 'curl'],
    },
    objectives: [
      { id: 'obj-1', title: 'Recon', description: 'Scan the target', type: 'command-executed', target: 'nmap.*10\\.20\\.30\\.40', points: 25, order: 1 },
      { id: 'obj-2', title: 'Login bypass', description: 'Bypass login with SQLi', type: 'command-executed', target: 'curl.*OR 1=1.*login', points: 25, order: 2 },
      { id: 'obj-3', title: 'Flag', description: 'Capture the flag', type: 'flag-captured', target: 'flag-1', points: 50, order: 3 },
    ],
    vulnerabilities: [
      { id: 'vuln-sqli-1', name: 'SQL Injection in login', description: 'The login form interpolates input into SQL.', severity: 'high', category: 'injection', location: 'POST /login', parameters: ['username', 'password'], prerequisites: ['port:80'], exploitAction: 'Bypass auth', flagId: 'flag-1' },
    ],
    flags: [
      { id: 'flag-1', name: 'User Flag', value: FLAG, type: 'user', points: 25, location: '/home/admin/user.txt' },
    ],
    hints: [
      { objectiveId: 'obj-1', hints: ['nmap -sV 10.20.30.40'], cost: 5 },
      { objectiveId: 'obj-2', hints: ["curl -X POST -d \"username=' OR 1=1 --\" http://10.20.30.40/login"], cost: 5 },
      { objectiveId: 'obj-3', hints: ['cat /home/admin/user.txt'], cost: 5 },
    ],
    tools: { allowed: ['nmap', 'curl', 'cat'] },
    lesson: '# SDK Pipeline\n\n## What Is It\n\nTest.\n',
  };
}

describe('SDK Room Pipeline', () => {
  before(() => {
    roomsDir = join(tmpdir(), `sdk-pipeline-${Date.now()}`);
    mkdirSync(roomsDir, { recursive: true });
    const template = buildTemplate();
    template.webApp = {
      hostname: TARGET_IP,
      port: 80,
      template: 'vuln-sqli-login',
      templateConfig: { appName: 'SDK Portal', flag: FLAG, database: 'webapp' },
    };
    generateRoom(roomsDir, template);
  });

  after(() => {
    rmSync(roomsDir, { recursive: true, force: true });
  });

  it('loads and validates a generated SDK room', () => {
    const loader = new RoomLoader(roomsDir);
    const bundle = loader.loadRoom('sdk-pipeline');
    const validation = loader.validate(bundle);
    assert.equal(validation.valid, true, JSON.stringify(validation.errors));
    assert.equal(bundle.metadata.slug, 'sdk-pipeline');
    assert.equal(bundle.objectives.length, 3);
    assert.equal(bundle.flags.length, 1);
    assert.equal(bundle.hints.length, 3);
    assert.equal(bundle.machine.filesystem.type, 'directory');
    assert.equal(bundle.machine.databases.length, 1);
    assert.equal(bundle.webApp!.template, 'vuln-sqli-login');
  });

  it('converts the bundle into a RoomDefinition with tasks and webApp template', () => {
    const loader = new RoomLoader(roomsDir);
    const bundle = loader.loadRoom('sdk-pipeline');
    const def = loader.toRoomDefinition(bundle);
    assert.equal(def.tasks.length, 3);
    assert.equal(def.webApp!.template, 'vuln-sqli-login');
    assert.equal(def.webApp!.pages.length, 0, 'pages are expanded by the engine');
    assert.equal(def.machine.flags[0].isCaptured, false);
  });

  it('expands the webApp template and serves playable pages', async () => {
    const loader = new RoomLoader(roomsDir);
    const def = loader.toRoomDefinition(loader.loadRoom('sdk-pipeline'));
    const engine = new SimulationEngine();
    const roomEngine = new RoomEngine(engine);
    await engine.registerPlugin(new NmapTool());
    await engine.registerPlugin(new CurlTool());
    roomEngine.loadRoom(def);
    const room = roomEngine.startRoom(def.id, 'sdk-user');
    const session = room.session;
    const webApp = session.getMachine().getWebApp();
    assert.ok(webApp, 'web app should be set up');
    assert.ok(webApp.getPaths().length > 0, 'web app should have pages');

    const login = await session.executeCommand(`curl http://${TARGET_IP}/login`);
    assert.equal(login.success, true);
    assert.match(login.output, /Login/);
  });

  it('runs the full journey: nmap -> sqli -> flag, 3/3 tasks, 100 pts', async () => {
    const loader = new RoomLoader(roomsDir);
    const def = loader.toRoomDefinition(loader.loadRoom('sdk-pipeline'));
    const engine = new SimulationEngine();
    const roomEngine = new RoomEngine(engine);
    await engine.registerPlugin(new NmapTool());
    await engine.registerPlugin(new CurlTool());
    roomEngine.loadRoom(def);
    const room = roomEngine.startRoom(def.id, 'sdk-user');
    const session = room.session;
    const sid = session.getId();

    const nmap = await session.executeCommand(`nmap -sV ${TARGET_IP}`);
    assert.equal(nmap.success, true);
    let done = roomEngine.checkTaskCompletion(sid, `nmap -sV ${TARGET_IP}`);
    assert.ok(done.some(t => t.id === 'obj-1'), 'recon objective should complete');

    const post = await session.executeCommand(
      `curl -X POST -d "username=' OR 1=1 --&password=x" http://${TARGET_IP}/login`
    );
    assert.equal(post.success, true);
    assert.ok(post.output.includes(FLAG), 'flag should appear in the SQLi response');
    done = roomEngine.checkTaskCompletion(sid, `curl -X POST -d "username=' OR 1=1 --" http://${TARGET_IP}/login`);
    assert.ok(done.some(t => t.id === 'obj-2'), 'login bypass objective should complete');

    const cat = await session.executeCommand('cat /home/admin/user.txt');
    assert.equal(cat.success, true);
    assert.ok(cat.output.includes(FLAG));
    assert.ok(session.getMachine().getCapturedFlags().length === 1, 'flag should be auto-captured');
    done = roomEngine.checkTaskCompletion(sid, 'cat /home/admin/user.txt');

    const active = roomEngine.getActiveRoom(sid);
    assert.equal(active!.completedTasks.length, 3, 'all 3 tasks should complete');
    assert.equal(active!.totalScore, 100, 'full score of 100');
    assert.ok(active!.completedTasks.includes('obj-3'), 'flag objective should be complete');
  });

  it('rejects an unknown webApp template', () => {
    const loader = new RoomLoader(roomsDir);
    const def = loader.toRoomDefinition(loader.loadRoom('sdk-pipeline'));
    def.webApp!.template = 'does-not-exist';
    const engine = new SimulationEngine();
    const roomEngine = new RoomEngine(engine);
    roomEngine.loadRoom(def);
    assert.throws(() => roomEngine.startRoom(def.id, 'sdk-user'), /Unknown web app template/);
  });
});
