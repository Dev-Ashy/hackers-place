// ============================================================================
// ROOM SDK — Public API
// ============================================================================
// Re-exports everything for convenient imports.
// ============================================================================

export { RoomLoader } from './loader.js';
export { generateRoom, scaffoldRoom } from './generator.js';
export type {
  RoomBundle,
  RoomMetadata,
  RoomMachine,
  RoomObjective,
  RoomVulnerability,
  RoomFlag,
  RoomHint,
  RoomWebApp,
  RoomLesson,
  RoomTools,
  LessonSection,
  ValidationResult,
  ValidationError,
  ValidationWarning,
} from './types.js';
export type { RoomTemplate } from './generator.js';
