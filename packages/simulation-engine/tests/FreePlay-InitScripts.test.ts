import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { SimulationEngine } from '../src/engine/SimulationEngine.js';
import { createDemoMachine, DEMO_ENV_IDS } from '../src/demo/DemoMachine.js';

async function demoSession(envId: string) {
  const engine = new SimulationEngine();
  const def = createDemoMachine(envId);
  engine.registerMachine(def);
  const session = engine.createFreePlaySession(def.id, 'web-user');
  return { engine, session, def };
}

describe('Environment init scripts', () => {
  it('every demo environment defines an init script', () => {
    assert.equal(DEMO_ENV_IDS.length, 6);
    for (const envId of DEMO_ENV_IDS) {
      const def = createDemoMachine(envId);
      assert.ok(Array.isArray(def.initScript) && def.initScript.length > 0, `${envId} needs an initScript`);
    }
  });

  it('init scripts are deterministic across machine instances', () => {
    for (const envId of DEMO_ENV_IDS) {
      const a = createDemoMachine(envId);
      const b = createDemoMachine(envId);
      assert.deepEqual(a.initScript, b.initScript, `${envId} initScript must be deterministic`);
    }
  });

  it('linux demos boot a per-environment /etc/motd', async () => {
    for (const envId of ['ubuntu', 'kali', 'parrot', 'debian', 'arch']) {
      const { session } = await demoSession(envId);
      await session.executeCommand('pwd');
      const r = await session.executeCommand('cat /etc/motd');
      assert.equal(r.success, true, envId);
      assert.match(r.output, new RegExp(envId.toUpperCase()), envId);
    }
  });

  it('windows demo writes its boot marker into the profile', async () => {
    const { session } = await demoSession('windows');
    await session.executeCommand('pwd');
    const r = await session.executeCommand('type C:\\Users\\student\\boot.env');
    assert.equal(r.success, true);
    assert.match(r.output, /WIN10 free-play workstation/);
  });

  it('boot scripts are not recorded in the command history', async () => {
    const { session } = await demoSession('ubuntu');
    await session.executeCommand('pwd');
    const history = session.getCommandHistory();
    assert.deepEqual(history, ['pwd']);
  });

  it('init-built files exist before the first interactive command runs', async () => {
    const { session } = await demoSession('kali');
    const r = await session.executeCommand('ls /etc/motd');
    assert.equal(r.success, true);
    assert.match(r.output, /motd/);
  });
});