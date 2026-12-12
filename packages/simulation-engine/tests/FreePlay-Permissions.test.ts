import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { SimulationEngine } from '../src/engine/SimulationEngine.js';
import { createDemoMachine } from '../src/demo/DemoMachine.js';

async function demoSession(envId: string) {
  const engine = new SimulationEngine();
  const def = createDemoMachine(envId);
  engine.registerMachine(def);
  const session = engine.createFreePlaySession(def.id, 'web-user');
  return { engine, session, def };
}

describe('Write/execute permission enforcement', () => {
  it('non-root student cannot create files in root-owned directories', async () => {
    const { session } = await demoSession('ubuntu');
    assert.equal((await session.executeCommand('touch /root/probe.txt')).success, false);
    assert.equal((await session.executeCommand('mkdir /root/probe')).success, false);
    assert.equal((await session.executeCommand('echo x > /root/x.txt')).success, false);
    assert.equal((await session.executeCommand('mkdir /etc/evil')).success, false);
  });

  it('non-root student cannot modify or remove root-owned files', async () => {
    const { session } = await demoSession('ubuntu');
    await session.executeCommand('sudo touch /etc/locked.txt');
    const touch = await session.executeCommand('touch /etc/locked.txt');
    assert.equal(touch.success, false);
    const echo = await session.executeCommand('echo x >> /etc/locked.txt');
    assert.equal(echo.success, false);
    const rm = await session.executeCommand('rm /etc/locked.txt');
    assert.equal(rm.success, false);
    const cp = await session.executeCommand('cp /home/student/notes.txt /etc/evil.txt');
    assert.equal(cp.success, false);
    const mv = await session.executeCommand('mv /home/student/notes.txt /etc/moved.txt');
    assert.equal(mv.success, false);
  });

  it('student can create, rewrite and remove files in their own home', async () => {
    const { session } = await demoSession('ubuntu');
    assert.equal((await session.executeCommand('touch /home/student/a.txt')).success, true);
    assert.equal((await session.executeCommand('echo one >> /home/student/a.txt')).success, true);
    assert.equal((await session.executeCommand('echo two >> /home/student/a.txt')).success, true);
    const machine = session.getMachine();
    assert.equal(machine.fs.readFile('/home/student/a.txt').includes('two'), true);
    assert.equal((await session.executeCommand('mkdir /home/student/dir1')).success, true);
    assert.equal((await session.executeCommand('cp /home/student/a.txt /home/student/b.txt')).success, true);
    assert.equal((await session.executeCommand('mv /home/student/b.txt /home/student/c.txt')).success, true);
    assert.equal(machine.fs.exists('/home/student/c.txt'), true);
    assert.equal((await session.executeCommand('rm /home/student/c.txt')).success, true);
    assert.equal(machine.fs.exists('/home/student/c.txt'), false);
    // new files belong to the acting user, so they can be rewritten
    const created = machine.fs.getNode('/home/student/a.txt') as any;
    assert.equal(created.permissions.owner, 'student');
  });

  it('sudo (root) bypasses write enforcement', async () => {
    const { session } = await demoSession('ubuntu');
    const r = await session.executeCommand('sudo touch /root/root-probe.txt');
    assert.equal(r.success, true);
    assert.equal(session.getMachine().fs.exists('/root/root-probe.txt'), true);
  });

  it('chmod requires ownership and chown requires root', async () => {
    const { session } = await demoSession('ubuntu');
    await session.executeCommand('sudo touch /etc/locked.txt');
    await session.executeCommand('touch /home/student/own.txt');
    assert.equal((await session.executeCommand('chmod 600 /home/student/own.txt')).success, true);
    const chmodOther = await session.executeCommand('chmod 644 /etc/locked.txt');
    assert.equal(chmodOther.success, false);
    const chown = await session.executeCommand('chown root /home/student/own.txt');
    assert.equal(chown.success, false);
  });

  it('files need the execute bit to run as a program', async () => {
    const { session } = await demoSession('ubuntu');
    await session.executeCommand('echo "#!/bin/sh\necho hi" > /home/student/run.sh');
    await session.executeCommand('cd /home/student');
    const runPlain = await session.executeCommand('./run.sh');
    assert.equal(runPlain.success, false);
    assert.equal(runPlain.exitCode, 127);
    await session.executeCommand('chmod 755 /home/student/run.sh');
    const run = await session.executeCommand('./run.sh');
    assert.equal(run.success, true);
    assert.match(run.output, /hi/);
  });

  it('a binary the current user cannot execute is denied with 126', async () => {
    const engine = new SimulationEngine();
    const def = createDemoMachine('ubuntu');
    const root = def.filesystem as any;
    const usr = root.children.find((c: any) => c.name === 'usr');
    const bin = usr.children.find((c: any) => c.name === 'bin');
    bin.children.push({
      name: 'restricted_tool',
      type: 'file',
      content: 'root-only tool\n',
      size: 16,
      permissions: { owner: 'root', group: 'root', mode: 'rwxr--r--' },
      modifiedAt: Date.now(),
    });
    engine.registerMachine(def);
    const session = engine.createFreePlaySession(def.id, 'web-user');
    const denied = await session.executeCommand('/usr/bin/restricted_tool');
    assert.equal(denied.success, false);
    assert.equal(denied.exitCode, 126);
    assert.match(denied.output, /Permission denied/);
    const asRoot = await session.executeCommand('sudo /usr/bin/restricted_tool');
    assert.equal(asRoot.success, true);
    assert.match(asRoot.output, /root-only tool/);
  });

  it('windows drive root and system dirs are not writable by the student', async () => {
    const { session } = await demoSession('windows');
    assert.equal((await session.executeCommand('touch C:\\root.txt')).success, false);
    assert.equal((await session.executeCommand('echo x > C:\\Windows\\new.txt')).success, false);
    assert.equal((await session.executeCommand('mkdir C:\\Temp\\evil')).success, false);
    assert.equal((await session.executeCommand('mkdir C:\\Users\\student\\NewFolder')).success, true);
    assert.equal(session.getMachine().fs.exists('/C:/Users/student/NewFolder'), true);
  });
});
