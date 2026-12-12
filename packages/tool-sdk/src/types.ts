// ============================================================================
// TOOL SDK TYPES - Declarative tool configuration and adapter interfaces
// ============================================================================
// These types allow tools to be defined as JSON config and loaded dynamically.
// The adapter pattern bridges declarative config to the ToolPlugin interface.
// ============================================================================

import type {
  ToolPlugin,
  PluginManifest,
  PluginContext,
} from '@cyber-arena/simulation-engine/types/plugins';
import type {
  CommandDefinition,
  CommandResult,
  CommandContext,
} from '@cyber-arena/simulation-engine/types/command';
import type { SimulationEngine } from '@cyber-arena/simulation-engine/engine/SimulationEngine';

// ---------------------------------------------------------------------------
// Tool Configuration (declarative)
// ---------------------------------------------------------------------------

export interface ToolConfig {
  /** Unique tool identifier, e.g. "tool-ping" */
  id: string;
  /** Display name, e.g. "ping" */
  name: string;
  /** Semantic version */
  version: string;
  /** Tool author */
  author: string;
  /** Human-readable description */
  description: string;
  /** Commands this tool provides */
  commands: CommandConfig[];
  /** Dependencies (other tool IDs) */
  dependencies?: string[];
  /** Tools this conflicts with */
  conflicts?: string[];
  /** Category label */
  category?: string;
}

export interface CommandConfig {
  /** Command name (must match the command the user types) */
  name: string;
  /** Aliases (e.g. ["ll"] for "ls") */
  aliases?: string[];
  /** Short description */
  description: string;
  /** Usage string */
  usage: string;
  /** Command category */
  category: CommandCategory;
  /** Supported flags/options */
  options?: OptionConfig[];
  /** Example invocations */
  examples?: string[];
  /** Minimum positional arguments */
  minArgs?: number;
  /** Maximum positional arguments */
  maxArgs?: number;
}

export interface OptionConfig {
  /** Option name */
  name: string;
  /** Short flag, e.g. "-v" */
  short?: string;
  /** Long flag, e.g. "--verbose" */
  long?: string;
  /** Value type */
  type: 'boolean' | 'string' | 'number';
  /** Description */
  description: string;
  /** Whether the option is required */
  required?: boolean;
  /** Default value */
  default?: string | boolean | number;
}

// Re-export CommandCategory from simulation-engine
type CommandCategory =
  | 'filesystem'
  | 'network'
  | 'system'
  | 'web'
  | 'crypto'
  | 'exploit'
  | 'general';

// ---------------------------------------------------------------------------
// Tool Adapter Interface
// ---------------------------------------------------------------------------
// An adapter bridges ToolConfig to ToolPlugin.
// It provides the logic for executing commands.

export interface ToolAdapter {
  /** Called once when the tool is loaded */
  initialize(context: PluginContext): Promise<void>;
  /** Called when the tool is unloaded */
  destroy(): Promise<void>;
  /**
   * Execute a command
   * @param commandName - The command being executed
   * @param rawInput - The raw command string
   * @param context - Current command context
   * @param engine - Simulation engine reference
   */
  execute(
    commandName: string,
    rawInput: string,
    context: CommandContext,
    engine: SimulationEngine
  ): Promise<CommandResult>;
}

// ---------------------------------------------------------------------------
// Tool Registration Result
// ---------------------------------------------------------------------------

export interface ToolRegistrationResult {
  success: boolean;
  toolId: string;
  error?: string;
  commandsRegistered: string[];
}

// ---------------------------------------------------------------------------
// Tool SDK Logger
// ---------------------------------------------------------------------------

export interface ToolLogger {
  info(message: string, ...args: any[]): void;
  warn(message: string, ...args: any[]): void;
  error(message: string, ...args: any[]): void;
  debug(message: string, ...args: any[]): void;
}

// ---------------------------------------------------------------------------
// Default Logger
// ---------------------------------------------------------------------------

export const defaultLogger: ToolLogger = {
  info: (msg, ...args) => console.log(`[tool-sdk:info] ${msg}`, ...args),
  warn: (msg, ...args) => console.warn(`[tool-sdk:warn] ${msg}`, ...args),
  error: (msg, ...args) => console.error(`[tool-sdk:error] ${msg}`, ...args),
  debug: (msg, ...args) => {}, // Silent by default
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Convert a ToolConfig + ToolAdapter into a ToolPlugin.
 */
export function createToolPlugin(
  config: ToolConfig,
  adapter: ToolAdapter
): ToolPlugin {
  const manifest: PluginManifest & { type: 'tool' } = {
    id: config.id,
    name: config.name,
    version: config.version,
    type: 'tool',
    author: config.author,
    description: config.description,
    dependencies: config.dependencies ?? [],
    conflicts: config.conflicts ?? [],
  };

  const commandDefs: CommandDefinition[] = config.commands.map(cmd => ({
    name: cmd.name,
    aliases: cmd.aliases,
    description: cmd.description,
    usage: cmd.usage,
    category: cmd.category as CommandCategory,
    options: (cmd.options ?? []).map(opt => ({
      name: opt.name,
      short: opt.short,
      long: opt.long,
      type: opt.type,
      description: opt.description,
      required: opt.required,
      default: opt.default,
    })),
    examples: cmd.examples ?? [],
    minArgs: cmd.minArgs,
    maxArgs: cmd.maxArgs,
  }));

  return {
    manifest,
    initialize: adapter.initialize.bind(adapter),
    destroy: adapter.destroy.bind(adapter),
    getCommands: () => commandDefs,
    executeCommand: adapter.execute.bind(adapter),
    help: (commandName?: string) => {
      if (!commandName) {
        return `${config.name} ${config.version} - ${config.description}\n` +
          `Usage: ${config.commands[0]?.usage ?? config.name}`;
      }
      const cmd = commandDefs.find(c => c.name === commandName);
      if (!cmd) return `${config.name}: unknown command '${commandName}'`;
      return `${cmd.name} - ${cmd.description}\nUsage: ${cmd.usage}\n` +
        cmd.examples.map(e => `  ${e}`).join('\n');
    },
  };
}
