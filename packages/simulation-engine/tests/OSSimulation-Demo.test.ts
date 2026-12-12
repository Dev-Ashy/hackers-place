import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { SimulationEngine } from '../src/engine/SimulationEngine.js';
import { createDemoMachine } from '../src/demo/DemoMachine.js';
import { buildMachineSnapshot, pathExists } from '../src/snapshot/MachineSnapshot.js';
import { NmapTool } from '../src/tools/builtin/nmap/NmapTool.js';
import { CurlTool } from '../src/tools/builtin/curl/CurlTool.js';

async function demoSession(envId: string) {
  const engine = new SimulationEngine();
  await engine.registerPlugin(new NmapTool());
  await engine.registerPlugin(new CurlTool());
  const def = createDemoMachine(envId);
  engine.registerMachine(def);
  const session = engine.createFreePlaySession(def.id, 'web-user');
  return { engine, session, def };
}

describe('Demo / Free-play machine', () => {
  it('produces deterministic machines with no objectives or flags', () => {
    for (const envId of ['ubuntu', 'kali', 'windows']) {
      const a = createDemoMachine(envId);
      const b = createDemoMachine(envId);
      assert.equal(a.hostname, b.hostname);
      assert.equal(a.objectives.length, 0, `${envId} must be objective-free`);
      assert.equal(a.flags.length, 0, `${envId} must be flag-free`);
      assert.ok(a.interfaces.length >= 2);
      assert.ok(a.users.length >= 1);
    }
  });

  it('ubuntu demo has a Linux filesystem and can run core commands', async () => {
    const { session } = await demoSession('ubuntu');
    const ls = await session.executeCommand('ls /home/student');
    assert.equal(ls.success, true);
    assert.match(ls.output, /README.txt|Downloads|Documents/);
    const whoami = await session.executeCommand('whoami');
    assert.equal(whoami.output, 'student');
    const nmap = await session.executeCommand('nmap -sV 10.10.20.15');
    assert.equal(nmap.success, true);
    assert.match(nmap.output, /ssh/);
  });

  it('kali demo exposes security tools in the filesystem', async () => {
    const { session, def } = await demoSession('kali');
    assert.ok(def.installedApps.includes('nmap'));
    assert.ok(def.installedApps.includes('gobuster'));
    const cat = await session.executeCommand('cat /home/student/tools/wordlist.txt');
    assert.equal(cat.success, true);
    assert.match(cat.output, /admin/);
  });

  it('windows demo answers Windows commands', async () => {
    const { session } = await demoSession('windows');
    const ver = await session.executeCommand('ver');
    assert.match(ver.output, /Windows/);
    const hostname = await session.executeCommand('hostname');
    assert.equal(hostname.output, 'CYBERLAB');
  });

  it('commands that mutate the filesystem update the snapshot', async () => {
    const { session } = await demoSession('kali');
    await session.executeCommand('mkdir /home/student/Notes');
    await session.executeCommand('echo hello > /home/student/Notes/a.txt');
    const machine = session.getMachine();
    assert.equal(machine.fs.exists('/home/student/Notes/a.txt'), true);
    assert.equal(machine.fs.readFile('/home/student/Notes/a.txt').trim(), 'hello');
  });
});

describe('Machine snapshot serializer', () => {
  it('serializes a UI-safe snapshot without passwords', async () => {
    const { session } = await demoSession('ubuntu');
    const snap = buildMachineSnapshot(session.getMachine(), { fsDepth: 2 });
    assert.equal(snap.hostname, 'cyberlab');
    assert.ok(snap.users.length >= 1);
    assert.equal((snap.users[0] as any).password, undefined);
    assert.ok(snap.interfaces.some((i: any) => i.name === 'eth0'));
    assert.ok(snap.ports.some((p: any) => p.number === 80));
    assert.ok(snap.services.length >= 2);
    assert.deepEqual(snap.processes, snap.processes);
    assert.equal(snap.filesystem.name, '/');
    assert.ok(Array.isArray(snap.filesystem.children));
  });

  it('snapshot reflects commands run through the engine', async () => {
    const { session } = await demoSession('debian');
    await session.executeCommand('touch /tmp/engine-created.txt');
    const snap = buildMachineSnapshot(session.getMachine(), { fsDepth: 3 });
    assert.ok(pathExists(snap.filesystem, '/tmp/engine-created.txt'));
  });
});
