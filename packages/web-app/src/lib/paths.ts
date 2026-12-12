export interface LearningPath {
  id: string;
  level: number;
  title: string;
  tagline: string;
  description: string;
  icon: string;
  color: string;
  roomIds: string[];
}

export const LEARNING_PATHS: LearningPath[] = [
  {
    id: "cyber-foundations",
    level: 1,
    title: "Cyber Foundations",
    tagline: "Zero prior knowledge needed",
    description:
      "The starting track: Linux, networks, HTTP, scripting, hashing, and crypto before any real exploits.",
    icon: "shield",
    color: "#22c55e",
    roomIds: [
      "room-cyber-basics",
      "room-linux-command-line",
      "room-networking-fundamentals",
      "room-http-request-engineering",
      "room-web-servers-and-apps",
      "room-osint-reconnaissance",
      "room-network-discovery",
      "room-bash-scripting",
      "room-hashing-and-password-security",
      "room-crypto-fundamentals",
    ],
  },
  {
    id: "web-exploitation",
    level: 2,
    title: "Web Exploitation",
    tagline: "OWASP Top 10",
    description:
      "Attack the web's worst weaknesses: HTTP, sessions, broken access control, SQLi, XSS, CSRF, and file uploads.",
    icon: "globe",
    color: "#3b82f6",
    roomIds: [
      "room-http-requests-responses",
      "room-cookies-and-sessions",
      "room-authentication-and-authorization",
      "room-sql-injection-basics",
      "room-sql-injection-advanced",
      "room-xss-reflected",
      "room-xss-stored",
      "room-csrf",
      "room-file-upload-vulnerabilities",
      "room-web-exploitation-lab",
    ],
  },
  {
    id: "os-privilege-escalation",
    level: 3,
    title: "OS & Privilege Escalation",
    tagline: "Linux and Windows",
    description:
      "Work a target from 'just logged in' to root on Linux and SYSTEM on Windows: setuid, cron, services, and credentials.",
    icon: "terminal",
    color: "#8b5cf6",
    roomIds: [
      "room-linux-fundamentals",
      "room-linux-file-permissions",
      "room-linux-users-and-groups",
      "room-linux-suid-privilege-escalation",
      "room-linux-cron-exploitation",
      "room-linux-privilege-escalation-lab",
      "room-windows-fundamentals",
      "room-windows-permissions",
      "room-windows-services",
      "room-windows-privilege-escalation",
    ],
  },
  {
    id: "web-security-fundamentals",
    level: 4,
    title: "Web Security Fundamentals",
    tagline: "Master the web",
    description:
      "Ten rooms from HTTP and enumeration through SQLi, XSS, CSRF, uploads, and auth bypass, capped by the final capstone.",
    icon: "flag",
    color: "#f59e0b",
    roomIds: [
      "room-http-fundamentals",
      "room-linux-fundamentals",
      "room-nmap-basics",
      "room-dir-enumeration",
      "room-sqli-basics",
      "room-xss-basics",
      "room-csrf-basics",
      "room-file-upload-basics",
      "room-auth-bypass",
      "room-final-capstone",
    ],
  },
];

export function getPathLevel(roomId: string): number | null {
  for (const path of LEARNING_PATHS) {
    if (path.roomIds.includes(roomId)) return path.level;
  }
  return null;
}

export function computeLevel(completedRoomIds: string[]): number {
  const done = new Set(completedRoomIds);
  let level = 1;
  for (const path of LEARNING_PATHS) {
    if (path.roomIds.every((id) => done.has(id))) {
      level = Math.max(level, path.level + 1);
    }
  }
  return Math.min(level, LEARNING_PATHS.length);
}
