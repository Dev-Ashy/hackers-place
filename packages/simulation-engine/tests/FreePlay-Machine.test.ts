import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { SimulationEngine } from '../src/engine/SimulationEngine.js';
import { createDemoMachine, DEMO_ENV_IDS } from '../src/demo/DemoMachine.js';
import { buildMachineSnapshot } from '../src/snapshot/MachineSnapshot.js';

async function demoSession(envId: string) {
  const engine = new SimulationEngine();
  const def = createDemoMachine(envId);
  engine.registerMachine(def);
  const session = engine.createFreePlaySession(def.id, 'web-user');
  return { engine, session, def };
}

describe('Free Play machine — creation & selection', () => {
  it('exposes every desktop environment as a deterministic, objective-free machine', () => {
    assert.equal(DEMO_ENV_IDS.length, 6);
    for (const envId of DEMO_ENV_IDS) {
      const a = createDemoMachine(envId);
      const b = createDemoMachine(envId);
      assert.equal(a.hostname, b.hostname);
      assert.equal(a.objectives.length, 0, `${envId} must be objective-free`);
      assert.equal(a.flags.length, 0, `${envId} must be flag-free`);
      assert.equal(a.id, b.id, `${envId} machine id must be deterministic`);
    }
  });

  it('uses the canonical free-play hostname and user for every env', () => {
    for (const envId of DEMO_ENV_IDS) {
      const def = createDemoMachine(envId);
      if (def.os === 'linux') assert.equal(def.hostname, 'cyberlab');
      assert.ok(def.users.some((u: any) => u.username === 'student'));
      assert.ok(def.users.some((u: any) => u.username === 'analyst'));
    }
  });

  it('selecting a different env yields a distinct machine', () => {
    const ids = DEMO_ENV_IDS.map((e) => createDemoMachine(e).id);
    assert.equal(new Set(ids).size, ids.length);
  });
});

describe('Free Play machine — boot & session', () => {
  it('creates a live session with a bootable simulated machine', async () => {
    const { session, def } = await demoSession('ubuntu');
    assert.equal(session.getMachine().hostname, def.hostname);
    assert.ok(session.getId());
  });

  it('terminal commands work end-to-end', async () => {
    const { session } = await demoSession('ubuntu');
    assert.equal((await session.executeCommand('whoami')).output, 'student');
    assert.equal((await session.executeCommand('hostname')).output, 'cyberlab');
    const ls = await session.executeCommand('ls /home/student');
    assert.equal(ls.success, true);
    assert.match(ls.output, /README.txt|Documents|Downloads|Desktop/);
    const cat = await session.executeCommand('cat /etc/os-release');
    assert.match(cat.output, /Cyber Arena Linux/);
  });

  it('provides the new file-management commands (cp, mv, rm)', async () => {
    const { session } = await demoSession('ubuntu');
    const ok = await session.executeCommand('mkdir /home/student/stage');
    assert.equal(ok.success, true);
    await session.executeCommand('touch /home/student/stage/a.txt');
    await session.executeCommand('cp /home/student/stage/a.txt /home/student/stage/b.txt');
    await session.executeCommand('mv /home/student/stage/b.txt /home/student/stage/c.txt');
    let listed = await session.executeCommand('ls /home/student/stage');
    assert.equal(listed.output, 'a.txt\nc.txt');
    const rm = await session.executeCommand('rm -r /home/student/stage');
    assert.equal(rm.success, true);
    assert.equal(session.getMachine().fs.exists('/home/student/stage'), false);
  });

  it('records command history and renders a process table via top', async () => {
    const { session } = await demoSession('debian');
    await session.executeCommand('pwd');
    await session.executeCommand('whoami');
    const history = await session.executeCommand('history');
    assert.match(history.output, /pwd/);
    assert.match(history.output, /whoami/);
    const top = await session.executeCommand('top');
    assert.match(top.output, /top - simulated/);
    assert.match(top.output, /systemd/);
  });
});

describe('Free Play machine — single source of truth', () => {
  it('filesystem mutations are visible to both the shell and the tree', async () => {
    const { session } = await demoSession('kali');
    await session.executeCommand('mkdir /home/student/Probe');
    await session.executeCommand('echo h1 > /home/student/Probe/x.txt');
    const machine = session.getMachine();
    assert.equal(machine.fs.exists('/home/student/Probe/x.txt'), true);
    assert.equal(machine.fs.readFile('/home/student/Probe/x.txt').trim(), 'h1');
  });

  it('the snapshot reflects shell-driven mutations (Files stays in sync)', async () => {
    const { session } = await demoSession('ubuntu');
    await session.executeCommand('touch /home/student/from-terminal.txt');
    const snap = buildMachineSnapshot(session.getMachine(), { fsDepth: 3 });
    assert.equal(snap.currentUser, 'student');
    assert.equal(snap.hostname, 'cyberlab');
    assert.equal(snap.filesystem.children?.some((c: any) => c.name === 'home'), true);
  });
});

describe('Free Play machine — users & permissions', () => {
  it('exposes student, root and analyst accounts', async () => {
    const { session } = await demoSession('ubuntu');
    const users = session.getMachine().users.getAll();
    const names = users.map((u: any) => u.username);
    assert.ok(names.includes('student'));
    assert.ok(names.includes('root'));
    assert.ok(names.includes('analyst'));
  });

  it('enforces read permissions for the non-root user', async () => {
    const { session } = await demoSession('ubuntu');
    const denied = await session.executeCommand('ls /root');
    assert.equal(denied.success, false);
    assert.match(denied.output, /Permission denied/);
    // Student may still read their own home.
    const home = await session.executeCommand('ls /home/student');
    assert.equal(home.success, true);
  });
});

describe('Free Play machine — network, processes & services', () => {
  it('reports the simulated network stack', async () => {
    const { session } = await demoSession('ubuntu');
    const ip = await session.executeCommand('ip addr');
    assert.match(ip.output, /10\.10\.20\.15/);
    const ps = await session.executeCommand('ps');
    assert.match(ps.output, /bash/);
  });

  it('exposes ports and running services', async () => {
    const { session, def } = await demoSession('ubuntu');
    assert.ok(def.ports.some((p: any) => p.number === 80));
    const snap = buildMachineSnapshot(session.getMachine(), {});
    assert.ok(snap.runningServices.includes('ssh'));
  });
});

describe('Free Play machine — reset, persistence & isolation', () => {
  it('starting a fresh session yields a pristine machine (reset behaviour)', async () => {
    const { engine, def } = await demoSession('ubuntu');
    const first = engine.createFreePlaySession(def.id, 'web-user');
    await first.executeCommand('touch /home/student/transient.txt');
    assert.equal(first.getMachine().fs.exists('/home/student/transient.txt'), true);

    // Simulate a reset: a brand-new session on the same machine definition.
    const second = engine.createFreePlaySession(def.id, 'web-user');
    assert.equal(second.getMachine().fs.exists('/home/student/transient.txt'), false);
    assert.ok(second.getId() !== first.getId());
  });

  it('two concurrent sessions never share mutable state', async () => {
    const { engine, def } = await demoSession('kali');
    const a = engine.createFreePlaySession(def.id, 'web-user');
    const b = engine.createFreePlaySession(def.id, 'web-user');
    await a.executeCommand('touch /home/student/a-only.txt');
    assert.equal(a.getMachine().fs.exists('/home/student/a-only.txt'), true);
    assert.equal(b.getMachine().fs.exists('/home/student/a-only.txt'), false);
    await b.executeCommand('touch /home/student/b-only.txt');
    assert.equal(a.getMachine().fs.exists('/home/student/b-only.txt'), false);
  });
});
