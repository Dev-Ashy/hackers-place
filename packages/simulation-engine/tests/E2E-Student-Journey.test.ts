import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { SimulationEngine } from '../src/engine/SimulationEngine.js';
import { RoomEngine } from '../src/room-engine/RoomEngine.js';
import { ProgressTracker } from '../src/progress/ProgressTracker.js';
import { NmapTool } from '../src/tools/builtin/nmap/NmapTool.js';
import { CurlTool } from '../src/tools/builtin/curl/CurlTool.js';
import { AuthManager } from '../src/auth/AuthManager.js';
import { MemoryAdapter } from '../src/persistence/PersistenceAdapter.js';
import { XpSystem } from '../src/gamification/XpSystem.js';
import { AchievementSystem } from '../src/gamification/AchievementSystem.js';
import { LearningPathManager } from '../src/gamification/LearningPath.js';
import { Leaderboard } from '../src/gamification/Leaderboard.js';
import type { RoomDefinition } from '../src/room-engine/RoomEngine.js';

const roomJson = readFileSync(
  join(import.meta.dirname, '../../../rooms/web/sqli-basics/room.json'),
  'utf-8'
);
const roomDef: RoomDefinition = JSON.parse(roomJson);

describe('E2E: Complete Student Journey', () => {
  let engine: SimulationEngine;
  let roomEngine: RoomEngine;
  let authManager: AuthManager;
  let persistence: MemoryAdapter;
  let xpSystem: XpSystem;
  let achievementSystem: AchievementSystem;
  let learningPathManager: LearningPathManager;
  let leaderboard: Leaderboard;
  let progress: ProgressTracker;
  let room: any;

  const studentUsername = 'test-student';
  const studentPassword = 'hack3r!';
  const studentEmail = 'student@cyber-arena.dev';

  beforeEach(async () => {
    engine = new SimulationEngine();
    roomEngine = new RoomEngine(engine);
    authManager = new AuthManager();
    persistence = new MemoryAdapter();
    xpSystem = new XpSystem();
    achievementSystem = new AchievementSystem();
    learningPathManager = new LearningPathManager();
    leaderboard = new Leaderboard();
    progress = new ProgressTracker();

    await engine.registerPlugin(new NmapTool());
    await engine.registerPlugin(new CurlTool());

    roomEngine.loadRoom(roomDef);
  });

  afterEach(() => {
    persistence.clear();
  });

  // ========================================================================
  // PHASE 1: Authentication & Session Management
  // ========================================================================

  describe('Phase 1: Authentication', () => {
    it('should register a new student user', async () => {
      const result = await authManager.register(studentUsername, studentPassword, studentEmail, 'student');
      assert.equal(result.success, true);
      assert.ok(result.userId, 'Should return a userId');
      const user = authManager.getUserByUsername(studentUsername);
      assert.ok(user, 'User should exist after registration');
      assert.equal(user.username, studentUsername);
      assert.equal(user.role, 'student');
    });

    it('should reject duplicate username registration', async () => {
      await authManager.register(studentUsername, studentPassword, studentEmail, 'student');
      const dup = await authManager.register(studentUsername, 'other-pass', 'other@email.com', 'student');
      assert.equal(dup.success, false);
      assert.ok(dup.error?.includes('already taken'));
    });

    it('should login with valid credentials', async () => {
      await authManager.register(studentUsername, studentPassword, studentEmail, 'student');
      const login = await authManager.login(studentUsername, studentPassword);
      assert.equal(login.success, true);
      assert.ok(login.token, 'Should return an auth token');
      assert.ok(login.session, 'Should return a session');
      assert.equal(login.session!.username, studentUsername);
    });

    it('should reject invalid password', async () => {
      await authManager.register(studentUsername, studentPassword, studentEmail, 'student');
      const login = await authManager.login(studentUsername, 'wrong-password');
      assert.equal(login.success, false);
      assert.ok(login.error?.includes('Invalid'));
    });

    it('should validate auth tokens', async () => {
      await authManager.register(studentUsername, studentPassword, studentEmail, 'student');
      const login = await authManager.login(studentUsername, studentPassword);
      const validated = authManager.validateToken(login.token!.token);
      assert.ok(validated, 'Token should be valid');
      assert.equal(validated!.userId, login.token!.userId);
    });

    it('should logout and invalidate token', async () => {
      await authManager.register(studentUsername, studentPassword, studentEmail, 'student');
      const login = await authManager.login(studentUsername, studentPassword);
      const loggedOut = authManager.logout(login.token!.token);
      assert.equal(loggedOut, true);
      const validated = authManager.validateToken(login.token!.token);
      assert.equal(validated, null, 'Token should be invalid after logout');
    });
  });

  // ========================================================================
  // PHASE 2: Persistence - Save & Restore State
  // ========================================================================

  describe('Phase 2: Persistence', () => {
    let userId: string;

    beforeEach(async () => {
      const reg = await authManager.register(studentUsername, studentPassword, studentEmail, 'student');
      userId = reg.userId!;
    });

    it('should save and load user data', async () => {
      const userData = { userId, xp: 250, level: 3, completedRooms: ['room-sqli-basics'] };
      await persistence.save(`user:${userId}`, userData);
      const loaded = await persistence.load(`user:${userId}`);
      assert.deepEqual(loaded, userData);
    });

    it('should save and restore session state', async () => {
      const room = roomEngine.startRoom(roomDef.id, userId);
      const sessionId = room.session.getId();
      const machine = room.session.getMachine();

      machine.fs.writeFile('/home/admin/user.txt', 'CYBER{test_flag}');
      machine.captureFlag('flag-1');

      const saveData = {
        sessionId,
        completedTasks: room.completedTasks,
        totalScore: room.totalScore,
        fs: machine.fs,
        flags: machine.getCapturedFlags(),
      };
      await persistence.save(`session:${sessionId}`, saveData);

      const loaded = await persistence.load(`session:${sessionId}`);
      assert.equal(loaded.sessionId, sessionId);
      assert.equal(loaded.totalScore, room.totalScore);
      assert.deepEqual(loaded.flags, machine.getCapturedFlags());
    });

    it('should list keys by pattern', async () => {
      await persistence.save('user:alice', { xp: 100 });
      await persistence.save('user:bob', { xp: 200 });
      await persistence.save('room:sqli', { completed: true });
      const userKeys = await persistence.listKeys('user:');
      assert.equal(userKeys.length, 2);
      const allKeys = await persistence.listKeys();
      assert.equal(allKeys.length, 3);
    });

    it('should delete persisted data', async () => {
      await persistence.save('user:temp', { temp: true });
      assert.ok(await persistence.load('user:temp'));
      await persistence.delete('user:temp');
      assert.equal(await persistence.load('user:temp'), null);
    });

    it('should handle non-existent keys gracefully', async () => {
      const loaded = await persistence.load('nonexistent');
      assert.equal(loaded, null);
    });
  });

  // ========================================================================
  // PHASE 3: Room & Tools - Reconnaissance
  // ========================================================================

  describe('Phase 3: Room & Reconnaissance', () => {
    let sessionId: string;
    let machine: any;

    beforeEach(() => {
      room = roomEngine.startRoom(roomDef.id, studentUsername);
      sessionId = room.session.getId();
      machine = room.session.getMachine();
    });

    it('should start a room session with target machine', () => {
      assert.ok(sessionId, 'Session ID should be generated');
      assert.equal(machine.hostname, 'target');
      assert.equal(machine.fs.exists('/home/admin/user.txt'), true);
      assert.equal(machine.getFlags().length, 1);
      assert.equal(machine.getVulnerabilities().length, 1);
    });

    it('should have web app running on port 80', () => {
      const webApp = machine.getWebApp();
      assert.ok(webApp, 'Web app should be configured');
      assert.ok(webApp.getPaths().includes('/'), 'Root path should exist');
      assert.ok(webApp.getPaths().includes('/login'), 'Login path should exist');
    });

    it('should run nmap on target and discover services', async () => {
      const result = await room.session.executeCommand('nmap -sV 10.10.20.15');
      assert.equal(result.success, true);
      assert.ok(result.output.includes('22/tcp'), 'Should find SSH on port 22');
      assert.ok(result.output.includes('80/tcp'), 'Should find HTTP on port 80');
    });

    it('should complete task 1 after nmap scan', () => {
      const completed = roomEngine.checkTaskCompletion(sessionId, 'nmap -sV 10.10.20.15');
      const task1 = completed.find((t: any) => t.id === 'task-1');
      assert.ok(task1, 'Reconnaissance task should complete');
      assert.equal(room.totalScore, 25);
    });

    it('should run curl against the web app', async () => {
      const result = await room.session.executeCommand('curl http://10.10.20.15/');
      assert.equal(result.success, true);
      assert.ok(result.output.includes('Welcome'), 'Should see welcome page');
      assert.ok(result.output.includes('login'), 'Should contain login link');
    });

    it('should complete task 2 after curl discovery', () => {
      roomEngine.checkTaskCompletion(sessionId, 'nmap -sV 10.10.20.15');
      const completed = roomEngine.checkTaskCompletion(sessionId, 'curl http://10.10.20.15/');
      assert.ok(completed.find((t: any) => t.id === 'task-2'), 'Web discovery task should complete');
      assert.equal(room.totalScore, 50);
    });
  });

  // ========================================================================
  // PHASE 4: Vulnerability Discovery & Exploitation
  // ========================================================================

  describe('Phase 4: Vulnerability Exploitation', () => {
    let sessionId: string;
    let machine: any;

    beforeEach(() => {
      room = roomEngine.startRoom(roomDef.id, studentUsername);
      sessionId = room.session.getId();
      machine = room.session.getMachine();
    });

    it('should execute SQL injection against login form', async () => {
      const sqliCmd = `curl -X POST -d "username=' OR 1=1 --&password=anything" http://10.10.20.15/login`;
      const result = await room.session.executeCommand(sqliCmd);
      assert.equal(result.success, true);
      assert.ok(
        result.output.includes('Dashboard') || result.output.includes('Admin'),
        'SQLi should bypass auth'
      );
    });

    it('should capture the flag from the filesystem', async () => {
      const result = await room.session.executeCommand('cat /home/admin/user.txt');
      assert.equal(result.success, true);
      assert.ok(result.output.includes('CYBER{'), 'Flag should be in output');

      const capturedFlags = machine.getCapturedFlags();
      assert.ok(capturedFlags.length === 1, 'Flag should be auto-captured when its value appears in output');
      assert.equal(capturedFlags[0].id, 'flag-1');
    });

    it('should complete all 4 tasks for full score', () => {
      roomEngine.checkTaskCompletion(sessionId, 'nmap -sV 10.10.20.15');
      roomEngine.checkTaskCompletion(sessionId, 'curl http://10.10.20.15/');
      machine.captureFlag('flag-1');
      roomEngine.checkTaskCompletion(sessionId, 'curl -X POST');

      assert.equal(room.completedTasks.length, 4, 'All 4 tasks should complete');
      assert.equal(room.totalScore, 200, 'Full score should be 200');
    });
  });

  // ========================================================================
  // PHASE 5: Gamification - XP, Achievements, Learning Path
  // ========================================================================

  describe('Phase 5: Gamification', () => {
    let userId: string;

    beforeEach(async () => {
      const reg = await authManager.register(studentUsername, studentPassword, studentEmail, 'student');
      userId = reg.userId!;
    });

    it('should earn XP for completing tasks', () => {
      xpSystem.captureFlag(userId, 'flag-1');
      const record = xpSystem.getUserRecord(userId);
      assert.equal(record.totalXp, 25, 'Flag capture earns 25 XP');
    });

    it('should earn XP for completing a room', () => {
      xpSystem.completeRoom(userId, 'room-sqli-basics', 200);
      const record = xpSystem.getUserRecord(userId);
      assert.ok(record.totalXp > 0, 'Room completion earns XP');
    });

    it('should level up when reaching XP threshold', () => {
      xpSystem.addXp(userId, 150, {
        type: 'room-complete',
        xpEarned: 150,
        description: 'Testing level up',
        timestamp: Date.now(),
      });
      const record = xpSystem.getUserRecord(userId);
      assert.equal(record.level, 2, 'Should reach level 2 at 100+ XP');
    });

    it('should unlock achievements based on progress', () => {
      const record = xpSystem.getUserRecord(userId);

      // Simulate progress
      xpSystem.captureFlag(userId, 'flag-1');
      xpSystem.captureFlag(userId, 'flag-2');
      xpSystem.completeRoom(userId, 'room-sqli-basics', 200);

      // Force some XP for level
      xpSystem.addXp(userId, 600, {
        type: 'flag-capture',
        xpEarned: 600,
        description: 'Level boost',
        timestamp: Date.now(),
      });

      const updatedRecord = xpSystem.getUserRecord(userId);
      const newAchievements = achievementSystem.checkUnlocks(userId, {
        totalXp: updatedRecord.totalXp,
        level: updatedRecord.level,
        flagsCaptured: 2,
        completedRooms: ['room-sqli-basics'],
        toolsUsed: ['nmap', 'curl', 'ping'],
        vulnerabilitiesFound: 2,
      });

      assert.ok(newAchievements.length > 0, 'Should unlock at least one achievement');
      const firstBlood = newAchievements.find((a: any) => a.achievementId === 'ach-first-flag');
      assert.ok(firstBlood, 'First Blood achievement should unlock');
      assert.equal(firstBlood!.xpEarned, 50);
    });

    it('should track learning path progress', () => {
      learningPathManager.addPath({
        id: 'web-security-fundamentals',
        name: 'Web Security Fundamentals',
        description: 'Master web security from the ground up',
        steps: [
          { roomId: 'room-http-fundamentals', title: 'HTTP Fundamentals', description: 'Understanding HTTP protocol' },
          { roomId: 'room-sqli-basics', title: 'SQL Injection Basics', description: 'Exploit SQL injection' },
          { roomId: 'room-xss-basics', title: 'XSS Basics', description: 'Cross-site scripting' },
        ],
        xpReward: 500,
      });

      const prog = learningPathManager.getProgress(userId, 'web-security-fundamentals', []);
      assert.equal(prog.currentStep, 0, 'No rooms completed yet');
      assert.equal(prog.nextStep!.roomId, 'room-http-fundamentals', 'First room is next');

      // Simulate completing first room
      const prog2 = learningPathManager.getProgress(userId, 'web-security-fundamentals', ['room-http-fundamentals']);
      assert.equal(prog2.currentStep, 1, 'One room completed');
      assert.equal(prog2.nextStep!.roomId, 'room-sqli-basics', 'Second room is next');

      // Simulate completing all rooms
      const prog3 = learningPathManager.getProgress(
        userId, 'web-security-fundamentals',
        ['room-http-fundamentals', 'room-sqli-basics', 'room-xss-basics']
      );
      assert.equal(prog3.complete, true, 'Learning path should be complete');
    });

    it('should build leaderboard rankings', () => {
      const mockUsers = new Map<string, { username: string }>();
      mockUsers.set('user-1', { username: 'alice' });
      mockUsers.set('user-2', { username: 'bob' });

      const records = [
        { userId: 'user-1', totalXp: 500, level: 5, xpInCurrentLevel: 100, completedRooms: ['r1'], flagsCaptured: ['f1'], objectivesCompleted: {} },
        { userId: 'user-2', totalXp: 1200, level: 7, xpInCurrentLevel: 200, completedRooms: ['r1', 'r2'], flagsCaptured: ['f1', 'f2', 'f3'], objectivesCompleted: {} },
      ];

      const entries = leaderboard.buildLeaderboard(records as any, mockUsers);
      assert.equal(entries.length, 2);
      assert.equal(entries[0].username, 'bob', 'Bob has more XP');
      assert.equal(entries[0].rank, 1);
      assert.equal(entries[1].username, 'alice');
      assert.equal(entries[1].rank, 2);
    });
  });

  // ========================================================================
  // PHASE 6: State Persistence - Save, Reload, Verify
  // ========================================================================

  describe('Phase 6: State Persistence & Recovery', () => {
    let userId: string;
    let sessionId: string;

    beforeEach(async () => {
      const reg = await authManager.register(studentUsername, studentPassword, studentEmail, 'student');
      userId = reg.userId!;
      room = roomEngine.startRoom(roomDef.id, userId);
      sessionId = room.session.getId();
    });

    it('should save full student progress', async () => {
      const machine = room.session.getMachine();

      roomEngine.checkTaskCompletion(sessionId, 'nmap -sV 10.10.20.15');
      roomEngine.checkTaskCompletion(sessionId, 'curl http://10.10.20.15/');
      machine.captureFlag('flag-1');
      roomEngine.checkTaskCompletion(sessionId, 'curl -X POST');

      xpSystem.completeRoom(userId, 'room-sqli-basics', room.totalScore);
      xpSystem.captureFlag(userId, 'flag-1');

      const saveData = {
        userId,
        sessionId,
        completedTasks: room.completedTasks,
        totalScore: room.totalScore,
        totalXp: xpSystem.getUserRecord(userId).totalXp,
        level: xpSystem.getUserRecord(userId).level,
        capturedFlags: machine.getCapturedFlags(),
        timestamp: Date.now(),
      };
      await persistence.save(`journey:${userId}`, saveData);

      const loaded = await persistence.load(`journey:${userId}`);
      assert.equal(loaded.completedTasks.length, 4);
      assert.equal(loaded.totalScore, 200);
      assert.ok(loaded.totalXp >= 25);
    });

    it('should restore session from persistence', async () => {
      const machine = room.session.getMachine();

      // Do some work
      roomEngine.checkTaskCompletion(sessionId, 'nmap -sV 10.10.20.15');
      machine.captureFlag('flag-1');
      const checkpointScore = room.totalScore;

      // Save state
      const saveData = {
        sessionId,
        completedTasks: room.completedTasks,
        totalScore: checkpointScore,
        flags: machine.getCapturedFlags(),
        fsState: { homeAdmin: machine.fs.readFile('/home/admin/user.txt') },
      };
      await persistence.save(`session:${sessionId}`, saveData);

      // Verify saved state
      const loaded = await persistence.load(`session:${sessionId}`);
      assert.equal(loaded.totalScore, checkpointScore);
      assert.equal(loaded.completedTasks.length, 1);
      assert.equal(loaded.flags.length, 1);
    });
  });

  // ========================================================================
  // PHASE 7: Browser Simulator Integration
  // ========================================================================

  describe('Phase 7: Browser Simulator', () => {
    let sessionId: string;
    let machine: any;

    beforeEach(() => {
      room = roomEngine.startRoom(roomDef.id, studentUsername);
      sessionId = room.session.getId();
      machine = room.session.getMachine();
    });

    it('should navigate to the web application via browser', async () => {
      const webApp = machine.getWebApp();
      assert.ok(webApp, 'Virtual web app exists on target');

      const response = webApp.handleRequest({
        method: 'GET',
        path: '/',
        query: {},
        body: {},
        headers: {},
        cookies: {},
        ip: '10.10.20.1',
      });

      const body = typeof response.body === 'string' ? response.body : '';
      assert.ok(body.includes('Welcome'), 'Home page should render');
      assert.ok(body.includes('login'), 'Home page should have login link');
    });

    it('should discover login form via browser', async () => {
      const webApp = machine.getWebApp();
      const loginResponse = webApp.handleRequest({
        method: 'GET',
        path: '/login',
        query: {},
        body: {},
        headers: {},
        cookies: {},
        ip: '10.10.20.1',
      });
      const loginBody = typeof loginResponse.body === 'string' ? loginResponse.body : '';
      assert.ok(loginBody.includes('Login'), 'Login form should be present');
    });

    it('should perform SQLi via browser form submission', async () => {
      const webApp = machine.getWebApp();
      const sqliResponse = webApp.handleRequest({
        method: 'POST',
        path: '/login',
        query: {},
        body: { username: "' OR 1=1 --", password: 'anything' },
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        cookies: {},
        ip: '10.10.20.1',
      });
      const sqliBody = typeof sqliResponse.body === 'string' ? sqliResponse.body : '';
      assert.ok(
        sqliBody.includes('Dashboard') || sqliBody.includes('Admin') || sqliBody.includes('Welcome'),
        'SQLi should bypass login in browser'
      );
    });
  });

  // ========================================================================
  // PHASE 8: Vulnerability SDK Integration
  // ========================================================================

  describe('Phase 8: Vulnerability SDK Detection', () => {
    let sessionId: string;
    let machine: any;

    beforeEach(() => {
      room = roomEngine.startRoom(roomDef.id, studentUsername);
      sessionId = room.session.getId();
      machine = room.session.getMachine();
    });

    it('should detect SQL injection vulnerability from response', async () => {
      const webApp = machine.getWebApp();
      const sqliResponse = webApp.handleRequest({
        method: 'POST',
        path: '/login',
        query: {},
        body: { username: "admin'", password: 'test' },
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        cookies: {},
        ip: '10.10.20.1',
      });

      const responseBody = typeof sqliResponse.body === 'string' ? sqliResponse.body : '';
      assert.ok(responseBody.length > 0, 'Should get a response');

      const hasError = responseBody.includes('error') ||
                       responseBody.includes('syntax') ||
                       sqliResponse.status >= 500;
      assert.ok(hasError, 'SQL injection should cause an error or be detected');
    });

    it('should detect SQL injection via 1=1 always-true pattern', async () => {
      const webApp = machine.getWebApp();
      const sqliResponse = webApp.handleRequest({
        method: 'POST',
        path: '/login',
        query: {},
        body: { username: "' OR 1=1 --", password: 'anything' },
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        cookies: {},
        ip: '10.10.20.1',
      });

      const responseBody = typeof sqliResponse.body === 'string' ? sqliResponse.body : '';
      const bypassSuccess = responseBody.includes('Dashboard') ||
                            responseBody.includes('Admin') ||
                            responseBody.includes('Welcome');
      assert.ok(bypassSuccess, '1=1 bypass should grant access to dashboard');
    });
  });

  // ========================================================================
  // PHASE 9: Complete End-to-End Journey
  // ========================================================================

  describe('Phase 9: Full Journey', () => {
    let userId: string;
    let authToken: string;
    let sessionId: string;

    beforeEach(async () => {
      const reg = await authManager.register(studentUsername, studentPassword, studentEmail, 'student');
      userId = reg.userId!;
      const login = await authManager.login(studentUsername, studentPassword);
      authToken = login.token!.token;
      room = roomEngine.startRoom(roomDef.id, userId);
      sessionId = room.session.getId();
    });

    it('simulates complete student learning journey', async () => {
      const machine = room.session.getMachine();

      // 1. Reconnaissance
      let result = await room.session.executeCommand('nmap -sV 10.10.20.15');
      assert.equal(result.success, true);
      roomEngine.checkTaskCompletion(sessionId, 'nmap -sV 10.10.20.15');
      assert.equal(room.totalScore, 25);

      // 2. Web discovery
      result = await room.session.executeCommand('curl http://10.10.20.15/');
      assert.equal(result.success, true);
      roomEngine.checkTaskCompletion(sessionId, 'curl http://10.10.20.15/');
      assert.equal(room.totalScore, 50);

      // 3. SQL injection bypass
      result = await room.session.executeCommand("curl -X POST -d \"username=' OR 1=1 --&password=anything\" http://10.10.20.15/login");
      assert.equal(result.success, true);

      // 4. Flag capture
      result = await room.session.executeCommand('cat /home/admin/user.txt');
      assert.equal(result.success, true);
      assert.ok(result.output.includes('CYBER{'), 'Flag should be in output');
      machine.captureFlag('flag-1');
      roomEngine.checkTaskCompletion(sessionId, 'curl -X POST');

      // 5. Verify completion
      assert.equal(room.completedTasks.length, 4, 'All 4 tasks completed');
      assert.equal(room.totalScore, 200, 'Full score: 200/200');

      // 6. Gamification - XP and achievements
      xpSystem.completeRoom(userId, 'room-sqli-basics', room.totalScore);
      xpSystem.captureFlag(userId, 'flag-1');
      const xpRecord = xpSystem.getUserRecord(userId);
      assert.ok(xpRecord.totalXp >= 25, 'Earned XP from flag capture');

      const achievements = achievementSystem.checkUnlocks(userId, {
        totalXp: xpRecord.totalXp,
        level: xpRecord.level,
        flagsCaptured: 1,
        completedRooms: ['room-sqli-basics'],
        toolsUsed: ['nmap', 'curl'],
        vulnerabilitiesFound: 1,
      });
      const firstBlood = achievements.find((a: any) => a.achievementId === 'ach-first-flag');
      assert.ok(firstBlood, 'First Blood achievement unlocked');

      const roomExplorer = achievements.find((a: any) => a.achievementId === 'ach-room-complete');
      assert.ok(roomExplorer, 'Room Explorer achievement unlocked');

      // 7. Persistence - save progress
      const saveData = {
        userId,
        sessionId,
        completedTasks: room.completedTasks,
        totalScore: room.totalScore,
        totalXp: xpRecord.totalXp,
        level: xpRecord.level,
        capturedFlags: machine.getCapturedFlags(),
        achievements: achievementSystem.getUnlockedAchievements(userId),
        timestamp: Date.now(),
      };
      await persistence.save(`journey:${userId}`, saveData);

      // 8. Verify persistence restoration
      const loaded = await persistence.load(`journey:${userId}`);
      assert.equal(loaded.completedTasks.length, 4);
      assert.equal(loaded.totalScore, 200);
      assert.equal(loaded.capturedFlags.length, 1);
      assert.ok(loaded.achievements.includes('ach-first-flag'), 'Achievements persisted');
    });
  });

  // ========================================================================
  // PHASE 10: Edge Cases & Error Handling
  // ========================================================================

  describe('Phase 10: Edge Cases', () => {
    it('should handle expired auth tokens', async () => {
      await authManager.register(studentUsername, studentPassword, studentEmail, 'student');
      const login = await authManager.login(studentUsername, studentPassword);
      const token = login.token!;

      const shortLivedAuth = new AuthManager({ tokenExpiryMs: -1, sessionExpiryMs: 3600000, maxSessionsPerUser: 5, hashIterations: 1000 });
      await shortLivedAuth.register('temp-user', 'pass', 'temp@test.com', 'student');
      const tempLogin = await shortLivedAuth.login('temp-user', 'pass');
      const validated = shortLivedAuth.validateToken(tempLogin.token!.token);
      assert.equal(validated, null, 'Expired token should be invalid');
    });

    it('should prevent duplicate task completion', async () => {
      room = roomEngine.startRoom(roomDef.id, studentUsername);
      const sid = room.session.getId();

      const first = roomEngine.checkTaskCompletion(sid, 'nmap -sV 10.10.20.15');
      assert.equal(first.length, 1);
      assert.equal(room.totalScore, 25);

      const second = roomEngine.checkTaskCompletion(sid, 'nmap -sV 10.10.20.15');
      assert.equal(second.length, 0, 'Should not complete same task twice');
      assert.equal(room.totalScore, 25, 'Score should not increase');
    });

    it('should provide isolated machine state per session', async () => {
      const room1 = roomEngine.startRoom(roomDef.id, 'student-a');
      const room2 = roomEngine.startRoom(roomDef.id, 'student-b');

      room1.session.getMachine().fs.writeFile('/tmp/hacked.txt', 'pwned_by_a');
      assert.equal(room2.session.getMachine().fs.exists('/tmp/hacked.txt'), false, 'Student B should not see student As file');
    });

    it('should return coherent room completion result', async () => {
      room = roomEngine.startRoom(roomDef.id, studentUsername);
      const sid = room.session.getId();

      roomEngine.checkTaskCompletion(sid, 'nmap -sV 10.10.20.15');
      roomEngine.checkTaskCompletion(sid, 'curl http://10.10.20.15/');
      room.session.getMachine().captureFlag('flag-1');
      roomEngine.checkTaskCompletion(sid, 'curl -X POST');

      const result = roomEngine.completeRoom(sid);
      assert.ok(result);
      assert.equal(result!.completed, true);
      assert.equal(result!.score, 200);
      assert.equal(result!.tasksCompleted, 4);
      assert.equal(result!.flagsCaptured, 1);
    });

    it('should work with ProgressTracker for command/flag/task recording', () => {
      room = roomEngine.startRoom(roomDef.id, studentUsername);
      const sid = room.session.getId();

      progress.recordCommand(sid, 'nmap -sV 10.10.20.15', { success: true, output: '', exitCode: 0, stateChanges: [], duration: 1200 });
      progress.recordCommand(sid, 'curl http://10.10.20.15/', { success: true, output: '', exitCode: 0, stateChanges: [], duration: 50 });
      progress.recordFlag(sid, 'user.txt', 'CYBER{test_flag}', 150);
      progress.recordTask(sid, { id: 'task-1', title: 'Recon', description: '', hints: [], points: 25, completion: { type: 'command-executed' } });
      progress.recordTask(sid, { id: 'task-2', title: 'Web Discovery', description: '', hints: [], points: 25, completion: { type: 'command-executed' } });
      progress.recordTask(sid, { id: 'task-3', title: 'SQLi', description: '', hints: [], points: 100, completion: { type: 'flag-captured' } });

      const summary = progress.getSummary(sid);
      assert.equal(summary.totalCommands, 2);
      assert.equal(summary.totalFlags, 1);
      assert.equal(summary.totalTasks, 3);
      assert.ok(summary.totalPoints >= 175, 'Points from tasks + flags');
    });
  });

  // ========================================================================
  // PHASE 11: Performance & Cleanup
  // ========================================================================

  describe('Phase 11: Performance & Cleanup', () => {
    it('should handle multiple concurrent sessions', () => {
      const sessions: any[] = [];
      for (let i = 0; i < 10; i++) {
        const r = roomEngine.startRoom(roomDef.id, `user-${i}`);
        sessions.push(r);
      }
      assert.equal(sessions.length, 10, 'Should create 10 sessions');
      assert.ok(sessions.every((s: any) => s.session));
    });

    it('should track xp event history', () => {
      const localXp = new XpSystem();
      const uid = 'test-user';
      localXp.captureFlag(uid, 'flag-1');
      localXp.captureFlag(uid, 'flag-2');
      localXp.completeRoom(uid, 'test-room', 100);

      const history = localXp.getEventHistory(uid);
      assert.equal(history.length, 3);
      assert.equal(history[0].type, 'flag-capture');
      assert.equal(history[1].type, 'flag-capture');
      assert.equal(history[2].type, 'room-complete');
    });

    it('should get top N leaderboard entries', () => {
      const mockUsers = new Map<string, { username: string }>();
      const records = [1, 2, 3, 4, 5].map(i => ({
        userId: `user-${i}`,
        totalXp: i * 200,
        level: i,
        xpInCurrentLevel: 0,
        completedRooms: [],
        flagsCaptured: [],
        objectivesCompleted: {},
      }));
      mockUsers.set('user-1', { username: 'one' });
      mockUsers.set('user-2', { username: 'two' });
      mockUsers.set('user-3', { username: 'three' });
      mockUsers.set('user-4', { username: 'four' });
      mockUsers.set('user-5', { username: 'five' });

      const top3 = leaderboard.getTopN(records as any, mockUsers, 3);
      assert.equal(top3.length, 3);
      assert.equal(top3[0].username, 'five');
      assert.equal(top3[1].username, 'four');
      assert.equal(top3[2].username, 'three');
    });

    it('should persist data across clear boundary', async () => {
      await persistence.save('persistent-key', 'persistent-value');
      const xp = new XpSystem();
      const uid = 'persist-user';
      xp.captureFlag(uid, 'flag-persist');
      assert.equal(xp.getUserRecord(uid).totalXp, 25);

      const loaded = await persistence.load('persistent-key');
      assert.equal(loaded, 'persistent-value');
    });
  });
});
