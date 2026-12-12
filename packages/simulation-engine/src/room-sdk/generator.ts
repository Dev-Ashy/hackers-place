// ============================================================================
// ROOM TEMPLATE GENERATOR — Scaffold new rooms from templates
// ============================================================================
// Creates a complete room directory with all required files, ready for content
// authoring. No code changes needed to add new rooms.
// ============================================================================

import { writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import type { RoomMetadata, RoomMachine, RoomObjective, RoomVulnerability, RoomFlag, RoomHint, RoomWebApp, RoomTools } from './types.js';

export interface RoomTemplate {
  metadata: RoomMetadata;
  machine: Partial<RoomMachine>;
  objectives: RoomObjective[];
  vulnerabilities: RoomVulnerability[];
  flags: RoomFlag[];
  hints: RoomHint[];
  webApp?: RoomWebApp;
  tools: RoomTools;
  lesson: string;
}

const DIFFICULTY_POINTS: Record<string, number> = {
  easy: 100,
  medium: 200,
  hard: 300,
  insane: 400,
};

/**
 * Generate a new room from a template.
 */
export function generateRoom(roomsDir: string, template: RoomTemplate): void {
  const dir = join(roomsDir, template.metadata.slug);

  if (existsSync(dir)) {
    throw new Error(`Room directory already exists: ${template.metadata.slug}`);
  }

  mkdirSync(dir, { recursive: true });
  mkdirSync(join(dir, 'assets'), { recursive: true });

  writeYaml(join(dir, 'metadata.yaml'), template.metadata);
  writeYaml(join(dir, 'machine.yaml'), template.machine);
  writeYaml(join(dir, 'objectives.yaml'), template.objectives);
  writeYaml(join(dir, 'vulnerabilities.yaml'), template.vulnerabilities);
  writeYaml(join(dir, 'flags.yaml'), template.flags);
  writeYaml(join(dir, 'hints.yaml'), template.hints);
  writeYaml(join(dir, 'tools.yaml'), template.tools);

  if (template.webApp) {
    writeYaml(join(dir, 'webapp.yaml'), template.webApp);
  }

  writeFileSync(join(dir, 'lesson.md'), template.lesson, 'utf-8');
}

/**
 * Quick scaffold — creates a skeleton room with minimal content.
 * Fill in the details manually after scaffolding.
 */
export function scaffoldRoom(
  roomsDir: string,
  slug: string,
  name: string,
  category: string,
  difficulty: 'easy' | 'medium' | 'hard' | 'insane',
  options: {
    author?: string;
    tags?: string[];
    estimatedMinutes?: number;
    hasWebApp?: boolean;
    webAppTemplate?: string;
  } = {}
): void {
  const id = `room-${slug}`;
  const points = DIFFICULTY_POINTS[difficulty] || 100;

  const template: RoomTemplate = {
    metadata: {
      id,
      name,
      slug,
      description: `Learn about ${name.toLowerCase()} in a safe, legal environment.`,
      difficulty,
      category,
      tags: options.tags || [category.toLowerCase()],
      estimatedMinutes: options.estimatedMinutes || 60,
      points,
      author: options.author || 'Cyber Arena',
      version: '1.0.0',
      requiredSkills: [],
      learningOutcomes: [
        `Understand ${name.toLowerCase()} concepts`,
        `Practice identifying ${name.toLowerCase()} vulnerabilities`,
        `Learn how to defend against ${name.toLowerCase()}`,
      ],
    },
    machine: {
      id: `machine-${slug}`,
      name: `${name} Target`,
      hostname: `${slug}-target`,
      os: 'linux',
      interfaces: [
        { name: 'eth0', ip: '10.10.10.10', netmask: '255.255.255.0' },
      ],
      ports: [
        { number: 22, protocol: 'tcp', state: 'open', service: 'ssh', version: 'OpenSSH 8.2', banner: '' },
        { number: 80, protocol: 'tcp', state: 'open', service: 'http', version: 'Apache/2.4.41', banner: '' },
      ],
      services: [],
      users: [
        {
          username: 'admin',
          uid: 1000,
          gid: 1000,
          homeDirectory: '/home/admin',
          shell: '/bin/bash',
          password: 'admin123',
          isSudo: true,
          groups: ['admin', 'sudo'],
          environment: {},
        },
      ],
      filesystem: {
        type: 'directory',
        name: '/',
        children: [
          {
            type: 'directory',
            name: 'home',
            children: [
              {
                type: 'directory',
                name: 'admin',
                children: [],
              },
            ],
          },
        ],
      },
      databases: [],
      firewallRules: [],
      dns: [],
      environment: { PATH: '/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin' },
      installedApps: [],
    },
    objectives: [
      {
        id: 'obj-1',
        title: 'Objective 1',
        description: 'Complete the first objective.',
        type: 'flag-captured',
        target: 'flag-1',
        points: 50,
        order: 1,
      },
      {
        id: 'obj-2',
        title: 'Objective 2',
        description: 'Complete the second objective.',
        type: 'flag-captured',
        target: 'flag-2',
        points: 50,
        order: 2,
      },
    ],
    vulnerabilities: [],
    flags: [
      { id: 'flag-1', name: 'User Flag', value: '', type: 'user', points: 25, location: '' },
      { id: 'flag-2', name: 'Root Flag', value: '', type: 'root', points: 75, location: '' },
    ],
    hints: [
      { objectiveId: 'obj-1', hints: ['Think about what services are running.', 'Try enumerating the web application.'], cost: 10 },
      { objectiveId: 'obj-2', hints: ['Look for privilege escalation vectors.', 'Check for misconfigurations.'], cost: 10 },
    ],
    tools: {
      allowed: ['nmap', 'curl', 'wget'],
    },
    lesson: `# ${name}

## Introduction

Welcome to the ${name} room. In this room, you will learn about...

## Concepts

### What is ${name.toLowerCase()}?

[Explain the core concept here]

### How does it work?

[Explain the mechanics]

## Exercise

### Step 1: Reconnaissance

[Instructions for the first step]

### Step 2: Exploitation

[Instructions for the exploitation step]

### Step 3: Capture the Flag

[Instructions for finding the flag]

## Remediation

### How to prevent ${name.toLowerCase()}

[Defense strategies]

## Summary

[Key takeaways]
`,
  };

  generateRoom(roomsDir, template);
}

// ---------------------------------------------------------------------------
// YAML Writer (minimal)
// ---------------------------------------------------------------------------

function writeYaml(path: string, data: any): void {
  const content = objectToYaml(data, '');
  writeFileSync(path, content, 'utf-8');
}

const nextPad = (pad: string): string => pad + '  ';

function isComplex(val: any): boolean {
  return (
    val !== null &&
    typeof val === 'object' &&
    (Array.isArray(val) ? val.length > 0 : Object.keys(val).length > 0)
  );
}

function objectToYaml(obj: any, pad: string): string {
  if (obj === null || obj === undefined) return 'null';
  if (typeof obj === 'string') return `"${obj.replace(/"/g, '\\"')}"`;
  if (typeof obj === 'number' || typeof obj === 'boolean') return String(obj);
  if (Array.isArray(obj)) return arrayToYaml(obj, pad);
  if (typeof obj === 'object') return mapToYaml(obj, pad);
  return String(obj);
}

function mapToYaml(obj: Record<string, any>, pad: string): string {
  const keys = Object.keys(obj);
  if (keys.length === 0) return '{}';
  const lines: string[] = [];
  for (const k of keys) {
    const val = obj[k];
    if (isComplex(val)) {
      lines.push(`${pad}${k}:`);
      lines.push(objectToYaml(val, nextPad(pad)));
    } else {
      lines.push(`${pad}${k}: ${objectToYaml(val, nextPad(pad))}`);
    }
  }
  return lines.join('\n');
}

function arrayToYaml(arr: any[], pad: string): string {
  if (arr.length === 0) return '[]';
  const lines: string[] = [];
  for (const item of arr) {
    if (item !== null && typeof item === 'object' && !Array.isArray(item)) {
      const keys = Object.keys(item);
      if (keys.length === 0) {
        lines.push(`${pad}- {}`);
        continue;
      }
      const first = keys[0];
      const firstVal = item[first];
      if (isComplex(firstVal)) {
        lines.push(`${pad}- ${first}:`);
        lines.push(objectToYaml(firstVal, nextPad(pad + '  ')));
      } else {
        lines.push(`${pad}- ${first}: ${objectToYaml(firstVal, nextPad(pad + '  '))}`);
      }
      for (const k of keys.slice(1)) {
        const val = item[k];
        if (isComplex(val)) {
          lines.push(`${pad}  ${k}:`);
          lines.push(objectToYaml(val, nextPad(pad + '  ')));
        } else {
          lines.push(`${pad}  ${k}: ${objectToYaml(val, nextPad(pad + '  '))}`);
        }
      }
    } else {
      lines.push(`${pad}- ${objectToYaml(item, nextPad(pad))}`);
    }
  }
  return lines.join('\n');
}
