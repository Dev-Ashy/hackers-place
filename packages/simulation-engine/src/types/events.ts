// ============================================================================
// EVENT TYPES - Event system types for the simulation engine
// ============================================================================

import type { SessionId, UserId, MachineId } from './machine.js';
import type { StateChange } from './command.js';

// ---------------------------------------------------------------------------
// Event Types
// ---------------------------------------------------------------------------

export type SimulationEventType =
  | 'session-created'
  | 'session-destroyed'
  | 'command-executed'
  | 'state-changed'
  | 'flag-captured'
  | 'vulnerability-exploited'
  | 'objective-completed'
  | 'room-completed'
  | 'error'
  | 'checkpoint-saved'
  | 'checkpoint-restored'
  | 'session-reset';

// ---------------------------------------------------------------------------
// Event Payloads
// ---------------------------------------------------------------------------

export interface SessionCreatedEvent {
  type: 'session-created';
  sessionId: SessionId;
  machineId: MachineId;
  userId: UserId;
  timestamp: number;
}

export interface SessionDestroyedEvent {
  type: 'session-destroyed';
  sessionId: SessionId;
  reason: 'completed' | 'abandoned' | 'timeout' | 'reset';
  timestamp: number;
}

export interface CommandExecutedEvent {
  type: 'command-executed';
  sessionId: SessionId;
  command: string;
  success: boolean;
  exitCode: number;
  stateChanges: StateChange[];
  timestamp: number;
  duration: number;
}

export interface StateChangedEvent {
  type: 'state-changed';
  sessionId: SessionId;
  changes: StateChange[];
  timestamp: number;
}

export interface FlagCapturedEvent {
  type: 'flag-captured';
  sessionId: SessionId;
  flagId: string;
  flagName: string;
  flagValue: string;
  points: number;
  timestamp: number;
}

export interface VulnerabilityExploitedEvent {
  type: 'vulnerability-exploited';
  sessionId: SessionId;
  vulnerabilityId: string;
  vulnerabilityName: string;
  severity: string;
  timestamp: number;
}

export interface ObjectiveCompletedEvent {
  type: 'objective-completed';
  sessionId: SessionId;
  objectiveId: string;
  description: string;
  points: number;
  timestamp: number;
}

export interface RoomCompletedEvent {
  type: 'room-completed';
  sessionId: SessionId;
  totalScore: number;
  flagsCaptured: number;
  totalFlags: number;
  duration: number;
  timestamp: number;
}

export interface ErrorEvent {
  type: 'error';
  sessionId?: SessionId;
  error: string;
  code?: string;
  timestamp: number;
}

export interface CheckpointEvent {
  type: 'checkpoint-saved' | 'checkpoint-restored';
  sessionId: SessionId;
  checkpointId: string;
  timestamp: number;
}

export interface SessionResetEvent {
  type: 'session-reset';
  sessionId: SessionId;
  timestamp: number;
}

// ---------------------------------------------------------------------------
// Union Type
// ---------------------------------------------------------------------------

export type SimulationEvent =
  | SessionCreatedEvent
  | SessionDestroyedEvent
  | CommandExecutedEvent
  | StateChangedEvent
  | FlagCapturedEvent
  | VulnerabilityExploitedEvent
  | ObjectiveCompletedEvent
  | RoomCompletedEvent
  | ErrorEvent
  | CheckpointEvent
  | SessionResetEvent;

// ---------------------------------------------------------------------------
// Event Handler
// ---------------------------------------------------------------------------

export type EventHandler<T extends SimulationEvent = SimulationEvent> = {
  (event: T): void | Promise<void>;
};

// ---------------------------------------------------------------------------
// Event Filter
// ---------------------------------------------------------------------------

export interface EventFilter {
  types?: SimulationEventType[];
  sessionIds?: SessionId[];
}
