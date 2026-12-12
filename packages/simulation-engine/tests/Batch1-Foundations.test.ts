// ============================================================================
// BATCH 1 — FOUNDATIONS PLAYABILITY TEST
// Loads each real Batch-1 SDK room from rooms/web, starts it in the engine,
// plays the intended command chain, and asserts every objective completes
// and every flag is auto-captured at full score.
// ============================================================================

import { describe, it, before } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { SimulationEngine } from '../src/engine/SimulationEngine.js';
import { RoomEngine } from '../src/room-engine/RoomEngine.js';
import { RoomLoader } from '../src/room-sdk/index.js';
import { NmapTool } from '../src/tools/builtin/nmap/NmapTool.js';
import { CurlTool } from '../src/tools/builtin/curl/CurlTool.js';

const ROOMS_DIR = join(import.meta.dirname, '../../../rooms/web');

interface BatchRoom {
  slug: string;
  commands: string[];
  expectedFlags: string[];
}

const ROOMS: BatchRoom[] = [
  {
    slug: 'cyber-basics',
    commands: [
      'whoami',
      'ls -la /home/analyst',
      'cat /etc/shieldcorp/briefings/cia-triad.txt',
      'cat /etc/shieldcorp/briefings/threat-actors.txt',
      'cat /etc/shieldcorp/briefings/security-domains.txt',
      'cat /home/analyst/flag.txt',
    ],
    expectedFlags: ['flag-actors', 'flag-onboarding'],
  },
  {
    slug: 'linux-command-line',
    commands: [
      'whoami',
      'pwd',
      'ls -la /home/operator',
      'grep WARNING /var/log/app.log',
      'find / -name config.ini',
      'cat /etc/shieldcorp/config.ini',
      'cat /home/operator/flag.txt',
    ],
    expectedFlags: ['flag-config', 'flag-home'],
  },
  {
    slug: 'networking-fundamentals',
    commands: [
      'hostname',
      'ip addr',
      'cat /etc/networks/docs/osi-model.txt',
      'cat /etc/networks/docs/ports.txt',
      'cat /etc/networks/docs/dns.txt',
      'cat /etc/networks/docs/flag.txt',
    ],
    expectedFlags: ['flag-network'],
  },
  {
    slug: 'http-request-engineering',
    commands: [
      'curl http://10.10.10.50/',
      'curl http://10.10.10.50/robots.txt',
      'curl -I http://10.10.10.50/',
      'curl -X POST -d "name=alice" http://10.10.10.50/contact',
      'curl http://10.10.10.50/hidden',
    ],
    expectedFlags: ['flag-hidden'],
  },
  {
    slug: 'web-servers-and-apps',
    commands: [
      'curl http://10.10.10.60/',
      'curl -I http://10.10.10.60/',
      'cat /etc/webapps/docs/servers.txt',
      'cat /etc/webapps/docs/sessions-cookies.txt',
      'cat /etc/webapps/docs/flag.txt',
    ],
    expectedFlags: ['flag-web'],
  },
  {
    slug: 'osint-reconnaissance',
    commands: [
      'cat /home/recon/methodology.txt',
      'cat /home/recon/dork-cheatsheet.txt',
      'grep shieldcorp.com /home/recon/sample-results.txt',
      'cat /home/recon/flag.txt',
    ],
    expectedFlags: ['flag-osint'],
  },
  {
    slug: 'network-discovery',
    commands: [
      'ip addr',
      'cat /etc/netdisc/discovery-techniques.txt',
      'cat /etc/netdisc/icmp-arp.txt',
      'cat /etc/hosts',
      'cat /etc/netdisc/network-map.txt',
      'cat /etc/netdisc/flag.txt',
    ],
    expectedFlags: ['flag-netdisc'],
  },
  {
    slug: 'bash-scripting',
    commands: [
      'echo "Hello, Cyber Arena"',
      'cat /home/dev/scripts/backup.sh',
      'cat /home/dev/scripts/usercheck.sh',
      'cat /home/dev/scripts/risky.sh',
      'cat /home/dev/scripts/flag.txt',
    ],
    expectedFlags: ['flag-bash'],
  },
  {
    slug: 'hashing-and-password-security',
    commands: [
      'sha256sum /home/sec/integrity/data.txt',
      'md5sum /home/sec/hash-demo/sample.txt',
      'cat /home/sec/docs/hashing.txt',
      'cat /home/sec/docs/password-security.txt',
      'cat /home/sec/docs/flag.txt',
    ],
    expectedFlags: ['flag-hash'],
  },
  {
    slug: 'crypto-fundamentals',
    commands: [
      'base64 /home/crypto/encoded.txt',
      'base64 -d /home/crypto/flag.enc',
      'cat /home/crypto/docs/crypto-basics.txt',
      'cat /home/crypto/docs/tls.txt',
    ],
    expectedFlags: ['flag-crypto'],
  },
];

describe('Batch 1 — Foundations rooms (playability)', () => {
  let loader: RoomLoader;

  before(() => {
    loader = new RoomLoader(ROOMS_DIR);
  });

  for (const room of ROOMS) {
    it(`${room.slug} completes all objectives at full score and captures flags`, async () => {
      const bundle = loader.loadRoom(room.slug);
      const def = loader.toRoomDefinition(bundle);
      const engine = new SimulationEngine();
      const roomEngine = new RoomEngine(engine);
      await engine.registerPlugin(new NmapTool());
      await engine.registerPlugin(new CurlTool());
      roomEngine.loadRoom(def);
      const started = roomEngine.startRoom(def.id, 'batch1-tester');
      const session = started.session;
      const sid = session.getId();

      for (const cmd of room.commands) {
        const result = await session.executeCommand(cmd);
        assert.equal(result.success, true, `${room.slug}: '${cmd}' should succeed: ${result.output}`);
        roomEngine.checkTaskCompletion(sid, cmd);
      }

      const active = roomEngine.getActiveRoom(sid);
      assert.equal(
        active!.completedTasks.length,
        def.tasks.length,
        `${room.slug}: all ${def.tasks.length} objectives should complete`
      );
      assert.equal(
        active!.totalScore,
        bundle.metadata.points,
        `${room.slug}: full score of ${bundle.metadata.points}`
      );

      const captured = session.getMachine().getCapturedFlags().map((f: any) => f.id ?? f.flagId ?? f.name);
      for (const flagId of room.expectedFlags) {
        assert.ok(captured.includes(flagId), `${room.slug}: flag '${flagId}' should be captured (got ${captured})`);
      }
    });
  }
});
