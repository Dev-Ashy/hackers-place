// ============================================================================
// VALIDATE ROOMS — Validate every room in rooms/web through the Room SDK
// ============================================================================
// SDK rooms (metadata.yaml) are fully loaded and validated. Legacy rooms
// (room.json) are parsed and structure-checked.
//
// Usage: npm run validate:rooms
// ============================================================================

import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { RoomLoader } from '../packages/simulation-engine/src/room-sdk/index.js';

const roomsDir = resolve(import.meta.dirname, '../rooms/web');

function run(): void {
  if (!existsSync(roomsDir)) {
    console.error(`Rooms directory not found: ${roomsDir}`);
    process.exit(1);
  }

  const loader = new RoomLoader(roomsDir);
  const dirs = readdirSync(roomsDir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();

  let sdkCount = 0;
  let legacyCount = 0;
  const errors: string[] = [];
  const warnings: string[] = [];

  for (const slug of dirs) {
    if (loader.isSdkRoom(slug)) {
      sdkCount++;
      try {
        const bundle = loader.loadRoom(slug);
        const validation = loader.validate(bundle);
        for (const err of validation.errors) {
          errors.push(`[${slug}] ${err.file} ${err.field}: ${err.message}`);
        }
        for (const warn of validation.warnings) {
          warnings.push(`[${slug}] ${warn.file} ${warn.field}: ${warn.message}`);
        }
        console.log(`✓ ${slug} (SDK, ${bundle.objectives.length} objectives, ${bundle.flags.length} flags${bundle.webApp ? ', webapp:' + bundle.webApp.template : ''})`);
      } catch (err: any) {
        errors.push(`[${slug}] load failed: ${err.message}`);
        console.log(`✗ ${slug} (SDK, LOAD FAILED)`);
      }
    } else {
      const roomJson = join(roomsDir, slug, 'room.json');
      if (!existsSync(roomJson)) {
        errors.push(`[${slug}] neither metadata.yaml nor room.json present`);
        console.log(`✗ ${slug} (no room definition)`);
        continue;
      }
      legacyCount++;
      try {
        const def = JSON.parse(readFileSync(roomJson, 'utf-8'));
        if (!def.id || !def.slug || !def.name || !def.machine) {
          errors.push(`[${slug}] room.json missing required fields`);
          console.log(`✗ ${slug} (legacy, INVALID)`);
        } else {
          console.log(`✓ ${slug} (legacy, ${(def.tasks ?? []).length} tasks)`);
        }
      } catch (err: any) {
        errors.push(`[${slug}] room.json parse failed: ${err.message}`);
        console.log(`✗ ${slug} (legacy, PARSE FAILED)`);
      }
    }
  }

  console.log(`\nSummary: ${dirs.length} rooms (${sdkCount} SDK, ${legacyCount} legacy)`);
  if (warnings.length) {
    console.log(`\nWarnings (${warnings.length}):`);
    for (const w of warnings) console.log(`  ! ${w}`);
  }
  if (errors.length) {
    console.error(`\nErrors (${errors.length}):`);
    for (const e of errors) console.error(`  ✗ ${e}`);
    process.exit(1);
  }
  console.log('\nAll rooms valid.');
}

run();
