// ============================================================================
// STATE MANAGER - Tracks simulation state changes over time
// ============================================================================
// Uses event sourcing pattern. Every state change is recorded as an event.
// Supports snapshots, replay, and rollback.
// ============================================================================

import type { SimulationState, StateSnapshot } from '../types/simulation.js';
import type { StateChange, CommandResult } from '../types/command.js';
import type { SessionId } from '../types/machine.js';

export class StateManager {
  private state: SimulationState;
  private history: StateChangeEvent[];
  private snapshots: StateSnapshot[];
  private sessionId: SessionId;

  constructor(sessionId: SessionId, initialState: SimulationState) {
    this.sessionId = sessionId;
    this.state = JSON.parse(JSON.stringify(initialState));
    this.history = [];
    this.snapshots = [];
  }

  // ---------------------------------------------------------------------------
  // State Access
  // ---------------------------------------------------------------------------

  getState(): SimulationState {
    return JSON.parse(JSON.stringify(this.state));
  }

  // ---------------------------------------------------------------------------
  // State Mutations
  // ---------------------------------------------------------------------------

  /**
   * Apply a list of state changes from a command result.
   */
  applyStateChanges(changes: StateChange[]): void {
    for (const change of changes) {
      this.applySingleChange(change);
    }
  }

  /**
   * Record a command execution and its state changes.
   */
  recordCommand(command: string, result: CommandResult): void {
    this.applyStateChanges(result.stateChanges);

    const event: StateChangeEvent = {
      type: 'command',
      command,
      success: result.success,
      stateChanges: result.stateChanges,
      timestamp: Date.now(),
    };
    this.history.push(event);
  }

  /**
   * Mark a flag as captured.
   */
  captureFlag(flagId: string, flagName: string, flagValue: string): void {
    if (!this.state.capturedFlags.includes(flagId)) {
      this.state.capturedFlags.push(flagId);
      this.history.push({
        type: 'flag-captured',
        flagId,
        flagName,
        flagValue,
        timestamp: Date.now(),
      });
    }
  }

  /**
   * Record a port discovery.
   */
  discoverPort(port: number): void {
    if (!this.state.discoveredPorts.includes(port)) {
      this.state.discoveredPorts.push(port);
    }
  }

  /**
   * Record a service discovery.
   */
  discoverService(serviceName: string): void {
    if (!this.state.discoveredServices.includes(serviceName)) {
      this.state.discoveredServices.push(serviceName);
    }
  }

  /**
   * Record a hostname discovery.
   */
  discoverHostname(hostname: string): void {
    if (!this.state.discoveredHostnames.includes(hostname)) {
      this.state.discoveredHostnames.push(hostname);
    }
  }

  /**
   * Record user authentication.
   */
  authenticateUser(username: string): void {
    if (!this.state.authenticatedUsers.includes(username)) {
      this.state.authenticatedUsers.push(username);
    }
  }

  /**
   * Record a vulnerability exploitation.
   */
  exploitVulnerability(vulnId: string): void {
    if (!this.state.exploitedVulnerabilities.includes(vulnId)) {
      this.state.exploitedVulnerabilities.push(vulnId);
    }
  }

  /**
   * Complete an objective.
   */
  completeObjective(objectiveId: string): void {
    if (!this.state.completedObjectives.includes(objectiveId)) {
      this.state.completedObjectives.push(objectiveId);
    }
  }

  /**
   * Record a credential being found.
   */
  recordCredential(key: string, value: string): void {
    this.state.credentialsFound[key] = value;
  }

  /**
   * Record a file being read.
   */
  recordFileRead(path: string): void {
    if (!this.state.filesRead.includes(path)) {
      this.state.filesRead.push(path);
    }
  }

  /**
   * Record a database dump.
   */
  recordDatabaseDump(dbName: string, data: any[]): void {
    this.state.databaseDumped[dbName] = data;
  }

  // ---------------------------------------------------------------------------
  // Checkpointing
  // ---------------------------------------------------------------------------

  /**
   * Create a snapshot of the current state.
   */
  createSnapshot(checkpointId: string): StateSnapshot {
    const snapshot: StateSnapshot = {
      checkpointId,
      sessionId: this.sessionId,
      state: this.getState(),
      timestamp: Date.now(),
      commandIndex: this.history.length,
    };
    this.snapshots.push(snapshot);
    return snapshot;
  }

  /**
   * Restore state from a snapshot.
   */
  restoreSnapshot(checkpointId: string): boolean {
    const snapshot = this.snapshots.find((s) => s.checkpointId === checkpointId);
    if (!snapshot) return false;

    this.state = JSON.parse(JSON.stringify(snapshot.state));
    this.history = this.history.slice(0, snapshot.commandIndex);
    return true;
  }

  /**
   * Reset to initial state.
   */
  reset(): void {
    // Find the first snapshot or keep the initial state
    if (this.snapshots.length > 0) {
      this.state = JSON.parse(JSON.stringify(this.snapshots[0].state));
    }
    this.history = [];
    // Keep snapshots for potential rollback
  }

  // ---------------------------------------------------------------------------
  // History
  // ---------------------------------------------------------------------------

  getHistory(): StateChangeEvent[] {
    return [...this.history];
  }

  getCommandCount(): number {
    return this.history.filter((e) => e.type === 'command').length;
  }

  // ---------------------------------------------------------------------------
  // Private Helpers
  // ---------------------------------------------------------------------------

  private applySingleChange(change: StateChange): void {
    this.state.lastActivityAt = Date.now();

    switch (change.type) {
      case 'filesystem-read':
        this.recordFileRead(change.data.path);
        break;
      case 'port-scan':
        if (change.data.ports) {
          for (const port of change.data.ports) {
            this.discoverPort(port);
          }
        }
        break;
      case 'service-discovered':
        this.discoverService(change.data.service);
        break;
      case 'flag-captured':
        this.captureFlag(change.data.flagId, change.data.flagName, change.data.flagValue);
        break;
      case 'vulnerability-exploited':
        this.exploitVulnerability(change.data.vulnerabilityId);
        break;
      case 'user-authenticated':
        this.authenticateUser(change.data.username);
        break;
      case 'privilege-escalation':
        this.state.currentUser = change.data.currentUser ?? 'root';
        break;
      case 'database-dump':
        this.recordDatabaseDump(change.data.database, change.data.rows);
        break;
      case 'credential-obtained':
        this.recordCredential(change.data.key, change.data.value);
        break;
      default:
        break;
    }
  }
}

// ---------------------------------------------------------------------------
// State Change Event (history entry)
// ---------------------------------------------------------------------------

export interface StateChangeEvent {
  type: 'command' | 'flag-captured';
  command?: string;
  success?: boolean;
  flagId?: string;
  flagName?: string;
  flagValue?: string;
  stateChanges?: StateChange[];
  timestamp: number;
}
