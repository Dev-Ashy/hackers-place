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

describe('su / sudo', () => {
  it('su requires the target password for non-root callers', async () => {
    const { session } = await demoSession('ubuntu');
    const r = await session.executeCommand('su root');
    assert.equal(r.success, false);
    assert.match(r.output, /Authentication failure/);
  });

  it('su switches user and drops into their home directory', async () => {
    const { session } = await demoSession('ubuntu');
    assert.equal((await session.executeCommand('su root root')).success, true);
    assert.equal((await session.executeCommand('whoami')).output, 'root');
    assert.equal((await session.executeCommand('pwd')).output, '/root');
    await session.executeCommand('cd ~');
    assert.equal((await session.executeCommand('pwd')).output, '/root');
  });

  it('su to a second user reflects their identity and cwd', async () => {
    const { session } = await demoSession('ubuntu');
    assert.equal((await session.executeCommand('su analyst analyst')).success, true);
    assert.equal((await session.executeCommand('whoami')).output, 'analyst');
    assert.equal((await session.executeCommand('pwd')).output, '/home/analyst');
    const denied = await session.executeCommand('sudo whoami');
    assert.equal(denied.success, false);
    assert.match(denied.output, /sudoers/);
  });

  it('root can su to any user without a password', async () => {
    const { session } = await demoSession('ubuntu');
    await session.executeCommand('su root root');
    assert.equal((await session.executeCommand('su student')).success, true);
    assert.equal((await session.executeCommand('whoami')).output, 'student');
  });

  it('sudo runs as root and restores the original user', async () => {
    const { session } = await demoSession('ubuntu');
    const r = await session.executeCommand('sudo whoami');
    assert.equal(r.success, true);
    assert.match(r.output, /root/);
    assert.equal((await session.executeCommand('whoami')).output, 'student');
  });

  it('sudo -u runs a command as another user', async () => {
    const { session } = await demoSession('ubuntu');
    const r = await session.executeCommand('sudo -u analyst whoami');
    assert.equal(r.success, true);
    assert.match(r.output, /analyst# whoami/);
    assert.match(r.output, /analyst/);
  });

  it('non-sudo users cannot use sudo', async () => {
    const { session } = await demoSession('ubuntu');
    await session.executeCommand('su analyst analyst');
    assert.equal((await session.executeCommand('sudo whoami')).success, false);
  });

  it('windows machines keep native path behaviour through su', async () => {
    const { session } = await demoSession('windows');
    const denied = await session.executeCommand('su analyst');
    assert.equal(denied.success, false);
    assert.match(denied.output, /Authentication failure/);
    assert.equal((await session.executeCommand('su student student')).success, true);
    assert.equal((await session.executeCommand('pwd')).output, 'C:\\Users\\student');
  });
});
