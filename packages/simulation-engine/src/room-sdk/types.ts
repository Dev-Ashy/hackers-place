// ============================================================================
// ROOM SDK - Types and Interfaces
// ============================================================================
// Standard schema for room definitions. Every room is a directory of files.
// The SDK reads them, validates, and merges into a RoomDefinition the engine
// can load.
// ============================================================================

// ---------------------------------------------------------------------------
// File Schema — each file maps to a YAML/MD file in the room directory
// ---------------------------------------------------------------------------

/**
 * metadata.yaml — Room identity and configuration
 */
export interface RoomMetadata {
  id: string;
  name: string;
  slug: string;
  description: string;
  difficulty: 'easy' | 'medium' | 'hard' | 'insane';
  category: string;
  tags: string[];
  estimatedMinutes: number;
  points: number;
  author: string;
  version: string;
  requiredSkills: string[];
  learningOutcomes: string[];
}

/**
 * machine.yaml — Target machine definition
 */
export interface RoomMachine {
  id: string;
  name: string;
  hostname: string;
  os: 'linux' | 'windows';
  interfaces: Array<{
    name: string;
    ip: string;
    netmask: string;
  }>;
  ports: Array<{
    number: number;
    protocol: 'tcp' | 'udp';
    state: 'open' | 'closed' | 'filtered';
    service: string;
    version: string;
    banner: string;
  }>;
  services: Array<{
    id: string;
    name: string;
    displayName: string;
    version: string;
    port: number;
    protocol: string;
    state: string;
    banner: string;
    vulnerabilityIds: string[];
  }>;
  users: Array<{
    username: string;
    uid: number;
    gid: number;
    homeDirectory: string;
    shell: string;
    password: string;
    isSudo: boolean;
    groups: string[];
    environment: Record<string, string>;
  }>;
  filesystem: any; // FsNode tree
  databases: Array<{
    engine: string;
    port: number;
    name: string;
    username: string;
    password: string;
    tables: Array<{
      name: string;
      columns: string[];
      rows: any[][];
    }>;
  }>;
  firewallRules: any[];
  dns: any[];
  environment: Record<string, string>;
  installedApps: string[];
}

/**
 * objectives.yaml — What the student must do
 */
export interface RoomObjective {
  id: string;
  title: string;
  description: string;
  type: 'command-executed' | 'flag-captured' | 'vulnerability-exploited' | 'objective-completed';
  target?: string;
  points: number;
  order: number;
}

/**
 * vulnerabilities.yaml — Known vulnerabilities in the machine
 */
export interface RoomVulnerability {
  id: string;
  name: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  category: string;
  location: string;
  parameters: string[];
  prerequisites: string[];
  exploitAction: string;
  flagId?: string;
}

/**
 * flags.yaml — CTF flags hidden in the machine
 */
export interface RoomFlag {
  id: string;
  name: string;
  value: string;
  type: 'user' | 'root' | 'hidden';
  points: number;
  location: string;
}

/**
 * hints.yaml — Progressive hints for each objective
 */
export interface RoomHint {
  objectiveId: string;
  hints: string[];
  cost: number; // XP cost per hint reveal
}

/**
 * webapp.yaml — Web application configuration (optional)
 */
export interface RoomWebApp {
  hostname: string;
  port: number;
  template: string; // Name of built-in template: 'vuln-sqli', 'vuln-xss', etc.
  templateConfig?: Record<string, any>;
}

/**
 * lesson.md — The learning content (Markdown with frontmatter)
 * Parsed by gray-matter or similar. The body is the lesson text.
 */
export interface RoomLesson {
  content: string; // Raw markdown
  sections: LessonSection[];
}

export interface LessonSection {
  title: string;
  content: string;
  type: 'concept' | 'exercise' | 'explanation' | 'remediation';
}

/**
 * allowedTools.yaml — Which tools the student can use
 */
export interface RoomTools {
  allowed: string[];
  restricted?: string[];
}

/**
 * Full room definition — the merged output of the SDK loader
 */
export interface RoomBundle {
  metadata: RoomMetadata;
  machine: RoomMachine;
  objectives: RoomObjective[];
  vulnerabilities: RoomVulnerability[];
  flags: RoomFlag[];
  hints: RoomHint[];
  webApp?: RoomWebApp;
  lesson?: RoomLesson;
  tools: RoomTools;
  // Generated/computed
  allowedCommands: string[];
}

/**
 * Validation result
 */
export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
  warnings: ValidationWarning[];
}

export interface ValidationError {
  file: string;
  field: string;
  message: string;
}

export interface ValidationWarning {
  file: string;
  field: string;
  message: string;
}
