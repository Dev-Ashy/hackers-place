// ============================================================================
// COMMAND TYPES - Command parsing and execution types
// ============================================================================

import type { SessionId } from './machine.js';

// ---------------------------------------------------------------------------
// Parsed Command
// ---------------------------------------------------------------------------

export interface ParsedCommand {
  raw: string;
  name: string;           // e.g. "nmap", "ls", "cat"
  args: string[];         // Positional arguments
  flags: Record<string, string | boolean>;  // Named flags
  target?: string;        // Target IP/hostname if applicable
  redirects?: Redirect[];       // Output redirections (pipe, >, >>)
}

export interface Redirect {
  type: 'stdout' | 'stderr' | 'append';
  target: string;         // File path
}

// ---------------------------------------------------------------------------
// Command Definition (for plugin registration)
// ---------------------------------------------------------------------------

export interface CommandDefinition {
  name: string;
  aliases?: string[];     // e.g. ["ll"] for "ls -la"
  description: string;
  usage: string;
  category: CommandCategory;
  options: CommandOption[];
  examples: string[];
  minArgs?: number;
  maxArgs?: number;
}

export type CommandCategory =
  | 'filesystem'
  | 'network'
  | 'system'
  | 'web'
  | 'crypto'
  | 'exploit'
  | 'general';

export interface CommandOption {
  name: string;
  short?: string;         // e.g. "-v"
  long?: string;          // e.g. "--verbose"
  type: 'boolean' | 'string' | 'number';
  description: string;
  required?: boolean;
  default?: string | boolean | number;
}

// ---------------------------------------------------------------------------
// Command Result
// ---------------------------------------------------------------------------

export interface CommandResult {
  success: boolean;
  output: string;         // Text output for terminal display
  exitCode: number;       // 0 = success, non-zero = error
  stateChanges: StateChange[];
  duration: number;       // Simulated execution time in ms
  error?: string;
  metadata?: Record<string, any>;
}

// ---------------------------------------------------------------------------
// State Changes (what a command does to the simulation)
// ---------------------------------------------------------------------------

export type StateChangeType =
  | 'filesystem-write'
  | 'filesystem-delete'
  | 'filesystem-read'
  | 'port-scan'
  | 'service-discovered'
  | 'vulnerability-exploited'
  | 'flag-captured'
  | 'user-authenticated'
  | 'database-query'
  | 'database-dump'
  | 'privilege-escalation'
  | 'network-connection'
  | 'process-start'
  | 'process-kill'
  | 'credential-obtained'
  | 'custom';

export interface StateChange {
  type: StateChangeType;
  description: string;
  data: Record<string, any>;
  timestamp: number;
}

// ---------------------------------------------------------------------------
// Command Execution Context
// ---------------------------------------------------------------------------

export interface CommandContext {
  sessionId: SessionId;
  currentDirectory: string;
  currentUser: string;
  environment: Record<string, string>;
  history: string[];      // Previous commands in this session
  flagsCaptured: string[];// IDs of captured flags
}
