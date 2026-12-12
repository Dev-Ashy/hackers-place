// ============================================================================
// SIMULATION ENGINE - The main orchestrator
// ============================================================================
// This is the top-level API. It creates sessions, manages plugins,
// and provides the public interface for the simulation system.
// The engine knows nothing about UI, HTTP, or databases.
// ============================================================================

import type { MachineDefinition, MachineId, SessionId, UserId } from '../types/machine.js';
import type { CommandDefinition } from '../types/command.js';
import { EventBus } from './EventBus.js';
import { PluginRegistry } from './PluginRegistry.js';
import { CommandProcessor } from './CommandProcessor.js';
import { SimulationSession } from './SimulationSession.js';
import { Machine } from '../virtual/Machine.js';

export class SimulationEngine {
  private eventBus: EventBus;
  private pluginRegistry: PluginRegistry;
  private commandProcessor: CommandProcessor;
  private machines: Map<MachineId, MachineDefinition>;
  private sessions: Map<SessionId, SimulationSession>;
  private sessionCounter: number;

  constructor() {
    this.eventBus = new EventBus();
    this.pluginRegistry = new PluginRegistry();
    this.commandProcessor = new CommandProcessor();
    this.machines = new Map();
    this.sessions = new Map();
    this.sessionCounter = 0;
  }

  // ---------------------------------------------------------------------------
  // Machine Registration
  // ---------------------------------------------------------------------------

  /**
   * Register a machine definition. This creates the template for rooms.
   */
  registerMachine(definition: MachineDefinition): void {
    this.machines.set(definition.id, JSON.parse(JSON.stringify(definition)));
  }

  /**
   * Get a registered machine definition.
   */
  getMachineDefinition(id: MachineId): MachineDefinition | undefined {
    return this.machines.get(id);
  }

  /**
   * List all registered machine definitions.
   */
  listMachines(): MachineDefinition[] {
    return Array.from(this.machines.values());
  }

  // ---------------------------------------------------------------------------
  // Session Management
  // ---------------------------------------------------------------------------

  /**
   * Create a new simulation session. Each call creates an isolated machine clone.
   */
  createSession(
    machineId: MachineId,
    userId: UserId,
    options: { allowedCommands?: string[] } = {}
  ): SimulationSession {
    const definition = this.machines.get(machineId);
    if (!definition) {
      throw new Error(`Machine ${machineId} not registered`);
    }

    // Create isolated clone of the machine
    const machine = new Machine(definition);

    // Generate session ID
    this.sessionCounter++;
    const sessionId = `session-${this.sessionCounter}-${Date.now()}` as SessionId;

    // Default allowed commands (all builtins + registered tool commands)
    const allowedCommands = options.allowedCommands ?? this.getDefaultAllowedCommands();

    // Create session
    const session = new SimulationSession(
      sessionId,
      userId,
      machine,
      this,
      allowedCommands
    );

    this.sessions.set(sessionId, session);

    // Emit event
    this.eventBus.emit({
      type: 'session-created',
      sessionId,
      machineId,
      userId,
      timestamp: Date.now(),
    });

    return session;
  }

  /**
   * Get a session by ID.
   */
  getSession(sessionId: SessionId): SimulationSession | undefined {
    return this.sessions.get(sessionId);
  }

  /**
   * Create a free-play (demo) session that allows every builtin and every
   * registered tool command. Used by DEMO / FREE PLAY mode where there are no
   * room restrictions — the student can explore without limits.
   */
  createFreePlaySession(machineId: MachineId, userId: UserId): SimulationSession {
    const allowedCommands = [
      ...this.commandProcessor.getBuiltinCommandNames(),
      ...this.pluginRegistry.getAllCommands().map((c) => c.name),
    ];
    return this.createSession(machineId, userId, { allowedCommands });
  }

  /**
   * End a session.
   */
  destroySession(sessionId: SessionId, reason: 'completed' | 'abandoned' | 'timeout' | 'reset'): void {
    const session = this.sessions.get(sessionId);
    if (!session) return;

    this.eventBus.emit({
      type: 'session-destroyed',
      sessionId,
      reason,
      timestamp: Date.now(),
    });

    this.sessions.delete(sessionId);
  }

  /**
   * List all active sessions.
   */
  listSessions(): SimulationSession[] {
    return Array.from(this.sessions.values());
  }

  // ---------------------------------------------------------------------------
  // Plugin Management
  // ---------------------------------------------------------------------------

  /**
   * Register a plugin.
   */
  async registerPlugin(plugin: any): Promise<void> {
    await this.pluginRegistry.register(plugin, this);

    // Wire tool commands into the command processor
    if (plugin.manifest.type === 'tool' && plugin.getCommands) {
      this.commandProcessor.registerTool(plugin);
    }
  }

  /**
   * Get the plugin registry.
   */
  getPluginRegistry(): PluginRegistry {
    return this.pluginRegistry;
  }

  // ---------------------------------------------------------------------------
  // Command Processing
  // ---------------------------------------------------------------------------

  /**
   * Get the command processor.
   */
  getCommandProcessor(): CommandProcessor {
    return this.commandProcessor;
  }

  /**
   * Get all available command definitions.
   */
  getAvailableCommands(): CommandDefinition[] {
    return this.pluginRegistry.getAllCommands();
  }

  // ---------------------------------------------------------------------------
  // Event System
  // ---------------------------------------------------------------------------

  /**
   * Get the event bus.
   */
  getEventBus(): EventBus {
    return this.eventBus;
  }

  // ---------------------------------------------------------------------------
  // State
  // ---------------------------------------------------------------------------

  /**
   * Get engine statistics.
   */
  getStats(): EngineStats {
    return {
      registeredMachines: this.machines.size,
      activeSessions: this.sessions.size,
      registeredPlugins: this.pluginRegistry.getCounts(),
      totalCommandsRegistered: this.commandProcessor.getRegisteredCommands().length,
    };
  }

  // ---------------------------------------------------------------------------
  // Cleanup
  // ---------------------------------------------------------------------------

  /**
   * Destroy all sessions and plugins.
   */
  async destroy(): Promise<void> {
    for (const [id] of this.sessions) {
      this.destroySession(id, 'abandoned');
    }
    await this.pluginRegistry.destroyAll();
    this.eventBus.clear();
  }

  // ---------------------------------------------------------------------------
  // Private Helpers
  // ---------------------------------------------------------------------------

  private getDefaultAllowedCommands(): string[] {
    const builtins = [
      'ls', 'cd', 'pwd', 'cat', 'echo', 'whoami', 'id', 'hostname',
      'uname', 'ifconfig', 'ip', 'ps', 'clear', 'help', 'find', 'grep',
      'head', 'tail',
    ];

    const toolCommands = this.pluginRegistry.getAllCommands().map((c) => c.name);

    return [...builtins, ...toolCommands];
  }
}

// ---------------------------------------------------------------------------
// Engine Stats
// ---------------------------------------------------------------------------

export interface EngineStats {
  registeredMachines: number;
  activeSessions: number;
  registeredPlugins: {
    total: number;
    tools: number;
    vulns: number;
    services: number;
  };
  totalCommandsRegistered: number;
}
