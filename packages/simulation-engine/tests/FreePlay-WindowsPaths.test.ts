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

describe('Windows path translation', () => {
  it('starts in the Windows home directory with a C:\\ style path', async () => {
    const { session } = await demoSession('windows');
    const pwd = await session.executeCommand('pwd');
    assert.equal(pwd.output, 'C:\\Users\\student');
  });

  it('cd accepts C:\\ drive-letter paths and pwd renders them natively', async () => {
    const { session } = await demoSession('windows');
    let r = await session.executeCommand('cd C:\\Users\\Public');
    assert.equal(r.success, true);
    assert.equal((await session.executeCommand('pwd')).output, 'C:\\Users\\Public');
    r = await session.executeCommand('cd "C:\\Program Files"');
    assert.equal(r.success, true);
    assert.equal((await session.executeCommand('pwd')).output, 'C:\\Program Files');
    r = await session.executeCommand('cd C:\\');
    assert.equal(r.success, true);
    assert.equal((await session.executeCommand('pwd')).output, 'C:\\');
    r = await session.executeCommand('cd C:\\Users');
    assert.equal(r.success, true);
    assert.equal((await session.executeCommand('pwd')).output, 'C:\\Users');
  });

  it('cd supports forward-slash windows paths and relative navigation', async () => {
    const { session } = await demoSession('windows');
    await session.executeCommand('cd C:/Users/Public');
    assert.equal((await session.executeCommand('pwd')).output, 'C:\\Users\\Public');
    await session.executeCommand('cd ..');
    assert.equal((await session.executeCommand('pwd')).output, 'C:\\Users');
    await session.executeCommand('cd ~');
    assert.equal((await session.executeCommand('pwd')).output, 'C:\\Users\\student');
  });

  it('dir prints a native windows directory header', async () => {
    const { session } = await demoSession('windows');
    const r = await session.executeCommand('dir C:\\Users\\student');
    assert.equal(r.success, true);
    assert.match(r.output, /Directory of C:\\Users\\student/);
    assert.match(r.output, /Desktop/);
    const root = await session.executeCommand('dir C:\\');
    assert.match(root.output, /Directory of C:\\/);
    assert.match(root.output, /Users/);
  });

  it('type reads a file given a windows path', async () => {
    const { session } = await demoSession('windows');
    const r = await session.executeCommand('type C:\\Users\\student\\Downloads');
    assert.equal(r.success, true);
    assert.match(r.output, /Hello from the simulated machine/);
  });

  it('linux-style commands still accept windows paths via path translation', async () => {
    const { session } = await demoSession('windows');
    const cat = await session.executeCommand('cat C:\\Users\\student\\Downloads');
    assert.equal(cat.success, true);
    assert.match(cat.output, /Hello from the simulated machine/);
    const ls = await session.executeCommand('ls C:\\Users\\student');
    assert.equal(ls.success, true);
    assert.match(ls.output, /Desktop|Downloads|Pictures/);
  });

  it('ipconfig reports windows-style network info', async () => {
    const { session, def } = await demoSession('windows');
    const r = await session.executeCommand('ipconfig');
    assert.equal(r.success, true);
    assert.match(r.output, /Windows IP Configuration/);
    assert.match(r.output, /IPv4 Address/);
    assert.ok(r.output.includes(def.interfaces[0].ip));
  });

  it('does not change posix machines', async () => {
    const { session } = await demoSession('ubuntu');
    assert.equal((await session.executeCommand('pwd')).output, '/home');
    await session.executeCommand('cd /home/student');
    assert.equal((await session.executeCommand('pwd')).output, '/home/student');
  });
});
