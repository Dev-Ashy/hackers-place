// ============================================================================
// MACHINE - Ties all virtual systems together into a complete simulated machine
// ============================================================================
// This is the central object that represents a running simulated computer.
// It holds the filesystem, network, services, users, databases, and
// provides the unified interface for command execution.
// ============================================================================

import type {
  MachineDefinition,
  MachineId,
  OperatingSystem,
  FsNode,
  Port,
  ServiceConfig,
  MachineUser,
  SimulatedDatabase,
  VulnerabilityConfig,
  Flag,
  Objective,
  NetworkInterface,
  FirewallRule,
  DnsEntry,
} from '../types/machine.js';

import { VirtualFileSystem } from './VirtualFileSystem.js';
import { VirtualNetwork } from './VirtualNetwork.js';
import { VirtualServices } from './VirtualServices.js';
import { VirtualUsers } from './VirtualUsers.js';
import { VirtualDatabase } from './VirtualDatabase.js';
import { VirtualWebApp } from './VirtualWebApp.js';
import type { DomainConfig, KerberosConfig, LdapEntry, SmbShare } from '../types/machine.js';

export class Machine {
  readonly id: MachineId;
  readonly name: string;
  readonly hostname: string;
  readonly os: OperatingSystem;

  readonly fs: VirtualFileSystem;
  readonly network: VirtualNetwork;
  readonly services: VirtualServices;
  readonly users: VirtualUsers;
  readonly database: VirtualDatabase;

  private vulnerabilities: VulnerabilityConfig[];
  private flags: Flag[];
  private objectives: Objective[];
  private installedApps: string[];
  private globalEnv: Record<string, string>;
  private webApp: VirtualWebApp | null = null;

  private processCounter: number = 1000;
  private nextPid: number;
  private enforcePermissions: boolean = false;
  private initScript: string[] = [];
  private serviceBinPaths: Map<string, string> = new Map();

  // Active Directory state
  private domain: DomainConfig | null = null;
  private ldapEntries: LdapEntry[] = [];
  private smbShares: SmbShare[] = [];
  private kerberos: KerberosConfig | null = null;
  private krbPrincipal: string | null = null;

  constructor(definition: MachineDefinition, webApp?: VirtualWebApp) {
    this.id = definition.id;
    this.name = definition.name;
    this.hostname = definition.hostname;
    this.os = definition.os;

    // Initialize virtual subsystems (deep-clone to ensure isolation)
    const firstUser = (definition.users ?? [])[0];
    // Only apply windows path-style handling when the filesystem is genuinely a
    // drive (root node named "C:"). Room machines that declare os: windows but
    // use a posix-style "/" root (e.g. /Users/...) keep their current behaviour.
    const isDriveRoot = /^[A-Za-z]:$/.test(definition.filesystem.name ?? '');
    const vfsOptions = isDriveRoot
      ? (() => {
          const drive = definition.filesystem.name[0].toUpperCase();
          const home = firstUser?.homeDirectory
            ? `/${drive}:/${(firstUser.homeDirectory as string).replace(/^[A-Za-z]:[\\/]/, '').replace(/\\/g, '/')}`
            : `/${drive}:/Users/student`;
          return { pathStyle: 'windows' as const, drive, home, cwd: home };
        })()
      : undefined;
    this.fs = new VirtualFileSystem(
      JSON.parse(JSON.stringify(definition.filesystem)),
      vfsOptions
    );
    this.network = new VirtualNetwork({
      interfaces: JSON.parse(JSON.stringify(definition.interfaces)),
      ports: JSON.parse(JSON.stringify(definition.ports)),
      firewallRules: definition.firewallRules ? JSON.parse(JSON.stringify(definition.firewallRules)) : undefined,
      dns: definition.dns ? JSON.parse(JSON.stringify(definition.dns)) : undefined,
    });
    this.services = new VirtualServices(JSON.parse(JSON.stringify(definition.services)));
    this.users = new VirtualUsers(JSON.parse(JSON.stringify(definition.users)));
    this.database = new VirtualDatabase(definition.databases ? JSON.parse(JSON.stringify(definition.databases)) : []);

    // Store mutable data
    this.vulnerabilities = JSON.parse(JSON.stringify(definition.vulnerabilities));
    this.flags = JSON.parse(JSON.stringify(definition.flags));
    this.objectives = JSON.parse(JSON.stringify(definition.objectives));
    this.installedApps = [...definition.installedApps];
    this.globalEnv = { ...definition.environment };
    this.nextPid = this.processCounter;
    this.enforcePermissions = definition.enforcePermissions ?? false;
    this.initScript = [...(definition.initScript ?? [])];
    this.domain = definition.domain ? JSON.parse(JSON.stringify(definition.domain)) : null;
    this.ldapEntries = definition.ldapEntries ? JSON.parse(JSON.stringify(definition.ldapEntries)) : [];
    this.smbShares = definition.smbShares ? JSON.parse(JSON.stringify(definition.smbShares)) : [];
    this.kerberos = definition.kerberos ? JSON.parse(JSON.stringify(definition.kerberos)) : null;

    // Web app: use the provided instance (for clone) or null
    this.webApp = webApp ?? null;
  }

  // ---------------------------------------------------------------------------
  // Web Application
  // ---------------------------------------------------------------------------

  getWebApp(): VirtualWebApp | null {
    return this.webApp;
  }

  setWebApp(webApp: VirtualWebApp): void {
    this.webApp = webApp;
  }

  // ---------------------------------------------------------------------------
  // Vulnerability Operations
  // ---------------------------------------------------------------------------

  getVulnerabilities(): VulnerabilityConfig[] {
    return [...this.vulnerabilities];
  }

  getVulnerability(id: string): VulnerabilityConfig | undefined {
    return this.vulnerabilities.find((v) => v.id === id);
  }

  isVulnerabilityExploited(id: string): boolean {
    const vuln = this.getVulnerability(id);
    return vuln ? this.checkVulnPrerequisites(vuln) : false;
  }

  // ---------------------------------------------------------------------------
  // Flag Operations
  // ---------------------------------------------------------------------------

  getFlags(): Flag[] {
    return [...this.flags];
  }

  getFlag(id: string): Flag | undefined {
    return this.flags.find((f) => f.id === id);
  }

  captureFlag(flagId: string, userId?: string): Flag | null {
    const flag = this.flags.find((f) => f.id === flagId);
    if (!flag || flag.isCaptured) return null;

    flag.isCaptured = true;
    flag.capturedAt = Date.now();
    flag.capturedBy = userId as any;

    return { ...flag };
  }

  getCapturedFlags(): Flag[] {
    return this.flags.filter((f) => f.isCaptured);
  }

  // ---------------------------------------------------------------------------
  // Objective Operations
  // ---------------------------------------------------------------------------

  getObjectives(): Objective[] {
    return [...this.objectives];
  }

  completeObjective(objectiveId: string): boolean {
    const obj = this.objectives.find((o) => o.id === objectiveId);
    if (!obj || obj.isCompleted) return false;

    obj.isCompleted = true;
    obj.completedAt = Date.now();
    return true;
  }

  getCompletedObjectives(): Objective[] {
    return this.objectives.filter((o) => o.isCompleted);
  }

  getCompletionPercentage(): number {
    if (this.objectives.length === 0) return 0;
    return (this.objectives.filter((o) => o.isCompleted).length / this.objectives.length) * 100;
  }

  isComplete(): boolean {
    return this.objectives.length > 0 && this.objectives.every((o) => o.isCompleted);
  }

  // ---------------------------------------------------------------------------
  // Application Check
  // ---------------------------------------------------------------------------

  hasApp(name: string): boolean {
    return this.installedApps.includes(name);
  }

  getInstalledApps(): string[] {
    return [...this.installedApps];
  }

  // ---------------------------------------------------------------------------
  // Environment
  // ---------------------------------------------------------------------------

  getEnv(key: string): string | undefined {
    return this.globalEnv[key] ?? this.users.getEnvironment()?.[key];
  }

  setEnv(key: string, value: string): void {
    this.globalEnv[key] = value;
  }

  // ---------------------------------------------------------------------------
  // Permissions
  // ---------------------------------------------------------------------------

  isPermissionsEnforced(): boolean {
    return this.enforcePermissions;
  }

  /**
   * Boot commands to run once when a session starts (see MachineDefinition).
   */
  getInitScript(): string[] {
    return [...this.initScript];
  }

  getServiceBinPath(serviceName: string): string | undefined {
    return this.serviceBinPaths.get(serviceName);
  }

  setServiceBinPath(serviceName: string, binPath: string): void {
    this.serviceBinPaths.set(serviceName, binPath);
  }

  // ---------------------------------------------------------------------------
  // Active Directory / Kerberos / SMB
  // ---------------------------------------------------------------------------

  getDomain(): DomainConfig | null {
    return this.domain ? { ...this.domain } : null;
  }

  getLdapEntries(): LdapEntry[] {
    return JSON.parse(JSON.stringify(this.ldapEntries));
  }

  getSmbShares(): SmbShare[] {
    if (!this.smbShares) return [];
    return JSON.parse(JSON.stringify(this.smbShares));
  }

  getKerberos(): KerberosConfig | null {
    return this.kerberos ? { ...this.kerberos } : null;
  }

  setKrbPrincipal(principal: string): void {
    this.krbPrincipal = principal;
  }

  getKrbPrincipal(): string | null {
    return this.krbPrincipal;
  }

  hasValidTicket(): boolean {
    return this.krbPrincipal !== null;
  }

  // ---------------------------------------------------------------------------
  // Process Simulation
  // ---------------------------------------------------------------------------

  startProcess(name: string, command: string, user: string): number {
    this.processCounter++;
    return this.processCounter;
  }

  // ---------------------------------------------------------------------------
  // State Snapshot
  // ---------------------------------------------------------------------------

  getState(): MachineState {
    return {
      id: this.id,
      name: this.name,
      hostname: this.hostname,
      os: this.os,
      primaryIp: this.network.getPrimaryIp(),
      openPorts: this.network.getOpenPorts().filter((p) => p.state === 'open'),
      runningServices: this.services.getRunning().map((s) => ({
        name: s.name,
        port: s.port,
        version: s.version,
      })),
      capturedFlags: this.getCapturedFlags().map((f) => f.id),
      completedObjectives: this.getCompletedObjectives().map((o) => o.id),
      exploitedVulns: this.vulnerabilities
        .filter((v) => this.checkVulnPrerequisites(v))
        .map((v) => v.id),
      installedApps: this.installedApps,
    };
  }

  // ---------------------------------------------------------------------------
  // Deep Clone (for session isolation)
  // ---------------------------------------------------------------------------

  clone(): Machine {
    return new Machine(this.toDefinition(), this.webApp ?? undefined);
  }

  /**
   * Export current machine state as a MachineDefinition.
   * This allows saving and restoring machine state.
   */
  toDefinition(): MachineDefinition {
    return {
      id: this.id,
      name: this.name,
      hostname: this.hostname,
      os: this.os,
      interfaces: this.network.getState().interfaces,
      ports: this.network.getState().ports,
      services: this.services.getState(),
      filesystem: this.fs.getRoot(),
      users: this.users.getAllCloned() as MachineUser[],
      databases: this.database.getAllCloned(),
      vulnerabilities: JSON.parse(JSON.stringify(this.vulnerabilities)),
      flags: JSON.parse(JSON.stringify(this.flags)),
      objectives: JSON.parse(JSON.stringify(this.objectives)),
      firewallRules: this.network.getState().firewallRules,
      dns: this.network.getState().dns,
      environment: { ...this.globalEnv },
      installedApps: [...this.installedApps],
      enforcePermissions: this.enforcePermissions,
      domain: this.domain ? JSON.parse(JSON.stringify(this.domain)) : undefined,
      ldapEntries: JSON.parse(JSON.stringify(this.ldapEntries)),
      smbShares: JSON.parse(JSON.stringify(this.smbShares)),
      kerberos: this.kerberos ? JSON.parse(JSON.stringify(this.kerberos)) : undefined,
    };
  }

  // ---------------------------------------------------------------------------
  // Private Helpers
  // ---------------------------------------------------------------------------

  private checkVulnPrerequisites(vuln: VulnerabilityConfig): boolean {
    // Check if all prerequisite conditions are met
    // This is a simplified check - in practice, it checks the simulation state
    for (const prereq of vuln.prerequisites) {
      // Simple pattern matching for now
      if (prereq.startsWith('port:')) {
        const portNum = parseInt(prereq.split(':')[1]);
        const port = this.network.getPort(portNum);
        if (!port || port.state !== 'open') return false;
      }
      if (prereq.startsWith('service:')) {
        const svcName = prereq.split(':')[1];
        if (!this.services.getByName(svcName)) return false;
      }
      if (prereq.startsWith('auth:')) {
        const user = prereq.split(':')[1];
        if (!this.users.getCurrentUser() || this.users.getCurrentUser()!.username !== user) {
          return false;
        }
      }
    }
    return true;
  }
}

// ---------------------------------------------------------------------------
// Machine State (serializable snapshot)
// ---------------------------------------------------------------------------

export interface MachineState {
  id: string;
  name: string;
  hostname: string;
  os: OperatingSystem;
  primaryIp: string;
  openPorts: Port[];
  runningServices: Array<{ name: string; port: number; version: string }>;
  capturedFlags: string[];
  completedObjectives: string[];
  exploitedVulns: string[];
  installedApps: string[];
}
