// ============================================================================
// SIMULATION ENGINE - Main Package Export
// ============================================================================
// This is the public API of the simulation engine.
// Everything exported here is safe for external consumers.
// ============================================================================

// Engine
export { SimulationEngine } from './engine/SimulationEngine.js';
export { SimulationSession } from './engine/SimulationSession.js';
export { EventBus } from './engine/EventBus.js';
export { CommandProcessor } from './engine/CommandProcessor.js';
export { PluginRegistry } from './engine/PluginRegistry.js';
export { StateManager } from './engine/StateManager.js';

// Virtual Systems
export { Machine } from './virtual/Machine.js';
export { VirtualFileSystem } from './virtual/VirtualFileSystem.js';
export { VirtualNetwork } from './virtual/VirtualNetwork.js';
export { VirtualServices } from './virtual/VirtualServices.js';
export { VirtualUsers } from './virtual/VirtualUsers.js';
export { VirtualDatabase } from './virtual/VirtualDatabase.js';
export { VirtualWebApp } from './virtual/VirtualWebApp.js';

// Tools
export { NmapTool } from './tools/builtin/nmap/NmapTool.js';
export { CurlTool } from './tools/builtin/curl/CurlTool.js';

// Vulnerabilities
export { SqliVulnerability } from './vulns/builtin/sqli/SqliVulnerability.js';

// Vulnerable Website Generator
export { createVulnWebsite, VULN_WEBSITE_STYLES } from './virtual/VulnerableWebsite.js';
export { buildWebAppPages, getWebAppTemplateNames } from './virtual/webapp-templates.js';

// Demo / Free-Play machine
export { createDemoMachine, DEMO_ENV_IDS, demoMachineProfile } from './demo/DemoMachine.js';
export type { DemoProfile } from './demo/DemoMachine.js';

// Machine snapshots for the OS UI
export { buildMachineSnapshot, pathExists } from './snapshot/MachineSnapshot.js';

// Room Engine
export { RoomEngine } from './room-engine/RoomEngine.js';
export type { RoomDefinition, WebAppSetup, WebAppPage, RoomTask, TaskCompletion } from './room-engine/RoomEngine.js';

// Room SDK
export { RoomLoader, generateRoom, scaffoldRoom } from './room-sdk/index.js';
export type { RoomBundle, RoomMetadata, RoomTemplate } from './room-sdk/index.js';

// Progress Tracker
export { ProgressTracker } from './progress/ProgressTracker.js';

// Flag System
export { generateFlag, validateFlag, hashFlag, createFlag } from './flags/FlagSystem.js';

// Types (re-export all types)
export * from './types/index.js';

// Auth (optional module)
export { AuthManager } from './auth/AuthManager.js';
export type { User, AuthToken, Session, RegistrationResult, LoginResult, AuthConfig } from './auth/AuthManager.js';

// Persistence (optional module)
export type { PersistenceAdapter, StorageBackend } from './persistence/PersistenceAdapter.js';
export { MemoryAdapter } from './persistence/PersistenceAdapter.js';

// Gamification (optional module)
export { XpSystem } from './gamification/XpSystem.js';
export { AchievementSystem } from './gamification/AchievementSystem.js';
export { LearningPathManager } from './gamification/LearningPath.js';
export { Leaderboard } from './gamification/Leaderboard.js';
export { DEFAULT_LEVEL_THRESHOLDS } from './gamification/XpSystem.js';
