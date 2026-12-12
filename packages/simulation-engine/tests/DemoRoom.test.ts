import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { SimulationEngine } from '../src/engine/SimulationEngine.js';
import { RoomEngine } from '../src/room-engine/RoomEngine.js';
import { NmapTool } from '../src/tools/builtin/nmap/NmapTool.js';
import { CurlTool } from '../src/tools/builtin/curl/CurlTool.js';

const demoDir = join(import.meta.dirname, '../../../rooms/web/demo-first-hack/room.json');

function loadDemoDef() {
  return JSON.parse(readFileSync(demoDir, 'utf-8'));
}

async function setupRoom() {
  const def = loadDemoDef();
  const engine = new SimulationEngine();
  const roomEngine = new RoomEngine(engine);
  await engine.registerPlugin(new NmapTool());
  await engine.registerPlugin(new CurlTool());
  roomEngine.loadRoom(def);
  const room = roomEngine.startRoom(def.id, 'demo-user');
  return { engine, roomEngine, room, def };
}

describe('Demo Room (demo-first-hack)', () => {
  it('loads with the expected structure', () => {
    const def = loadDemoDef();
    assert.equal(def.id, 'room-demo-first-hack');
    assert.equal(def.machine.id, 'machine-demo-target');
    assert.equal(def.machine.interfaces[0].ip, '10.10.20.10');
    assert.equal(def.machine.flags.length, 1);
    assert.equal(def.machine.flags[0].value, 'CYBER{d3m0_f1rst_h4ck_0k}');
    assert.equal(def.machine.databases[0].name, 'demoapp');
    assert.equal(def.webApp.pages[1].type, 'sqli-login');
    assert.equal(def.tasks.length, 4);
  });

  it('supports the full journey: recon -> web -> sqli -> flag -> 150 pts', async () => {
    const { roomEngine, room } = await setupRoom();
    const session = room.session;

    const nmap = await session.executeCommand('nmap -sV 10.10.20.10');
    assert.equal(nmap.success, true);
    let completed = roomEngine.checkTaskCompletion(session.getId(), 'nmap -sV 10.10.20.10');
    assert.ok(completed.some(t => t.id === 'task-1'), 'task-1 should complete');

    const curl = await session.executeCommand('curl http://10.10.20.10/');
    assert.equal(curl.success, true);
    assert.match(curl.output, /Welcome to Demo App/);
    completed = roomEngine.checkTaskCompletion(session.getId(), 'curl http://10.10.20.10/');
    assert.ok(completed.some(t => t.id === 'task-2'), 'task-2 should complete');

    const post = await session.executeCommand(
      `curl -X POST -d "username=' OR 1=1 --&password=x" http://10.10.20.10/login`
    );
    assert.equal(post.success, true);
    assert.match(post.output, /Welcome, Admin/);
    assert.match(post.output, /CYBER\{d3m0_f1rst_h4ck_0k\}/);

    const captured = session.getMachine().getCapturedFlags();
    assert.ok(captured.length === 1, 'flag should be auto-captured from command output');
    assert.equal(captured[0].value, 'CYBER{d3m0_f1rst_h4ck_0k}');

    completed = roomEngine.checkTaskCompletion(session.getId(), post.output);
    const ids = completed.map(t => t.id);
    assert.ok(ids.includes('task-3'), 'task-3 should complete after flag capture');
    assert.ok(ids.includes('task-4'), 'task-4 should complete after flag capture');

    const active = roomEngine.getActiveRoom(session.getId());
    assert.equal(active!.completedTasks.length, 4);
    assert.equal(active!.totalScore, 150);
  });
});
