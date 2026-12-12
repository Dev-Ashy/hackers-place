// ============================================================================
// F SOCIETY — Application unlock system (data-driven)
// ============================================================================
// Every application on a desktop exists in one of three states:
//   AVAILABLE      → opens normally (no unlock entry, or level satisfied)
//   LEVEL LOCKED   → appears installed, opens the APPLICATION ACCESS screen
//   REPRESENTATION → opens a convincing placeholder (simulated apps)
// Unlock requirements live here so the OS never hard-codes them and the
// whole progression is data-driven and testable. Framework-free by design.
// ============================================================================

import { resolveAppId } from "./apps";
import { computeLevel } from "../paths";

export interface AppUnlock {
  appId: string;
  /** Minimum F Society member level required to launch the app. */
  minimumLevel: number;
  /** Short reason shown on the lock screen ("View requirements"). */
  reason: string;
}

/**
 * Level progression:
 *   Level 1 — core apps (terminal, files, browser, notes, calculator, …)
 *   Level 2 — system tools, OS utilities, privacy/productivity apps
 *   Level 3 — enumeration & vulnerability analysis
 *   Level 4 — exploitation, sniffing, forensics & reverse engineering
 *   Level 5 — advanced offensive/defensive tooling
 */
export const APP_UNLOCKS: AppUnlock[] = [
  // ---- Level 2 — system tools, OS utilities, productivity ----------------
  { appId: "system-monitor", minimumLevel: 2, reason: "System resource monitoring" },
  { appId: "network", minimumLevel: 2, reason: "Network configuration and diagnostics" },
  { appId: "processes", minimumLevel: 2, reason: "Process inspection" },
  { appId: "services", minimumLevel: 2, reason: "Service state inspection" },
  { appId: "logs", minimumLevel: 2, reason: "System and command event logs" },
  { appId: "users", minimumLevel: 2, reason: "Account management" },
  { appId: "software-center", minimumLevel: 2, reason: "Application management" },
  { appId: "package-manager", minimumLevel: 2, reason: "Package management" },
  { appId: "disks", minimumLevel: 2, reason: "Block devices and mount points" },
  { appId: "hex-viewer", minimumLevel: 2, reason: "Binary file inspection" },
  { appId: "cmd", minimumLevel: 2, reason: "Command shell access" },
  { appId: "powershell", minimumLevel: 2, reason: "PowerShell access" },
  { appId: "registry", minimumLevel: 2, reason: "Windows registry access" },
  { appId: "event-viewer", minimumLevel: 2, reason: "Windows event logs" },
  { appId: "device-manager", minimumLevel: 2, reason: "Hardware device access" },
  { appId: "control-panel", minimumLevel: 2, reason: "System configuration" },
  { appId: "paint", minimumLevel: 2, reason: "Image editing" },
  { appId: "photos", minimumLevel: 2, reason: "Photo viewing" },
  { appId: "edge", minimumLevel: 2, reason: "Alternative browser" },
  { appId: "chrome", minimumLevel: 2, reason: "Third-party browser" },
  { appId: "kitty", minimumLevel: 2, reason: "Alternative terminal" },
  { appId: "foot", minimumLevel: 2, reason: "Alternative terminal" },
  { appId: "openssh", minimumLevel: 2, reason: "Secure shell client" },
  { appId: "keepassxc", minimumLevel: 2, reason: "Credential vault" },
  { appId: "gpg", minimumLevel: 2, reason: "Key management" },
  { appId: "tor-browser", minimumLevel: 2, reason: "Anonymized browsing" },

  // ---- Level 3 — information gathering & vulnerability analysis -----------
  { appId: "nmap-zenmap", minimumLevel: 3, reason: "Network mapping" },
  { appId: "netdiscover", minimumLevel: 3, reason: "Network discovery" },
  { appId: "nbtscan", minimumLevel: 3, reason: "NetBIOS scanning" },
  { appId: "masscan", minimumLevel: 3, reason: "High-speed scanning" },
  { appId: "whatweb", minimumLevel: 3, reason: "Web fingerprinting" },
  { appId: "sherlock", minimumLevel: 3, reason: "Username lookup" },
  { appId: "dirb", minimumLevel: 3, reason: "Directory enumeration" },
  { appId: "ffuf", minimumLevel: 3, reason: "Fuzzing and enumeration" },
  { appId: "amass", minimumLevel: 3, reason: "Attack surface mapping" },
  { appId: "theharvester", minimumLevel: 3, reason: "OSINT collection" },
  { appId: "recon-ng", minimumLevel: 3, reason: "Reconnaissance framework" },
  { appId: "nikto", minimumLevel: 3, reason: "Web server scanning" },
  { appId: "searchsploit", minimumLevel: 3, reason: "Exploit database search" },
  { appId: "nuclei", minimumLevel: 3, reason: "Template-based scanning" },
  { appId: "gvm", minimumLevel: 3, reason: "Vulnerability management" },
  { appId: "openvas", minimumLevel: 3, reason: "Vulnerability scanning" },
  { appId: "sqlmap", minimumLevel: 3, reason: "SQL injection testing" },

  // ---- Level 4 — exploitation, sniffing, forensics, reversing ------------
  { appId: "burp", minimumLevel: 4, reason: "Web traffic interception" },
  { appId: "owasp-zap", minimumLevel: 4, reason: "Web application testing" },
  { appId: "laudanum", minimumLevel: 4, reason: "Web payloads" },
  { appId: "insertion", minimumLevel: 4, reason: "Web exploitation" },
  { appId: "beef", minimumLevel: 4, reason: "Browser exploitation" },
  { appId: "john-the-ripper", minimumLevel: 4, reason: "Password cracking" },
  { appId: "hashcat", minimumLevel: 4, reason: "Hash cracking" },
  { appId: "hydra", minimumLevel: 4, reason: "Login brute forcing" },
  { appId: "aircrack-ng", minimumLevel: 4, reason: "Wireless security testing" },
  { appId: "wifite", minimumLevel: 4, reason: "Wireless auditing" },
  { appId: "kismet", minimumLevel: 4, reason: "Wireless discovery" },
  { appId: "fern-wifi-cracker", minimumLevel: 4, reason: "Wireless cracking" },
  { appId: "wireshark", minimumLevel: 4, reason: "Network traffic analysis" },
  { appId: "ettercap", minimumLevel: 4, reason: "Network interception" },
  { appId: "responder", minimumLevel: 4, reason: "LLMNR/NBT-NS poisoning" },
  { appId: "metasploit", minimumLevel: 4, reason: "Exploit framework" },
  { appId: "armitage", minimumLevel: 4, reason: "Exploit coordination" },
  { appId: "msfpayload", minimumLevel: 4, reason: "Payload generation" },
  { appId: "meterpreter", minimumLevel: 4, reason: "Post-exploitation agent" },
  { appId: "weevely", minimumLevel: 4, reason: "Web backdoor management" },
  { appId: "autopsy", minimumLevel: 4, reason: "Disk forensics" },
  { appId: "volatility", minimumLevel: 4, reason: "Memory forensics" },
  { appId: "binwalk", minimumLevel: 4, reason: "Firmware analysis" },
  { appId: "foremost", minimumLevel: 4, reason: "File carving" },
  { appId: "bulk-extractor", minimumLevel: 4, reason: "Forensic data extraction" },
  { appId: "exiftool", minimumLevel: 4, reason: "Metadata analysis" },
  { appId: "gdb", minimumLevel: 4, reason: "Binary debugging" },

  // ---- Level 5 — advanced tooling (stays locked until full mastery) -------
  { appId: "set-toolkit", minimumLevel: 5, reason: "Social engineering framework" },
  { appId: "empire", minimumLevel: 5, reason: "Post-exploitation framework" },
  { appId: "bloodhound", minimumLevel: 5, reason: "Active Directory mapping" },
  { appId: "mimikatz", minimumLevel: 5, reason: "Credential harvesting" },
  { appId: "stegseek", minimumLevel: 5, reason: "Steganography cracking" },
  { appId: "ghidra", minimumLevel: 5, reason: "Reverse engineering suite" },
];

const unlockByRealId = new Map<string, AppUnlock>(
  APP_UNLOCKS.map((u) => [u.appId, u])
);

export type AppAccessState = "available" | "locked";

/** Lock requirement for a (possibly aliased) app id, or null when free. */
export function unlockFor(appId: string): AppUnlock | null {
  const real = resolveAppId(appId).id;
  return unlockByRealId.get(real) ?? null;
}

/** Whether the app can be launched at the given member level. */
export function isAppUnlocked(appId: string, level: number): boolean {
  const u = unlockFor(appId);
  return !u || level >= u.minimumLevel;
}

/** Three-state access resolution (AVAILABLE / LEVEL LOCKED). */
export function appAccessState(appId: string, level: number): AppAccessState {
  return isAppUnlocked(appId, level) ? "available" : "locked";
}

/** Required level for an app (1 when no entry exists). */
export function requiredLevelFor(appId: string): number {
  return unlockFor(appId)?.minimumLevel ?? 1;
}

// ---------------------------------------------------------------------------
// Member level lookup (pure, storage-injectable for tests + stores)
// ---------------------------------------------------------------------------

const USER_STORAGE_KEY = "cyber-arena:user";

interface StoredUser {
  completedRooms?: string[];
}

function defaultGet(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(USER_STORAGE_KEY);
  } catch {
    return null;
  }
}

/**
 * Current F Society member level (1..N) derived from completed rooms, or 1
 * when no signed-in user exists. Works outside React (WM store, tests).
 */
export function currentMemberLevel(get?: () => string | null): number {
  const raw = (get ?? defaultGet)();
  if (!raw) return 1;
  try {
    const user = JSON.parse(raw) as StoredUser;
    return computeLevel(user?.completedRooms ?? []);
  } catch {
    return 1;
  }
}
