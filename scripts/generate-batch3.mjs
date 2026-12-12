// ============================================================================
// Batch 3 — Operating Systems room generator.
// Creates the standard SDK room files (metadata, machine, objectives, flags,
// tools, vulnerabilities, hints, lesson) for the 10 approved Batch-3 rooms
// covering Linux and Windows fundamentals + privilege escalation.
//
// Run: node scripts/generate-batch3.mjs
// ============================================================================
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const WEB_DIR = fileURLToPath(new URL('../rooms/web/', import.meta.url));

// ---- flag values -----------------------------------------------------------
const FLAG_LINUX_FUND = 'CA{l1nux_syst3m_m4st3r}';
const FLAG_PERMS_GROUP = 'CA{gr0up_r34d_fl4g}';
const FLAG_PERMS_OTHER = 'CA{w0rld_r34d_fl4g}';
const FLAG_USERS_GROUP = 'CA{gr0up_m3mb3r_4cc3ss}';
const FLAG_USERS_ADMIN = 'CA{adm1n_sw1tch3d}';
const FLAG_SUID = 'CA{s3tu1d_2_r00t}';
const FLAG_CRON = 'CA{cr0n_j0b_pwnd}';
const FLAG_PRIVESC_LAB_USER = 'CA{pr1v3sc_l4b_www_d4t4}';
const FLAG_PRIVESC_LAB_ROOT = 'CA{pr1v3sc_l4b_r00t_0wn3d}';
const FLAG_WIN_FUND = 'CA{w1nd0ws_b4s1cs}';
const FLAG_WIN_PERMS = 'CA{w1nd0ws_4cls}';
const FLAG_WIN_SERVICES = 'CA{unqu0t3d_s3rv1c3}';
const FLAG_WIN_PRIVESC = 'CA{w1nd0ws_pr1v3sc_0wn3d}';

const yamlEsc = (s) =>
  String(s ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '\\"')
    .replace(/\n/g, '\\n')
    .replace(/\r/g, '\\r')
    .replace(/\t/g, '\\t');

// ---- builders --------------------------------------------------------------
function metadataYaml(room) {
  return `id: ${room.id}
name: "${room.name}"
slug: ${room.slug}
description: "${yamlEsc(room.desc)}"
difficulty: ${room.difficulty}
category: ${room.category}
tags:
${room.tags.map((t) => `  - ${t}`).join('\n')}
estimatedMinutes: ${room.minutes ?? 45}
points: ${room.points}
author: "Cyber Arena"
version: "1.0.0"
requiredSkills:
${(room.skills ?? []).map((s) => `  - "${yamlEsc(s)}"`).join('\n')}
learningOutcomes:
${room.outcomes.map((o) => `  - "${yamlEsc(o)}"`).join('\n')}
`;
}

function machineYaml(room) {
  const enforce = room.enforcePermissions ? 'enforcePermissions: true\n' : '';
  return `id: machine-${room.host}
name: "${room.name} Lab"
hostname: ${room.host}
os: ${room.os}
interfaces:
  - name: eth0
    ip: ${room.ip}
    netmask: 255.255.255.0
ports:
  - number: 22
    protocol: tcp
    state: open
    service: ssh
    version: "OpenSSH 8.2p1"
    banner: ""
services:
${room.services}
users:
${room.users}
filesystem:
  type: directory
  name: /
  children:
${room.fs.map((n) => fsYaml(n, 4)).join('\n')}
databases: []
firewallRules: []
dns: []
environment:
  PATH: "/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin"
installedApps:
${(room.apps && room.apps.length ? room.apps : ['  - openssh-server', '  - bash']).join('\n')}
${enforce}`;
}

function objectivesYaml(objs) {
  return objs.map((o, i) => `- id: ${o.id}
  title: "${yamlEsc(o.title)}"
  description: "${yamlEsc(o.desc)}"
  type: ${o.type}
  target: "${yamlEsc(o.target)}"
  points: ${o.points}
  order: ${i + 1}`).join('\n\n') + '\n';
}

function flagsYaml(flags) {
  return flags.map((f) => `- id: ${f.id}
  name: "${yamlEsc(f.name)}"
  value: "${yamlEsc(f.value)}"
  type: ${f.type ?? 'user'}
  points: ${f.points}
  location: "${yamlEsc(f.location)}"`).join('\n\n') + '\n';
}

function hintsYaml(hints) {
  return hints.map((h) => `- objectiveId: ${h.id}
  hints:
${h.hints.map((x) => `    - "${yamlEsc(x)}"`).join('\n')}
  cost: ${h.cost}`).join('\n\n') + '\n';
}

function vulnsYaml(vulns) {
  return vulns.map((v) => `- id: ${v.id}
  name: "${yamlEsc(v.name)}"
  description: "${yamlEsc(v.desc)}"
  severity: ${v.severity}
  category: ${v.category}
  location: "${yamlEsc(v.location)}"
  parameters: []
  prerequisites: []
  exploitAction: "${yamlEsc(v.exploitAction)}"
  flagId: ${v.flagId}`).join('\n\n') + '\n';
}

const TOOLS_LINUX = `allowed:
  - ls
  - cd
  - pwd
  - cat
  - echo
  - whoami
  - id
  - groups
  - su
  - sudo
  - chmod
  - chown
  - touch
  - mkdir
  - crontab
  - run-cron
  - find
  - grep
  - head
  - tail
  - uname
  - hostname
  - clear
  - help
restricted:
  - rm
  - dd
  - shutdown
  - reboot`;

const TOOLS_WINDOWS = `allowed:
  - whoami
  - dir
  - type
  - ver
  - systeminfo
  - net
  - sc
  - icacls
  - tasklist
  - hostname
  - ipconfig
  - su
  - echo
  - clear
  - help
restricted:
  - taskkill
  - format
  - diskpart`;

function fsFile(name, content, owner, group, mode, extra) {
  return { type: 'file', name, content, owner, group, mode: mode ?? '644' };
}

function fsDir(name, children, owner = 'root', group = 'root', mode = '755') {
  return { type: 'directory', name, owner, group, mode, children: children ?? [] };
}

function fsYaml(node, indent) {
  const p = ' '.repeat(indent);
  const lines = [`${p}- type: ${node.type}`, `${p}  name: ${node.name}`];
  if (node.type === 'file') {
    lines.push(`${p}  content: "${yamlEsc(node.content ?? '')}"`);
    lines.push(`${p}  size: ${(node.content ?? '').length}`);
  }
  lines.push(
    `${p}  permissions:`,
    `${p}    owner: ${node.owner ?? 'root'}`,
    `${p}    group: ${node.group ?? 'root'}`,
    `${p}    mode: "${node.mode ?? '644'}"`
  );
  if (node.type === 'directory') {
    lines.push(`${p}  children:`);
    for (const child of node.children) {
      lines.push(fsYaml(child, indent + 4));
    }
  }
  return lines.join('\n');
}

function svc(id, name, display, binPath) {
  return `  - id: ${id}
    name: ${name}
    displayName: "${display}"
    version: "1.0.0"
    port: 0
    protocol: tcp
    state: listening
    banner: ""
    startCommand: "${binPath}"
    vulnerabilityIds: []`;
}

function writeRoom(room) {
  const dir = join(WEB_DIR, room.slug);
  mkdirSync(dir, { recursive: true });
  rmSync(join(dir, 'room.json'), { force: true });
  const files = {
    'metadata.yaml': metadataYaml(room),
    'machine.yaml': machineYaml(room),
    'objectives.yaml': objectivesYaml(room.objectives),
    'flags.yaml': flagsYaml(room.flags),
    'tools.yaml': (room.tools ?? TOOLS_LINUX) + '\n',
    'vulnerabilities.yaml': vulnsYaml(room.vulns),
    'hints.yaml': hintsYaml(room.hints),
    'lesson.md': room.lesson,
  };
  for (const [name, content] of Object.entries(files)) {
    writeFileSync(join(dir, name), content);
  }
  console.log(`generated: ${room.slug} (${room.os}, ${room.objectives.length} objectives, ${room.flags.length} flags)`);
}

// ============================================================================
// ROOM DEFINITIONS
// ============================================================================
const rooms = [
  // =========================================================================
  // 1. Linux Fundamentals (upgrades the legacy room in place)
  // =========================================================================
  {
    slug: 'linux-fundamentals', id: 'room-linux-fundamentals', name: 'Linux Fundamentals',
    host: 'linux-target', ip: '10.10.30.10', os: 'linux', difficulty: 'easy', points: 150,
    category: 'linux',
    desc: 'Meet the operating system that powers most of the internet and every penetration test. Boot into a Linux server, learn the filesystem layout, understand kernel info, system accounts, and processes, then hunt for the flag.',
    tags: ['linux', 'os', 'filesystem', 'kernel', 'processes'],
    skills: ['None — a great first room'],
    outcomes: ['Describe the Linux filesystem hierarchy', 'Read system identity and kernel information', 'Explain system accounts and the /etc/passwd file', 'List processes and interpret their meaning'],
    enforcePermissions: false,
    services: '  - id: ssh\n    name: ssh\n    displayName: "OpenSSH Server"\n    version: "8.2p1"\n    port: 22\n    protocol: tcp\n    state: open\n    banner: ""\n    vulnerabilityIds: []',
    users: `  - username: student
    uid: 1000
    gid: 1000
    homeDirectory: /home/student
    shell: /bin/bash
    password: "student123"
    isSudo: false
    groups:
      - students
    environment: {}`,
    fs: [
      fsDir('home', [
        fsDir('student', [
          fsFile('README.txt', 'Welcome to the Linux Fundamentals lab.\nThe filesystem on Linux is one big tree starting at /\nBrowse around and run uname -a and cat /etc/os-release.', 'student', 'students', '644'),
          fsFile('flag.txt', `Nice! You found the user flag.\n${FLAG_LINUX_FUND}`, 'student', 'students', '644'),
        ], 'student', 'students', '750'),
      ]),
      fsDir('etc', [
        fsFile('os-release', 'NAME="Ubuntu"\nVERSION="20.04.6 LTS (Focal Fossa)"\nID=ubuntu\nPRETTY_NAME="Ubuntu 20.04.6 LTS"', 'root', 'root', '644'),
        fsFile('passwd', 'root:x:0:0:root:/root:/bin/bash\nstudent:x:1000:1000:student:/home/student:/bin/bash\nsysadmin:x:2001:2001:System Admin:/home/sysadmin:/bin/bash', 'root', 'root', '644'),
      ]),
      fsDir('var', [
        fsDir('log', [
          fsFile('system.log', 'INFO 08:00:01 kernel booted\nINFO 08:00:03 sshd started\nWARNING 08:15:22 high memory usage\nERROR 08:17:40 cron job failed for user root', 'root', 'adm', '644'),
        ]),
      ]),
      fsDir('bin', [fsFile('bash', 'ELF x86-64 executable (simulated)', 'root', 'root', '755')]),
    ],
    apps: ['  - openssh-server', '  - bash'],
    objectives: [
      { id: 'obj-whoami', title: 'Verify your user', desc: 'Confirm which account you are logged in as.', type: 'command-executed', target: 'whoami', points: 20 },
      { id: 'obj-uname', title: 'Read kernel information', desc: 'Use uname -a to learn the kernel and machine details.', type: 'command-executed', target: 'uname -a', points: 20 },
      { id: 'obj-os', title: 'Identify the distribution', desc: 'Read /etc/os-release to find the distro name and version.', type: 'command-executed', target: 'cat /etc/os-release', points: 20 },
      { id: 'obj-passwd', title: 'Inspect system accounts', desc: 'Read /etc/passwd and identify the system accounts.', type: 'command-executed', target: 'cat /etc/passwd', points: 20 },
      { id: 'obj-find', title: 'Locate the flag file', desc: 'Search the filesystem for a file named flag.txt.', type: 'command-executed', target: 'find / -name flag.txt', points: 25 },
      { id: 'obj-flag', title: 'Capture the flag', desc: 'Read the flag file you found and submit it.', type: 'flag-captured', target: 'flag-linux-fund', points: 45 },
    ],
    flags: [
      { id: 'flag-linux-fund', name: 'Linux Fundamentals Flag', value: FLAG_LINUX_FUND, points: 45, location: '/home/student/flag.txt' },
    ],
    hints: [
      { id: 'obj-whoami', hints: ['The whoami command prints your username.'], cost: 1 },
      { id: 'obj-uname', hints: ['uname -a prints kernel name, hostname, and release.'], cost: 1 },
      { id: 'obj-os', hints: ['cat /etc/os-release', 'Look in /etc for system configuration files.'], cost: 2 },
      { id: 'obj-passwd', hints: ['cat /etc/passwd', 'Each line is one account: name:x:uid:gid:...'], cost: 2 },
      { id: 'obj-find', hints: ['find / -name flag.txt', 'The flag file lives in your home directory.'], cost: 2 },
      { id: 'obj-flag', hints: ['cat /home/student/flag.txt', 'Flags look like CA{...}.'], cost: 1 },
    ],
    vulns: [
      { id: 'n/a', name: 'N/A', desc: 'No intentional vulnerability in this fundamentals room.', severity: 'low', category: 'informational', location: 'whole machine', exploitAction: 'Explore the machine and capture the flag.', flagId: 'flag-linux-fund' },
    ],
    lesson: String.raw`# Linux Fundamentals

## Concept: one big tree

Linux organises everything under a single root directory \`/\`:

- \`/bin\`, \`/usr/bin\`, \`/sbin\` — programs and utilities
- \`/etc\` — system configuration files
- \`/home\` — user home directories
- \`/var\` — logs and variable data
- \`/root\` — the root user's home
- \`/tmp\` — temporary files
- \`/dev\` — devices, \`/proc\` — live kernel state

Everything, even USB drives, hangs off this one tree.

## Concept: who am I and what am I running

- \`whoami\` — your username.
- \`id\` — your uid/gid and group memberships.
- \`uname -a\` — kernel name, hostname, release, architecture.
- \`cat /etc/os-release\` — which Linux distribution and version.

## Concept: accounts and /etc/passwd

Every account on the box has a line in \`/etc/passwd\`:

    username:x:uid:gid:comment:home:shell

- \`root\` is uid 0 — the all-powerful account.
- Regular users start at uid 1000.
- System services (daemons) often run as their own low-privilege users.

## Exercise

1. \`whoami\` — who are you?
2. \`uname -a\` — what kernel are you on?
3. \`cat /etc/os-release\` — which distro?
4. \`cat /etc/passwd\` — which accounts exist?
5. \`find / -name flag.txt\` — locate and read the flag.

## Defensive guidance

- Run services as dedicated, low-privilege users, never root.
- Audit accounts: disable unused users, use strong passwords or keys.
- Keep \`/etc\` and log files readable only by who needs them.

## Summary

Linux is a tree of files; you are an account with an identity and groups; the kernel is what you are really running on. Master this before moving on.

## Next room

Linux File Permissions — who may read, write, and execute what.
`,
  },

  // =========================================================================
  // 2. Linux File Permissions
  // =========================================================================
  {
    slug: 'linux-file-permissions', id: 'room-linux-file-permissions', name: 'Linux File Permissions',
    host: 'perms-box', ip: '10.10.30.11', os: 'linux', difficulty: 'easy', points: 150,
    category: 'linux',
    desc: 'Every file has an owner, a group, and three sets of r/w/x bits. Read data meant only for one group, deny yourself access, fix it with chmod, and capture both flags.',
    tags: ['linux', 'permissions', 'chmod', 'acl', 'ownership'],
    skills: ['Linux Fundamentals'],
    outcomes: ['Read an ls -l permission string', 'Interpret owner/group/other read bits', 'Use chmod to change permissions', 'Understand why world-readable files are dangerous'],
    enforcePermissions: true,
    services: '  - id: ssh\n    name: ssh\n    displayName: "OpenSSH Server"\n    version: "8.2p1"\n    port: 22\n    protocol: tcp\n    state: open\n    banner: ""\n    vulnerabilityIds: []',
    users: `  - username: alice
    uid: 1001
    gid: 1001
    homeDirectory: /home/alice
    shell: /bin/bash
    password: "alice123"
    isSudo: false
    groups:
      - staff
    environment: {}
  - username: bob
    uid: 1002
    gid: 1002
    homeDirectory: /home/bob
    shell: /bin/bash
    password: "bob123"
    isSudo: false
    groups:
      - staff
    environment: {}`,
    fs: [
      fsDir('home', [
        fsDir('alice', [
          fsFile('notes.txt', 'Private notes. Only alice should read this.', 'alice', 'staff', '600'),
          fsFile('shared.txt', `Everyone may read this after alice runs chmod.\n${FLAG_PERMS_OTHER}`, 'alice', 'staff', '600'),
        ], 'alice', 'staff', '750'),
        fsDir('bob', [
          fsFile('confidential.txt', 'Bob secret: the quarterly forecast. Not for the staff group.', 'bob', 'bob', '600'),
        ], 'bob', 'bob', '700'),
      ]),
      fsDir('opt', [
        fsDir('shared', [
          fsFile('team-project.txt', `The staff group can read the project notes.\nGroup read flag: ${FLAG_PERMS_GROUP}`, 'root', 'staff', '640'),
        ]),
        fsDir('backup', [
          fsFile('backup.db', 'root:backup database dump — only root may read.', 'root', 'root', '600'),
        ]),
      ]),
      fsDir('announcements', [
        fsFile('bulletin.txt', 'Welcome to ShieldCorp! Everyone can read this bulletin.', 'root', 'root', '644'),
      ]),
    ],
    apps: ['  - openssh-server'],
    objectives: [
      { id: 'obj-ls', title: 'Inspect the shared directory', desc: 'List /opt/shared with details to see ownership and permissions.', type: 'command-executed', target: 'ls -la /opt/shared', points: 20 },
      { id: 'obj-group-read', title: 'Read the group file', desc: 'Read the file your group can access in /opt/shared.', type: 'flag-captured', target: 'flag-perms-group', points: 40 },
      { id: 'obj-denied', title: 'Confirm what you cannot read', desc: 'Try to read bob\'s confidential file and observe the denial.', type: 'command-executed', target: 'cat /home/bob/confidential.txt', points: 15 },
      { id: 'obj-chmod', title: 'Fix permissions with chmod', desc: 'Use chmod to make your file readable by everyone.', type: 'command-executed', target: 'chmod 644 /home/alice/shared.txt', points: 25 },
      { id: 'obj-flag-other', title: 'Read the world-readable file', desc: 'Read the file you just changed permissions on.', type: 'flag-captured', target: 'flag-perms-other', points: 25 },
      { id: 'obj-bulletin', title: 'Read the bulletin', desc: 'Read the world-readable bulletin in /announcements.', type: 'command-executed', target: 'cat /announcements/bulletin.txt', points: 25 },
    ],
    flags: [
      { id: 'flag-perms-group', name: 'Group Read Flag', value: FLAG_PERMS_GROUP, points: 40, location: '/opt/shared/team-project.txt' },
      { id: 'flag-perms-other', name: 'World Read Flag', value: FLAG_PERMS_OTHER, points: 25, location: '/home/alice/shared.txt' },
    ],
    hints: [
      { id: 'obj-ls', hints: ['ls -la shows permissions, owner, group, and size.', 'Format: type + 9 bits (rwxrwxrwx).'], cost: 1 },
      { id: 'obj-group-read', hints: ['You are in the staff group.', 'cat /opt/shared/team-project.txt — mode 640 means group can read.'], cost: 2 },
      { id: 'obj-denied', hints: ['You should see: Permission denied.', 'bob owns that file and mode 600 blocks everyone else.'], cost: 1 },
      { id: 'obj-chmod', hints: ['chmod 644 = owner rw, group r, others r.', 'chmod 644 /home/alice/shared.txt'], cost: 2 },
      { id: 'obj-flag-other', hints: ['After chmod 644, the "other" read bit is set.', 'cat /home/alice/shared.txt'], cost: 2 },
      { id: 'obj-bulletin', hints: ['cat /announcements/bulletin.txt'], cost: 1 },
    ],
    vulns: [
      { id: 'weak-perms', name: 'Weak File Permissions', desc: 'A file meant for staff is group/world readable, and the room demonstrates how mode 640/644 vs 600 changes who can read data.', severity: 'medium', category: 'misconfiguration', location: '/opt/shared, /announcements', exploitAction: 'Read files your group can access and chmod your own file.', flagId: 'flag-perms-group' },
    ],
    lesson: String.raw`# Linux File Permissions

## Concept: one string, three groups

\`ls -l\` shows a permission string:

    -rwxr-x---  alice  staff  120  report.txt

- First char: \`-\` file, \`d\` directory.
- Next 9 bits, three triplets: **owner**, **group**, **other**.
- Each triplet: \`r\` read, \`w\` write, \`x\` execute.

So \`rwxr-x---\` = owner rwx, group r-x, others nothing.

## Concept: numeric modes

Each triplet is a 3-bit number:

    r=4  w=2  x=1

\`chmod 640\` = owner rw (6), group r (4), others nothing (0).
\`chmod 644\` = owner rw, group r, others r.
\`chmod 600\` = owner rw only.

## Concept: who actually decides

Two numbers matter: **owner** and **group**. If you own the file, the owner bits apply; if you are in the group, the group bits apply; otherwise the "other" bits apply. Root bypasses everything.

## Exercise

1. \`ls -la /opt/shared\` — read the permission strings.
2. \`cat /opt/shared/team-project.txt\` — mode 640 lets your group (staff) read.
3. \`cat /home/bob/confidential.txt\` — mode 600 blocks you.
4. \`chmod 644 /home/alice/shared.txt\` — grant read to others.
5. \`cat /home/alice/shared.txt\` and \`cat /announcements/bulletin.txt\`.

## Defensive guidance

- Grant the **least privilege**: default to 600/700, share deliberately.
- Sensitive data in group/world-readable files is a data leak.
- Audit with \`find / -perm -002 -type f\` (world-writable files).

## Summary

Permissions = owner/group/other x r/w/x. Mode 640 vs 600 is the difference between "team can read" and "only the owner".

## Next room

Users and Groups — who has which account, and what group membership grants.
`,
  },

  // =========================================================================
  // 3. Users and Groups
  // =========================================================================
  {
    slug: 'linux-users-and-groups', id: 'room-linux-users-and-groups', name: 'Users and Groups',
    host: 'users-box', ip: '10.10.30.12', os: 'linux', difficulty: 'easy', points: 150,
    category: 'linux',
    desc: 'Accounts are the keys to the kingdom. Enumerate users and groups, read the deployment file your group can access, find a leaked password, switch users with su, and capture the admin flag.',
    tags: ['linux', 'users', 'groups', 'su', 'privileges'],
    skills: ['Linux File Permissions'],
    outcomes: ['Enumerate users via /etc/passwd', 'Check group membership with groups and id', 'Read files protected by group membership', 'Use su to switch users with a known password'],
    enforcePermissions: true,
    services: '  - id: ssh\n    name: ssh\n    displayName: "OpenSSH Server"\n    version: "8.2p1"\n    port: 22\n    protocol: tcp\n    state: open\n    banner: ""\n    vulnerabilityIds: []',
    users: `  - username: dev
    uid: 2001
    gid: 2001
    homeDirectory: /home/dev
    shell: /bin/bash
    password: "dev123"
    isSudo: false
    groups:
      - developers
      - devops
    environment: {}
  - username: admin
    uid: 0
    gid: 0
    homeDirectory: /home/admin
    shell: /bin/bash
    password: "Adm1n_S3cr3t!"
    isSudo: true
    groups:
      - sudo
      - admin
    environment: {}`,
    fs: [
      fsDir('home', [
        fsDir('dev', [
          fsFile('creds.txt', 'Ops handover notes:\n- admin account password is: Adm1n_S3cr3t!\n- do not store passwords in notes (oops)', 'dev', 'developers', '640'),
          fsFile('todo.txt', 'Deploy v1.2 to /opt/deployments this week.', 'dev', 'developers', '644'),
        ], 'dev', 'developers', '750'),
        fsDir('admin', [
          fsFile('flag.txt', `Welcome back, admin.\n${FLAG_USERS_ADMIN}`, 'admin', 'admin', '600'),
        ], 'admin', 'admin', '700'),
      ]),
      fsDir('opt', [
        fsDir('deployments', [
          fsFile('version.txt', `Deployment manifest — developers group only.\n${FLAG_USERS_GROUP}`, 'root', 'developers', '640'),
        ]),
      ]),
      fsDir('etc', [
        fsFile('group', 'root:x:0:\nadmin:x:0:admin\ndevelopers:x:2001:dev\nsudo:x:27:admin\n', 'root', 'root', '644'),
        fsFile('passwd', 'root:x:0:0:root:/root:/bin/bash\ndaemon:x:1:1:daemon:/usr/sbin:/usr/sbin/nologin\ndev:x:1001:2001:Developer:/home/dev:/bin/bash\nadmin:x:1002:0:System Admin:/home/admin:/bin/bash\n', 'root', 'root', '644'),
      ]),
    ],
    apps: ['  - openssh-server'],
    objectives: [
      { id: 'obj-passwd', title: 'Enumerate the users', desc: 'Read /etc/passwd and list the accounts on the system.', type: 'command-executed', target: 'cat /etc/passwd', points: 20 },
      { id: 'obj-groups', title: 'Check your groups', desc: 'Run the groups command to see which groups you belong to.', type: 'command-executed', target: 'groups dev', points: 15 },
      { id: 'obj-group-file', title: 'Read the group-protected file', desc: 'Read the deployment file your group can access.', type: 'flag-captured', target: 'flag-users-group', points: 40 },
      { id: 'obj-creds', title: 'Find the leaked password', desc: 'Read the handover notes for credentials.', type: 'command-executed', target: 'cat /home/dev/creds.txt', points: 20 },
      { id: 'obj-su', title: 'Switch to the admin account', desc: 'Use su to become the admin user with the password you found.', type: 'command-executed', target: 'su admin Adm1n_S3cr3t!', points: 25 },
      { id: 'obj-flag', title: 'Capture the admin flag', desc: 'Read the admin flag file now that you are admin.', type: 'flag-captured', target: 'flag-users-admin', points: 30 },
    ],
    flags: [
      { id: 'flag-users-group', name: 'Group Flag', value: FLAG_USERS_GROUP, points: 40, location: '/opt/deployments/version.txt' },
      { id: 'flag-users-admin', name: 'Admin Flag', value: FLAG_USERS_ADMIN, points: 30, location: '/home/admin/flag.txt' },
    ],
    hints: [
      { id: 'obj-passwd', hints: ['cat /etc/passwd', 'Accounts: dev, admin, system daemons.'], cost: 1 },
      { id: 'obj-groups', hints: ['groups shows your groups.', 'id also shows uid/gid and groups.'], cost: 1 },
      { id: 'obj-group-file', hints: ['You are in the developers group.', 'cat /opt/deployments/version.txt — owned by root, group developers, mode 640.'], cost: 2 },
      { id: 'obj-creds', hints: ['Check /home/dev/ for handover notes.', 'cat /home/dev/creds.txt'], cost: 2 },
      { id: 'obj-su', hints: ['su admin <password>', 'su admin Adm1n_S3cr3t!'], cost: 2 },
      { id: 'obj-flag', hints: ['As admin: cat /home/admin/flag.txt', 'whoami should now say admin.'], cost: 2 },
    ],
    vulns: [
      { id: 'hardcoded-creds', name: 'Hardcoded Credentials in Notes', desc: 'The admin password is stored in plaintext in a developer note, allowing horizontal-to-vertical escalation.', severity: 'high', category: 'credential-leak', location: '/home/dev/creds.txt', exploitAction: 'Read the note, then su admin with the discovered password.', flagId: 'flag-users-admin' },
      { id: 'group-readable-secret', name: 'Group-Readable Deployment Data', desc: 'A deployment manifest containing a flag is group-readable by developers.', severity: 'medium', category: 'misconfiguration', location: '/opt/deployments/version.txt', exploitAction: 'Read it as a developers-group member.', flagId: 'flag-users-group' },
    ],
    lesson: String.raw`# Users and Groups

## Concept: identity is a claim, groups grant access

Every action on Linux runs as some **user**. Access decisions are based on:

- who the user **is** (uid, owner bits),
- which **groups** the user is in (group bits),
- and what everyone else can do (other bits).

\`id\` and \`groups\` show your identity and memberships. \`/etc/passwd\` and \`/etc/group\` list everyone and every group on the box.

## Concept: privilege escalation via credentials

\`su\` (switch user) lets you start a shell as another user — **if you know their password**. A leaked password in a note, config, or script turns an ordinary user into an admin.

## Exercise

1. \`cat /etc/passwd\` — enumerate accounts.
2. \`groups dev\` — what groups can you use?
3. \`cat /opt/deployments/version.txt\` — group members can read it.
4. \`cat /home/dev/creds.txt\` — find the leaked admin password.
5. \`su admin Adm1n_S3cr3t!\` — switch to admin.
6. \`cat /home/admin/flag.txt\` — read the admin-only flag.

## Defensive guidance

- Never store passwords in plaintext notes, scripts, or configs.
- Use group membership to grant access to shared resources — and audit it.
- Enforce least privilege; restrict \`su\`/sudo to those who need it.

## Summary

Users are identities; groups bundle permissions; leaked credentials convert the two into full compromise.

## Next room

SUID Privilege Escalation — executables that run with the owner's privileges.
`,
  },

  // =========================================================================
  // 4. SUID Privilege Escalation
  // =========================================================================
  {
    slug: 'linux-suid-privilege-escalation', id: 'room-linux-suid-privilege-escalation', name: 'SUID Privilege Escalation',
    host: 'suid-box', ip: '10.10.30.13', os: 'linux', difficulty: 'medium', points: 150,
    category: 'linux',
    desc: 'A setuid binary runs with the file owner\'s privileges. Find the misconfigured root-owned binary, confirm its suid bit, and run it to read the root flag you were never allowed to open.',
    tags: ['linux', 'suid', 'privesc', 'privilege-escalation'],
    skills: ['Users and Groups'],
    outcomes: ['Recognise the setuid bit in ls -l', 'Find suid binaries with find', 'Explain why setuid root binaries are dangerous', 'Execute a suid binary to read root-only files'],
    enforcePermissions: true,
    services: '  - id: ssh\n    name: ssh\n    displayName: "OpenSSH Server"\n    version: "8.2p1"\n    port: 22\n    protocol: tcp\n    state: open\n    banner: ""\n    vulnerabilityIds: []',
    users: `  - username: kyle
    uid: 1001
    gid: 1001
    homeDirectory: /home/kyle
    shell: /bin/bash
    password: "kyle123"
    isSudo: false
    groups:
      - staff
    environment: {}`,
    fs: [
      fsDir('home', [
        fsDir('kyle', [
          fsFile('note.txt', 'The IT team left a helper binary at /usr/bin/secret_admin_tool.\nIt is setuid root so staff can reset their own passwords. Or can it do more?', 'kyle', 'staff', '644'),
        ], 'kyle', 'staff', '750'),
      ]),
      fsDir('usr', [
        fsDir('bin', [
          fsFile('secret_admin_tool', `Resetting password for current user...\n[ok] credentials updated\nSince this tool runs as root it can also reach root-only files:\n${FLAG_SUID}`, 'root', 'root', '4755'),
        ], 'root', 'root', '755'),
      ]),
      fsDir('root', [
        fsFile('flag.txt', `Only root may read this.\n${FLAG_SUID}`, 'root', 'root', '600'),
      ]),
    ],
    apps: ['  - openssh-server'],
    objectives: [
      { id: 'obj-find', title: 'Find setuid binaries', desc: 'Search the system for files with the setuid bit set.', type: 'command-executed', target: 'find / -perm -4000', points: 30 },
      { id: 'obj-ls', title: 'Confirm the suid bit', desc: 'List the helper binary and inspect its permission string.', type: 'command-executed', target: 'ls -la /usr/bin/secret_admin_tool', points: 25 },
      { id: 'obj-denied', title: 'Try to read the root flag', desc: 'Attempt to read /root/flag.txt as a normal user.', type: 'command-executed', target: 'cat /root/flag.txt', points: 15 },
      { id: 'obj-exec', title: 'Run the setuid binary', desc: 'Execute the setuid tool and watch it run with root privileges.', type: 'flag-captured', target: 'flag-suid-root', points: 50 },
      { id: 'obj-summary', title: 'Identify the misconfiguration', desc: 'Understand that the tool reads root-only data, which is the vulnerability.', type: 'command-executed', target: 'cat /home/kyle/note.txt', points: 30 },
    ],
    flags: [
      { id: 'flag-suid-root', name: 'SUID Root Flag', value: FLAG_SUID, points: 50, location: '/root/flag.txt (readable via the setuid binary)' },
    ],
    hints: [
      { id: 'obj-find', hints: ['find / -perm -4000 lists setuid binaries.', 'The -4000 means "setuid bit set".'], cost: 2 },
      { id: 'obj-ls', hints: ['ls -la /usr/bin/secret_admin_tool', 'The mode shows an s in the owner execute position: rwsr-xr-x.'], cost: 2 },
      { id: 'obj-denied', hints: ['You should see: Permission denied.', 'Only root (or a setuid tool) can read /root.'], cost: 1 },
      { id: 'obj-exec', hints: ['Just run the binary: /usr/bin/secret_admin_tool', 'Because it is setuid root, it can read the root flag for you.'], cost: 3 },
      { id: 'obj-summary', hints: ['cat /home/kyle/note.txt', 'The tool is meant to be restricted but exposes root access.'], cost: 1 },
    ],
    vulns: [
      { id: 'suid-misconfig', name: 'SUID Root Binary Exposing Root Data', desc: 'A world-executable binary with the setuid bit owned by root allows any user to read root-only data (the flag).', severity: 'high', category: 'privilege-escalation', location: '/usr/bin/secret_admin_tool', exploitAction: 'Execute the setuid binary to read the root flag.', flagId: 'flag-suid-root' },
    ],
    lesson: String.raw`# SUID Privilege Escalation

## Concept: the setuid bit

Normally a program runs with the privileges of the user who launched it. The **setuid** bit changes that: the program runs with the privileges of the file's **owner**.

In \`ls -l\` the setuid bit shows as an \`s\` in the owner execute position:

    -rwsr-xr-x  1 root root  ...  /usr/bin/secret_admin_tool
    ^^^

That binary executes as **root**, no matter who runs it.

## Concept: why this is dangerous

A setuid-root binary is an intentional privilege boundary. If it can be abused to read files or run commands as root, any local user becomes root.

- \`find / -perm -4000\` — find every setuid binary.
- Inspect the list for suspicious, home-grown, or outdated tools.

## Exercise

1. \`find / -perm -4000\` — find the suid binary.
2. \`ls -la /usr/bin/secret_admin_tool\` — spot the \`s\`.
3. \`cat /root/flag.txt\` — denied as a normal user.
4. \`/usr/bin/secret_admin_tool\` — runs as root and reads the flag.

## Defensive guidance

- Remove the setuid bit unless genuinely required (\`chmod u-s\`).
- Never let a setuid program read arbitrary root files or accept untrusted input.
- Audit: \`find / -perm -4000 -type f\`.

## Summary

Setuid = execute as the owner. A root-owned, world-executable suid binary is the classic local privilege-escalation bug.

## Next room

Cron Job Exploitation — scheduled tasks that run as root.
`,
  },

  // =========================================================================
  // 5. Cron Job Exploitation
  // =========================================================================
  {
    slug: 'linux-cron-exploitation', id: 'room-linux-cron-exploitation', name: 'Cron Job Exploitation',
    host: 'cron-box', ip: '10.10.30.14', os: 'linux', difficulty: 'medium', points: 150,
    category: 'linux',
    desc: 'Cron runs scheduled jobs as their configured user — often root. A job script you can write to is a root backdoor. Read the crontab, find the writable script, plant your command, and trigger the next run.',
    tags: ['linux', 'cron', 'scheduling', 'privesc', 'privilege-escalation'],
    skills: ['Linux File Permissions'],
    outcomes: ['Read cron configuration with crontab', 'Spot a script a normal user can modify', 'Plant a command the root job will execute', 'Trigger the job and capture the root flag'],
    enforcePermissions: true,
    services: '  - id: ssh\n    name: ssh\n    displayName: "OpenSSH Server"\n    version: "8.2p1"\n    port: 22\n    protocol: tcp\n    state: open\n    banner: ""\n    vulnerabilityIds: []',
    users: `  - username: liam
    uid: 1002
    gid: 1002
    homeDirectory: /home/liam
    shell: /bin/bash
    password: "liam123"
    isSudo: false
    groups:
      - staff
    environment: {}`,
    fs: [
      fsDir('home', [
        fsDir('liam', [
          fsFile('note.txt', 'The backup team runs /opt/scripts/backup.sh every five minutes as root.\nThat script is owned by liam and writable by everyone — a classic misconfiguration.', 'liam', 'staff', '644'),
        ], 'liam', 'staff', '750'),
      ]),
      fsDir('etc', [
        fsFile('crontab', '# m h dom mon dow user  command\n*/5 * * * * root /opt/scripts/backup.sh\n', 'root', 'root', '644'),
      ]),
      fsDir('opt', [
        fsDir('scripts', [
          fsFile('backup.sh', "#!/bin/bash\necho 'backup snapshot saved'\n", 'liam', 'liam', '777'),
        ]),
      ]),
      fsDir('root', [
        fsFile('flag.txt', `Root cron target.\n${FLAG_CRON}`, 'root', 'root', '600'),
      ]),
    ],
    apps: ['  - openssh-server'],
    objectives: [
      { id: 'obj-crontab', title: 'Read the cron schedule', desc: 'List the crontab to see what runs and as whom.', type: 'command-executed', target: 'crontab -l', points: 20 },
      { id: 'obj-ls', title: 'Inspect the scripts directory', desc: 'List /opt/scripts to check ownership and permissions.', type: 'command-executed', target: 'ls -la /opt/scripts', points: 20 },
      { id: 'obj-script', title: 'Read the job script', desc: 'Read what the root cron job actually does.', type: 'command-executed', target: 'cat /opt/scripts/backup.sh', points: 15 },
      { id: 'obj-deny', title: 'Confirm the root flag is locked', desc: 'Try to read /root/flag.txt directly.', type: 'command-executed', target: 'cat /root/flag.txt', points: 10 },
      { id: 'obj-plant', title: 'Plant your command', desc: 'Append a command that reads the root flag to the job script.', type: 'command-executed', target: '>> /opt/scripts/backup.sh', points: 35 },
      { id: 'obj-run', title: 'Trigger the cron job', desc: 'Run the scheduled job and watch it execute as root.', type: 'flag-captured', target: 'flag-cron-root', points: 50 },
    ],
    flags: [
      { id: 'flag-cron-root', name: 'Cron Root Flag', value: FLAG_CRON, points: 50, location: '/root/flag.txt (readable when the cron job runs as root)' },
    ],
    hints: [
      { id: 'obj-crontab', hints: ['crontab -l lists scheduled jobs.', 'The job runs /opt/scripts/backup.sh every five minutes as root.'], cost: 2 },
      { id: 'obj-ls', hints: ['ls -la /opt/scripts', 'The script is owned by liam with mode 777 — anyone can edit it.'], cost: 2 },
      { id: 'obj-script', hints: ['cat /opt/scripts/backup.sh', 'It is a harmless echo today.'], cost: 1 },
      { id: 'obj-deny', hints: ['Permission denied — /root/flag.txt is root-only.'], cost: 1 },
      { id: 'obj-plant', hints: ['Append a command to the script:', 'echo "cat /root/flag.txt" >> /opt/scripts/backup.sh'], cost: 4 },
      { id: 'obj-run', hints: ['Trigger the job: run-cron', 'The job executes as root, so cat /root/flag.txt succeeds.'], cost: 3 },
    ],
    vulns: [
      { id: 'cron-script-writable', name: 'Writable Cron Script Executed as Root', desc: 'A root cron job executes a script that any user can modify, so an attacker can inject commands that run as root.', severity: 'critical', category: 'privilege-escalation', location: '/etc/crontab -> /opt/scripts/backup.sh', exploitAction: 'Append "cat /root/flag.txt" to the script and trigger the job.', flagId: 'flag-cron-root' },
    ],
    lesson: String.raw`# Cron Job Exploitation

## Concept: cron

\`cron\` runs commands on a schedule. \`crontab -l\` (or \`/etc/crontab\`) shows them:

    # m  h  dom  mon  dow  user   command
    */5 *  *    *    *    root    /opt/scripts/backup.sh

The **user** column decides who the job runs as. A root job = commands executed as root.

## Concept: the attack

Jobs are only as safe as the scripts they run:

1. If a script is **writable** by a normal user (mode 777, or owned by them),
2. and the job runs it **as root**,
3. then the user can inject commands that execute with root privileges.

## Exercise

1. \`crontab -l\` — see the root job.
2. \`ls -la /opt/scripts\` — mode 777 on backup.sh.
3. \`cat /opt/scripts/backup.sh\` — read the current script.
4. \`cat /root/flag.txt\` — denied directly.
5. \`echo "cat /root/flag.txt" >> /opt/scripts/backup.sh\` — plant the payload.
6. \`run-cron\` — the job runs as root and reveals the flag.

## Defensive guidance

- Cron scripts must be owned by root and **not writable** by others.
- Put scripts in root-owned, non-world-writable directories.
- Run cron jobs as the **least privilege** user needed.
- Audit: \`find / -name "*.sh" -perm -002\`.

## Summary

A writable script + a root cron job = root execution on a timer. Guard both ends.

## Next room

Linux Privilege Escalation Lab — combine enumeration, permissions, and misconfigurations in one target.
`,
  },

  // =========================================================================
  // 6. Linux Privilege Escalation Lab
  // =========================================================================
  {
    slug: 'linux-privilege-escalation-lab', id: 'room-linux-privilege-escalation-lab', name: 'Linux Privilege Escalation Lab',
    host: 'privesc-lab', ip: '10.10.30.15', os: 'linux', difficulty: 'hard', points: 220,
    category: 'linux',
    desc: 'The Linux capstone: from an unprivileged web account to root. Enumerate the box, capture the web-user flag, abuse a sudo misconfiguration, and read the root flag.',
    tags: ['linux', 'privesc', 'sudo', 'capstone', 'privilege-escalation'],
    skills: ['SUID Privilege Escalation', 'Cron Job Exploitation'],
    outcomes: ['Run a full enumeration pass', 'Capture a low-privilege user flag', 'Spot a sudo misconfiguration', 'Escalate to root and capture the root flag'],
    enforcePermissions: true,
    services: '  - id: ssh\n    name: ssh\n    displayName: "OpenSSH Server"\n    version: "8.2p1"\n    port: 22\n    protocol: tcp\n    state: open\n    banner: ""\n    vulnerabilityIds: []',
    users: `  - username: web
    uid: 2003
    gid: 2003
    homeDirectory: /home/web
    shell: /bin/bash
    password: "web123"
    isSudo: true
    groups:
      - www-data
      - sudo
    environment: {}
  - username: root
    uid: 0
    gid: 0
    homeDirectory: /root
    shell: /bin/bash
    password: "t00r"
    isSudo: true
    groups:
      - root
    environment: {}`,
    fs: [
      fsDir('home', [
        fsDir('web', [
          fsFile('notes.txt', 'You are the web service account (www-data).\nYou can run sudo without a password (NOPASSWD). What can you do with that?', 'web', 'www-data', '644'),
        ], 'web', 'www-data', '750'),
      ]),
      fsDir('var', [
        fsDir('www', [
          fsDir('secret', [
            fsFile('user.txt', `Web application data — www-data group only.\n${FLAG_PRIVESC_LAB_USER}`, 'root', 'www-data', '640'),
          ]),
        ]),
      ]),
      fsDir('root', [
        fsFile('root.txt', `You are root now.\n${FLAG_PRIVESC_LAB_ROOT}`, 'root', 'root', '600'),
      ]),
    ],
    apps: ['  - openssh-server', '  - apache2'],
    objectives: [
      { id: 'obj-enum', title: 'Enumerate the box', desc: 'Search the filesystem for flag files to map the target.', type: 'command-executed', target: 'find / -name flag.txt', points: 30 },
      { id: 'obj-user', title: 'Capture the web-user flag', desc: 'Read the flag readable by the www-data group.', type: 'flag-captured', target: 'flag-privesc-user', points: 70 },
      { id: 'obj-sudo', title: 'Abuse the sudo misconfiguration', desc: 'Use sudo to run a command as root and read the root flag.', type: 'flag-captured', target: 'flag-privesc-root', points: 120 },
    ],
    flags: [
      { id: 'flag-privesc-user', name: 'Web User Flag', value: FLAG_PRIVESC_LAB_USER, points: 70, location: '/var/www/secret/user.txt' },
      { id: 'flag-privesc-root', name: 'Root Flag', value: FLAG_PRIVESC_LAB_ROOT, points: 120, location: '/root/root.txt' },
    ],
    hints: [
      { id: 'obj-enum', hints: ['find / -name flag.txt', 'Note the two flag locations: user.txt and root.txt.'], cost: 2 },
      { id: 'obj-user', hints: ['You are in the www-data group.', 'cat /var/www/secret/user.txt'], cost: 3 },
      { id: 'obj-sudo', hints: ['Your account can run sudo without a password.', 'sudo cat /root/root.txt'], cost: 4 },
    ],
    vulns: [
      { id: 'sudo-nopasswd', name: 'Passwordless Sudo for a Web Account', desc: 'The web account is in sudoers with NOPASSWD, giving full root command execution.', severity: 'critical', category: 'privilege-escalation', location: 'sudoers -> web user', exploitAction: 'Run sudo cat /root/root.txt to read the root flag.', flagId: 'flag-privesc-root' },
      { id: 'group-readable-secret', name: 'Web Group-Readable Data', desc: 'Application data readable by the www-data group leaks a flag.', severity: 'medium', category: 'misconfiguration', location: '/var/www/secret/user.txt', exploitAction: 'Read it as the web account.', flagId: 'flag-privesc-user' },
    ],
    lesson: String.raw`# Linux Privilege Escalation Lab

## Concept: escalation is a chain

You start as an unprivileged account. Every bit of readable data and every misconfiguration is a step toward root:

    enumerate  ->  read user flag  ->  find misconfiguration  ->  root

## Stage 1 — enumerate

\`find / -name flag.txt\` maps where the interesting data lives. Note the low-privilege flag (user.txt) and the root flag (root.txt).

## Stage 2 — the user flag

The web service account belongs to the \`www-data\` group. A deployment file readable by that group contains the user flag.

## Stage 3 — the misconfiguration

The web account is in sudoers with **NOPASSWD**: no password is required to run commands as root.

    sudo cat /root/root.txt

That single line is the difference between "web user" and "root".

## Exercise

1. \`find / -name flag.txt\`
2. \`cat /var/www/secret/user.txt\`
3. \`sudo cat /root/root.txt\`

## Defensive guidance

- Never grant NOPASSWD sudo to service accounts; restrict sudo to exact commands.
- Review sudoers regularly: \`cat /etc/sudoers\` and \`sudo -l\`.
- Service accounts need only the specific files/dirs their job requires.

## Summary

Escalation compounds: enumeration reveals a low flag, which pairs with a sudo misconfiguration to reach root.

## Next room

Windows Fundamentals — the other half of the operating system spectrum.
`,
  },

  // =========================================================================
  // 7. Windows Fundamentals
  // =========================================================================
  {
    slug: 'windows-fundamentals', id: 'room-windows-fundamentals', name: 'Windows Fundamentals',
    host: 'WINLAB1', ip: '10.10.30.16', os: 'windows', difficulty: 'easy', points: 130,
    category: 'windows',
    desc: 'Windows is everywhere in corporate environments. Get comfortable with the Windows command surface — whoami, ver, systeminfo, dir, and type — and explore a Windows filesystem.',
    tags: ['windows', 'os', 'cmd', 'systeminfo'],
    skills: ['Linux Fundamentals'],
    outcomes: ['Identify your Windows account and privileges', 'Read OS version and system information', 'Navigate the filesystem with dir and type', 'List local accounts with net user'],
    enforcePermissions: false,
    services: '  - id: ssh\n    name: ssh\n    displayName: "OpenSSH Server"\n    version: "8.2p1"\n    port: 22\n    protocol: tcp\n    state: open\n    banner: ""\n    vulnerabilityIds: []',
    users: `  - username: tech
    uid: 1000
    gid: 1000
    homeDirectory: /Users/tech
    shell: cmd.exe
    password: "tech123"
    isSudo: false
    groups:
      - Users
    environment: {}
  - username: Administrator
    uid: 500
    gid: 500
    homeDirectory: /Users/Administrator
    shell: cmd.exe
    password: "Str0ngAdm1nPw"
    isSudo: true
    groups:
      - Administrators
    environment: {}`,
    fs: [
      fsDir('Windows', [
        fsDir('System32', [
          fsDir('drivers', [fsDir('etc', [fsFile('hosts', '# 127.0.0.1 localhost\n10.10.30.16 WINLAB1\n', 'SYSTEM', 'SYSTEM', '644')])]),
        ]),
        fsDir('Temp', [fsFile('cleanup.log', 'Temp cleanup log.\n', 'SYSTEM', 'SYSTEM', '666')]),
      ]),
      fsDir('Users', [
        fsDir('tech', [
          fsDir('Desktop', [fsFile('notes.txt', 'Welcome to WINLAB1. Run whoami, ver, and systeminfo to get oriented.', 'tech', 'Users', '644')]),
          fsDir('Documents', [fsFile('flag.txt', `Your Windows user flag.\n${FLAG_WIN_FUND}`, 'tech', 'Users', '644')]),
        ], 'tech', 'Users', '755'),
        fsDir('Administrator', [fsDir('Desktop', [fsFile('admin-notes.txt', 'Root of the domain.', 'Administrator', 'Administrators', '600')])], 'Administrator', 'Administrators', '700'),
        fsDir('Public', [fsFile('readme.txt', 'Public share.\n', 'BUILTIN\\Users', 'Users', '644')]),
      ]),
    ],
    apps: ['  - openssh-server'],
    tools: TOOLS_WINDOWS,
    objectives: [
      { id: 'obj-whoami', title: 'Identify yourself', desc: 'Confirm the Windows account you are logged in as.', type: 'command-executed', target: 'whoami', points: 20 },
      { id: 'obj-ver', title: 'Check the OS version', desc: 'Run ver to see the Windows build.', type: 'command-executed', target: 'ver', points: 20 },
      { id: 'obj-systeminfo', title: 'Pull system information', desc: 'Run systeminfo to gather host and OS details.', type: 'command-executed', target: 'systeminfo', points: 25 },
      { id: 'obj-dir', title: 'List your profile', desc: 'Use dir to explore your user profile.', type: 'command-executed', target: 'dir /Users/tech', points: 20 },
      { id: 'obj-net', title: 'List local accounts', desc: 'Use net user to enumerate local accounts.', type: 'command-executed', target: 'net user', points: 20 },
      { id: 'obj-flag', title: 'Capture the flag', desc: 'Read the flag file in your Documents folder.', type: 'flag-captured', target: 'flag-win-fund', points: 25 },
    ],
    flags: [
      { id: 'flag-win-fund', name: 'Windows Fundamentals Flag', value: FLAG_WIN_FUND, points: 25, location: '/Users/tech/Documents/flag.txt' },
    ],
    hints: [
      { id: 'obj-whoami', hints: ['whoami prints your username.'], cost: 1 },
      { id: 'obj-ver', hints: ['ver prints the Windows version.'], cost: 1 },
      { id: 'obj-systeminfo', hints: ['systeminfo prints host, OS name/version, and more.'], cost: 2 },
      { id: 'obj-dir', hints: ['dir <path> lists a directory.', 'dir /Users/tech'], cost: 2 },
      { id: 'obj-net', hints: ['net user lists local accounts.', 'You should see tech and Administrator.'], cost: 2 },
      { id: 'obj-flag', hints: ['type /Users/tech/Documents/flag.txt'], cost: 2 },
    ],
    vulns: [
      { id: 'n/a', name: 'N/A', desc: 'Fundamentals room — no intentional vulnerability.', severity: 'low', category: 'informational', location: 'whole machine', exploitAction: 'Explore the machine and capture the flag.', flagId: 'flag-win-fund' },
    ],
    lesson: String.raw`# Windows Fundamentals

## Concept: the Windows command surface

Windows admins live in cmd.exe / PowerShell. Core commands:

- \`whoami\` — current user and (with /priv) privileges
- \`ver\`, \`systeminfo\` — OS version and system details
- \`dir\` — list directory contents (like ls)
- \`type\` — print a file (like cat)
- \`net user\` — list local accounts
- \`ipconfig\` — network configuration
- \`sc\` — control services

## Concept: users and privileges

- \`Administrator\` (SID ...-500) — the built-in admin.
- Regular \`Users\` have limited rights.
- \`LocalSystem\` (SYSTEM) — even more privileged than Administrator.

## Concept: profile folders

Windows keeps user data under \`C:\\Users\\<name>\`:

    C:\\Users\\tech\\Desktop
    C:\\Users\\tech\\Documents
    C:\\Users\\Public

## Exercise

1. \`whoami\` — who are you?
2. \`ver\` — which build?
3. \`systeminfo\` — full details.
4. \`dir /Users/tech\` — explore.
5. \`net user\` — list accounts.
6. \`type /Users/tech/Documents/flag.txt\` — capture the flag.

## Defensive guidance

- Rename/disable the built-in Administrator account; use least privilege.
- Enforce strong password policy and account lockout.
- Keep systems patched — version info from systeminfo is recon gold.

## Summary

Windows = accounts, profiles, and a different command set. Master whoami/ver/dir/type/net before attacking Windows.

## Next room

Windows Permissions — NTFS ACLs and the icacls command.
`,
  },

  // =========================================================================
  // 8. Windows Permissions
  // =========================================================================
  {
    slug: 'windows-permissions', id: 'room-windows-permissions', name: 'Windows Permissions',
    host: 'WINLAB2', ip: '10.10.30.17', os: 'windows', difficulty: 'medium', points: 140,
    category: 'windows',
    desc: 'Windows protects files with ACLs, not simple rwx bits. Inspect ACLs with icacls, find a file your user can\'t read, grant yourself access, and grab the flag.',
    tags: ['windows', 'permissions', 'acls', 'icacls'],
    skills: ['Windows Fundamentals'],
    outcomes: ['Read an NTFS ACL with icacls', 'Identify why access is denied', 'Modify an ACL with icacls /grant', 'Apply the principle of least privilege to shares'],
    enforcePermissions: true,
    services: '  - id: ssh\n    name: ssh\n    displayName: "OpenSSH Server"\n    version: "8.2p1"\n    port: 22\n    protocol: tcp\n    state: open\n    banner: ""\n    vulnerabilityIds: []',
    users: `  - username: jdoe
    uid: 1001
    gid: 1001
    homeDirectory: /Users/jdoe
    shell: cmd.exe
    password: "jdoe123"
    isSudo: false
    groups:
      - Users
    environment: {}
  - username: Administrator
    uid: 500
    gid: 500
    homeDirectory: /Users/Administrator
    shell: cmd.exe
    password: "Str0ngAdm1nPw"
    isSudo: true
    groups:
      - Administrators
    environment: {}`,
    fs: [
      fsDir('Users', [
        fsDir('jdoe', [
          fsDir('Documents', [fsFile('personal.txt', 'Personal file — jdoe can read this.', 'jdoe', 'Users', '644')]),
        ], 'jdoe', 'Users', '755'),
        fsDir('Administrator', [fsDir('Desktop', [fsFile('admin-notes.txt', 'Administrator notes.', 'Administrator', 'Administrators', '600')])], 'Administrator', 'Administrators', '700'),
      ]),
      fsDir('Finance', [
        fsFile('payroll.csv', `salary,employee\n140000,ceo\n98000,engineer\nACL flag: ${FLAG_WIN_PERMS}`, 'Administrator', 'Finance', '600'),
        fsFile('budget.txt', 'Q3 budget draft.', 'Administrator', 'Finance', '640'),
      ]),
    ],
    apps: ['  - openssh-server'],
    tools: TOOLS_WINDOWS,
    objectives: [
      { id: 'obj-whoami', title: 'Confirm your identity', desc: 'Confirm which account you are running as.', type: 'command-executed', target: 'whoami', points: 15 },
      { id: 'obj-ls', title: 'Find the protected file', desc: 'List the Finance folder and spot the payroll file.', type: 'command-executed', target: 'dir /Finance', points: 20 },
      { id: 'obj-icacls', title: 'Read the ACL', desc: 'Inspect the payroll file ACL with icacls.', type: 'command-executed', target: 'icacls /Finance/payroll.csv', points: 30 },
      { id: 'obj-grant', title: 'Grant yourself access', desc: 'Use icacls to grant your account full control of the payroll file.', type: 'command-executed', target: '/grant', points: 30 },
      { id: 'obj-flag', title: 'Read the protected file', desc: 'Now read the payroll file and capture the flag.', type: 'flag-captured', target: 'flag-win-perms', points: 45 },
    ],
    flags: [
      { id: 'flag-win-perms', name: 'Windows ACL Flag', value: FLAG_WIN_PERMS, points: 45, location: '/Finance/payroll.csv (readable after granting yourself access)' },
    ],
    hints: [
      { id: 'obj-whoami', hints: ['whoami'], cost: 1 },
      { id: 'obj-ls', hints: ['dir /Finance', 'payroll.csv is owned by Administrator.'], cost: 1 },
      { id: 'obj-icacls', hints: ['icacls /Finance/payroll.csv', 'The ACL grants only Administrator full control — Users have nothing.'], cost: 2 },
      { id: 'obj-grant', hints: ['icacls /Finance/payroll.csv /grant jdoe:F', 'F = full control.'], cost: 3 },
      { id: 'obj-flag', hints: ['type /Finance/payroll.csv', 'After the grant you can read it.'], cost: 3 },
    ],
    vulns: [
      { id: 'acl-misconfig', name: 'Overly Restrictive/Weak NTFS ACL', desc: 'The payroll file lives in a folder where an ordinary user can modify the ACL, allowing self-escalation to read sensitive data.', severity: 'medium', category: 'misconfiguration', location: '/Finance/payroll.csv', exploitAction: 'Grant yourself read access with icacls and read the flag.', flagId: 'flag-win-perms' },
    ],
    lesson: String.raw`# Windows Permissions

## Concept: ACLs, not bits

Unix has r/w/x bits. Windows uses **ACLs** (Access Control Lists): an ordered list of rules, each pairing a principal (user or group) with rights:

- \`F\` full control
- \`M\` modify
- \`RX\` read & execute
- \`R\` read, \`W\` write

\`icacls\` reads and edits them:

    icacls C:\\Finance\\payroll.csv              (view)
    icacls C:\\Finance\\payroll.csv /grant jdoe:F   (grant)

## Concept: inheritance and effective access

Folders pass ACLs down to children (inheritance). Effective access is the union of the user's own rules and their group memberships — unless an explicit \`Deny\` overrides.

## Exercise

1. \`whoami\` — you are jdoe.
2. \`dir /Finance\` — find payroll.csv.
3. \`icacls /Finance/payroll.csv\` — see the ACL (Administrator only).
4. \`type /Finance/payroll.csv\` — denied.
5. \`icacls /Finance/payroll.csv /grant jdoe:F\` — grant yourself access.
6. \`type /Finance/payroll.csv\` — flag!

## Defensive guidance

- Remove inherited/world access; grant by group, not by individual when possible.
- Sensitive files belong in secured folders with no \`Users\` modify rights.
- Audit ACLs with \`icacls /finance /t /q\` and restrict share permissions.

## Summary

Windows permissions live in ACLs you can read and change with icacls. If ordinary users can edit ACLs, nothing is protected.

## Next room

Windows Services — services running as SYSTEM are a favourite escalation target.
`,
  },

  // =========================================================================
  // 9. Windows Services
  // =========================================================================
  {
    slug: 'windows-services', id: 'room-windows-services', name: 'Windows Services',
    host: 'WINLAB3', ip: '10.10.30.18', os: 'windows', difficulty: 'medium', points: 150,
    category: 'windows',
    desc: 'Services run at startup as SYSTEM. Inspect service configuration with sc, find the unquoted service path, drop a planted binary in its path, and restart the service to run as SYSTEM.',
    tags: ['windows', 'services', 'unquoted-path', 'privesc'],
    skills: ['Windows Permissions'],
    outcomes: ['Enumerate services with sc query', 'Inspect a service binary path with sc qc', 'Identify an unquoted service path', 'Plant a binary and trigger execution as SYSTEM'],
    enforcePermissions: false,
    services: '  - id: update\n    name: UpdateSvc\n    displayName: "Update Service"\n    version: "1.0.0"\n    port: 0\n    protocol: tcp\n    state: listening\n    banner: ""\n    startCommand: "C:\\\\Program Files\\\\Updater\\\\update.exe"\n    vulnerabilityIds: []\n  - id: ssh\n    name: ssh\n    displayName: "OpenSSH Server"\n    version: "8.2p1"\n    port: 22\n    protocol: tcp\n    state: open\n    banner: ""\n    vulnerabilityIds: []',
    users: `  - username: svc_acc
    uid: 1002
    gid: 1002
    homeDirectory: /Users/svc_acc
    shell: cmd.exe
    password: "svc123"
    isSudo: false
    groups:
      - Users
    environment: {}
  - username: Administrator
    uid: 500
    gid: 500
    homeDirectory: /Users/Administrator
    shell: cmd.exe
    password: "Str0ngAdm1nPw"
    isSudo: true
    groups:
      - Administrators
    environment: {}`,
    fs: [
      fsDir('Users', [
        fsDir('svc_acc', [
          fsDir('Documents', [fsFile('notes.txt', 'UpdateSvc runs as SYSTEM.\nIts binary path is C:\\Program Files\\Updater\\update.exe — and it is NOT quoted.\nC:\\ is writable by everyone.', 'svc_acc', 'Users', '644')]),
        ], 'svc_acc', 'Users', '755'),
        fsDir('Administrator', [fsDir('Desktop', [fsFile('flag.txt', `SYSTEM-only flag.\n${FLAG_WIN_SERVICES}`, 'Administrator', 'Administrators', '600')])], 'Administrator', 'Administrators', '700'),
      ]),
      fsDir('Windows', [fsDir('Temp', [fsFile('update.log', 'No updates yet.\n', 'SYSTEM', 'SYSTEM', '666')])]),
      fsDir('Program Files', [fsDir('Updater', [fsFile('update.exe', 'ELF-like: the real updater binary (simulated).', 'SYSTEM', 'SYSTEM', '755')])]),
    ],
    apps: ['  - openssh-server'],
    tools: TOOLS_WINDOWS,
    objectives: [
      { id: 'obj-enum', title: 'Enumerate services', desc: 'List the services running on the machine.', type: 'command-executed', target: 'sc query', points: 20 },
      { id: 'obj-qc', title: 'Inspect the service path', desc: 'Query the UpdateSvc configuration and read its binary path.', type: 'command-executed', target: 'sc qc UpdateSvc', points: 30 },
      { id: 'obj-notes', title: 'Read the service notes', desc: 'Read the notes left for the service account.', type: 'command-executed', target: 'type /Users/svc_acc/Documents/notes.txt', points: 15 },
      { id: 'obj-plant', title: 'Plant the payload', desc: 'Create a file the unquoted path will execute at C:\\Program.exe.', type: 'command-executed', target: '/Program.exe', points: 30 },
      { id: 'obj-start', title: 'Restart the service', desc: 'Restart UpdateSvc so it runs your planted binary as SYSTEM.', type: 'flag-captured', target: 'flag-system', points: 55 },
    ],
    flags: [
      { id: 'flag-system', name: 'SYSTEM Service Flag', value: FLAG_WIN_SERVICES, points: 55, location: 'Readable only by SYSTEM (revealed when the service runs your planted binary)' },
    ],
    hints: [
      { id: 'obj-enum', hints: ['sc query lists running services.', 'You are looking for UpdateSvc.'], cost: 2 },
      { id: 'obj-qc', hints: ['sc qc UpdateSvc', 'Note BINARY_PATH_NAME: C:\\Program Files\\Updater\\update.exe — unquoted!'], cost: 3 },
      { id: 'obj-notes', hints: ['type /Users/svc_acc/Documents/notes.txt', 'The notes describe the unquoted path vulnerability.'], cost: 2 },
      { id: 'obj-plant', hints: ['Windows tries C:\\Program.exe first.', 'Create it: echo "payload" > /Program.exe'], cost: 4 },
      { id: 'obj-start', hints: ['sc start UpdateSvc', 'The service runs C:\\Program.exe as SYSTEM and reveals the flag.'], cost: 3 },
    ],
    vulns: [
      { id: 'unquoted-service-path', name: 'Unquoted Service Path', desc: 'The UpdateSvc binary path contains spaces and is unquoted, so Windows will execute C:\\Program.exe if one exists. A user who can write to C:\\ gains SYSTEM.', severity: 'high', category: 'privilege-escalation', location: 'UpdateSvc BINARY_PATH_NAME', exploitAction: 'Plant C:\\Program.exe and restart the service to execute as SYSTEM.', flagId: 'flag-system' },
    ],
    lesson: String.raw`# Windows Services

## Concept: services run as SYSTEM

Windows **services** start at boot and run in the background — typically as **LocalSystem (SYSTEM)**, the highest-privilege account. Service settings live in the registry:

    sc query          (list services)
    sc qc <name>      (query configuration)
    sc config <name> binPath= <path>   (change binary path)
    sc start|stop <name>

## Concept: the unquoted service path

If a service's \`BINARY_PATH_NAME\` contains spaces but is **not quoted**:

    C:\Program Files\Updater\update.exe

Windows tries to resolve the path one token at a time:

    C:\Program.exe          <- tries this FIRST
    C:\Program Files\Updater\update.exe

If an attacker can place a file called \`Program.exe\` in \`C:\\\`, the service will happily run *their* binary as SYSTEM.

## Exercise

1. \`sc query\` — find UpdateSvc.
2. \`sc qc UpdateSvc\` — read the unquoted BINARY_PATH_NAME.
3. \`type /Users/svc_acc/Documents/notes.txt\` — confirm C:\\ is writable.
4. \`echo "payload" > /Program.exe\` — plant the binary.
5. \`sc start UpdateSvc\` — SYSTEM executes your file and the flag appears.

## Defensive guidance

- **Always quote** service binary paths.
- Services directories must not be world-writable.
- Run services under least-privilege service accounts, not SYSTEM, where possible.
- Audit: \`wmic service get name,pathname\` and look for unquoted paths.

## Summary

Unquoted service path + a writable location = the service runs your code as SYSTEM. Quote your paths.

## Next room

Windows Privilege Escalation — combine stored credentials and service misconfigurations.
`,
  },

  // =========================================================================
  // 10. Windows Privilege Escalation
  // =========================================================================
  {
    slug: 'windows-privilege-escalation', id: 'room-windows-privilege-escalation', name: 'Windows Privilege Escalation',
    host: 'WINLAB4', ip: '10.10.30.19', os: 'windows', difficulty: 'hard', points: 190,
    category: 'windows',
    desc: 'The Windows capstone. Hunt for stored credentials, discover an administrator password in a script, switch to the admin account, and read the flag that was locked away.',
    tags: ['windows', 'privesc', 'credentials', 'stored-credentials'],
    skills: ['Windows Services'],
    outcomes: ['Hunt for stored credentials', 'Find passwords in scripts and configs', 'Elevate with a discovered password', 'Explain the danger of hardcoded secrets'],
    enforcePermissions: true,
    services: '  - id: ssh\n    name: ssh\n    displayName: "OpenSSH Server"\n    version: "8.2p1"\n    port: 22\n    protocol: tcp\n    state: open\n    banner: ""\n    vulnerabilityIds: []',
    users: `  - username: bob
    uid: 1003
    gid: 1003
    homeDirectory: /Users/bob
    shell: cmd.exe
    password: "bob123"
    isSudo: false
    groups:
      - Users
    environment: {}
  - username: Administrator
    uid: 500
    gid: 500
    homeDirectory: /Users/Administrator
    shell: cmd.exe
    password: "P@ssw0rd_Adm1n"
    isSudo: true
    groups:
      - Administrators
    environment: {}`,
    fs: [
      fsDir('Users', [
        fsDir('bob', [
          fsDir('scripts', [fsFile('backup.cmd', '@echo off\nset ADMIN_PASSWORD=P@ssw0rd_Adm1n\nnet use Z: \\\\file\\share /user:Administrator %ADMIN_PASSWORD%\necho backup complete', 'bob', 'Users', '644')]),
          fsDir('Documents', [fsFile('todo.txt', 'Clean up the backup script — it still contains the admin password.', 'bob', 'Users', '644')]),
        ], 'bob', 'Users', '755'),
        fsDir('Administrator', [fsDir('Desktop', [fsFile('flag.txt', `Welcome, Administrator.\n${FLAG_WIN_PRIVESC}`, 'Administrator', 'Administrators', '600')])], 'Administrator', 'Administrators', '700'),
      ]),
      fsDir('Windows', [fsDir('Temp', [fsFile('install.log', '2019-11-02 install of backup scripts completed.', 'SYSTEM', 'SYSTEM', '666')])]),
    ],
    apps: ['  - openssh-server'],
    tools: TOOLS_WINDOWS,
    objectives: [
      { id: 'obj-whoami', title: 'Confirm your identity', desc: 'Verify which account you are logged in as.', type: 'command-executed', target: 'whoami', points: 15 },
      { id: 'obj-dir', title: 'Explore your profile', desc: 'List your folders and find the scripts directory.', type: 'command-executed', target: 'dir /Users/bob', points: 20 },
      { id: 'obj-creds', title: 'Find the stored password', desc: 'Read the backup script and extract the administrator password.', type: 'command-executed', target: 'type /Users/bob/scripts/backup.cmd', points: 35 },
      { id: 'obj-su', title: 'Switch to the admin account', desc: 'Use the discovered password to elevate to Administrator.', type: 'command-executed', target: 'su Administrator P@ssw0rd_Adm1n', points: 45 },
      { id: 'obj-flag', title: 'Capture the admin flag', desc: 'Read the flag only the Administrator account can access.', type: 'flag-captured', target: 'flag-win-privesc', points: 75 },
    ],
    flags: [
      { id: 'flag-win-privesc', name: 'Windows Privesc Flag', value: FLAG_WIN_PRIVESC, points: 75, location: '/Users/Administrator/Desktop/flag.txt' },
    ],
    hints: [
      { id: 'obj-whoami', hints: ['whoami'], cost: 1 },
      { id: 'obj-dir', hints: ['dir /Users/bob', 'Look at the scripts folder.'], cost: 1 },
      { id: 'obj-creds', hints: ['type /Users/bob/scripts/backup.cmd', 'The ADMIN_PASSWORD variable contains the Administrator password.'], cost: 3 },
      { id: 'obj-su', hints: ['su Administrator P@ssw0rd_Adm1n', 'Then verify with whoami.'], cost: 3 },
      { id: 'obj-flag', hints: ['type /Users/Administrator/Desktop/flag.txt', 'Only Administrator can read it.'], cost: 3 },
    ],
    vulns: [
      { id: 'stored-credentials', name: 'Stored Administrator Credentials', desc: 'The administrator password is hardcoded in a backup script readable by a normal user, allowing vertical privilege escalation.', severity: 'high', category: 'credential-leak', location: '/Users/bob/scripts/backup.cmd', exploitAction: 'Read the password and elevate to Administrator.', flagId: 'flag-win-privesc' },
    ],
    lesson: String.raw`# Windows Privilege Escalation

## Concept: secrets live where you least expect them

Windows environments are littered with credentials:

- scripts and batch files (\`.bat\`, \`.cmd\`)
- config files, unattend.xml, web.config
- environment variables and scheduled tasks
- registry \`HKCU\\...\\Password\` values

A readable script containing the Administrator password turns any user into an admin.

## Concept: escalate with the password

Once you have a password, switch to that account (simulated here with \`su\`):

    su Administrator P@ssw0rd_Adm1n

Then read what the account can read.

## Exercise

1. \`whoami\` — you are bob.
2. \`dir /Users/bob\` — find the scripts folder.
3. \`type /Users/bob/scripts/backup.cmd\` — extract ADMIN_PASSWORD.
4. \`su Administrator P@ssw0rd_Adm1n\` — elevate.
5. \`type /Users/Administrator/Desktop/flag.txt\` — capture the flag.

## Defensive guidance

- Never hardcode passwords in scripts; use Windows Credential Manager / secrets vaults.
- Remove read access to admin-adjacent scripts and configs.
- Rotate the Administrator password and use a dedicated break-glass account.
- Monitor for \`net use\`, scheduled tasks, and new services as signs of credential abuse.

## Summary

Stored credentials are the #1 Windows privesc find. Enumerate scripts and configs, then use the password you find.

## Next room

This completes the Operating Systems track. Continue to Batch 4 (networking or forensics) when approved.
`,
  },
];

// ============================================================================
// GENERATE
// ============================================================================
for (const room of rooms) {
  writeRoom(room);
}

console.log(`\nDone. Generated ${rooms.length} Batch-3 rooms under rooms/web/`);
