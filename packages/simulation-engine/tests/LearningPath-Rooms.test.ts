import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { SimulationEngine } from '../src/engine/SimulationEngine.js';
import { RoomEngine } from '../src/room-engine/RoomEngine.js';
import { NmapTool } from '../src/tools/builtin/nmap/NmapTool.js';
import { CurlTool } from '../src/tools/builtin/curl/CurlTool.js';
import { LearningPathManager } from '../src/gamification/LearningPath.js';
import { RoomLoader } from '../src/room-sdk/index.js';
import type { RoomDefinition } from '../src/room-engine/RoomEngine.js';

const roomsDir = join(import.meta.dirname, '../../../rooms/web');

function getAllRoomDefs(): Array<{ id: string; slug: string; points: number }> {
  const loader = new RoomLoader(roomsDir);
  const dirs = readdirSync(roomsDir, { withFileTypes: true });
  const defs: Array<{ id: string; slug: string; points: number }> = [];
  for (const d of dirs.filter(d => d.isDirectory())) {
    if (loader.isSdkRoom(d.name)) {
      const def = loader.toRoomDefinition(loader.loadRoom(d.name));
      defs.push({ id: def.id, slug: def.slug, points: def.points, ...(def as any) });
    } else {
      const json = JSON.parse(readFileSync(join(roomsDir, d.name, 'room.json'), 'utf-8'));
      defs.push({ id: json.id, slug: json.slug, points: json.points, ...json });
    }
  }
  return defs;
}

describe('Learning Path - Web Security Fundamentals', () => {
  let learningPathManager: LearningPathManager;

  beforeEach(() => {
    learningPathManager = new LearningPathManager();
    learningPathManager.registerDefaultPaths();
  });

  it('should have the Web Security Fundamentals path registered', () => {
    const path = learningPathManager.getPath('web-security-fundamentals');
    assert.ok(path, 'Path should exist');
    assert.equal(path!.steps.length, 10);
  });

  it('should track initial progress as 0/10', () => {
    const prog = learningPathManager.getProgress('test-user', 'web-security-fundamentals', []);
    assert.equal(prog.currentStep, 0);
    assert.equal(prog.totalSteps, 10);
    assert.equal(prog.progress, 0);
    assert.equal(prog.complete, false);
    assert.equal(prog.nextStep!.roomId, 'room-http-fundamentals');
  });

  it('should progress through steps as rooms are completed', () => {
    const completed = ['room-http-fundamentals', 'room-linux-fundamentals', 'room-nmap-basics'];
    const prog = learningPathManager.getProgress('test-user', 'web-security-fundamentals', completed);
    assert.equal(prog.currentStep, 3);
    assert.equal(prog.nextStep!.roomId, 'room-dir-enumeration');
  });

  it('should mark path as complete after all 10 rooms', () => {
    const allRooms = [
      'room-http-fundamentals', 'room-linux-fundamentals', 'room-nmap-basics',
      'room-dir-enumeration', 'room-sqli-basics', 'room-xss-basics',
      'room-csrf-basics', 'room-file-upload-basics', 'room-auth-bypass',
      'room-final-capstone',
    ];
    const prog = learningPathManager.getProgress('test-user', 'web-security-fundamentals', allRooms);
    assert.equal(prog.complete, true);
    assert.equal(prog.currentStep, 10);
    assert.equal(prog.progress, 100);
  });

  it('should not progress past a missing room', () => {
    const completed = ['room-http-fundamentals', 'room-nmap-basics'];
    const prog = learningPathManager.getProgress('test-user', 'web-security-fundamentals', completed);
    assert.equal(prog.currentStep, 1);
    assert.equal(prog.nextStep!.roomId, 'room-linux-fundamentals');
  });
});

describe('All 10 Rooms - Validation', () => {
  let engine: SimulationEngine;
  let roomEngine: RoomEngine;
  let lpManager: LearningPathManager;

  beforeEach(async () => {
    engine = new SimulationEngine();
    roomEngine = new RoomEngine(engine);
    lpManager = new LearningPathManager();
    lpManager.registerDefaultPaths();
    await engine.registerPlugin(new NmapTool());
    await engine.registerPlugin(new CurlTool());
  });

  const rooms = getAllRoomDefs();

  it('should have at least 10 rooms defined', () => {
    assert.ok(rooms.length >= 10, `Expected at least 10 rooms, found ${rooms.length}`);
  });

  for (const room of rooms) {
    it(`should load and start room: ${room.name}`, () => {
      roomEngine.loadRoom(room as any);
      const instance = roomEngine.startRoom(room.id, 'test-user');
      assert.ok(instance, `Room ${room.id} should create an instance`);
      assert.ok(instance.session, 'Should have a session');
      const machine = instance.session.getMachine();
      assert.ok(machine, 'Should have a machine');
      assert.ok(machine.hostname, 'Should have a hostname');
    });
  }

  it('should have unique room IDs', () => {
    const ids = rooms.map(r => r.id);
    const uniqueIds = new Set(ids);
    assert.equal(uniqueIds.size, rooms.length, 'All room IDs should be unique');
  });

  it('should have the correct sqli-basics room for the learning path', () => {
    const sqli = rooms.find(r => r.id === 'room-sqli-basics');
    assert.ok(sqli, 'SQLi basics room should exist');
    assert.equal((sqli as any).points, 200);
  });

  it('should have all learning path rooms registered', () => {
    const path = lpManager.getPath('web-security-fundamentals');
    assert.ok(path);
    for (const step of path!.steps) {
      const room = rooms.find(r => r.id === step.roomId);
      assert.ok(room, `Room ${step.roomId} (${step.title}) should exist on disk`);
    }
  });

  it('should calculate total learning path points as 2250', () => {
    const path = lpManager.getPath('web-security-fundamentals');
    assert.ok(path);
    let total = 0;
    for (const step of path!.steps) {
      const room = rooms.find(r => r.id === step.roomId);
      if (room) total += (room as any).points;
    }
    assert.equal(total, 2250, 'Total learning path points should be 2250');
  });
});
