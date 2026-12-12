// ============================================================================
// BATCH 3 — OPERATING SYSTEMS PLAYABILITY TEST
// Loads each real Batch-3 SDK room, starts it in the engine, plays the
// intended command chain, and asserts every objective completes, every flag
// is auto-captured, and the full score equals metadata.points.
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

interface BatchCommand { cmd: string; ok?: boolean }

interface BatchRoom {
  slug: string;
  commands: BatchCommand[];
  expectedFlags: string[];
}

const ROOMS: BatchRoom[] = [
  {
    slug: 'linux-fundamentals',
    commands: [
      { cmd: 'whoami' },
      { cmd: 'uname -a' },
      { cmd: 'cat /etc/os-release' },
      { cmd: 'cat /etc/passwd' },
      { cmd: 'find / -name flag.txt' },
      { cmd: 'cat /home/student/flag.txt' },
    ],
    expectedFlags: ['flag-linux-fund'],
  },
  {
    slug: 'linux-file-permissions',
    commands: [
      { cmd: 'ls -la /opt/shared' },
      { cmd: 'cat /opt/shared/team-project.txt' },
      { cmd: 'cat /home/bob/confidential.txt', ok: false },
      { cmd: 'chmod 644 /home/alice/shared.txt' },
      { cmd: 'cat /home/alice/shared.txt' },
      { cmd: 'cat /announcements/bulletin.txt' },
    ],
    expectedFlags: ['flag-perms-group', 'flag-perms-other'],
  },
  {
    slug: 'linux-users-and-groups',
    commands: [
      { cmd: 'cat /etc/passwd' },
      { cmd: 'groups dev' },
      { cmd: 'cat /opt/deployments/version.txt' },
      { cmd: 'cat /home/dev/creds.txt' },
      { cmd: 'su admin Adm1n_S3cr3t!' },
      { cmd: 'cat /home/admin/flag.txt' },
    ],
    expectedFlags: ['flag-users-group', 'flag-users-admin'],
  },
  {
    slug: 'linux-suid-privilege-escalation',
    commands: [
      { cmd: 'find / -perm -4000' },
      { cmd: 'ls -la /usr/bin/secret_admin_tool' },
      { cmd: 'cat /root/flag.txt', ok: false },
      { cmd: '/usr/bin/secret_admin_tool' },
      { cmd: 'cat /home/kyle/note.txt' },
    ],
    expectedFlags: ['flag-suid-root'],
  },
  {
    slug: 'linux-cron-exploitation',
    commands: [
      { cmd: 'crontab -l' },
      { cmd: 'ls -la /opt/scripts' },
      { cmd: 'cat /opt/scripts/backup.sh' },
      { cmd: 'cat /root/flag.txt', ok: false },
      { cmd: 'echo "cat /root/flag.txt" >> /opt/scripts/backup.sh' },
      { cmd: 'run-cron' },
    ],
    expectedFlags: ['flag-cron-root'],
  },
  {
    slug: 'linux-privilege-escalation-lab',
    commands: [
      { cmd: 'find / -name flag.txt' },
      { cmd: 'cat /var/www/secret/user.txt' },
      { cmd: 'sudo cat /root/root.txt' },
    ],
    expectedFlags: ['flag-privesc-user', 'flag-privesc-root'],
  },
  {
    slug: 'windows-fundamentals',
    commands: [
      { cmd: 'whoami' },
      { cmd: 'ver' },
      { cmd: 'systeminfo' },
      { cmd: 'dir /Users/tech' },
      { cmd: 'net user' },
      { cmd: 'type /Users/tech/Documents/flag.txt' },
    ],
    expectedFlags: ['flag-win-fund'],
  },
  {
    slug: 'windows-permissions',
    commands: [
      { cmd: 'whoami' },
      { cmd: 'dir /Finance' },
      { cmd: 'icacls /Finance/payroll.csv' },
      { cmd: 'icacls /Finance/payroll.csv /grant jdoe:F' },
      { cmd: 'type /Finance/payroll.csv' },
    ],
    expectedFlags: ['flag-win-perms'],
  },
  {
    slug: 'windows-services',
    commands: [
      { cmd: 'sc query' },
      { cmd: 'sc qc UpdateSvc' },
      { cmd: 'type /Users/svc_acc/Documents/notes.txt' },
      { cmd: 'echo "payload" > /Program.exe' },
      { cmd: 'sc start UpdateSvc' },
    ],
    expectedFlags: ['flag-system'],
  },
  {
    slug: 'windows-privilege-escalation',
    commands: [
      { cmd: 'whoami' },
      { cmd: 'dir /Users/bob' },
      { cmd: 'type /Users/bob/scripts/backup.cmd' },
      { cmd: 'su Administrator P@ssw0rd_Adm1n' },
      { cmd: 'type /Users/Administrator/Desktop/flag.txt' },
    ],
    expectedFlags: ['flag-win-privesc'],
  },
];

describe('Batch 3 — Operating Systems rooms (playability)', () => {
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
      const started = roomEngine.startRoom(def.id, 'batch3-tester');
      const session = started.session;
      const sid = session.getId();

      for (const { cmd, ok = true } of room.commands) {
        const result = await session.executeCommand(cmd);
        assert.ok(
          result.success === ok,
          `${room.slug}: '${cmd}' success expected ${ok} but got ${result.success} :: ${result.output}`
        );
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