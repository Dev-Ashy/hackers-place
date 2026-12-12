export interface RoomStep {
  roomId: string;
  title: string;
  description: string;
  requiredXp?: number;
  requiredLevel?: number;
  prerequisiteRoomId?: string;
}

export interface LearningPath {
  id: string;
  name: string;
  description: string;
  steps: RoomStep[];
  xpReward: number;
}

export class LearningPathManager {
  private paths: Map<string, LearningPath> = new Map();

  addPath(path: LearningPath): void {
    this.paths.set(path.id, path);
  }

  registerDefaultPaths(): void {
    this.addPath({
      id: 'web-security-fundamentals',
      name: 'Web Security Fundamentals',
      description: 'Master web security from the ground up. Starting with HTTP basics and Linux fundamentals, progress through scanning, enumeration, and client-side attacks, then combine everything in a final capstone.',
      steps: [
        { roomId: 'room-http-fundamentals', title: 'HTTP Fundamentals', description: 'Understand the HTTP protocol, methods, headers, and status codes', prerequisiteRoomId: undefined },
        { roomId: 'room-linux-fundamentals', title: 'Linux Fundamentals', description: 'Master essential Linux command-line skills', prerequisiteRoomId: undefined },
        { roomId: 'room-nmap-basics', title: 'Nmap Basics', description: 'Learn network scanning with Nmap', prerequisiteRoomId: 'room-linux-fundamentals' },
        { roomId: 'room-dir-enumeration', title: 'Directory Enumeration', description: 'Discover hidden web directories and files', prerequisiteRoomId: 'room-http-fundamentals' },
        { roomId: 'room-sqli-basics', title: 'SQL Injection Basics', description: 'Exploit SQL injection vulnerabilities', prerequisiteRoomId: 'room-http-fundamentals' },
        { roomId: 'room-xss-basics', title: 'XSS Basics', description: 'Understand Cross-Site Scripting attacks', prerequisiteRoomId: 'room-http-fundamentals' },
        { roomId: 'room-csrf-basics', title: 'CSRF Basics', description: 'Learn about Cross-Site Request Forgery', prerequisiteRoomId: 'room-http-fundamentals' },
        { roomId: 'room-file-upload-basics', title: 'File Upload Basics', description: 'Exploit unrestricted file upload vulnerabilities', prerequisiteRoomId: 'room-linux-fundamentals' },
        { roomId: 'room-auth-bypass', title: 'Authentication Bypass', description: 'Combine multiple techniques to bypass authentication', prerequisiteRoomId: 'room-sqli-basics' },
        { roomId: 'room-final-capstone', title: 'Final Capstone', description: 'Apply all your skills in a comprehensive challenge', prerequisiteRoomId: 'room-auth-bypass' },
      ],
      xpReward: 1000,
    });

    this.addPath({
      id: 'cyber-foundations',
      name: 'Cyber Foundations',
      description: 'The zero-prior-knowledge start of the cybersecurity track: learn how to operate Linux, read a network, speak HTTP, script, and understand hashing and cryptography before touching real exploits.',
      steps: [
        { roomId: 'room-cyber-basics', title: 'Cyber Basics', description: 'The CIA triad, threat actors, and domains', prerequisiteRoomId: undefined },
        { roomId: 'room-linux-command-line', title: 'Linux Command Line', description: 'Navigate, search, and understand permissions', prerequisiteRoomId: 'room-cyber-basics' },
        { roomId: 'room-networking-fundamentals', title: 'Networking Fundamentals', description: 'OSI model, TCP/UDP, ports, and DNS', prerequisiteRoomId: 'room-linux-command-line' },
        { roomId: 'room-http-request-engineering', title: 'HTTP Request Engineering', description: 'Methods, headers, status codes, and curl', prerequisiteRoomId: 'room-networking-fundamentals' },
        { roomId: 'room-web-servers-and-apps', title: 'Web Servers and Applications', description: 'How servers serve and track sessions', prerequisiteRoomId: 'room-http-request-engineering' },
        { roomId: 'room-osint-reconnaissance', title: 'OSINT and Reconnaissance', description: 'Gather intelligence before touching a target', prerequisiteRoomId: 'room-web-servers-and-apps' },
        { roomId: 'room-network-discovery', title: 'Network Discovery', description: 'Find live hosts with ping, ARP, and port probes', prerequisiteRoomId: 'room-osint-reconnaissance' },
        { roomId: 'room-bash-scripting', title: 'Bash Scripting', description: 'Automate with variables, loops, and conditionals', prerequisiteRoomId: 'room-linux-command-line' },
        { roomId: 'room-hashing-and-password-security', title: 'Hashing and Password Security', description: 'Hashes, salts, and password storage done right', prerequisiteRoomId: 'room-bash-scripting' },
        { roomId: 'room-crypto-fundamentals', title: 'Crypto Fundamentals', description: 'Symmetric vs asymmetric crypto, TLS, and base64', prerequisiteRoomId: 'room-hashing-and-password-security' },
      ],
      xpReward: 500,
    });

    this.addPath({
      id: 'web-exploitation-owasp',
      name: 'Web Exploitation (OWASP Top 10)',
      description: 'The web exploitation core: from raw HTTP and sessions through the OWASP Top 10 — injection, XSS, CSRF, and file upload — finishing in a realistic multi-stage web lab.',
      steps: [
        { roomId: 'room-http-requests-responses', title: 'HTTP Requests & Responses', description: 'Methods, status codes, headers, redirects', prerequisiteRoomId: 'room-crypto-fundamentals' },
        { roomId: 'room-cookies-and-sessions', title: 'Cookies and Sessions', description: 'Set-Cookie, replay, and session fixation', prerequisiteRoomId: 'room-http-requests-responses' },
        { roomId: 'room-authentication-and-authorization', title: 'Authentication & Authorization', description: 'Default creds, IDOR, privilege escalation', prerequisiteRoomId: 'room-cookies-and-sessions' },
        { roomId: 'room-sql-injection-basics', title: 'SQL Injection (Basic)', description: 'Break a login form with SQL injection', prerequisiteRoomId: 'room-authentication-and-authorization' },
        { roomId: 'room-sql-injection-advanced', title: 'SQL Injection (Advanced)', description: 'UNION-based data extraction', prerequisiteRoomId: 'room-sql-injection-basics' },
        { roomId: 'room-xss-reflected', title: 'Cross-Site Scripting (Reflected)', description: 'Inject script into a reflected search field', prerequisiteRoomId: 'room-sql-injection-advanced' },
        { roomId: 'room-xss-stored', title: 'Cross-Site Scripting (Stored)', description: 'Persist a payload an admin will execute', prerequisiteRoomId: 'room-xss-reflected' },
        { roomId: 'room-csrf', title: 'Cross-Site Request Forgery', description: 'Force a victim to send forged requests', prerequisiteRoomId: 'room-xss-stored' },
        { roomId: 'room-file-upload-vulnerabilities', title: 'File Upload Vulnerabilities', description: 'Upload a webshell and run commands', prerequisiteRoomId: 'room-csrf' },
        { roomId: 'room-web-exploitation-lab', title: 'Web Exploitation Final Lab', description: 'Chain SQLi, access control, and file upload', prerequisiteRoomId: 'room-file-upload-vulnerabilities' },
      ],
      xpReward: 800,
    });

    this.addPath({
      id: 'operating-systems-privilege-escalation',
      name: 'Operating Systems & Privilege Escalation',
      description: 'Work a target from "just logged in" to root on Linux and SYSTEM on Windows: users, file permissions, setuid binaries, and misconfigured cron jobs first, then finish with the Windows service and credential walk to full compromise.',
      steps: [
        { roomId: 'room-linux-fundamentals', title: 'Linux Fundamentals', description: 'Filesystem layout, kernel info, and system accounts', prerequisiteRoomId: 'room-linux-command-line' },
        { roomId: 'room-linux-file-permissions', title: 'Linux File Permissions', description: 'Owners, groups, modes, and shared folders', prerequisiteRoomId: 'room-linux-fundamentals' },
        { roomId: 'room-linux-users-and-groups', title: 'Linux Users and Groups', description: 'Accounts, group membership, and switching users', prerequisiteRoomId: 'room-linux-file-permissions' },
        { roomId: 'room-linux-suid-privilege-escalation', title: 'SUID Privilege Escalation', description: 'Find and abuse setuid binaries to read root files', prerequisiteRoomId: 'room-linux-users-and-groups' },
        { roomId: 'room-linux-cron-exploitation', title: 'Cron Job Exploitation', description: 'Rewrite a writable cron script to run as root', prerequisiteRoomId: 'room-linux-suid-privilege-escalation' },
        { roomId: 'room-linux-privilege-escalation-lab', title: 'Linux Privilege Escalation Lab', description: 'Chain enumeration and sudo misconfig to root', prerequisiteRoomId: 'room-linux-cron-exploitation' },
        { roomId: 'room-windows-fundamentals', title: 'Windows Fundamentals', description: 'Drive letters, users, and Windows command surface', prerequisiteRoomId: 'room-linux-privilege-escalation-lab' },
        { roomId: 'room-windows-permissions', title: 'Windows Permissions', description: 'Read ACLs and grant access with icacls', prerequisiteRoomId: 'room-windows-fundamentals' },
        { roomId: 'room-windows-services', title: 'Windows Services', description: 'Enumerate services and exploit an unquoted path', prerequisiteRoomId: 'room-windows-permissions' },
        { roomId: 'room-windows-privilege-escalation', title: 'Windows Privilege Escalation', description: 'Harvest credentials and switch to Administrator', prerequisiteRoomId: 'room-windows-services' },
      ],
      xpReward: 900,
    });
  }

  getPath(id: string): LearningPath | undefined {
    return this.paths.get(id);
  }

  getAllPaths(): LearningPath[] {
    return [...this.paths.values()];
  }

  getProgress(userId: string, pathId: string, completedRooms: string[]): {
    currentStep: number;
    totalSteps: number;
    progress: number;
    nextStep?: RoomStep;
    complete: boolean;
  } {
    const path = this.paths.get(pathId);
    if (!path) return { currentStep: 0, totalSteps: 0, progress: 0, complete: false };

    let currentStep = 0;
    for (let i = 0; i < path.steps.length; i++) {
      const step = path.steps[i];
      if (completedRooms.includes(step.roomId)) {
        currentStep = i + 1;
      } else {
        break;
      }
    }

    const progress = path.steps.length > 0 ? (currentStep / path.steps.length) * 100 : 0;
    const complete = currentStep >= path.steps.length;
    const nextStep = currentStep < path.steps.length ? path.steps[currentStep] : undefined;

    return { currentStep, totalSteps: path.steps.length, progress, nextStep, complete };
  }

  removePath(id: string): boolean {
    return this.paths.delete(id);
  }

  getNextRoom(userId: string, pathId: string, completedRooms: string[], _userXp: number, _userLevel: number): RoomStep | undefined {
    const path = this.paths.get(pathId);
    if (!path) return undefined;

    const progress = this.getProgress(userId, pathId, completedRooms);
    return progress.nextStep;
  }
}