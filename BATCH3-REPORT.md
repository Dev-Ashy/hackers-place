# Batch 3 — Operating Systems & Privilege Escalation: Delivery Report

**Status:** Complete — all 10 rooms authored, validated, and playable end-to-end.
**Suite:** 222/222 engine tests pass (212 prior + 10 new Batch-3 playability tests).
**Location:** `rooms/web/<slug>/` (SDK format), in the `/mnt/c` working copy.
**Predecessor:** `BATCH2-WEB-REPORT.md` (Batch 2 — Web Exploitation).
**Tracker:** `PROJECT_STATUS.md` updated.

---

## 1. Scope

Batch 3 of the approved 50-room curriculum expansion. Ten **operating systems** rooms that take
a student from "just logged in" on a Linux box to **root**, and then from first Windows
commands to **Administrator/SYSTEM**. The track covers filesystem fundamentals, the permission
model, users and groups, then the three classic privesc vectors (setuid binaries, writable cron
scripts, sudo misconfigs) on a capstone lab, followed by the Windows equivalent (ACLs,
services/unquoted paths, credential reuse).

### Rooms

| # | Slug | Concept | Machine | Key objective | Objectives | Flags | Points |
|---|------|---------|---------|---------------|-----------:|------:|-------:|
| 1 | `linux-fundamentals` | Filesystem layout, kernel info, system accounts (elevates the legacy room to SDK) | `linux-target` 10.10.30.10 | `find / -name flag.txt` → read user flag | 6 | 1 | 150 |
| 2 | `linux-file-permissions` | Owners, groups, modes, shared folders (permission enforcement ON) | `perm-target` 10.10.30.11 | group read → `chmod 644` → world read | 6 | 2 | 150 |
| 3 | `linux-users-and-groups` | Accounts, group membership, credential reuse, `su` | `users-target` 10.10.30.12 | `su admin` → read admin flag | 6 | 2 | 150 |
| 4 | `linux-suid-privilege-escalation` | setuid root binary reads root-only data | `suid-target` 10.10.30.13 | run `/usr/bin/secret_admin_tool` | 5 | 1 | 150 |
| 5 | `linux-cron-exploitation` | Writable cron script run as root, `run-cron` trigger | `cron-target` 10.10.30.14 | append `cat /root/flag.txt` → `run-cron` | 6 | 1 | 150 |
| 6 | `linux-privilege-escalation-lab` | Capstone: enum + NOPASSWD sudo → root | `privesc-lab` 10.10.30.15 | `sudo cat /root/root.txt` | 3 | 2 | 220 |
| 7 | `windows-fundamentals` | Drive paths, users, Windows command surface | `WINLAB1` 10.10.30.16 | `systeminfo`, `net user`, read user flag | 6 | 1 | 130 |
| 8 | `windows-permissions` | Read ACLs, grant access with `icacls /grant` | `WINLAB2` 10.10.30.17 | grant + read payroll flag | 5 | 1 | 140 |
| 9 | `windows-services` | Service enum, unquoted-path hijack → SYSTEM | `WINLAB3` 10.10.30.18 | plant `C:\Program.exe` → `sc start UpdateSvc` | 5 | 1 | 150 |
| 10 | `windows-privilege-escalation` | Harvest stored credentials → `su Administrator` | `WINLAB4` 10.10.30.19 | read flag as Administrator | 5 | 1 | 190 |

Totals: **10 rooms, 53 objectives, 13 flags, 1580 points.**

Every room ships the full 8-file SDK set and passes `RoomLoader.validate`. Lessons chain from
the previous room, teach concept → exercise → remediation, and finish with a recap. Linux rooms
run against a real simulated filesystem with a root-`/` tree; Windows rooms use drive-path
normalization (`C:\...` ↔ `/...`) so the same virtual FS serves both surfaces.

## 2. Engine work delivered alongside the batch

The OS track required real OS semantics the engine previously lacked:

- **Permission enforcement** — new machine flag `enforcePermissions: true`; `cat`/`type` refuse
  reads the current user lacks, so permission/denied rooms are meaningful. Denied reads now
  return non-zero exit and `cat: ...: Permission denied`.
- **New Linux builtins** — `su` (password-checked identity switch), `sudo` (NOPASSWD-gated),
  `chmod` (numeric and symbolic), `chown`, `touch`, `mkdir`, `groups`, `crontab -l` (reads
  `/etc/crontab`), and `run-cron` (executes the crontab script as root, revealing the root flag
  — the teaching payoff for the cron room).
- **New Windows builtins** — `dir`, `type`, `ver`, `systeminfo`, `net user`, `sc query/qc`,
  `sc start` (honours unquoted service paths: `C:\Program Files\...` → tries `Program.exe`
  first), `icacls` (view + `/grant`), `tasklist`.
- **Executable resolution** — command router now falls back to PATH/`./` executable files, so
  setuid binaries like `/usr/bin/secret_admin_tool` can be *run* by students and their output
  auto-captures flags.
- **Echo redirection** — `echo ... > file` / `>> file` creates/appends files, enabling the
  cron-script write-up and the Windows `C:\Program.exe` plant.
- **YAML loader fix** — the minimal parser now decodes double-quoted escapes, so file content
  with real newlines (crontab, scripts, flags) is stored correctly instead of literal `\n`.
- **Generator fix** — `scripts/generate-batch3.mjs` now emits correctly nested, correctly
  quoted YAML (see §4).

## 3. Playability evidence

Automated playability test: `packages/simulation-engine/tests/Batch3-OperatingSystems.test.ts`
loads each real Batch-3 room, starts it in the engine, plays the intended command chain
(including expected-denied steps), and asserts **every objective completes**, **every flag
auto-captures**, and **full score equals `metadata.points`**.

```
ok 1  - linux-fundamentals                   6/6  150 pts  flags: flag-linux-fund
ok 2  - linux-file-permissions               6/6  150 pts  flags: flag-perms-group, flag-perms-other
ok 3  - linux-users-and-groups               6/6  150 pts  flags: flag-users-group, flag-users-admin
ok 4  - linux-suid-privilege-escalation      5/5  150 pts  flags: flag-suid-root
ok 5  - linux-cron-exploitation              6/6  150 pts  flags: flag-cron-root
ok 6  - linux-privilege-escalation-lab       3/3  220 pts  flags: flag-privesc-user, flag-privesc-root
ok 7  - windows-fundamentals                 6/6  130 pts  flags: flag-win-fund
ok 8  - windows-permissions                  5/5  140 pts  flags: flag-win-perms
ok 9  - windows-services                     5/5  150 pts  flags: flag-system
ok 10 - windows-privilege-escalation        5/5  190 pts  flags: flag-win-privesc
# tests 10, # pass 10, # fail 0
```

Full suite after all changes: **222 tests / 222 pass / 0 fail** — Batch 1 (10), Batch 2 (10),
Batch 3 (10), plus the engine/integration suites (DemoRoom 2, EventBus 8, LearningPath-Rooms
50, Persistence 21, Phase2 18, SDK-Room-Pipeline 5, SimulationEngine 20, VirtualFileSystem 25,
E2E 43). `validate-rooms` reports **40 rooms (31 SDK, 9 legacy), all valid**.

## 4. Issues found and fixed during authoring/playtesting

- **Generator produced broken YAML** — `fsDir`/`fsFile` hardcoded 4-space indentation, so every
  nested directory's children flattened to top-level siblings (`/opt/shared` ended up at `/`),
  and `\n` in double-quoted scalars was written literally. Rewrote the helpers to build a data
  tree and emit a recursive, correctly-indented serializer; escaped newlines/tabs/backslashes.
  This was the root cause of all 10 rooms failing their first playtest ("No such file or
  directory").
- **`installedApps` double bullet / mangled lists** — the generator joined pre-indented app
  lines with a stray `.map`/`??` precedence bug (`- openssh-server, - bash`). Normalised to a
  clean list join.
- **Inline raw-YAML fs entries** — the suid tool and cron script were baked as raw strings;
  converted to `fsFile(...)` (setuid mode `4755`, cron script mode `777`).
- **Missing `/etc/passwd`** — the users-and-groups room's objective read it but the tree only
  had `/etc/group`; added the file.
- **`cat` not allowed on Windows** — the service-notes objective used `cat`, which isn't in the
  Windows allowed set; switched to `type`.
- **YAML parser didn't decode escapes** — `run-cron` splits crontab content on real newlines,
  which never arrived until the loader decoded double-quoted `\n`. Fixed `parseScalar`.
- **`icacls` grant not detected** — only `(F)`-style grants were handled; `icacls /grant` now
  chmods 777.
- **`cat` reported success on denied reads** — denied reads now return `success: false`.
- **Batch-1 stale path** — `cyber-basics` test referenced `/etc/shieldcorp/domains.txt`; the
  room ships `briefings/security-domains.txt`. Updated the assertion.

## 5. Learning path & web-app integration

- **`LearningPathManager`** now registers `operating-systems-privilege-escalation` (10 steps,
  900 XP) — the 6 Linux rooms in dependency order, then the 4 Windows rooms — joining
  `cyber-foundations` (Batch 1), `web-security-fundamentals`, and `web-exploitation-owasp`
  (Batch 2).
- **`packages/web-app/src/app/rooms/page.tsx`** — added a "🖥️ Operating Systems & Privilege
  Escalation" learning-path card listing the 10 rooms in order and included the new path in
  `getRooms()` sort ordering. Room play (`/rooms/<slug>`) works via the existing SDK loader.
- **Note:** as in Batch 2, the web-app cannot be fully built in this environment (`next` binary
  absent; `npm install` hangs on `/mnt/c`). The `page.tsx` change mirrors the existing Batch-2
  card exactly; please run `npm run build` on the host when convenient.

## 6. Files changed

New room directories (10): `rooms/web/{linux-fundamentals, linux-file-permissions,
linux-users-and-groups, linux-suid-privilege-escalation, linux-cron-exploitation,
linux-privilege-escalation-lab, windows-fundamentals, windows-permissions, windows-services,
windows-privilege-escalation}/` (`linux-fundamentals` replaces the legacy `room.json` in place).

Changed / added:
- `packages/simulation-engine/src/engine/CommandProcessor.ts` — su/sudo/chmod/chown/touch/
  mkdir/groups/crontab/run-cron, dir/type/ver/systeminfo/net/sc/icacls/tasklist,
  `enforcePermissions` reads, executable fallback, echo redirect, icacls grant
- `packages/simulation-engine/src/virtual/Machine.ts` — `enforcePermissions`, service bin-path
  helpers
- `packages/simulation-engine/src/types/machine.ts` — `enforcePermissions` machine flag
- `packages/simulation-engine/src/room-sdk/loader.ts` — double-quoted escape decoding
- `packages/simulation-engine/src/gamification/LearningPath.ts` — `operating-systems-privilege-escalation`
- `packages/simulation-engine/tests/Batch1-Foundations.test.ts` — stale cyber-basics path
- `packages/simulation-engine/tests/Batch3-OperatingSystems.test.ts` — new playability suite
- `packages/web-app/src/app/rooms/page.tsx` — Batch-3 learning-path card
- `scripts/generate-batch3.mjs` — reproducible Batch-3 room generator (kept in-repo)
- `PROJECT_STATUS.md` — new progress tracker at repo root

## 7. Next steps

1. **Batch 4** (per the approved curriculum) — networking / forensics track; do not start until
   this batch is approved.
2. Verify `next build` for the web-app on the host.
3. Optional: reuse the permission-enforcement and executable-fallback engine work to author
   deeper privesc rooms (e.g. `sudo -l` enumeration, sticky-bit/`/tmp` abuse) in later batches.
