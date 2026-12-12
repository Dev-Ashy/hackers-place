// ============================================================================
// SIMULATION STATE - The complete state of a simulation session
// ============================================================================

import type { MachineId, SessionId, UserId } from './machine.js';
import type { StateChange } from './command.js';

// ---------------------------------------------------------------------------
// Simulation State (serializable snapshot of a session)
// ---------------------------------------------------------------------------

export interface SimulationState {
  sessionId: SessionId;
  machineId: MachineId;
  userId: UserId;

  // Current state
  currentDirectory: string;
  currentUser: string;
  environment: Record<string, string>;

  // Discovery state (what the student has learned)
  discoveredPorts: number[];
  discoveredServices: string[];
  discoveredHostnames: string[];
  authenticatedUsers: string[];
  capturedFlags: string[];
  exploitedVulnerabilities: string[];
  completedObjectives: string[];

  // Accumulated data
  credentialsFound: Record<string, string>;  // e.g. { "admin:password123" }
  databaseDumped: Record<string, any[]>;
  filesRead: string[];
  filesModified: string[];

  // Process state
  runningProcesses: ProcessInfo[];
  activeConnections: ConnectionInfo[];

  // Metadata
  commandsRun: number;
  hintsUsed: number;
  startedAt: number;
  lastActivityAt: number;
}

// ---------------------------------------------------------------------------
// Process Info (simulated running process)
// ---------------------------------------------------------------------------

export interface ProcessInfo {
  pid: number;
  name: string;
  user: string;
  command: string;
  startedAt: number;
}

// ---------------------------------------------------------------------------
// Connection Info (simulated network connection)
// ---------------------------------------------------------------------------

export interface ConnectionInfo {
  localIp: string;
  localPort: number;
  remoteIp: string;
  remotePort: number;
  protocol: string;
  state: string;
}

// ---------------------------------------------------------------------------
// State Snapshot (for checkpointing)
// ---------------------------------------------------------------------------

export interface StateSnapshot {
  checkpointId: string;
  sessionId: SessionId;
  state: SimulationState;
  timestamp: number;
  commandIndex: number;
}
