// ============================================================================
// CORE TYPES - The foundational type system for Cyber Arena Simulation Engine
// ============================================================================
// These types define the data model for everything in the simulation.
// They are platform-agnostic and have no dependencies on UI, HTTP, or databases.
// ============================================================================

// ---------------------------------------------------------------------------
// Identifiers
// ---------------------------------------------------------------------------

export type MachineId = string & { readonly __brand: 'MachineId' };
export type SessionId = string & { readonly __brand: 'SessionId' };
export type UserId = string & { readonly __brand: 'UserId' };
export type FlagId = string & { readonly __brand: 'FlagId' };
export type VulnerabilityId = string & { readonly __brand: 'VulnerabilityId' };
export type ServiceId = string & { readonly __brand: 'ServiceId' };

export function createId<T>(value: string): T {
  return value as T;
}

// ---------------------------------------------------------------------------
// OS
// ---------------------------------------------------------------------------

export type OperatingSystem = 'linux' | 'windows';

// ---------------------------------------------------------------------------
// File System Types
// ---------------------------------------------------------------------------

export type FileType = 'file' | 'directory' | 'symlink';

export type FilePermissions = {
  owner: string;
  group: string;
  mode: string; // e.g. "rwxr-xr-x" or "755"
};

export interface FsNode {
  name: string;
  type: FileType;
  permissions: FilePermissions;
  content?: string;       // For files
  children?: FsNode[];    // For directories
  linkTarget?: string;    // For symlinks
  size: number;
  modifiedAt: number;     // Unix timestamp
}

// ---------------------------------------------------------------------------
// Network Types
// ---------------------------------------------------------------------------

export interface NetworkInterface {
  name: string;           // e.g. "eth0"
  ip: string;             // e.g. "10.10.20.15"
  netmask: string;        // e.g. "255.255.255.0"
  gateway?: string;
  mac?: string;
}

export type Protocol = 'tcp' | 'udp';

export interface Port {
  number: number;
  protocol: Protocol;
  state: PortState;
  service?: string;       // e.g. "http", "ssh"
  version?: string;       // e.g. "Apache/2.4.41"
  banner?: string;
}

export type PortState = 'open' | 'closed' | 'filtered';

export interface FirewallRule {
  action: 'allow' | 'deny';
  protocol?: Protocol;
  port?: number | string; // number or range "1-1024"
  source?: string;        // IP or CIDR
  destination?: string;
  description?: string;
}

export interface DnsEntry {
  hostname: string;
  ip: string;
  recordType: 'A' | 'AAAA' | 'CNAME' | 'MX';
}

export interface Connection {
  sourceIp: string;
  sourcePort: number;
  destinationIp: string;
  destinationPort: number;
  protocol: Protocol;
  state: 'established' | 'listening' | 'closed';
}

// ---------------------------------------------------------------------------
// Service Types
// ---------------------------------------------------------------------------

export type ServiceState = 'listening' | 'stopped' | 'error';

export interface ServiceConfig {
  id: ServiceId;
  name: string;           // e.g. "apache", "openssh", "vsftpd"
  displayName: string;    // e.g. "Apache HTTP Server"
  version: string;        // e.g. "2.4.41"
  port: number;
  protocol: Protocol;
  state: ServiceState;
  banner: string;         // Banner returned on connection
  startCommand?: string;
  configPath?: string;
  vulnerabilityIds: VulnerabilityId[];
}

// ---------------------------------------------------------------------------
// User Types (Simulated machine users, NOT platform users)
// ---------------------------------------------------------------------------

export interface MachineUser {
  username: string;
  uid: number;
  gid: number;
  homeDirectory: string;
  shell: string;
  passwordHash?: string;  // Simulated hash
  password?: string;      // Plaintext for simulation (never exposed to frontend)
  isSudo: boolean;
  groups: string[];
  environment: Record<string, string>;
}

// ---------------------------------------------------------------------------
// Database Types (Simulated databases on machines)
// ---------------------------------------------------------------------------

export type DatabaseEngine = 'mysql' | 'postgres' | 'mongodb' | 'sqlite';

export interface DatabaseTable {
  name: string;
  columns: string[];
  rows: any[][];
}

export interface SimulatedDatabase {
  engine: DatabaseEngine;
  port: number;
  name: string;
  username?: string;
  password?: string;
  tables: DatabaseTable[];
}

// ---------------------------------------------------------------------------
// Vulnerability Types
// ---------------------------------------------------------------------------

export type VulnerabilitySeverity = 'info' | 'low' | 'medium' | 'high' | 'critical';
export type VulnerabilityCategory =
  | 'web'
  | 'network'
  | 'privilege-escalation'
  | 'password'
  | 'authentication'
  | 'injection'
  | 'configuration';

export interface VulnerabilityConfig {
  id: VulnerabilityId;
  name: string;
  description: string;
  severity: VulnerabilitySeverity;
  category: VulnerabilityCategory;
  location: string;       // e.g. "POST /login", "port 21"
  parameters?: string[];  // e.g. ["username", "password"]
  prerequisites: string[];// State conditions that must be true
  exploitAction: string;  // What the exploit does
  flagId?: FlagId;        // Flag captured on exploitation
}

// ---------------------------------------------------------------------------
// Flag Types
// ---------------------------------------------------------------------------

export type FlagType = 'user' | 'root' | 'bonus';

export interface Flag {
  id: FlagId;
  name: string;           // e.g. "user.txt", "root.txt"
  value: string;          // The actual flag content e.g. "CYBER{...}"
  type: FlagType;
  points: number;
  location: string;       // File path or trigger location
  isCaptured: boolean;
  capturedAt?: number;    // Unix timestamp
  capturedBy?: UserId;
}

// ---------------------------------------------------------------------------
// Objective Types
// ---------------------------------------------------------------------------

export type ObjectiveType =
  | 'capture-flag'
  | 'discover-service'
  | 'exploit-vulnerability'
  | 'escalate-privilege'
  | 'access-file'
  | 'custom';

export interface Objective {
  id: string;
  type: ObjectiveType;
  description: string;
  target: string;         // What to target (flag name, service, vuln, file path)
  isCompleted: boolean;
  completedAt?: number;
  points: number;
}

// ---------------------------------------------------------------------------
// Active Directory Types
// ---------------------------------------------------------------------------

export interface DomainConfig {
  fqdn: string;
  netbios: string;
  realm: string;          // KRB5 realm, e.g. "AD.SHIELDCORP.LOCAL"
  dnsServers: string[];
  domainController: string;
  forestLevel: string;
  functionalLevel: string;
}

export interface LdapEntry {
  dn: string;                         // Distinguished name
  objectClass: string[];
  attributes: Record<string, string>;
}

export interface SmbShareFile {
  name: string;
  content: string;
}

export interface SmbShare {
  name: string;                       // "UsersShare", "C$", ...
  host: string;                       // NetBIOS name or IP of the share owner
  path?: string;                      // UNC-ish path e.g. "\\DC01\UsersShare"
  access: string[];                   // users/groups allowed ("Everyone", "Domain Users", ...)
  files: SmbShareFile[];
}

export interface KerberosConfig {
  realm: string;
  kdc: string;
  ticketLifetime: string;
}

// ---------------------------------------------------------------------------
// Machine Definition (Complete machine configuration)
// ---------------------------------------------------------------------------

export interface MachineDefinition {
  id: MachineId;
  name: string;
  hostname: string;
  os: OperatingSystem;
  interfaces: NetworkInterface[];
  ports: Port[];
  services: ServiceConfig[];
  filesystem: FsNode;     // Root of the filesystem tree
  users: MachineUser[];
  databases: SimulatedDatabase[];
  vulnerabilities: VulnerabilityConfig[];
  flags: Flag[];
  objectives: Objective[];
  firewallRules: FirewallRule[];
  dns: DnsEntry[];
  environment: Record<string, string>; // Global env vars
  installedApps: string[];  // e.g. ["nmap", "curl", "vim"]
  /**
   * Boot commands executed once at session start, running as root before the
   * first user command. They run silently (they are not recorded in history)
   * and allow each machine to deliver a deterministic, environment-specific
   * filesystem state (e.g. per-distro /etc/motd or helper files).
   */
  initScript?: string[];
  domain?: DomainConfig;                 // Active Directory domain
  ldapEntries?: LdapEntry[];             // LDAP directory
  smbShares?: SmbShare[];                // SMB shares
  kerberos?: KerberosConfig;             // Kerberos realm
  /**
   * When true the engine enforces POSIX-style read permissions on file access
   * (cat and privilege-escalation helpers). Root always bypasses. Defaults to
   * false so legacy rooms keep their current behaviour.
   */
  enforcePermissions?: boolean;
}
