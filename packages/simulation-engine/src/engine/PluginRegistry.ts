// ============================================================================
// PLUGIN REGISTRY - Manages tool, vulnerability, and service plugins
// ============================================================================
// Central registry for all plugins. Handles registration, lookup,
// initialization, and lifecycle management.
// ============================================================================

import type { Plugin, ToolPlugin, VulnerabilityPlugin, ServicePlugin, PluginManifest, PluginContext, Logger } from '../types/plugins.js';
import type { CommandDefinition } from '../types/command.js';
import type { SimulationEngine } from '../engine/SimulationEngine.js';

export class PluginRegistry {
  private plugins: Map<string, Plugin> = new Map();
  private tools: Map<string, ToolPlugin> = new Map();
  private vulns: Map<string, VulnerabilityPlugin> = new Map();
  private services: Map<string, ServicePlugin> = new Map();
  private logger: Logger;

  constructor(logger?: Logger) {
    this.logger = logger ?? createConsoleLogger();
  }

  // ---------------------------------------------------------------------------
  // Registration
  // ---------------------------------------------------------------------------

  /**
   * Register a plugin. Calls plugin.initialize() with context.
   */
  async register(plugin: Plugin, engine: SimulationEngine): Promise<void> {
    const { id, name, type, version } = plugin.manifest;

    if (this.plugins.has(id)) {
      this.logger.warn(`Plugin ${id} already registered, replacing...`);
      await this.unregister(id);
    }

    // Validate dependencies
    for (const dep of plugin.manifest.dependencies) {
      if (!this.plugins.has(dep)) {
        throw new Error(`Plugin ${id} depends on ${dep}, which is not registered`);
      }
    }

    // Check conflicts
    for (const conflict of plugin.manifest.conflicts) {
      if (this.plugins.has(conflict)) {
        throw new Error(`Plugin ${id} conflicts with ${conflict}`);
      }
    }

    // Initialize
    const context: PluginContext = {
      engine,
      logger: this.logger,
    };

    try {
      await plugin.initialize(context);
    } catch (err: any) {
      throw new Error(`Failed to initialize plugin ${id}: ${err.message}`);
    }

    // Store
    this.plugins.set(id, plugin);

    // Index by type
    switch (type) {
      case 'tool':
        this.tools.set(id, plugin as ToolPlugin);
        break;
      case 'vulnerability':
        this.vulns.set(id, plugin as VulnerabilityPlugin);
        break;
      case 'service':
        this.services.set(id, plugin as ServicePlugin);
        break;
    }

    this.logger.info(`Plugin registered: ${name} v${version} (${type})`);
  }

  /**
   * Unregister a plugin.
   */
  async unregister(id: string): Promise<void> {
    const plugin = this.plugins.get(id);
    if (!plugin) return;

    try {
      await plugin.destroy();
    } catch (err: any) {
      this.logger.error(`Error destroying plugin ${id}: ${err.message}`);
    }

    this.plugins.delete(id);
    this.tools.delete(id);
    this.vulns.delete(id);
    this.services.delete(id);

    this.logger.info(`Plugin unregistered: ${plugin.manifest.name}`);
  }

  // ---------------------------------------------------------------------------
  // Lookup
  // ---------------------------------------------------------------------------

  getPlugin(id: string): Plugin | undefined {
    return this.plugins.get(id);
  }

  getTool(id: string): ToolPlugin | undefined {
    return this.tools.get(id);
  }

  getVuln(id: string): VulnerabilityPlugin | undefined {
    return this.vulns.get(id);
  }

  getService(id: string): ServicePlugin | undefined {
    return this.services.get(id);
  }

  // ---------------------------------------------------------------------------
  // Discovery
  // ---------------------------------------------------------------------------

  /**
   * Get all tool plugins.
   */
  getAllTools(): ToolPlugin[] {
    return Array.from(this.tools.values());
  }

  /**
   * Get all vulnerability plugins.
   */
  getAllVulns(): VulnerabilityPlugin[] {
    return Array.from(this.vulns.values());
  }

  /**
   * Get all service plugins.
   */
  getAllServices(): ServicePlugin[] {
    return Array.from(this.services.values());
  }

  /**
   * Get all plugins.
   */
  getAllPlugins(): Plugin[] {
    return Array.from(this.plugins.values());
  }

  /**
   * Get all command definitions from all registered tools.
   */
  getAllCommands(): CommandDefinition[] {
    const commands: CommandDefinition[] = [];
    for (const tool of this.tools.values()) {
      commands.push(...tool.getCommands());
    }
    return commands;
  }

  /**
   * Find which tool handles a given command name.
   */
  findToolForCommand(commandName: string): ToolPlugin | undefined {
    for (const tool of this.tools.values()) {
      const commands = tool.getCommands();
      if (commands.some((c) => c.name === commandName || c.aliases?.includes(commandName))) {
        return tool;
      }
    }
    return undefined;
  }

  // ---------------------------------------------------------------------------
  // Lifecycle
  // ---------------------------------------------------------------------------

  /**
   * Initialize all registered plugins.
   */
  async initializeAll(engine: SimulationEngine): Promise<void> {
    for (const plugin of this.plugins.values()) {
      try {
        await plugin.initialize({ engine, logger: this.logger });
      } catch (err: any) {
        this.logger.error(`Failed to initialize plugin ${plugin.manifest.id}: ${err.message}`);
      }
    }
  }

  /**
   * Destroy all plugins.
   */
  async destroyAll(): Promise<void> {
    for (const plugin of this.plugins.values()) {
      try {
        await plugin.destroy();
      } catch (err: any) {
        this.logger.error(`Failed to destroy plugin ${plugin.manifest.id}: ${err.message}`);
      }
    }
    this.plugins.clear();
    this.tools.clear();
    this.vulns.clear();
    this.services.clear();
  }

  /**
   * Get count of registered plugins by type.
   */
  getCounts(): { total: number; tools: number; vulns: number; services: number } {
    return {
      total: this.plugins.size,
      tools: this.tools.size,
      vulns: this.vulns.size,
      services: this.services.size,
    };
  }
}

// ---------------------------------------------------------------------------
// Console Logger (default)
// ---------------------------------------------------------------------------

function createConsoleLogger(): Logger {
  return {
    info: (msg: string, ...args: any[]) => console.log(`[INFO] ${msg}`, ...args),
    warn: (msg: string, ...args: any[]) => console.warn(`[WARN] ${msg}`, ...args),
    error: (msg: string, ...args: any[]) => console.error(`[ERROR] ${msg}`, ...args),
    debug: (msg: string, ...args: any[]) => console.debug(`[DEBUG] ${msg}`, ...args),
  };
}
