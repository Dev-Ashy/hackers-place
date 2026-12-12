import type { IconName } from "@/components/icons";

export type TemplateId =
  | "kali"
  | "ubuntu"
  | "debian"
  | "parrot"
  | "windows"
  | "ad"
  | "metasploitable"
  | "juice-shop"
  | "dvwa"
  | "vulnhub";

export type TemplateGroup = "attack" | "lab";

export interface TemplateApp {
  id: string;
  label: string;
  icon: IconName;
}

export interface MachineTemplate {
  id: TemplateId;
  name: string;
  os: "linux" | "windows";
  flavor: string;
  group: TemplateGroup;
  tag: string;
  color: string;
  hostname: string;
  wallpaper: string;
  apps: TemplateApp[];
}

export const TEMPLATES: Record<TemplateId, MachineTemplate> = {
  kali: {
    id: "kali",
    name: "Kali Linux",
    os: "linux",
    flavor: "Offensive security toolkit",
    group: "attack",
    tag: "Attack box",
    color: "#3f86c9",
    hostname: "kali",
    wallpaper:
      "radial-gradient(1200px 600px at 20% -10%, #1b3a5c 0%, transparent 55%), radial-gradient(900px 500px at 100% 0%, #11203a 0%, transparent 50%), linear-gradient(160deg, #0b1220 0%, #0d1117 100%)",
    apps: [
      { id: "terminal", label: "Terminal", icon: "terminal" },
      { id: "browser", label: "Browser", icon: "browser" },
      { id: "burp", label: "Burp Suite", icon: "burp" },
      { id: "python", label: "Python", icon: "python" },
      { id: "tools", label: "Tools", icon: "tools" },
      { id: "files", label: "Files", icon: "folder" },
      { id: "settings", label: "Settings", icon: "settings" },
    ],
  },
  ubuntu: {
    id: "ubuntu",
    name: "Ubuntu",
    os: "linux",
    flavor: "Popular Debian-based desktop",
    group: "attack",
    tag: "Attack box",
    color: "#e95420",
    hostname: "ubuntu",
    wallpaper:
      "radial-gradient(1200px 600px at 20% -10%, #4c1d10 0%, transparent 55%), radial-gradient(900px 500px at 100% 0%, #241003 0%, transparent 50%), linear-gradient(160deg, #170b06 0%, #0d1117 100%)",
    apps: [
      { id: "browser", label: "Firefox", icon: "browser" },
      { id: "terminal", label: "Terminal", icon: "terminal" },
      { id: "python", label: "Python", icon: "python" },
      { id: "burp", label: "Burp Suite", icon: "burp" },
      { id: "vscode", label: "VS Code", icon: "vscode" },
      { id: "tools", label: "Tools", icon: "tools" },
    ],
  },
  debian: {
    id: "debian",
    name: "Debian",
    os: "linux",
    flavor: "Stable, universal GNU/Linux",
    group: "attack",
    tag: "Attack box",
    color: "#d70a53",
    hostname: "debian",
    wallpaper:
      "radial-gradient(1200px 600px at 20% -10%, #4a0d2a 0%, transparent 55%), radial-gradient(900px 500px at 100% 0%, #2a0816 0%, transparent 50%), linear-gradient(160deg, #16050c 0%, #0d1117 100%)",
    apps: [
      { id: "terminal", label: "Terminal", icon: "terminal" },
      { id: "browser", label: "Browser", icon: "browser" },
      { id: "vscode", label: "Text Editor", icon: "vscode" },
      { id: "files", label: "Files", icon: "folder" },
      { id: "tools", label: "Tools", icon: "tools" },
      { id: "settings", label: "Settings", icon: "settings" },
    ],
  },
  parrot: {
    id: "parrot",
    name: "Parrot OS",
    os: "linux",
    flavor: "Security & privacy distro",
    group: "attack",
    tag: "Attack box",
    color: "#14b8a6",
    hostname: "parrot",
    wallpaper:
      "radial-gradient(1200px 600px at 20% -10%, #0b3d33 0%, transparent 55%), radial-gradient(900px 500px at 100% 0%, #06231d 0%, transparent 50%), linear-gradient(160deg, #071612 0%, #0d1117 100%)",
    apps: [
      { id: "terminal", label: "Terminal", icon: "terminal" },
      { id: "browser", label: "Browser", icon: "browser" },
      { id: "python", label: "Python", icon: "python" },
      { id: "tools", label: "Tools", icon: "tools" },
      { id: "files", label: "Files", icon: "folder" },
      { id: "settings", label: "Settings", icon: "settings" },
    ],
  },
  windows: {
    id: "windows",
    name: "Windows",
    os: "windows",
    flavor: "Windows 10 desktop (simulated)",
    group: "attack",
    tag: "Attack box",
    color: "#357ec7",
    hostname: "win10",
    wallpaper:
      "radial-gradient(1200px 600px at 20% -10%, #123a5c 0%, transparent 55%), radial-gradient(900px 500px at 100% 0%, #0a2036 0%, transparent 50%), linear-gradient(160deg, #0a1420 0%, #0d1117 100%)",
    apps: [
      { id: "terminal", label: "Terminal", icon: "terminal" },
      { id: "browser", label: "Edge", icon: "browser" },
      { id: "files", label: "Explorer", icon: "folder" },
      { id: "notepad", label: "Notepad", icon: "notepad" },
      { id: "tools", label: "Tools", icon: "tools" },
      { id: "settings", label: "Settings", icon: "settings" },
    ],
  },
  ad: {
    id: "ad",
    name: "Active Directory",
    os: "windows",
    flavor: "Domain controller snapshot",
    group: "attack",
    tag: "Attack box",
    color: "#7c6ff7",
    hostname: "dc01",
    wallpaper:
      "radial-gradient(1200px 600px at 20% -10%, #2a1f5e 0%, transparent 55%), radial-gradient(900px 500px at 100% 0%, #150f33 0%, transparent 50%), linear-gradient(160deg, #0f0b22 0%, #0d1117 100%)",
    apps: [
      { id: "terminal", label: "Terminal", icon: "terminal" },
      { id: "browser", label: "Edge", icon: "browser" },
      { id: "files", label: "Explorer", icon: "folder" },
      { id: "notepad", label: "Notepad", icon: "notepad" },
      { id: "tools", label: "AD Tools", icon: "tools" },
      { id: "settings", label: "Settings", icon: "settings" },
    ],
  },
  metasploitable: {
    id: "metasploitable",
    name: "Metasploitable",
    os: "linux",
    flavor: "Intentionally vulnerable Ubuntu",
    group: "lab",
    tag: "Vulnerable lab",
    color: "#22c55e",
    hostname: "metasploitable",
    wallpaper:
      "radial-gradient(1200px 600px at 20% -10%, #0f3d22 0%, transparent 55%), radial-gradient(900px 500px at 100% 0%, #061d10 0%, transparent 50%), linear-gradient(160deg, #07150c 0%, #0d1117 100%)",
    apps: [
      { id: "terminal", label: "Terminal", icon: "terminal" },
      { id: "browser", label: "Browser", icon: "browser" },
      { id: "tools", label: "Tools", icon: "tools" },
    ],
  },
  "juice-shop": {
    id: "juice-shop",
    name: "OWASP Juice Shop",
    os: "linux",
    flavor: "Modern insecure web app",
    group: "lab",
    tag: "Vulnerable lab",
    color: "#f59e0b",
    hostname: "juice-shop",
    wallpaper:
      "radial-gradient(1200px 600px at 20% -10%, #4c3608 0%, transparent 55%), radial-gradient(900px 500px at 100% 0%, #2b1f04 0%, transparent 50%), linear-gradient(160deg, #1a1306 0%, #0d1117 100%)",
    apps: [
      { id: "browser", label: "Browser", icon: "browser" },
      { id: "terminal", label: "Terminal", icon: "terminal" },
      { id: "tools", label: "Tools", icon: "tools" },
    ],
  },
  dvwa: {
    id: "dvwa",
    name: "DVWA",
    os: "linux",
    flavor: "Damn Vulnerable Web App",
    group: "lab",
    tag: "Vulnerable lab",
    color: "#dc2626",
    hostname: "dvwa",
    wallpaper:
      "radial-gradient(1200px 600px at 20% -10%, #4c1010 0%, transparent 55%), radial-gradient(900px 500px at 100% 0%, #2b0808 0%, transparent 50%), linear-gradient(160deg, #1a0707 0%, #0d1117 100%)",
    apps: [
      { id: "browser", label: "Browser", icon: "browser" },
      { id: "terminal", label: "Terminal", icon: "terminal" },
      { id: "tools", label: "Tools", icon: "tools" },
    ],
  },
  vulnhub: {
    id: "vulnhub",
    name: "VulnHub",
    os: "linux",
    flavor: "Community vulnerable VM",
    group: "lab",
    tag: "Vulnerable lab",
    color: "#0ea5e9",
    hostname: "vulnhub",
    wallpaper:
      "radial-gradient(1200px 600px at 20% -10%, #0c3550 0%, transparent 55%), radial-gradient(900px 500px at 100% 0%, #061c2c 0%, transparent 50%), linear-gradient(160deg, #06121c 0%, #0d1117 100%)",
    apps: [
      { id: "terminal", label: "Terminal", icon: "terminal" },
      { id: "browser", label: "Browser", icon: "browser" },
      { id: "tools", label: "Tools", icon: "tools" },
    ],
  },
};

export const TEMPLATE_LIST: MachineTemplate[] = Object.values(TEMPLATES);

export const ATTACK_TEMPLATES: MachineTemplate[] = TEMPLATE_LIST.filter(
  (t) => t.group === "attack"
);

export const LAB_TEMPLATES: MachineTemplate[] = TEMPLATE_LIST.filter(
  (t) => t.group === "lab"
);

export function getTemplate(id: string | null | undefined): MachineTemplate {
  return TEMPLATES[(id as TemplateId) ?? "kali"] ?? TEMPLATES.kali;
}
