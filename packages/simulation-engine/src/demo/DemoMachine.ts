// ============================================================================
// DEMO MACHINE - Free-play machine factory
// ============================================================================
// Builds a fully-populated, deterministic MachineDefinition for DEMO / FREE
// PLAY mode. The machine is NOT a room: it has no objectives and no flags, so
// exploring it can never affect a real room or the student's computer.
//
// The demo machine is a browser-safe, engine-owned simulation exactly like any
// room machine — commands, files, services and networking all route through
// the SimulationEngine. Nothing here touches the host OS.
// ============================================================================

import type {
  FsNode,
  MachineDefinition,
  MachineId,
  MachineUser,
  NetworkInterface,
  Port,
  ServiceConfig,
  ServiceId,
} from '../types/machine.js';
import { createId } from '../types/machine.js';

// ---------------------------------------------------------------------------
// Filesystem builders
// ---------------------------------------------------------------------------

const now = Date.UTC(2026, 7, 6, 9, 0, 0);

function file(name: string, content: string, mode = 'rw-r--r--', owner = 'student', group = 'student'): FsNode {
  return {
    name,
    type: 'file',
    permissions: { owner, group, mode },
    content,
    size: content.length,
    modifiedAt: now,
  };
}

function dir(
  name: string,
  children: FsNode[] = [],
  mode = 'rwxr-xr-x',
  owner = 'root',
  group = 'root'
): FsNode {
  return {
    name,
    type: 'directory',
    permissions: { owner, group, mode },
    children,
    size: children.length,
    modifiedAt: now,
  };
}

// ---------------------------------------------------------------------------
// Per-environment profiles
// ---------------------------------------------------------------------------

export interface DemoProfile {
  envId: string;
  hostname: string;
  os: 'linux' | 'windows';
  ip: string;
  version: string;
  kernel: string;
  installedApps: string[];
  /** Extra security tools present on the image. */
  securityTools: string[];
  welcomeFile: string;
  additionalFiles: FsNode[];
  additionalPorts: Port[];
  additionalServices: ServiceConfig[];
}

const LINUX_BASE_DIRS: FsNode[] = [
  dir('bin'),
  dir('boot', [
    dir('grub'),
    file('vmlinuz-5.4.0-generic', 'ELF kernel image (simulated)', 'rwxr-xr-x', 'root', 'root'),
  ]),
  dir('dev', [
    file('null', ''),
    file('tty', ''),
    file('sda', ''),
  ]),
  dir('etc', [
    file('hostname', 'cyberlab\n'),
    file('hosts', '127.0.0.1 localhost\n127.0.1.1 cyberlab\n10.10.10.1 gateway.cyberlab\n10.10.10.10 cyberlab\n'),
    file('passwd', 'root:x:0:0:root:/root:/bin/bash\nstudent:x:1000:1000:student:/home/student:/bin/bash\nanalyst:x:1001:1001:analyst:/home/analyst:/bin/bash\n', 'rw-r--r--'),
    file('group', 'root:x:0:\nstudent:x:1000:\nsudo:x:27:student\nanalyst:x:1001:analyst\n', 'rw-r--r--'),
    file('resolv.conf', 'nameserver 10.10.10.1\nsearch cyberlab\n'),
    dir('ssh'),
    dir('apt'),
    file('crontab', '# cron jobs\n'),
    file('os-release', 'PRETTY_NAME="Linux (simulated)"\nNAME="Cyber Arena Linux"\nVERSION="free-play-1.0"\n'),
  ]),
  dir('home', [
    dir('student', [], 'rwxr-xr-x', 'student', 'student'),
  ]),
  dir('lib'),
  dir('media'),
  dir('mnt'),
  dir('opt'),
  dir('proc'),
  dir('root', [], 'rwx------', 'root', 'root'),
  dir('run'),
  dir('srv'),
  dir('sys'),
  dir('tmp', [], 'rwxrwxrwx'),
  dir('usr', [
    dir('bin'),
    dir('sbin'),
    dir('share'),
  ]),
  dir('var', [
    dir('log'),
    dir('www'),
  ]),
];

function baseUser(): MachineUser {
  return {
    username: 'student',
    uid: 1000,
    gid: 1000,
    homeDirectory: '/home/student',
    shell: '/bin/bash',
    password: 'student',
    passwordHash: '$6$simulated$hash',
    isSudo: true,
    groups: ['student', 'sudo', 'dialout'],
    environment: {
      HOME: '/home/student',
      USER: 'student',
      SHELL: '/bin/bash',
      LANG: 'en_US.UTF-8',
      PATH: '/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin',
    },
  };
}

function baseServices(port: number, name: string, displayName: string, version: string): ServiceConfig[] {
  const id = createId<ServiceId>(`demo-${name}`);
  return [
    {
      id,
      name,
      displayName,
      version,
      port,
      protocol: 'tcp',
      state: 'listening',
      banner: `${name}/${version} (simulated)`,
      startCommand: `/usr/sbin/${name}`,
      configPath: `/etc/${name}/${name}.conf`,
      vulnerabilityIds: [],
    },
  ];
}

function linuxDemo(profile: DemoProfile): MachineDefinition {
  const studentHome: FsNode[] = [
    file('.bashrc', '# ~/.bashrc\nexport PS1="\\u@\\h:\\w\\$ "\nalias ll="ls -al"\n'),
    file('.profile', '# ~/.profile\n'),
    dir('Desktop', [
      file('notes.txt', 'Welcome to your simulated desktop.\n'),
    ]),
    dir('Documents', [
      file('notes.txt', 'Remember: everything here is a simulation.\n'),
      file('todo.txt', 'Explore the machine.\n- whoami\n- ls /\n- cat /etc/os-release\n- open the Browser\n'),
    ]),
    dir('Downloads', [
      file('sample.txt', 'Hello from the simulated machine!\n'),
    ]),
    file('notes.txt', 'Cyber Arena free-play machine.\nHostname: cyberlab\nUser: student\n\nTry: whoami, hostname, uname -a, ip addr, ps, top, ls /home/student\n'),
    file(profile.welcomeFile, profile.welcomeFile.startsWith('.') ? '' : 'Welcome to the Cyber Arena free-play machine.\nThis workspace is fully simulated — nothing can touch your real computer.\n'),
    ...profile.additionalFiles,
  ];
  studentHome[0] = file('.bashrc', '# ~/.bashrc\nexport PS1="\\u@\\h:\\w\\$ "\nalias ll="ls -al"\n');

  const home = dir('home', [
    dir('student', studentHome, 'rwxr-xr-x', 'student', 'student'),
    dir('analyst', [
      file('.bashrc', '# ~/.bashrc\n'),
      dir('reports', [
        file('network-audit.txt', 'Scan of 10.10.10.0/24 scheduled.\n'),
      ]),
    ], 'rwxr-xr-x', 'analyst', 'analyst'),
  ]);

  // Replace the empty /home/student placeholder with the populated one.
  const children = LINUX_BASE_DIRS.map((n) => (n.name === 'home' ? home : n));
  const varNode = children.find((n) => n.name === 'var')!;
  (varNode.children ?? []).push(
    file('syslog', 'simulated kernel boot log\n[ok] Started systemd\n'),
    file('auth.log', 'simulated auth events\n')
  );

  const fs = dir('/', children, 'rwxr-xr-x', 'root', 'root');

  const interfaces: NetworkInterface[] = [
    { name: 'lo', ip: '127.0.0.1', netmask: '255.0.0.0' },
    { name: 'eth0', ip: profile.ip, netmask: '255.255.255.0', gateway: '10.10.20.1', mac: '02:42:ac:11:00:02' },
  ];

  const ports: Port[] = [
    { number: 22, protocol: 'tcp', state: 'open', service: 'ssh', version: 'OpenSSH_9.0', banner: 'SSH-2.0-OpenSSH_9.0' },
    { number: 80, protocol: 'tcp', state: 'open', service: 'http', version: 'Apache/2.4.41', banner: 'Apache/2.4.41 (Ubuntu)' },
    ...profile.additionalPorts,
  ];

  return {
    id: createId<MachineId>(`demo-${profile.envId}`),
    name: `${profile.envId} Free-play Machine`,
    hostname: profile.hostname,
    os: 'linux',
    enforcePermissions: true,
    interfaces,
    ports,
    services: [...baseServices(22, 'ssh', 'OpenSSH server', 'OpenSSH_9.0'), ...baseServices(80, 'apache2', 'Apache HTTP Server', '2.4.41'), ...profile.additionalServices],
    filesystem: fs,
    initScript: [
      `echo "${profile.envId.toUpperCase()} (simulated) free-play workstation" > /etc/motd`,
    ],
    users: [
      baseUser(),
      { ...baseUser(), username: 'root', uid: 0, gid: 0, homeDirectory: '/root', shell: '/bin/bash', password: 'root', isSudo: true, groups: ['root'], environment: { HOME: '/root', USER: 'root', SHELL: '/bin/bash', PATH: '/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin' } },
      { ...baseUser(), username: 'analyst', uid: 1001, gid: 1001, homeDirectory: '/home/analyst', password: 'analyst', isSudo: false, groups: ['analyst'] },
    ],
    databases: [],
    vulnerabilities: [],
    flags: [],
    objectives: [],
    firewallRules: [],
    dns: [
      { hostname: profile.hostname, ip: profile.ip, recordType: 'A' },
      { hostname: 'localhost', ip: '127.0.0.1', recordType: 'A' },
    ],
    environment: {
      LANG: 'en_US.UTF-8',
      TERM: 'xterm-256color',
      HOSTNAME: profile.hostname,
      PS1: '\\u@\\h:\\w\\$ ',
      ...(profile.envId === 'kali' || profile.envId === 'parrot' ? { DISPLAY: ':0' } : {}),
    },
    installedApps: [...profile.installedApps, ...profile.securityTools],
  };
}

function windowsDemo(profile: DemoProfile): MachineDefinition {
  const userProfile: FsNode[] = [
    file('AppData', '', 'rwxr-xr-x', 'student', 'student'),
    file('Desktop', '', 'rwxr-xr-x', 'student', 'student'),
    file('Documents', '', 'rwxr-xr-x', 'student', 'student'),
    file('Downloads', 'Hello from the simulated machine!\n', 'rw-r--r--', 'student', 'student'),
    dir('Pictures'),
  ];
  const windowsRoot: FsNode = dir('C:', [
    dir('Windows', [
      dir('System32'),
      dir('Temp'),
      file('notepad.exe', 'PE32 executable (simulated)', 'rwxr-xr-x'),
      file('explorer.exe', 'PE32 executable (simulated)', 'rwxr-xr-x'),
    ]),
    dir('Users', [
      dir('Public'),
      dir('student', userProfile, 'rwxr-xr-x', 'student', 'student'),
    ]),
    dir('Program Files', [
      dir('Internet Explorer'),
    ]),
    dir('ProgramData'),
    dir('Temp'),
    dir('PerfLogs'),
    file('pagefile.sys', '', 'rw-r--r--'),
  ]);

  return {
    id: createId<MachineId>(`demo-${profile.envId}`),
    name: `${profile.envId} Free-play Machine`,
    hostname: profile.hostname,
    os: 'windows',
    enforcePermissions: true,
    interfaces: [
      { name: 'Ethernet0', ip: profile.ip, netmask: '255.255.255.0', gateway: '10.10.20.1', mac: '00:0c:29:3a:1f:62' },
      { name: 'Loopback Pseudo-Interface 1', ip: '127.0.0.1', netmask: '255.0.0.0' },
    ],
    ports: [
      { number: 445, protocol: 'tcp', state: 'open', service: 'microsoft-ds', version: 'Windows 10.0', banner: 'SMB (simulated)' },
      { number: 135, protocol: 'tcp', state: 'open', service: 'msrpc', version: 'Windows RPC', banner: 'RPC (simulated)' },
      ...profile.additionalPorts,
    ],
    services: [
      ...baseServices(445, 'lanmanserver', 'Server', '10.0'),
      ...baseServices(135, 'RemoteRegistry', 'Remote Procedure Call (RPC)', '10.0'),
      ...profile.additionalServices,
    ],
    filesystem: windowsRoot,
    initScript: [
      'echo "WIN10 free-play workstation" > C:\\Users\\student\\boot.env',
    ],
    users: [
      {
        username: 'student',
        uid: 1001,
        gid: 1001,
        homeDirectory: 'C:\\Users\\student',
        shell: 'C:\\Windows\\System32\\cmd.exe',
        password: 'student',
        passwordHash: '$6$simulated$hash',
        isSudo: true,
        groups: ['Administrators', 'Users', 'Remote Desktop Users'],
        environment: {
          USERPROFILE: 'C:\\Users\\student',
          USERNAME: 'student',
          ComSpec: 'C:\\Windows\\System32\\cmd.exe',
          APPDATA: 'C:\\Users\\student\\AppData\\Roaming',
        },
      },
      {
        username: 'analyst',
        uid: 1002,
        gid: 1002,
        homeDirectory: 'C:\\Users\\analyst',
        shell: 'C:\\Windows\\System32\\cmd.exe',
        password: 'analyst',
        passwordHash: '$6$simulated$hash',
        isSudo: false,
        groups: ['Users'],
        environment: {
          USERPROFILE: 'C:\\Users\\analyst',
          USERNAME: 'analyst',
          ComSpec: 'C:\\Windows\\System32\\cmd.exe',
        },
      },
    ],
    databases: [],
    vulnerabilities: [],
    flags: [],
    objectives: [],
    firewallRules: [],
    dns: [
      { hostname: profile.hostname, ip: profile.ip, recordType: 'A' },
    ],
    environment: {
      COMPUTERNAME: profile.hostname,
      OS: 'Windows_NT',
      ComSpec: 'C:\\Windows\\System32\\cmd.exe',
      Path: 'C:\\Windows\\system32;C:\\Windows',
    },
    installedApps: [...profile.installedApps, ...profile.securityTools],
  };
}

// ---------------------------------------------------------------------------
// Public factory
// ---------------------------------------------------------------------------

const PROFILES: Record<string, DemoProfile> = {
  ubuntu: {
    envId: 'ubuntu',
    hostname: 'cyberlab',
    os: 'linux',
    ip: '10.10.20.15',
    version: '24.04 LTS',
    kernel: '6.8.0-generic',
    installedApps: ['bash', 'coreutils', 'vim', 'curl', 'wget', 'python3', 'gcc', 'openssh-client'],
    securityTools: ['nmap'],
    welcomeFile: 'README.txt',
    additionalFiles: [],
    additionalPorts: [],
    additionalServices: [],
  },
  debian: {
    envId: 'debian',
    hostname: 'cyberlab',
    os: 'linux',
    ip: '10.10.20.16',
    version: '12 (bookworm)',
    kernel: '6.1.0',
    installedApps: ['bash', 'coreutils', 'nano', 'curl', 'wget', 'python3', 'openssh-client'],
    securityTools: ['nmap'],
    welcomeFile: 'README.txt',
    additionalFiles: [],
    additionalPorts: [],
    additionalServices: [],
  },
  kali: {
    envId: 'kali',
    hostname: 'cyberlab',
    os: 'linux',
    ip: '10.10.20.17',
    version: '2026.1',
    kernel: '6.9.0-kali',
    installedApps: ['bash', 'coreutils', 'vim', 'curl', 'wget', 'python3', 'gcc'],
    securityTools: ['nmap', 'gobuster', 'netcat', 'wireshark', 'burpsuite', 'sqlmap', 'hydra', 'john', 'metasploit'],
    welcomeFile: 'welcome.txt',
    additionalFiles: [
      dir('tools', [
        file('wordlist.txt', 'admin\npassword\n123456\nqwerty\nletmein\n'),
        file('enumeration.sh', '#!/bin/bash\necho "simulated enum script"\n'),
      ]),
    ],
    additionalPorts: [],
    additionalServices: [],
  },
  parrot: {
    envId: 'parrot',
    hostname: 'cyberlab',
    os: 'linux',
    ip: '10.10.20.18',
    version: 'Security',
    kernel: '6.6.0-parrot',
    installedApps: ['bash', 'coreutils', 'vim', 'curl', 'wget', 'python3', 'openssh-client'],
    securityTools: ['nmap', 'gobuster', 'netcat', 'wireshark', 'sqlmap', 'hydra'],
    welcomeFile: 'README.txt',
    additionalFiles: [],
    additionalPorts: [],
    additionalServices: [],
  },
  arch: {
    envId: 'arch',
    hostname: 'cyberlab',
    os: 'linux',
    ip: '10.10.20.19',
    version: 'rolling',
    kernel: '6.10.0-arch',
    installedApps: ['bash', 'coreutils', 'vim', 'curl', 'wget', 'python3', 'openssh-client', 'hyprland'],
    securityTools: ['nmap'],
    welcomeFile: 'README.txt',
    additionalFiles: [
      dir('.config', [
        dir('hypr', [
          file('hyprland.conf', '# Hyprland (simulated)\n$mod = SUPER\nbind = $mod, Return, exec, kitty\nbind = $mod, Q, killactive\n'),
        ]),
        dir('waybar', [file('config', '{\n  "modules-left": ["hyprland/workspaces"]\n}\n')]),
      ]),
    ],
    additionalPorts: [],
    additionalServices: [],
  },
  windows: {
    envId: 'windows',
    hostname: 'CYBERLAB',
    os: 'windows',
    ip: '10.10.20.20',
    version: '10.0.19045',
    kernel: '10.0.19045',
    installedApps: ['notepad', 'explorer', 'cmd', 'powershell', 'mspaint', 'regedit', 'taskmgr'],
    securityTools: [],
    welcomeFile: 'README.txt',
    additionalFiles: [],
    additionalPorts: [
      { number: 3389, protocol: 'tcp', state: 'open', service: 'ms-wbt-server', version: 'RDP', banner: 'RDP (simulated)' },
    ],
    additionalServices: [],
  },
};

/**
 * Build a demo (free-play) machine definition for the given environment id.
 * Deterministic: same env id always yields the same machine.
 */
export function createDemoMachine(envId: string): MachineDefinition {
  const profile = PROFILES[envId] ?? PROFILES.ubuntu;
  return profile.os === 'windows' ? windowsDemo(profile) : linuxDemo(profile);
}

export function demoMachineProfile(envId: string): DemoProfile {
  return PROFILES[envId] ?? PROFILES.ubuntu;
}

export const DEMO_ENV_IDS = Object.keys(PROFILES);
