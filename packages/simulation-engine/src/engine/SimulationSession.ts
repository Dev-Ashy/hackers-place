// ============================================================================
// SIMULATION SESSION - Per-user isolated simulation instance
// ============================================================================
// Each student gets their own session with an isolated copy of the machine.
// Commands executed in one session don't affect other sessions.
// ============================================================================

import type { SessionId, UserId, MachineId, FlagId } from '../types/machine.js';
import type { CommandResult } from '../types/command.js';
import type { SimulationState } from '../types/simulation.js';
import { Machine } from '../virtual/Machine.js';
import { StateManager } from './StateManager.js';
import { CommandProcessor } from './CommandProcessor.js';
import type { SimulationEngine } from './SimulationEngine.js';

export class SimulationSession {
  private id: SessionId;
  private userId: UserId;
  private machine: Machine;
  private stateManager: StateManager;
  private commandHistory: string[] = [];
  private allowedCommands: Set<string>;
  private startTime: number;
  private engine: SimulationEngine;

  constructor(
    id: SessionId,
    userId: UserId,
    machine: Machine,
    engine: SimulationEngine,
    allowedCommands: string[]
  ) {
    this.id = id;
    this.userId = userId;
    this.machine = machine; // Already a clone from the engine
    this.engine = engine;
    this.allowedCommands = new Set(allowedCommands);
    this.startTime = Date.now();

    // Initialize state manager with initial state
    const initialState: SimulationState = {
      sessionId: id,
      machineId: machine.id,
      userId,
      currentDirectory: machine.fs.getCurrentDirectory(),
      currentUser: machine.users.getCurrentUsername(),
      environment: {},
      discoveredPorts: [],
      discoveredServices: [],
      discoveredHostnames: [],
      authenticatedUsers: [],
      capturedFlags: [],
      exploitedVulnerabilities: [],
      completedObjectives: [],
      credentialsFound: {},
      databaseDumped: {},
      filesRead: [],
      filesModified: [],
      runningProcesses: [],
      activeConnections: [],
      commandsRun: 0,
      hintsUsed: 0,
      startedAt: Date.now(),
      lastActivityAt: Date.now(),
    };

    this.stateManager = new StateManager(id, initialState);
  }

  // ---------------------------------------------------------------------------
  // Identity
  // ---------------------------------------------------------------------------

  getId(): SessionId {
    return this.id;
  }

  getUserId(): UserId {
    return this.userId;
  }

  getEngine(): SimulationEngine {
    return this.engine;
  }

  // ---------------------------------------------------------------------------
  // Machine Access
  // ---------------------------------------------------------------------------

  getMachine(): Machine {
    return this.machine;
  }

  // ---------------------------------------------------------------------------
  // Command Execution
  // ---------------------------------------------------------------------------

  /**
   * Execute a command in this session.
   */
  async executeCommand(rawCommand: string): Promise<CommandResult> {
    await this.runInitScriptOnce();
    this.commandHistory.push(rawCommand);
    this.stateManager.getState().commandsRun++;
    this.stateManager.getState().lastActivityAt = Date.now();

    const processor = this.engine.getCommandProcessor();
    const result = await processor.process(rawCommand, this);

    // Auto-capture any flag whose value appears in the command output.
    // This makes "flag-captured" objectives/tasks work naturally when a
    // student reads a file (e.g. `cat flag.txt`) or fetches a web response
    // (e.g. `curl /flag`) that contains the flag value.
    this.captureFlagsFromOutput(result.output);

    // Record the command and its state changes
    this.stateManager.recordCommand(rawCommand, result);

    return result;
  }

  private initScriptRan = false;

  /**
   * Run the machine's boot script (MachineDefinition.initScript) once, before
   * the first user command. Commands run as root and are not recorded in the
   * command history; individual failures are swallowed so a broken boot script
   * can never block the session.
   */
  private async runInitScriptOnce(): Promise<void> {
    if (this.initScriptRan) return;
    this.initScriptRan = true;
    const script = this.machine.getInitScript();
    if (script.length === 0) return;
    const users = this.machine.users;
    const original = users.getCurrentUsername();
    const processor = this.engine.getCommandProcessor();
    // Boot scripts run as root when a root account exists, otherwise as the
    // session's starting user (Windows machines have no 'root' user).
    const asRoot = !!users.getByUsername('root');
    if (asRoot) users.switchUser('root');
    try {
      for (const cmd of script) {
        try {
          await processor.process(cmd, this);
        } catch {
          // ignore — boot scripts must never block the session
        }
      }
    } finally {
      users.switchUser(original);
    }
  }

  /**
   * Capture every flag whose value appears in the given command output.
   */
  private captureFlagsFromOutput(output: string): void {
    if (!output) return;
    for (const flag of this.machine.getFlags()) {
      if (flag.isCaptured) continue;
      if (flag.value && output.includes(flag.value)) {
        this.machine.captureFlag(flag.id, this.userId);
      }
    }
  }

  /**
   * Check if a command is allowed in this session.
   */
  isCommandAllowed(commandName: string): boolean {
    if (this.allowedCommands.has(commandName) || commandName === 'help' || commandName === 'clear') {
      return true;
    }
    // Registered tool plugins (nmap, curl, ping, …) are part of the machine's
    // real toolset and should work in every room unless explicitly restricted
    // by the room's allowed list. The per-room allow-list only gates builtins.
    return this.engine.getCommandProcessor().getRegisteredToolCommands().includes(commandName);
  }

  // ---------------------------------------------------------------------------
  // State
  // ---------------------------------------------------------------------------

  getState(): SimulationState {
    return this.stateManager.getState();
  }

  getStateManager(): StateManager {
    return this.stateManager;
  }

  getEnvironment(): Record<string, string> {
    return this.stateManager.getState().environment;
  }

  // ---------------------------------------------------------------------------
  // Command History
  // ---------------------------------------------------------------------------

  getCommandHistory(): string[] {
    return [...this.commandHistory];
  }

  // ---------------------------------------------------------------------------
  // Flags
  // ---------------------------------------------------------------------------

  getCapturedFlagIds(): string[] {
    return [...this.stateManager.getState().capturedFlags];
  }

  hasCapturedFlag(flagId: FlagId): boolean {
    return this.stateManager.getState().capturedFlags.includes(flagId);
  }

  // ---------------------------------------------------------------------------
  // Checkpointing
  // ---------------------------------------------------------------------------

  saveCheckpoint(checkpointId: string): void {
    this.stateManager.createSnapshot(checkpointId);
  }

  restoreCheckpoint(checkpointId: string): boolean {
    const success = this.stateManager.restoreSnapshot(checkpointId);
    if (success) {
      // Restore machine state from the snapshot
      // (machine state is restored via state manager)
    }
    return success;
  }

  reset(): void {
    this.stateManager.reset();
    this.commandHistory = [];
  }

  // ---------------------------------------------------------------------------
  // Session Status
  // ---------------------------------------------------------------------------

  getDuration(): number {
    return Date.now() - this.startTime;
  }

  getCommandCount(): number {
    return this.commandHistory.length;
  }

  isComplete(): boolean {
    return this.machine.isComplete();
  }
}
