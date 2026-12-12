// ============================================================================
// TOOL REGISTRY - Manages tool registration, loading, and lookup
// ============================================================================
// Provides:
// - Register tools as ToolPlugin instances
// - Load tools from ToolConfig + ToolAdapter pairs
// - Load tools from JSON config files (bulk loading)
// - Lookup tools by ID or command name
// - Resolve dependency order
// ============================================================================

import type { ToolPlugin } from '@cyber-arena/simulation-engine/types/plugins';
import type { SimulationEngine } from '@cyber-arena/simulation-engine/engine/SimulationEngine';
import type { PluginContext, Logger } from '@cyber-arena/simulation-engine/types/plugins';
import {
  type ToolConfig,
  type ToolAdapter,
  type ToolRegistrationResult,
  type ToolLogger,
  createToolPlugin,
  defaultLogger,
} from './types.js';

// ---------------------------------------------------------------------------
// Tool Registry
// ---------------------------------------------------------------------------

export class ToolRegistry {
  private tools: Map<string, ToolPlugin> = new Map();
  private commandIndex: Map<string, string> = new Map(); // command name → tool ID
  private initialized: boolean = false;
  private logger: ToolLogger;

  constructor(logger?: ToolLogger) {
    this.logger = logger ?? defaultLogger;
  }

  // -------------------------------------------------------------------------
  // Registration
  // -------------------------------------------------------------------------

  /**
   * Register a pre-built ToolPlugin.
   * Returns success/failure with details.
   */
  registerPlugin(plugin: ToolPlugin): ToolRegistrationResult {
    const toolId = plugin.manifest.id;

    if (this.tools.has(toolId)) {
      return {
        success: false,
        toolId,
        error: `Tool '${toolId}' is already registered`,
        commandsRegistered: [],
      };
    }

    // Check conflicts
    const existingToolIds = Array.from(this.tools.keys());
    for (const conflictId of plugin.manifest.conflicts) {
      if (existingToolIds.includes(conflictId)) {
        return {
          success: false,
          toolId,
          error: `Tool '${toolId}' conflicts with already-registered tool '${conflictId}'`,
          commandsRegistered: [],
        };
      }
    }

    this.tools.set(toolId, plugin);

    // Index commands
    const commandNames: string[] = [];
    for (const cmd of plugin.getCommands()) {
      if (this.commandIndex.has(cmd.name)) {
        this.logger.warn(
          `Command '${cmd.name}' already registered by tool '${this.commandIndex.get(cmd.name)}', overriding with '${toolId}'`
        );
      }
      this.commandIndex.set(cmd.name, toolId);
      commandNames.push(cmd.name);

      // Also index aliases
      if (cmd.aliases) {
        for (const alias of cmd.aliases) {
          if (!this.commandIndex.has(alias)) {
            this.commandIndex.set(alias, toolId);
          }
        }
      }
    }

    this.logger.info(`Registered tool '${toolId}' with commands: ${commandNames.join(', ')}`);

    return {
      success: true,
      toolId,
      commandsRegistered: commandNames,
    };
  }

  /**
   * Register a tool from a ToolConfig + ToolAdapter pair.
   * Converts to a ToolPlugin and registers it.
   */
  registerFromConfig(config: ToolConfig, adapter: ToolAdapter): ToolRegistrationResult {
    const plugin = createToolPlugin(config, adapter);
    return this.registerPlugin(plugin);
  }

  /**
   * Bulk register tools from an array of ToolConfig + ToolAdapter pairs.
   * Returns results for each tool.
   */
  registerAll(
    tools: Array<{ config: ToolConfig; adapter: ToolAdapter }>
  ): ToolRegistrationResult[] {
    return tools.map(({ config, adapter }) => this.registerFromConfig(config, adapter));
  }

  // -------------------------------------------------------------------------
  // Initialization / Lifecycle
  // -------------------------------------------------------------------------

  /**
   * Initialize all registered tools with a plugin context.
   * Must be called after registration and before execution.
   */
  async initializeAll(context: PluginContext): Promise<void> {
    if (this.initialized) {
      this.logger.warn('ToolRegistry already initialized, skipping');
      return;
    }

    for (const [toolId, plugin] of this.tools) {
      try {
        await plugin.initialize(context);
        this.logger.debug(`Initialized tool '${toolId}'`);
      } catch (error) {
        this.logger.error(`Failed to initialize tool '${toolId}': ${error}`);
      }
    }

    this.initialized = true;
  }

  /**
   * Destroy all registered tools.
   */
  async destroyAll(): Promise<void> {
    for (const [toolId, plugin] of this.tools) {
      try {
        await plugin.destroy();
        this.logger.debug(`Destroyed tool '${toolId}'`);
      } catch (error) {
        this.logger.error(`Failed to destroy tool '${toolId}': ${error}`);
      }
    }

    this.tools.clear();
    this.commandIndex.clear();
    this.initialized = false;
  }

  // -------------------------------------------------------------------------
  // Lookup
  // -------------------------------------------------------------------------

  /**
   * Get a tool by its ID.
   */
  getToolById(toolId: string): ToolPlugin | undefined {
    return this.tools.get(toolId);
  }

  /**
   * Get a tool that handles a given command name.
   */
  getToolByCommand(commandName: string): ToolPlugin | undefined {
    const toolId = this.commandIndex.get(commandName);
    if (!toolId) return undefined;
    return this.tools.get(toolId);
  }

  /**
   * Get all registered tools.
   */
  getAllTools(): ToolPlugin[] {
    return Array.from(this.tools.values());
  }

  /**
   * Get all registered command names.
   */
  getAllCommands(): string[] {
    return Array.from(this.commandIndex.keys());
  }

  /**
   * Check if a command is registered.
   */
  hasCommand(commandName: string): boolean {
    return this.commandIndex.has(commandName);
  }

  /**
   * Check if a tool is registered.
   */
  hasTool(toolId: string): boolean {
    return this.tools.has(toolId);
  }

  /**
   * Get the number of registered tools.
   */
  get size(): number {
    return this.tools.size;
  }

  // -------------------------------------------------------------------------
  // Dependency Resolution
  // -------------------------------------------------------------------------

  /**
   * Get the tool IDs that a given tool depends on.
   */
  getDependencies(toolId: string): string[] {
    const plugin = this.tools.get(toolId);
    if (!plugin) return [];
    return plugin.manifest.dependencies;
  }

  /**
   * Get the dependency order (topological sort) of all tools.
   * Tools with no dependencies come first.
   * Returns null if there's a circular dependency.
   */
  getDependencyOrder(): string[] | null {
    const visited = new Set<string>();
    const inStack = new Set<string>();
    const order: string[] = [];

    const visit = (toolId: string): boolean => {
      if (inStack.has(toolId)) return false; // Circular dependency
      if (visited.has(toolId)) return true;

      inStack.add(toolId);
      const deps = this.getDependencies(toolId);
      for (const dep of deps) {
        if (!this.hasTool(dep)) {
          this.logger.warn(`Tool '${toolId}' depends on unregistered tool '${dep}'`);
          continue;
        }
        if (!visit(dep)) return false;
      }

      inStack.delete(toolId);
      visited.add(toolId);
      order.push(toolId);
      return true;
    };

    for (const toolId of this.tools.keys()) {
      if (!visit(toolId)) return null;
    }

    return order;
  }

  // -------------------------------------------------------------------------
  // Status
  // -------------------------------------------------------------------------

  /**
   * Get a summary of the registry state.
   */
  getStatus(): {
    totalTools: number;
    totalCommands: number;
    toolIds: string[];
    commandNames: string[];
    initialized: boolean;
  } {
    return {
      totalTools: this.tools.size,
      totalCommands: this.commandIndex.size,
      toolIds: Array.from(this.tools.keys()),
      commandNames: Array.from(this.commandIndex.keys()),
      initialized: this.initialized,
    };
  }
}
