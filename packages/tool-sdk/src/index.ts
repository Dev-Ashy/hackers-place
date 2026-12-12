// ============================================================================
// TOOL SDK - Barrel Export
// ============================================================================

// Types and interfaces
export type {
  ToolConfig,
  CommandConfig,
  OptionConfig,
  ToolAdapter,
  ToolRegistrationResult,
  ToolLogger,
} from './types.js';

// Helpers
export { createToolPlugin, defaultLogger } from './types.js';

// Registry
export { ToolRegistry } from './registry.js';

// Built-in tools
export { createPingTool } from './tools/ping/PingTool.js';
export { createNetcatTool } from './tools/netcat/NetcatTool.js';
export { createSshTool } from './tools/ssh/SshTool.js';
export { createGobusterTool } from './tools/gobuster/GobusterTool.js';

// Re-export relevant types from simulation-engine
export type {
  ToolPlugin,
  PluginManifest,
  PluginContext,
} from '@cyber-arena/simulation-engine/types/plugins';

export type {
  CommandDefinition,
  CommandResult,
  CommandContext,
  CommandOption,
} from '@cyber-arena/simulation-engine/types/command';
