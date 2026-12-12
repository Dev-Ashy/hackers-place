// ============================================================================
// ROOM ENGINE - Loads and manages rooms from JSON definitions
// ============================================================================
// A room is a self-contained learning experience with a machine, objectives,
// tools, flags, and hints. The room engine handles lifecycle management.
// ============================================================================

import type { MachineDefinition, MachineId, Flag, Objective } from '../types/machine.js';
import type { SimulationEngine } from '../engine/SimulationEngine.js';
import type { SimulationSession } from '../engine/SimulationSession.js';
import { VirtualWebApp, sqliLoginPage } from '../virtual/VirtualWebApp.js';
import { createVulnWebsite } from '../virtual/VulnerableWebsite.js';
import { buildWebAppPages } from '../virtual/webapp-templates.js';

// ---------------------------------------------------------------------------
// Room Definition
// ---------------------------------------------------------------------------

export interface RoomDefinition {
  id: string;
  name: string;
  slug: string;
  description: string;
  difficulty: 'easy' | 'medium' | 'hard' | 'insane';
  category: string;
  estimatedMinutes: number;
  points: number;
  author: string;
  requiredSkills: string[];
  learningOutcomes: string[];
  allowedTools: string[];
  machine: MachineDefinition;
  webApp?: WebAppSetup;
  tasks: RoomTask[];
}

export interface WebAppSetup {
  hostname: string;
  port: number;
  pages: WebAppPage[];
}

export interface WebAppPage {
  path: string;
  type: 'static' | 'sqli-login' | 'vuln-website';
  content?: string;       // For static pages
  database?: string;      // For vuln-website: database name to use
  // For sqli-login pages:
  loginQuery?: string;
  table?: string;
  loginFormHtml?: string;
  failHtml?: string;
  dashboardHtml?: string;
}

export interface RoomTask {
  id: string;
  title: string;
  description: string;
  hints: string[];
  points: number;
  completion: TaskCompletion;
}

export interface TaskCompletion {
  type: 'command-executed' | 'flag-captured' | 'vulnerability-exploited' | 'objective-completed';
  target?: string;  // Command pattern, flag ID, vuln ID, or objective ID
}

// ---------------------------------------------------------------------------
// Room Instance (running room)
// ---------------------------------------------------------------------------

export interface RoomInstance {
  definition: RoomDefinition;
  session: SimulationSession;
  startTime: number;
  completedTasks: string[];
  totalScore: number;
}

// ---------------------------------------------------------------------------
// Room Engine
// ---------------------------------------------------------------------------

export class RoomEngine {
  private rooms: Map<string, RoomDefinition> = new Map();
  private activeRooms: Map<string, RoomInstance> = new Map();
  private engine: SimulationEngine;

  constructor(engine: SimulationEngine) {
    this.engine = engine;
  }

  // ---------------------------------------------------------------------------
  // Room Loading
  // ---------------------------------------------------------------------------

  /**
   * Load a room from a JSON definition.
   */
  loadRoom(definition: RoomDefinition): void {
    this.rooms.set(definition.id, definition);
  }

  /**
   * Load a room from a JSON string.
   */
  loadRoomFromJson(json: string): void {
    const definition: RoomDefinition = JSON.parse(json);
    this.loadRoom(definition);
  }

  /**
   * Get a loaded room definition.
   */
  getRoom(id: string): RoomDefinition | undefined {
    return this.rooms.get(id);
  }

  /**
   * List all loaded rooms.
   */
  listRooms(): RoomDefinition[] {
    return Array.from(this.rooms.values());
  }

  // ---------------------------------------------------------------------------
  // Room Lifecycle
  // ---------------------------------------------------------------------------

  /**
   * Start a room for a user. Creates the machine and session.
   */
  startRoom(roomId: string, userId: string): RoomInstance {
    const definition = this.rooms.get(roomId);
    if (!definition) {
      throw new Error(`Room ${roomId} not found`);
    }

    // Register machine if not already registered
    if (!this.engine.getMachineDefinition(definition.machine.id)) {
      this.engine.registerMachine(definition.machine);
    }

    // Create session
    const session = this.engine.createSession(
      definition.machine.id as MachineId,
      userId as any,
      { allowedCommands: definition.allowedTools }
    );

    // Set up web app if configured
    if (definition.webApp) {
      this.setupWebApp(session, definition);
    }

    // Create room instance
    const instance: RoomInstance = {
      definition,
      session,
      startTime: Date.now(),
      completedTasks: [],
      totalScore: 0,
    };

    this.activeRooms.set(session.getId(), instance);
    return instance;
  }

  /**
   * Get an active room instance by session ID.
   */
  getActiveRoom(sessionId: string): RoomInstance | undefined {
    return this.activeRooms.get(sessionId);
  }

  /**
   * Complete a room.
   */
  completeRoom(sessionId: string): RoomResult | undefined {
    const instance = this.activeRooms.get(sessionId);
    if (!instance) return undefined;

    const result: RoomResult = {
      roomId: instance.definition.id,
      roomName: instance.definition.name,
      completed: true,
      score: instance.totalScore,
      maxScore: instance.definition.points,
      tasksCompleted: instance.completedTasks.length,
      totalTasks: instance.definition.tasks.length,
      duration: Date.now() - instance.startTime,
      flagsCaptured: instance.session.getMachine().getCapturedFlags().length,
      totalFlags: instance.session.getMachine().getFlags().length,
    };

    this.engine.destroySession(sessionId as any, 'completed');
    this.activeRooms.delete(sessionId);
    return result;
  }

  // ---------------------------------------------------------------------------
  // Task Completion
  // ---------------------------------------------------------------------------

  /**
   * Check and update task completion based on a command result.
   * Returns list of newly completed tasks.
   */
  checkTaskCompletion(sessionId: string, commandOutput: string): RoomTask[] {
    const instance = this.activeRooms.get(sessionId);
    if (!instance) return [];

    const newlyCompleted: RoomTask[] = [];

    for (const task of instance.definition.tasks) {
      if (instance.completedTasks.includes(task.id)) continue;
      if (this.isTaskCompleted(task, instance, commandOutput)) {
        instance.completedTasks.push(task.id);
        instance.totalScore += task.points;
        newlyCompleted.push(task);
      }
    }

    return newlyCompleted;
  }

  /**
   * Manually mark a task as completed (for flag captures, etc.).
   */
  completeTask(sessionId: string, taskId: string): boolean {
    const instance = this.activeRooms.get(sessionId);
    if (!instance) return false;
    if (instance.completedTasks.includes(taskId)) return false;

    const task = instance.definition.tasks.find(t => t.id === taskId);
    if (!task) return false;

    instance.completedTasks.push(task.id);
    instance.totalScore += task.points;
    return true;
  }

  // ---------------------------------------------------------------------------
  // Hint System
  // ---------------------------------------------------------------------------

  /**
   * Get a hint for a specific task. Returns null if no hints remaining.
   */
  getHint(sessionId: string, taskId: string, hintIndex: number): string | null {
    const instance = this.activeRooms.get(sessionId);
    if (!instance) return null;

    const task = instance.definition.tasks.find(t => t.id === taskId);
    if (!task) return null;

    if (hintIndex >= 0 && hintIndex < task.hints.length) {
      return task.hints[hintIndex];
    }

    return null;
  }

  // ---------------------------------------------------------------------------
  // Progress
  // ---------------------------------------------------------------------------

  getProgress(sessionId: string): RoomProgress | undefined {
    const instance = this.activeRooms.get(sessionId);
    if (!instance) return undefined;

    return {
      roomId: instance.definition.id,
      roomName: instance.definition.name,
      currentTask: this.getCurrentTask(instance),
      completedTasks: instance.completedTasks.length,
      totalTasks: instance.definition.tasks.length,
      score: instance.totalScore,
      maxScore: instance.definition.points,
      flagsCaptured: instance.session.getMachine().getCapturedFlags().length,
      totalFlags: instance.session.getMachine().getFlags().length,
      duration: Date.now() - instance.startTime,
    };
  }

  // ---------------------------------------------------------------------------
  // Private Helpers
  // ---------------------------------------------------------------------------

  private setupWebApp(session: SimulationSession, definition: RoomDefinition): void {
    const webAppConfig = definition.webApp!;
    const database = session.getMachine().database;

    let pages: any[] = [];

    // SDK rooms express their web app as a template (see webapp.yaml).
    if ((webAppConfig as any).template) {
      pages = buildWebAppPages((webAppConfig as any).template, (webAppConfig as any).templateConfig ?? {});
    } else {
      // If the room specifies a vuln-website generator, use it directly
      const vulnPage = webAppConfig.pages.find(p => p.type === 'vuln-website');
      if (vulnPage) {
        const dbName = vulnPage.database ?? webAppConfig.pages[0]?.database ?? 'webapp';
        pages = createVulnWebsite(dbName);
      } else {
        for (const pageDef of webAppConfig.pages) {
          if (pageDef.type === 'static') {
            pages.push({
              path: pageDef.path,
              method: 'GET',
              handler: () => ({
                status: 200,
                headers: { 'Content-Type': 'text/html' },
                body: pageDef.content ?? '',
              }),
            });
          } else if (pageDef.type === 'sqli-login') {
            const loginPages = sqliLoginPage(pageDef.path, {
              loginQuery: pageDef.loginQuery ?? "SELECT * FROM users WHERE username='{username}' AND password='{password}'",
              database: pageDef.database ?? 'webapp',
              table: pageDef.table ?? 'users',
              loginFormHtml: pageDef.loginFormHtml ?? '<h1>Login</h1>',
              failHtml: pageDef.failHtml ?? '<h1>Login Failed</h1>',
              dashboardHtml: pageDef.dashboardHtml ?? '<h1>Dashboard</h1>',
            });
            pages.push(...loginPages);
          }
        }
      }
    }

    const webApp = new VirtualWebApp(
      {
        hostname: webAppConfig.hostname,
        port: webAppConfig.port,
        pages,
        sessionSecret: 'cyber-arena-secret',
      },
      database
    );

    session.getMachine().setWebApp(webApp);
  }

  private isTaskCompleted(task: RoomTask, instance: RoomInstance, commandOutput: string): boolean {
    const machine = instance.session.getMachine();

    switch (task.completion.type) {
      case 'flag-captured':
        return task.completion.target
          ? machine.getCapturedFlags().some(f => f.id === task.completion.target || f.name === task.completion.target)
          : machine.getCapturedFlags().length > 0;

      case 'vulnerability-exploited':
        return task.completion.target
          ? machine.getVulnerabilities().some(v => v.id === task.completion.target && machine.isVulnerabilityExploited(v.id))
          : false;

      case 'objective-completed':
        return task.completion.target
          ? machine.getCompletedObjectives().some(o => o.id === task.completion.target)
          : false;

      case 'command-executed':
        if (!task.completion.target) return false;
        try {
          return new RegExp(task.completion.target).test(commandOutput);
        } catch {
          return commandOutput.includes(task.completion.target);
        }

      default:
        return false;
    }
  }

  private getCurrentTask(instance: RoomInstance): RoomTask | null {
    for (const task of instance.definition.tasks) {
      if (!instance.completedTasks.includes(task.id)) {
        return task;
      }
    }
    return null;
  }
}

// ---------------------------------------------------------------------------
// Result Types
// ---------------------------------------------------------------------------

export interface RoomResult {
  roomId: string;
  roomName: string;
  completed: boolean;
  score: number;
  maxScore: number;
  tasksCompleted: number;
  totalTasks: number;
  duration: number;
  flagsCaptured: number;
  totalFlags: number;
}

export interface RoomProgress {
  roomId: string;
  roomName: string;
  currentTask: RoomTask | null;
  completedTasks: number;
  totalTasks: number;
  score: number;
  maxScore: number;
  flagsCaptured: number;
  totalFlags: number;
  duration: number;
}
