// ============================================================================
// VIRTUAL USERS - Simulated user accounts on machines
// ============================================================================
// Manages machine users, authentication, sudo, and environment.
// ============================================================================

import type { MachineUser } from '../types/machine.js';

export class VirtualUsers {
  private users: Map<string, MachineUser>;
  private currentUser: MachineUser | null;

  constructor(users: MachineUser[]) {
    this.users = new Map();
    for (const user of users) {
      this.users.set(user.username, JSON.parse(JSON.stringify(user)));
    }
    // Default to first user or root
    this.currentUser = this.users.values().next().value ?? null;
  }

  // ---------------------------------------------------------------------------
  // Query Operations
  // ---------------------------------------------------------------------------

  getByUsername(username: string): MachineUser | undefined {
    return this.users.get(username);
  }

  getByUid(uid: number): MachineUser | undefined {
    for (const user of this.users.values()) {
      if (user.uid === uid) return user;
    }
    return undefined;
  }

  getAll(): MachineUser[] {
    return Array.from(this.users.values());
  }

  getCurrentUser(): MachineUser | null {
    return this.currentUser;
  }

  getCurrentUsername(): string {
    return this.currentUser?.username ?? 'unknown';
  }

  // ---------------------------------------------------------------------------
  // Authentication
  // ---------------------------------------------------------------------------

  /**
   * Verify credentials. Returns true if valid.
   */
  authenticate(username: string, password: string): boolean {
    const user = this.users.get(username);
    if (!user) return false;
    if (!user.password) return false;
    return user.password === password;
  }

  /**
   * Switch current user.
   */
  switchUser(username: string): void {
    const user = this.users.get(username);
    if (!user) {
      throw new Error(`su: user '${username}' does not exist`);
    }
    this.currentUser = user;
  }

  // ---------------------------------------------------------------------------
  // Sudo
  // ---------------------------------------------------------------------------

  canSudo(username?: string): boolean {
    const user = username
      ? this.users.get(username)
      : this.currentUser;
    return user?.isSudo ?? false;
  }

  // ---------------------------------------------------------------------------
  // Environment
  // ---------------------------------------------------------------------------

  getEnvironment(username?: string): Record<string, string> {
    const user = username
      ? this.users.get(username)
      : this.currentUser;
    return user?.environment ?? {};
  }

  setEnvironment(key: string, value: string, username?: string): void {
    const user = username
      ? this.users.get(username)
      : this.currentUser;
    if (user) {
      user.environment[key] = value;
    }
  }

  // ---------------------------------------------------------------------------
  // Serialization
  // ---------------------------------------------------------------------------

  getState(): MachineUser[] {
    return Array.from(this.users.values()).map((u) => ({
      ...JSON.parse(JSON.stringify(u)),
      password: undefined, // Never serialize plaintext passwords to external consumers
    }));
  }

  /**
   * Return all users with passwords intact — used internally by Machine.toDefinition()
   * for session isolation (cloning). Passwords must survive clone for auth simulation.
   */
  getAllCloned(): MachineUser[] {
    return JSON.parse(JSON.stringify(Array.from(this.users.values())));
  }
}
