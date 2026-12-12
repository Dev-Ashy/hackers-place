# PROJECT STATUS — Cyber Arena

Progress tracker for the 50-room curriculum expansion. Updated at the end of each batch.

## Legend

- ✅ **Done** — delivered, validated, and playable end-to-end.
- 🚧 **In progress** — actively being built / not yet approved.
- ⬜ **Not started** — queued behind approval.

---

## Batch 3 — Operating Systems & Privilege Escalation (🚧 CURRENT)

**Summary:** 10 rooms, `rooms/web/<slug>/` SDK format, OS track. All rooms play 10/10 end-to-end
at full score; 40 rooms total validate clean; full engine regression green.

| Room | Machine | Objectives | Flags | Points | Status |
|------|---------|-----------:|------:|-------:|--------|
| linux-fundamentals | Linux (elevates legacy `linux-fundamentals` room.json to SDK) | 6 | 1 | 150 | ✅ |
| linux-file-permissions | Linux (permission enforcement) | 6 | 2 | 150 | ✅ |
| linux-users-and-groups | Linux (users/groups) | 6 | 2 | 150 | ✅ |
| linux-suid-privilege-escalation | Linux (setuid root binary) | 5 | 1 | 150 | ✅ |
| linux-cron-exploitation | Linux (crontab + `run-cron`) | 6 | 1 | 150 | ✅ |
| linux-privilege-escalation-lab | Linux (sudo NOPASSWD capstone) | 3 | 2 | 220 | ✅ |
| windows-fundamentals | Windows | 6 | 1 | 130 | ✅ |
| windows-permissions | Windows (`icacls`) | 5 | 1 | 140 | ✅ |
| windows-services | Windows (unquoted service path) | 5 | 1 | 150 | ✅ |
| windows-privilege-escalation | Windows (credential harvest + `su`) | 5 | 1 | 190 | ✅ |

**Status:** 🚧 not yet approved — report `BATCH3-REPORT.md` written, awaiting approval gate.

### Engine extensions (Batch 3)
- `enforcePermissions: true` machine flag → POSIX read enforcement on `cat`/`type`.
- New builtins: `su`, `sudo`, `chmod`, `chown`, `touch`, `mkdir`, `groups`, `crontab`,
  `run-cron`; Windows `dir`, `type`, `ver`, `systeminfo`, `net`, `sc`, `icacls`, `tasklist`.
- Command router falls back to executable files (setuid binaries run by students).
- `icacls /grant`, `cat` failure semantics (denied reads return non-zero).
- YAML loader now decodes double-quoted escapes (real newlines in file content).
- Generator `scripts/generate-batch3.mjs` fixed to emit correctly-nested, properly-quoted YAML.

---

## Batch 2 — Web Exploitation (OWASP Top 10) ✅

_See `BATCH2-WEB-REPORT.md`._ Ten web rooms, delivered, validated, 203-suite green.

| Room | Points | Status |
|------|-------:|--------|
| http-requests-responses | 150 | ✅ |
| cookies-and-sessions | 120 | ✅ |
| authentication-and-authorization | 150 | ✅ |
| sql-injection-basics | 140 | ✅ |
| sql-injection-advanced | 160 | ✅ |
| xss-reflected | 120 | ✅ |
| xss-stored | 120 | ✅ |
| csrf | 120 | ✅ |
| file-upload-vulnerabilities | 120 | ✅ |
| web-exploitation-lab | 240 | ✅ |

---

## Batch 1 — Cyber Foundations ✅

| Room | Points | Status |
|------|-------:|--------|
| cyber-basics | 100 | ✅ |
| linux-command-line | 100 | ✅ |
| networking-fundamentals | 100 | ✅ |
| http-request-engineering | 100 | ✅ |
| web-servers-and-apps | 100 | ✅ |
| osint-reconnaissance | 100 | ✅ |
| network-discovery | 100 | ✅ |
| bash-scripting | 100 | ✅ |
| hashing-and-password-security | 100 | ✅ |
| crypto-fundamentals | 100 | ✅ |

---

## Batch 4 (queued) ⬜
Networking / forensics track. **Do not start until Batch 3 is approved.**