import type { SessionId } from '../types/machine.js';

export interface User {
  id: string;
  username: string;
  passwordHash: string;
  role: 'student' | 'instructor' | 'admin';
  email: string;
  createdAt: number;
  lastLoginAt: number | null;
}

export interface AuthToken {
  token: string;
  userId: string;
  sessionId: SessionId;
  expiresAt: number;
  createdAt: number;
}

export interface Session {
  id: SessionId;
  userId: string;
  username: string;
  createdAt: number;
  expiresAt: number;
  lastActivityAt: number;
}

export interface RegistrationResult {
  success: boolean;
  userId?: string;
  error?: string;
}

export interface LoginResult {
  success: boolean;
  token?: AuthToken;
  session?: Session;
  error?: string;
}

export interface AuthConfig {
  tokenExpiryMs: number;
  sessionExpiryMs: number;
  maxSessionsPerUser: number;
  hashIterations: number;
}

const defaultConfig: AuthConfig = {
  tokenExpiryMs: 3600000,
  sessionExpiryMs: 7200000,
  maxSessionsPerUser: 5,
  hashIterations: 100000,
};

export class AuthManager {
  private users: Map<string, User> = new Map();
  private tokens: Map<string, AuthToken> = new Map();
  private sessions: Map<string, Session> = new Map();
  private config: AuthConfig;

  constructor(config?: Partial<AuthConfig>) {
    this.config = { ...defaultConfig, ...config };
  }

  async register(username: string, password: string, email: string, role: User['role'] = 'student'): Promise<RegistrationResult> {
    if (this.users.has(username)) {
      return { success: false, error: `Username '${username}' is already taken` };
    }
    const userId = this.generateId('user');
    const passwordHash = await this.hashPassword(password);
    const user: User = {
      id: userId,
      username,
      passwordHash,
      role,
      email,
      createdAt: Date.now(),
      lastLoginAt: null,
    };
    this.users.set(username, user);
    return { success: true, userId };
  }

  async login(username: string, password: string): Promise<LoginResult> {
    const user = this.users.get(username);
    if (!user) {
      return { success: false, error: 'Invalid username or password' };
    }
    const valid = await this.verifyPassword(password, user.passwordHash);
    if (!valid) {
      return { success: false, error: 'Invalid username or password' };
    }
    user.lastLoginAt = Date.now();
    const token = this.createToken(user);
    const session = this.createSession(user, token);
    return { success: true, token, session };
  }

  logout(tokenId: string): boolean {
    const token = this.tokens.get(tokenId);
    if (!token) return false;
    this.tokens.delete(tokenId);
    this.sessions.delete(token.sessionId);
    return true;
  }

  validateToken(tokenId: string): AuthToken | null {
    const token = this.tokens.get(tokenId);
    if (!token) return null;
    if (Date.now() > token.expiresAt) {
      this.tokens.delete(tokenId);
      return null;
    }
    return token;
  }

  getUserById(userId: string): User | undefined {
    for (const user of this.users.values()) {
      if (user.id === userId) return user;
    }
    return undefined;
  }

  getUserByUsername(username: string): User | undefined {
    return this.users.get(username);
  }

  getAllUsers(): User[] {
    return [...this.users.values()];
  }

  private async hashPassword(password: string): Promise<string> {
    const encoder = new TextEncoder();
    const data = encoder.encode(password + '_salt');
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  }

  private async verifyPassword(password: string, hash: string): Promise<boolean> {
    const computedHash = await this.hashPassword(password);
    return computedHash === hash;
  }

  private createToken(user: User): AuthToken {
    const token: AuthToken = {
      token: this.generateTokenString(),
      userId: user.id,
      sessionId: '' as SessionId,
      expiresAt: Date.now() + this.config.tokenExpiryMs,
      createdAt: Date.now(),
    };
    this.tokens.set(token.token, token);
    return token;
  }

  private createSession(user: User, token: AuthToken): Session {
    const session: Session = {
      id: token.token as SessionId,
      userId: user.id,
      username: user.username,
      createdAt: Date.now(),
      expiresAt: Date.now() + this.config.sessionExpiryMs,
      lastActivityAt: Date.now(),
    };
    token.sessionId = session.id;
    this.sessions.set(session.id, session);

    const userSessions = [...this.sessions.values()].filter(s => s.userId === user.id);
    if (userSessions.length > this.config.maxSessionsPerUser) {
      const oldest = userSessions.sort((a, b) => a.createdAt - b.createdAt)[0];
      this.sessions.delete(oldest.id);
    }

    return session;
  }

  private generateId(prefix: string): string {
    return `${prefix}_${crypto.randomUUID()}`;
  }

  private generateTokenString(): string {
    return `token_${crypto.randomUUID()}_${Date.now()}`;
  }
}