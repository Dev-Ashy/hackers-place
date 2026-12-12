// ============================================================================
// PLUGIN TYPES - Plugin system interfaces
// ============================================================================

import type { CommandDefinition, CommandResult, CommandContext } from './command.js';
import type { SimulationEngine } from '../engine/SimulationEngine.js';

// ---------------------------------------------------------------------------
// Plugin Manifest
// ---------------------------------------------------------------------------

export interface PluginManifest {
  id: string;
  name: string;
  version: string;
  type: PluginType;
  author: string;
  description: string;
  dependencies: string[];
  conflicts: string[];
}

export type PluginType = 'tool' | 'vulnerability' | 'machine' | 'service';

// ---------------------------------------------------------------------------
// Plugin Interface
// ---------------------------------------------------------------------------

export interface Plugin {
  manifest: PluginManifest;
  initialize(context: PluginContext): Promise<void>;
  destroy(): Promise<void>;
}

// ---------------------------------------------------------------------------
// Tool Plugin (extends Plugin with command support)
// ---------------------------------------------------------------------------

export interface ToolPlugin extends Plugin {
  manifest: PluginManifest & { type: 'tool' };
  getCommands(): CommandDefinition[];
  executeCommand(commandName: string, rawInput: string, context: CommandContext, engine: SimulationEngine): Promise<CommandResult>;
  help(commandName?: string): string;
}

// ---------------------------------------------------------------------------
// Vulnerability Plugin
// ---------------------------------------------------------------------------

export interface VulnerabilityPlugin extends Plugin {
  manifest: PluginManifest & { type: 'vulnerability' };
  checkPrerequisites(engine: SimulationEngine, sessionId: string): boolean;
  exploit(engine: SimulationEngine, sessionId: string, params: Record<string, any>): Promise<ExploitResult>;
}

export interface ExploitResult {
  success: boolean;
  output: string;
  flagId?: string;
  stateChanges: any[];
}

// ---------------------------------------------------------------------------
// Service Plugin
// ---------------------------------------------------------------------------

export interface ServicePlugin extends Plugin {
  manifest: PluginManifest & { type: 'service' };
  handleConnection(data: Buffer): Buffer;
  getBanner(): string;
  getServiceInfo(): { name: string; version: string; port: number };
}

// ---------------------------------------------------------------------------
// Plugin Context (provided to plugins during initialization)
// ---------------------------------------------------------------------------

export interface PluginContext {
  engine: SimulationEngine;
  logger: Logger;
}

// ---------------------------------------------------------------------------
// Logger Interface
// ---------------------------------------------------------------------------

export interface Logger {
  info(message: string, ...args: any[]): void;
  warn(message: string, ...args: any[]): void;
  error(message: string, ...args: any[]): void;
  debug(message: string, ...args: any[]): void;
}
