// Scaffold a new room skeleton from the command line.
// Usage:
//   npm run scaffold:room -- <slug> "<Name>" <category> <easy|medium|hard|insane>
//   npm run scaffold:room -- xss-stored "Stored XSS" web easy
//
// Creates rooms/web/<slug>/ with SDK YAML files + lesson.md, ready for content authoring.

import { scaffoldRoom } from '../packages/simulation-engine/src/room-sdk/generator.js';
import { join } from 'node:path';

const [, , ...args] = process.argv;

if (args.length < 4) {
  console.error(
    'Usage: npm run scaffold:room -- <slug> "<Name>" <category> <easy|medium|hard|insane>'
  );
  console.error('Example: npm run scaffold:room -- xss-stored "Stored XSS" web easy');
  process.exit(1);
}

const [slug, name, category, difficulty] = args;
const roomsDir = join(process.cwd(), 'rooms/web');

try {
  scaffoldRoom(roomsDir, slug, name, category, difficulty as any, {
    author: 'Cyber Arena',
    hasWebApp: category.toLowerCase() === 'web',
  });
  console.log(`Created room skeleton: rooms/web/${slug}/`);
  console.log('Next: edit metadata.yaml, machine.yaml, objectives.yaml, flags.yaml, and lesson.md');
} catch (err: any) {
  console.error(`Failed: ${err.message}`);
  process.exit(1);
}
