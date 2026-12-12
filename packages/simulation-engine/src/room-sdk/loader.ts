// ============================================================================
// ROOM LOADER — Reads room directory, parses files, merges into RoomBundle
// ============================================================================
// Reads the standard room file structure and produces a validated RoomBundle
// that the engine can load directly.
// ============================================================================

import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, basename } from 'node:path';
import type {
  RoomBundle,
  RoomMetadata,
  RoomMachine,
  RoomObjective,
  RoomVulnerability,
  RoomFlag,
  RoomHint,
  RoomWebApp,
  RoomLesson,
  RoomTools,
  LessonSection,
  ValidationResult,
} from './types.js';

// ---------------------------------------------------------------------------
// YAML Parser (minimal — no external deps)
// ---------------------------------------------------------------------------

/**
 * Minimal YAML parser for room definitions.
 * Handles: scalars, maps, arrays, arrays-of-objects, nested maps, inline
 * arrays, and literal (`|`) block scalars.
 * Does NOT handle: anchors, aliases, complex keys, flow scalars.
 * Sufficient for room definitions.
 */
function parseYaml(text: string): any {
  const lines = text.split('\n');
  let idx = 0;

  const indentOf = (line: string): number => line.length - line.trimStart().length;

  function skipBlanks(): void {
    while (idx < lines.length) {
      const t = lines[idx].trim();
      if (!t || t.startsWith('#')) idx++;
      else return;
    }
  }

  function parseScalar(raw: string): any {
    const v = raw.trim();
    if (v === '' || v === '~' || v === 'null') return null;
    if (v === 'true') return true;
    if (v === 'false') return false;
    if (/^-?\d+$/.test(v)) return parseInt(v, 10);
    if (/^-?\d+\.\d+$/.test(v)) return parseFloat(v);
    if (v.startsWith('"') && v.endsWith('"')) {
      return v.slice(1, -1).replace(/\\\\/g, '\\').replace(/\\n/g, '\n').replace(/\\t/g, '\t').replace(/\\r/g, '').replace(/\\"/g, '"');
    }
    if (v.startsWith("'") && v.endsWith("'")) {
      return v.slice(1, -1).replace(/''/g, "'");
    }
    if (v.startsWith('[') && v.endsWith(']')) {
      if (v === '[]') return [];
      return splitInlineArray(v.slice(1, -1)).map((s) => parseScalar(s));
    }
    if (v.startsWith('{') && v.endsWith('}')) {
      if (v === '{}') return {};
      return v; // complex flow maps are not supported
    }
    return v;
  }

  /**
   * Read content lines of a block scalar. idx must already be positioned at
   * the first content line (the `key: |` directive line already consumed).
   */
  function readBlockScalar(parentIndent: number): string {
    const parts: string[] = [];
    while (idx < lines.length) {
      const line = lines[idx];
      const ind = indentOf(line);
      const t = line.trim();
      if (!t) { idx++; continue; }
      if (ind <= parentIndent) break;
      parts.push(line.slice(ind));
      idx++;
    }
    return parts.join('\n');
  }

  /**
   * Parse the properties that belong to an array item (`- key: value`) on the
   * following lines at `baseIndent + 2`.
   */
  function parseArrayItemRest(item: Record<string, any>, baseIndent: number): void {
    while (idx < lines.length) {
      skipBlanks();
      if (idx >= lines.length) break;
      const line = lines[idx];
      const ind = indentOf(line);
      const trimmed = line.trimStart();
      if (!trimmed || trimmed.startsWith('#')) { idx++; continue; }
      if (ind <= baseIndent) break; // next item or dedent
      if (ind === baseIndent + 2) {
        if (trimmed.startsWith('- ')) { idx++; continue; }
        const colon = trimmed.indexOf(': ');
        if (colon === -1) {
          if (trimmed.endsWith(':')) {
            const key = trimmed.slice(0, -1).trim();
            idx++;
            parseNestedEmpty(item, key, ind);
            continue;
          }
          idx++;
          continue;
        }
        const key = trimmed.slice(0, colon).trim();
        const rest = trimmed.slice(colon + 2).trim();
        idx++;
        if (rest === '') {
          parseNestedEmpty(item, key, ind);
          continue;
        }
        if (rest.startsWith('|') || rest.startsWith('>')) {
          item[key] = readBlockScalar(ind);
          continue;
        }
        item[key] = parseScalar(rest);
        continue;
      }
      // Deeper than expected; skip defensively to avoid loops
      idx++;
    }
  }

  /**
   * Assign a nested value (block scalar, sequence, or map) to `obj[key]`
   * when the `key:` line has no inline value. `keyIndent` is the indentation
   * of the key line.
   */
  function parseNestedEmpty(obj: Record<string, any>, key: string, keyIndent: number): void {
    skipBlanks();
    if (idx >= lines.length) { obj[key] = ''; return; }
    const next = lines[idx];
    const nextTrimmed = next.trimStart();
    const nextInd = indentOf(next);
    if (nextTrimmed.startsWith('|') || nextTrimmed.startsWith('>')) {
      if (nextInd === keyIndent + 2) {
        idx++;
        obj[key] = readBlockScalar(keyIndent);
        return;
      }
    }
    if (nextTrimmed.startsWith('- ') && nextInd === keyIndent + 2) {
      obj[key] = parseSequence(keyIndent + 2);
      return;
    }
    if (nextTrimmed && !nextTrimmed.startsWith('#') && nextInd > keyIndent) {
      obj[key] = parseBlock(nextInd);
      return;
    }
    obj[key] = '';
  }

  function parseBlock(indent: number): any {
    skipBlanks();
    if (idx >= lines.length) return {};
    const line = lines[idx];
    if (line.trimStart().startsWith('- ')) return parseSequence(indent);
    return parseMap(indent);
  }

  function parseMap(indent: number): Record<string, any> {
    const obj: Record<string, any> = {};
    while (true) {
      skipBlanks();
      if (idx >= lines.length) break;
      const line = lines[idx];
      const ind = indentOf(line);
      if (ind < indent) break;
      if (ind > indent) { idx++; continue; }
      const trimmed = line.trimStart();
      if (!trimmed || trimmed.startsWith('#')) { idx++; continue; }
      if (trimmed.startsWith('- ')) break; // sequence belongs to caller
      const colon = trimmed.indexOf(': ');
      if (colon === -1) {
        if (trimmed.endsWith(':')) {
          const key = trimmed.slice(0, -1).trim();
          idx++;
          parseNestedEmpty(obj, key, ind);
          continue;
        }
        idx++;
        continue;
      }
      const key = trimmed.slice(0, colon).trim();
      const rest = trimmed.slice(colon + 2).trim();
      idx++;
      if (rest === '') {
        parseNestedEmpty(obj, key, ind);
        continue;
      }
      if (rest.startsWith('|') || rest.startsWith('>')) {
        obj[key] = readBlockScalar(ind);
        continue;
      }
      obj[key] = parseScalar(rest);
    }
    return obj;
  }

  function parseSequence(indent: number): any[] {
    const arr: any[] = [];
    while (true) {
      skipBlanks();
      if (idx >= lines.length) break;
      const line = lines[idx];
      const ind = indentOf(line);
      if (ind < indent) break;
      if (ind > indent) { idx++; continue; }
      const trimmed = line.trimStart();
      if (!trimmed.startsWith('- ')) break;
      const rest = trimmed.slice(2).trim();
      idx++;

      if (rest === '') {
        // Empty item: could hold a nested block on following lines
        skipBlanks();
        if (idx >= lines.length) { arr.push(null); continue; }
        const next = lines[idx];
        const nextTrimmed = next.trimStart();
        const nextInd = indentOf(next);
        if (nextTrimmed.startsWith('|') || nextTrimmed.startsWith('>')) {
          if (nextInd === ind + 2) {
            idx++;
            arr.push(readBlockScalar(ind));
            continue;
          }
        }
        if (nextTrimmed.startsWith('- ') && nextInd === ind + 2) {
          arr.push(parseSequence(ind + 2));
          continue;
        }
        if (nextTrimmed && !nextTrimmed.startsWith('#') && nextInd > ind) {
          arr.push(parseBlock(nextInd));
          continue;
        }
        arr.push(null);
        continue;
      }

      if (rest.startsWith('|') || rest.startsWith('>')) {
        arr.push(readBlockScalar(ind));
        continue;
      }

      // Nested dash-sequence that begins inline on the item line, e.g.:
      //   - - 1
      //     - admin
      if (rest.startsWith('- ')) {
        arr.push(parseNestedDashSeq(ind, rest));
        continue;
      }

      const colon = rest.indexOf(': ');
      if (colon !== -1) {
        // Array of objects: - key: value
        const key = rest.slice(0, colon).trim();
        const val = rest.slice(colon + 2).trim();
        const item: Record<string, any> = {};
        if (val === '') {
          parseNestedEmpty(item, key, ind + 2);
        } else {
          item[key] = parseScalar(val);
        }
        arr.push(item);
        parseArrayItemRest(item, ind);
        continue;
      }

      if (rest.endsWith(':')) {
        const key = rest.slice(0, -1).trim();
        const item: Record<string, any> = {};
        parseNestedEmpty(item, key, ind + 2);
        arr.push(item);
        parseArrayItemRest(item, ind);
        continue;
      }

      arr.push(parseScalar(rest));
    }
    return arr;
  }

  /**
   * Parse a nested dash-sequence whose first item starts inline on the same
   * line as the parent marker, e.g. `- - 1` with subsequent items indented
   * two spaces deeper:
   *     - - 1
   *       - admin
   * `parentIndent` is the indentation of the parent `- ` item line.
   */
  function parseNestedDashSeq(parentIndent: number, seed: string): any[] {
    const result: any[] = [];
    let current = seed;
    let more = true;

    while (more) {
      if (current.startsWith('- ')) {
        const inner = current.slice(2).trim();
        if (inner.startsWith('- ')) {
          // Deeper nesting still inline (rare) - recurse
          result.push(parseNestedDashSeq(parentIndent + 2, inner));
        } else if (inner === '') {
          skipBlanks();
          const next = lines[idx];
          if (idx >= lines.length || !next) { result.push(null); break; }
          const nextInd = indentOf(next);
          const nextTrimmed = next.trimStart();
          if (nextTrimmed.startsWith('- ') && nextInd === parentIndent + 2) {
            current = nextTrimmed;
            idx++;
            continue;
          }
          result.push(parseBlock(parentIndent + 2));
          more = false;
          break;
        } else {
          result.push(parseScalar(inner));
        }
      }

      // Read next sibling item at parentIndent + 2
      skipBlanks();
      if (idx >= lines.length) { more = false; break; }
      const next = lines[idx];
      const nextInd = indentOf(next);
      const nextTrimmed = next.trimStart();
      if (nextInd === parentIndent + 2 && nextTrimmed.startsWith('- ')) {
        current = nextTrimmed;
        idx++;
      } else {
        more = false;
      }
    }

    return result;
  }

  function splitInlineArray(s: string): string[] {    const out: string[] = [];
    let cur = '';
    let inS = false;
    let inD = false;
    for (const ch of s) {
      if (ch === "'" && !inD) { inS = !inS; cur += ch; }
      else if (ch === '"' && !inS) { inD = !inD; cur += ch; }
      else if (ch === ',' && !inS && !inD) { out.push(cur.trim()); cur = ''; }
      else cur += ch;
    }
    if (cur.trim()) out.push(cur.trim());
    return out;
  }

  skipBlanks();
  if (idx >= lines.length) return {};
  const first = lines[idx];
  if (first.trimStart().startsWith('- ')) {
    return parseSequence(0);
  }
  return parseMap(0);
}

// ---------------------------------------------------------------------------
// Markdown Parser
// ---------------------------------------------------------------------------

function parseMarkdown(text: string): RoomLesson {
  const lines = text.split('\n');
  const sections: LessonSection[] = [];
  let currentSection: LessonSection | null = null;
  const contentLines: string[] = [];

  for (const line of lines) {
    const h2Match = line.match(/^## (.+)/);
    const h3Match = line.match(/^### (.+)/);

    if (h2Match || h3Match) {
      if (currentSection) {
        currentSection.content = contentLines.join('\n').trim();
        sections.push(currentSection);
        contentLines.length = 0;
      }
      const title = (h2Match || h3Match)![1];
      const type = detectSectionType(title);
      currentSection = { title, content: '', type };
    } else {
      contentLines.push(line);
    }
  }

  if (currentSection) {
    currentSection.content = contentLines.join('\n').trim();
    sections.push(currentSection);
  }

  return { content: text, sections };
}

function detectSectionType(title: string): LessonSection['type'] {
  const lower = title.toLowerCase();
  if (lower.includes('concept') || lower.includes('theory') || lower.includes('what is')) return 'concept';
  if (lower.includes('exercise') || lower.includes('try it') || lower.includes('lab')) return 'exercise';
  if (lower.includes('remediation') || lower.includes('prevention') || lower.includes('defense') || lower.includes('fix')) return 'remediation';
  return 'explanation';
}

// ---------------------------------------------------------------------------
// Room Loader
// ---------------------------------------------------------------------------

export class RoomLoader {
  private roomsDir: string;

  constructor(roomsDir: string) {
    this.roomsDir = roomsDir;
  }

  /**
   * List all available rooms.
   */
  listRooms(): string[] {
    if (!existsSync(this.roomsDir)) return [];
    return readdirSync(this.roomsDir, { withFileTypes: true })
      .filter(d => d.isDirectory())
      .map(d => d.name);
  }

  /**
   * Check if a room directory uses SDK format (has metadata.yaml).
   */
  isSdkRoom(slug: string): boolean {
    return existsSync(join(this.roomsDir, slug, 'metadata.yaml'));
  }

  /**
   * Load a room from its directory.
   */
  loadRoom(slug: string): RoomBundle {
    const dir = join(this.roomsDir, slug);
    if (!existsSync(dir)) {
      throw new Error(`Room directory not found: ${slug}`);
    }

    const metadata = this.loadYaml<RoomMetadata>(dir, 'metadata.yaml');
    const machine = this.loadYaml<RoomMachine>(dir, 'machine.yaml');
    const objectivesRaw = this.loadYaml<RoomObjective[]>(dir, 'objectives.yaml');
    const vulnerabilitiesRaw = this.loadYaml<RoomVulnerability[]>(dir, 'vulnerabilities.yaml');
    const flagsRaw = this.loadYaml<RoomFlag[]>(dir, 'flags.yaml');
    const hintsRaw = this.loadYaml<RoomHint[]>(dir, 'hints.yaml');
    const objectives = Array.isArray(objectivesRaw) ? objectivesRaw : [];
    const vulnerabilities = Array.isArray(vulnerabilitiesRaw) ? vulnerabilitiesRaw : [];
    const flags = Array.isArray(flagsRaw) ? flagsRaw : [];
    const hints = Array.isArray(hintsRaw) ? hintsRaw : [];
    const webApp = this.loadYaml<RoomWebApp | null>(dir, 'webapp.yaml') || undefined;
    const tools = this.loadYaml<RoomTools>(dir, 'tools.yaml') || { allowed: [] };

    // Load lesson (markdown)
    let lesson: RoomLesson | undefined;
    const lessonPath = join(dir, 'lesson.md');
    if (existsSync(lessonPath)) {
      const md = readFileSync(lessonPath, 'utf-8');
      lesson = parseMarkdown(md);
    }

    // Compute allowed commands
    const allowedCommands = this.computeAllowedCommands(tools);

    const bundle: RoomBundle = {
      metadata,
      machine,
      objectives,
      vulnerabilities,
      flags,
      hints,
      webApp: webApp || undefined,
      lesson,
      tools,
      allowedCommands,
    };

    // Validate
    const validation = this.validate(bundle);
    if (!validation.valid) {
      const errors = validation.errors.map(e => `${e.file}: ${e.message}`).join('\n');
      throw new Error(`Room validation failed:\n${errors}`);
    }

    return bundle;
  }

  /**
   * Convert a RoomBundle to a RoomDefinition the engine can load.
   */
  toRoomDefinition(bundle: RoomBundle): any {
    return {
      id: bundle.metadata.id,
      name: bundle.metadata.name,
      slug: bundle.metadata.slug,
      description: bundle.metadata.description,
      difficulty: bundle.metadata.difficulty,
      category: bundle.metadata.category,
      estimatedMinutes: bundle.metadata.estimatedMinutes,
      points: bundle.metadata.points,
      author: bundle.metadata.author,
      requiredSkills: bundle.metadata.requiredSkills,
      learningOutcomes: bundle.metadata.learningOutcomes,
      allowedTools: bundle.tools.allowed,
      machine: {
        ...bundle.machine,
        vulnerabilities: bundle.vulnerabilities,
        flags: bundle.flags.map(f => ({ ...f, isCaptured: false })),
        objectives: bundle.objectives.map(o => ({ ...o, isCompleted: false, target: o.id })),
      },
      webApp: bundle.webApp ? {
        hostname: bundle.webApp.hostname,
        port: bundle.webApp.port,
        pages: [], // Pages are generated by the template system
        template: bundle.webApp.template,
        templateConfig: bundle.webApp.templateConfig,
      } : undefined,
      tasks: bundle.objectives.map(o => ({
        id: o.id,
        title: o.title,
        description: o.description,
        hints: bundle.hints.find(h => h.objectiveId === o.id)?.hints || [],
        points: o.points,
        completion: {
          type: o.type,
          target: o.target,
        },
      })),
    };
  }

  /**
   * Validate a loaded room bundle.
   */
  validate(bundle: RoomBundle): ValidationResult {
    const errors: any[] = [];
    const warnings: any[] = [];

    // Metadata checks
    if (!bundle.metadata.id) errors.push({ file: 'metadata.yaml', field: 'id', message: 'Room ID is required' });
    if (!bundle.metadata.name) errors.push({ file: 'metadata.yaml', field: 'name', message: 'Room name is required' });
    if (!bundle.metadata.slug) errors.push({ file: 'metadata.yaml', field: 'slug', message: 'Room slug is required' });
    if (!bundle.metadata.difficulty) errors.push({ file: 'metadata.yaml', field: 'difficulty', message: 'Difficulty is required' });
    if (bundle.metadata.points <= 0) errors.push({ file: 'metadata.yaml', field: 'points', message: 'Points must be positive' });

    // Machine checks
    if (!bundle.machine.hostname) errors.push({ file: 'machine.yaml', field: 'hostname', message: 'Hostname is required' });
    if (!bundle.machine.ports?.length) warnings.push({ file: 'machine.yaml', field: 'ports', message: 'No ports defined' });

    // Objectives checks
    if (!bundle.objectives.length) warnings.push({ file: 'objectives.yaml', field: 'objectives', message: 'No objectives defined' });

    // Flag/objective consistency
    for (const obj of bundle.objectives) {
      if (obj.type === 'flag-captured' && obj.target) {
        const flag = bundle.flags.find(f => f.id === obj.target);
        if (!flag) errors.push({ file: 'objectives.yaml', field: obj.id, message: `References missing flag: ${obj.target}` });
      }
    }

    // Hint coverage
    for (const obj of bundle.objectives) {
      const hint = bundle.hints.find(h => h.objectiveId === obj.id);
      if (!hint || hint.hints.length === 0) {
        warnings.push({ file: 'hints.yaml', field: obj.id, message: `No hints for objective: ${obj.title}` });
      }
    }

    // WebApp template check
    if (bundle.webApp && !bundle.webApp.template) {
      warnings.push({ file: 'webapp.yaml', field: 'template', message: 'No web app template specified' });
    }

    return {
      valid: errors.length === 0,
      errors,
      warnings,
    };
  }

  // ---------------------------------------------------------------------------
  // Private Helpers
  // ---------------------------------------------------------------------------

  private loadYaml<T>(dir: string, filename: string): T {
    const path = join(dir, filename);
    if (!existsSync(path)) return null as T;
    const content = readFileSync(path, 'utf-8');
    return parseYaml(content) as T;
  }

  private computeAllowedCommands(tools: RoomTools): string[] {
    const builtins = ['ls', 'cd', 'pwd', 'cat', 'echo', 'whoami', 'id', 'hostname', 'uname', 'ifconfig', 'ip', 'ps', 'find', 'grep', 'head', 'tail', 'clear', 'help', 'su', 'sudo', 'chmod', 'chown', 'touch', 'mkdir', 'groups', 'crontab', 'run-cron', 'dir', 'type', 'ver', 'systeminfo', 'net', 'sc', 'icacls', 'tasklist'];
    const allowed = [...builtins];

    for (const tool of tools.allowed) {
      if (!allowed.includes(tool)) allowed.push(tool);
    }

    return allowed;
  }
}
