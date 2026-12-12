# Batch 1 — Cyber Foundations: Delivery Report

**Status:** Complete — all 10 rooms authored, validated, and playable.
**Suite:** 157/157 engine tests pass (147 baseline + 10 new Batch-1 playability tests).
**Location:** `rooms/web/<slug>/` (SDK format), synced to the `/mnt/c` working copy.

---

## 1. Scope

Batch 1 of the approved 50-room curriculum expansion. Ten "easy" rooms that take a student
with **zero prior knowledge** to operating a Linux box, reading a network, speaking HTTP,
scripting, and understanding hashing + cryptography — all before any real exploit work.

### Rooms

| # | Slug | Concept | Machine | Objectives | Flags |
|---|------|---------|---------|-----------:|------:|
| 1 | `cyber-basics` | CIA triad, threat actors, domains | `training-station` 10.10.10.20 | 5 | 2 |
| 2 | `linux-command-line` | Filesystem, grep, find, permissions | `linux-box` 10.10.10.30 | 7 | 2 |
| 3 | `networking-fundamentals` | OSI, TCP/UDP, ports, DNS | `networking-box` 10.10.10.40 | 6 | 1 |
| 4 | `http-request-engineering` | HTTP methods/headers/status, curl | `www-shieldcorp` 10.10.10.50 (webapp `static-site`) | 5 | 1 |
| 5 | `web-servers-and-apps` | LAMP, sessions/cookies | `storefront` 10.10.10.60 (webapp `static-site`) | 5 | 1 |
| 6 | `osint-reconnaissance` | OSINT process, dorks, email grep | `osint-lab` 10.10.10.70 | 4 | 1 |
| 7 | `network-discovery` | Discovery techniques, ICMP/ARP | `netdisc-lab` 10.10.10.80 | 6 | 1 |
| 8 | `bash-scripting` | Variables, loops, conditionals, eval danger | `bash-lab` 10.10.10.90 | 5 | 1 |
| 9 | `hashing-and-password-security` | Hashing, salts, rainbow tables | `hash-lab` 10.10.10.100 | 5 | 1 |
| 10 | `crypto-fundamentals` | Symmetric/asymmetric, TLS, base64 | `crypto-lab` 10.10.10.110 | 4 | 1 |

Totals: **10 rooms, 52 objectives, 13 flags, 1000 points, ~430 min.**

Every room ships the full 8-file SDK set (`metadata.yaml`, `machine.yaml`, `objectives.yaml`,
`vulnerabilities.yaml`, `flags.yaml`, `hints.yaml`, `tools.yaml`, `lesson.md`) and passes
`RoomLoader.validate`. Lessons form a contiguous chain, each pointing to the next room, and
end with a defense/remediation framing (why the concept matters for security).

## 2. Engine work delivered alongside the batch

These were required to make the batch (and the curriculum going forward) fully playable:

- **`CommandProcessor.builtinLs` hardening** — safe defaults for missing `permissions`/`size`/
  `modifiedAt` (older/legacy room files no longer crash `ls -la`).
- **`builtinFind` rewrite** — parses the raw command string for `-name pattern` and path
  (the tokenizer previously folded `-name` into combined short flags, so `find` never filtered).
  Also strips surrounding quotes (`find /home -name "*.txt"`).
- **New builtins:** `wc`, `base64` (`-d` decode, file + inline), `md5sum`, `sha1sum`,
  `sha256sum` (real digests via `node:crypto` `createHash`).
- **CurlTool `-I`/`--head`** — HEAD method with headers-only output.
- **`room-sdk/loader.ts` `parseNestedDashSeq`** — nested inline dash sequences (`- - 1`
  database rows) now parse to real arrays. This was the root cause of the broken sqli-basics
  database and is used by any future room with YAML row data.
- **`VulnerableWebsite.ts` login rewrite** — resolves username/role by column name (real column
  names returned by `VirtualDatabase`), and surfaces the admin flag in the login-success
  response so sqli-basics flags auto-capture.
- **sqli-basics fully repaired** — `machine.yaml` filesystem converted to the proper FsNode
  shape, `webapp.yaml` gains the login-bypass flag, flag.txt matches `flags.yaml`. Playtest:
  **5/5 objectives, 200/200 points, both flags captured.**

## 3. Playability evidence

Automated playability test: `packages/simulation-engine/tests/Batch1-Foundations.test.ts`
loads each real Batch-1 room, starts it in the engine (with Nmap + Curl plugins registered),
runs the intended command chain, and asserts **every objective completes** and **every flag
is auto-captured at full score**.

```
ok 1 - cyber-basics             5/5  100 pts  flags: flag-actors, flag-onboarding
ok 2 - linux-command-line       7/7  100 pts  flags: flag-config, flag-home
ok 3 - networking-fundamentals  6/6  100 pts  flags: flag-network
ok 4 - http-request-engineering 5/5  100 pts  flags: flag-hidden
ok 5 - web-servers-and-apps     5/5  100 pts  flags: flag-web
ok 6 - osint-reconnaissance     4/4  100 pts  flags: flag-osint
ok 7 - network-discovery        6/6  100 pts  flags: flag-netdisc
ok 8 - bash-scripting           5/5  100 pts  flags: flag-bash
ok 9 - hashing-and-password-security 5/5 100 pts flags: flag-hash
ok 10 - crypto-fundamentals     4/4  100 pts  flags: flag-crypto
# tests 10, # pass 10, # fail 0
```

Full suite after all changes: **157 tests / 157 pass / 0 fail**.

## 4. Issue found and fixed during playtesting

- **Misindented `machine.yaml` in `network-discovery`** — the `/etc/netdisc` file blocks used
  inconsistent indentation (sibling `- type: file` items at 16 vs 12 spaces). The minimal YAML
  parser silently swallows the misindented siblings, so 3 of 4 files were missing from the
  filesystem. Rewrote the block with uniform indentation; re-validation + re-playtest pass
  (6/6, flag captured). The parser is strict about sibling indentation — future room authors
  must keep all `- type: file` entries at the same indent.
- **Documented engine quirks for room authors** (from earlier sessions): `wc -l FILE` fails
  (parser consumes FILE as the flag value) — use plain `wc FILE`; curl requires the CurlTool
  plugin registered; `find -name` is raw-parsed.

## 5. Learning path & web-app integration

- **`LearningPathManager.registerDefaultPaths`** now also registers `cyber-foundations`:
  the 10 Batch-1 rooms in dependency order (cyber-basics → … → crypto-fundamentals),
  500 XP reward. Existing `web-security-fundamentals` path unchanged; tests unaffected.
- **`packages/web-app/src/app/rooms/page.tsx`** now lists SDK rooms: `getRooms()` reads
  `metadata.yaml` first (with a tiny inline YAML-field parser) and falls back to legacy
  `room.json`. Added a "🌱 Cyber Foundations" learning-path card above the existing one.
  Room play (`/rooms/<slug>`) already supports SDK rooms via `lib/engine.ts`
  (`loadRoomDefinition` tries `metadata.yaml` first).
- **Note:** the web-app could not be built in this environment (`next` binary and full
  `node_modules` are not present in the working copy, and `npm install` hangs on the
  `/mnt/c` volume). The page.tsx change is small and type-safe; please run
  `npm run build` on the host when convenient.

## 6. Files changed / synced to `/mnt/c`

New room directories (10): `rooms/web/{cyber-basics, linux-command-line,
networking-fundamentals, http-request-engineering, web-servers-and-apps,
osint-reconnaissance, network-discovery, bash-scripting, hashing-and-password-security,
crypto-fundamentals}/`

Changed:
- `packages/simulation-engine/src/tools/builtin/curl/CurlTool.ts` — `-I`/`--head`
- `packages/simulation-engine/src/gamification/LearningPath.ts` — `cyber-foundations` path
- `packages/web-app/src/app/rooms/page.tsx` — SDK room listing + foundations card
- `packages/simulation-engine/tests/Batch1-Foundations.test.ts` — new playability suite

Already present on `/mnt/c` from prior sessions (verified): CommandProcessor builtins/`find`/
`ls` fixes, loader `parseNestedDashSeq`, VulnerableWebsite login fix, sqli-basics room.

Cleanup: removed stray nested `rooms/web/{cyber-basics,linux-command-line}/{same-name}`
directories left on `/mnt/c` by an earlier interrupted sync.

## 7. Next steps

1. **Batch 2 (Web Exploitation core — OWASP Top 10 Tour)** rooms: SQLi, XSS, CSRF, IDOR,
   file upload, SSRF, auth bypass, etc. Reuse the pattern and playability-test template.
2. Verify `next build` for the web-app on the host.
3. Consider a `renderPlayableRoom()` helper to reduce per-room `machine.yaml` boilerplate.
