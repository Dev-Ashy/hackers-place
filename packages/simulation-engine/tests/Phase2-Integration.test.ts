// ============================================================================
// PHASE 2 - SQL Injection Basics Room Integration Test
// ============================================================================
// End-to-end walkthrough: loads room, simulates a student completing
// all tasks via nmap, curl, SQLi, and flag capture.
// ============================================================================

import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { SimulationEngine } from '../src/engine/SimulationEngine.js';
import { RoomEngine } from '../src/room-engine/RoomEngine.js';
import { ProgressTracker } from '../src/progress/ProgressTracker.js';
import { NmapTool } from '../src/tools/builtin/nmap/NmapTool.js';
import { CurlTool } from '../src/tools/builtin/curl/CurlTool.js';
import type { RoomDefinition, RoomInstance, RoomTask } from '../src/room-engine/RoomEngine.js';

import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const roomJson = readFileSync(
  join(import.meta.dirname, '../../../rooms/web/sqli-basics/room.json'),
  'utf-8'
);
const roomDef: RoomDefinition = JSON.parse(roomJson);

describe('Phase 2 - SQL Injection Basics Room', () => {
  let engine: SimulationEngine;
  let roomEngine: RoomEngine;
  let progress: ProgressTracker;
  let room: RoomInstance;

  beforeEach(async () => {
    engine = new SimulationEngine();
    roomEngine = new RoomEngine(engine);
    progress = new ProgressTracker();

    await engine.registerPlugin(new NmapTool());
    await engine.registerPlugin(new CurlTool());

    roomEngine.loadRoom(roomDef);
    room = roomEngine.startRoom(roomDef.id, 'test-student');
  });

  describe('Room Setup', () => {
    it('should load the room definition correctly', () => {
      assert.equal(roomDef.id, 'room-sqli-basics');
      assert.equal(roomDef.name, 'SQL Injection Basics');
      assert.equal(roomDef.difficulty, 'easy');
      assert.equal(roomDef.tasks.length, 4);
      assert.equal(roomDef.machine.ports.length, 2);
    });

    it('should create a session with correct machine setup', () => {
      const machine = room.session.getMachine();
      assert.equal(machine.hostname, 'target');
      assert.equal(machine.fs.exists('/home/admin/user.txt'), true);
      assert.equal(machine.getFlags().length, 1);
      assert.equal(machine.getVulnerabilities().length, 1);
    });

    it('should have web app accessible on port 80', () => {
      const webApp = room.session.getMachine().getWebApp();
      assert.ok(webApp, 'Web app should be set up');
      assert.ok(webApp.getPaths().includes('/'), 'Should have / route');
      assert.ok(webApp.getPaths().includes('/login'), 'Should have /login route');
    });
  });

  describe('Full Walkthrough - Recon to SQLi to Flag', () => {

    it('Task 1: nmap discovers open ports', async () => {
      const result = await room.session.executeCommand('nmap -sV 10.10.20.15');
      assert.equal(result.success, true);
      assert.ok(result.output.includes('22/tcp'), 'Should discover port 22');
      assert.ok(result.output.includes('80/tcp'), 'Should discover port 80');
      assert.ok(result.output.includes('ssh'), 'Should identify SSH service');
      assert.ok(result.output.includes('http'), 'Should identify HTTP service');

      const completed = roomEngine.checkTaskCompletion(room.session.getId(), 'nmap -sV 10.10.20.15');
      const task1 = completed.find(t => t.id === 'task-1');
      assert.ok(task1, 'Task 1 (Reconnaissance) should be completed');
      assert.equal(room.totalScore, 25);
    });

    it('Task 2: curl discovers the web application', async () => {
      const result = await room.session.executeCommand('curl http://10.10.20.15/');
      assert.equal(result.success, true);
      assert.ok(result.output.includes('Welcome'), 'Should see welcome page');
      assert.ok(result.output.includes('login'), 'Should see login link');

      const completed = roomEngine.checkTaskCompletion(room.session.getId(), 'curl http://10.10.20.15/');
      const task2 = completed.find(t => t.id === 'task-2');
      assert.ok(task2, 'Task 2 (Discover Web App) should be completed');
      assert.equal(room.totalScore, 25);
    });

    it('Task 3: SQLi bypasses authentication', async () => {
      const sqliCmd = `curl -X POST -d "username=' OR 1=1 --&password=anything" http://10.10.20.15/login`;
      const result = await room.session.executeCommand(sqliCmd);
      assert.equal(result.success, true);
      assert.ok(
        result.output.includes('Dashboard') || result.output.includes('Admin'),
        'SQLi should bypass auth and show dashboard'
      );
      assert.ok(!result.output.includes('Login Failed'), 'Should not show login failed');
    });

    it('Task 4: flag can be captured from filesystem', async () => {
      const result = await room.session.executeCommand('cat /home/admin/user.txt');
      assert.equal(result.success, true);
      assert.ok(result.output.includes('CYBER{sql1_inj3ct10n_byp4ss_4uth}'), 'Should contain the flag');

      const machine = room.session.getMachine();
      assert.equal(machine.getCapturedFlags().length, 1, 'Flag should be auto-captured from command output');
    });

    it('all tasks complete with full score after walkthrough', () => {
      const sid = room.session.getId();

      // Run through tasks
      roomEngine.checkTaskCompletion(sid, 'nmap -sV 10.10.20.15');
      roomEngine.checkTaskCompletion(sid, 'curl http://10.10.20.15/');

      const machine = room.session.getMachine();
      machine.captureFlag('flag-1');
      roomEngine.checkTaskCompletion(sid, 'curl -X POST -d "username=\' OR 1=1 --" http://10.10.20.15/login');

      assert.equal(room.completedTasks.length, 4, 'All 4 tasks should be completed');
      assert.equal(room.totalScore, 200, 'Full score should be 200');
    });

    it('room completes with correct result', () => {
      const sid = room.session.getId();
      roomEngine.checkTaskCompletion(sid, 'nmap -sV 10.10.20.15');
      roomEngine.checkTaskCompletion(sid, 'curl http://10.10.20.15/');
      room.session.getMachine().captureFlag('flag-1');
      roomEngine.checkTaskCompletion(sid, 'curl -X POST');

      const result = roomEngine.completeRoom(sid);
      assert.ok(result);
      assert.equal(result!.completed, true);
      assert.equal(result!.score, 200);
      assert.equal(result!.maxScore, 200);
      assert.equal(result!.tasksCompleted, 4);
      assert.equal(result!.totalTasks, 4);
      assert.equal(result!.flagsCaptured, 1);
      assert.equal(result!.totalFlags, 1);
    });
  });

  describe('Hint System', () => {
    it('should return hints for each task', () => {
      const hint0 = roomEngine.getHint(room.session.getId(), 'task-1', 0);
      assert.ok(hint0);
      assert.ok(hint0!.includes('nmap'));

      const hint1 = roomEngine.getHint(room.session.getId(), 'task-1', 1);
      assert.ok(hint1);
    });

    it('should return null for out-of-range hints', () => {
      assert.equal(roomEngine.getHint(room.session.getId(), 'task-1', 99), null);
    });

    it('should return null for unknown tasks', () => {
      assert.equal(roomEngine.getHint(room.session.getId(), 'fake-task', 0), null);
    });
  });

  describe('Progress Tracking', () => {
    it('should report initial progress', () => {
      const prog = roomEngine.getProgress(room.session.getId());
      assert.ok(prog);
      assert.equal(prog.completedTasks, 0);
      assert.equal(prog.totalTasks, 4);
      assert.equal(prog.score, 0);
      assert.equal(prog.maxScore, 200);
    });

    it('should update progress after task completion', () => {
      roomEngine.checkTaskCompletion(room.session.getId(), 'nmap -sV 10.10.20.15');
      const prog = roomEngine.getProgress(room.session.getId());
      assert.ok(prog);
      assert.equal(prog.completedTasks, 1);
      assert.equal(prog.score, 25);
    });

    it('progress tracker records commands, flags, and tasks', () => {
      const sid = room.session.getId();

      progress.recordCommand(sid, 'nmap -sV 10.10.20.15', { success: true, output: '', exitCode: 0, stateChanges: [], duration: 1200 });
      progress.recordTask(sid, { id: 'task-1', title: 'Recon', description: '', hints: [], points: 25, completion: { type: 'command-executed' } });

      progress.recordCommand(sid, 'curl http://10.10.20.15/', { success: true, output: '', exitCode: 0, stateChanges: [], duration: 50 });
      progress.recordTask(sid, { id: 'task-2', title: 'Web Discovery', description: '', hints: [], points: 25, completion: { type: 'command-executed' } });

      progress.recordFlag(sid, 'user.txt', 'CYBER{sql1_inj3ct10n_byp4ss_4uth}', 150);
      progress.recordTask(sid, { id: 'task-3', title: 'SQLi', description: '', hints: [], points: 100, completion: { type: 'flag-captured' } });
      progress.recordTask(sid, { id: 'task-4', title: 'Flag', description: '', hints: [], points: 50, completion: { type: 'flag-captured' } });

      const summary = progress.getSummary(sid);
      assert.equal(summary.totalCommands, 2);
      assert.equal(summary.totalFlags, 1);
      assert.equal(summary.totalTasks, 4);
      assert.equal(summary.totalPoints, 350); // 25+25+100+50+150 (tasks + flag)
    });
  });

  describe('Edge Cases', () => {
    it('should not complete the same task twice', () => {
      const first = roomEngine.checkTaskCompletion(room.session.getId(), 'nmap -sV 10.10.20.15');
      const second = roomEngine.checkTaskCompletion(room.session.getId(), 'nmap -sV 10.10.20.15');
      assert.ok(first.length >= 1);
      assert.equal(second.length, 0);
      assert.equal(room.totalScore, 25);
    });

    it('should handle invalid command gracefully', async () => {
      const result = await room.session.executeCommand('nonexistent-tool');
      assert.ok(result.output.length > 0);
    });

    it('should provide isolated machine per session', () => {
      const room2 = roomEngine.startRoom(roomDef.id, 'other-student');
      room.session.getMachine().fs.writeFile('/tmp/hacked.txt', 'pwned');
      assert.equal(room2.session.getMachine().fs.exists('/tmp/hacked.txt'), false);
    });
  });
});
