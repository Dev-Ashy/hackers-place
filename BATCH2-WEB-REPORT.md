# Batch 2 — Web Exploitation (OWASP Top 10): Delivery Report

**Status:** Complete — all 10 rooms authored, validated, and playable end-to-end.
**Suite:** 203/203 engine tests pass (193 baseline + 10 new Batch-2 playability tests).
**Location:** `rooms/web/<slug>/` (SDK format), synced to the `/mnt/c` working copy.
**Predecessor:** `BATCH1-FOUNDATIONS-REPORT.md` (Batch 1 — Cyber Foundations).

---

## 1. Scope

Batch 2 of the approved 50-room curriculum expansion. Ten **web exploitation** rooms that take
a student from raw HTTP through the OWASP Top 10 core — broken access control, injection, XSS,
CSRF, insecure uploads — and finish with a chained multi-stage web lab. Every room is a live,
attackable web application driven through the SDK `webapp.yaml` template system, not a static
slideshow.

### Rooms

| # | Slug | Concept | Machine | Template | Objectives | Flags | Points |
|---|------|---------|---------|----------|-----------:|------:|-------:|
| 1 | `http-requests-responses` | Methods, status codes, headers, redirects, error-page leaks | `http-explorer` 10.10.20.10 | `vuln-http-explorer` | 5 | 2 | 150 |
| 2 | `cookies-and-sessions` | Set-Cookie, cookie replay, predictable session ids / fixation | `session-lab` 10.10.20.11 | `vuln-session` | 3 | 1 | 120 |
| 3 | `authentication-and-authorization` | Default creds, IDOR, vertical privilege escalation | `authz-lab` 10.10.20.12 | `vuln-authz` | 3 | 2 | 150 |
| 4 | `sql-injection-basics` | Login bypass with `' OR 1=1 --` | `sqli-lab` 10.10.20.13 | `vuln-sqli` | 3 | 1 | 140 |
| 5 | `sql-injection-advanced` | ORDER BY column count + UNION extraction | `sqli-union` 10.10.20.14 | `vuln-sqli-union` | 3 | 1 | 160 |
| 6 | `xss-reflected` | Script payload in a reflected search field | `xss-reflect` 10.10.20.15 | `vuln-xss-reflected` | 2 | 1 | 120 |
| 7 | `xss-stored` | Persistent payload executed by the admin review page | `xss-stored` 10.10.20.16 | `vuln-xss-stored` | 2 | 1 | 120 |
| 8 | `csrf` | Forged transfer using the victim's session cookie | `csrf-lab` 10.10.20.17 | `vuln-csrf` | 2 | 1 | 120 |
| 9 | `file-upload-vulnerabilities` | Unrestricted upload → webshell → RCE | `upload-lab` 10.10.20.18 | `vuln-file-upload` | 2 | 1 | 120 |
| 10 | `web-exploitation-lab` | Capstone chain: SQLi → admin → upload → RCE | `final-lab` 10.10.20.19 | `vuln-final-lab` | 3 | 2 | 240 |

Totals: **10 rooms, 28 objectives, 13 flags, 1440 points.**

Every room ships the full 8-file SDK set plus `webapp.yaml` and passes `RoomLoader.validate`.
Machines carry real `databases` blocks (users/products/page_flags) so SQLi and session/role
behaviour works against the actual `VirtualDatabase`. Lessons chain from the previous room,
teach concept → exercise → remediation, and finish with a recap.

## 2. Engine work delivered alongside the batch

These changes make the web rooms (and future web batches) fully playable:

- **`webapp-templates.ts`** — five new templates wired into the registry:
  `vuln-http-explorer` (status codes, redirects, 401/403/404/500 leak, methods, headers,
  header-gated debug endpoint), `vuln-session` (cookie replay + session fixation),
  `vuln-authz` (IDOR + role-gated admin console), `vuln-sqli-union` (UNION extraction from a
  second table), `vuln-final-lab` (SQLi login → admin upload → webshell RCE). Also fixed a
  syntax error (stray closing paren in a `wrapPage(...)` call) that broke esbuild transform.
- **`VirtualDatabase.ts`** — `getTable()`, UNION extraction from another table
  (`UNION SELECT colA,colB FROM other_table`), and `ORDER BY n` column-count errors
  (`Unknown column '<n>' in 'order clause'`) so the UNION room teaches column enumeration.
- **`VulnerableWebsite.ts`** — `/flag` literal-string bug fixed; the endpoint now returns the
  real flag so sqli-basics flags auto-capture.
- **`CurlTool.ts`** — `-o/--output` (writes response body), `-c/--cookie-jar` (saved-cookie
  note), `-L/--location` redirect following, `Set-Cookie` lines in `-i` output, status-text
  map, and header/cookie/query parsing used by every room's attack chain.
- **`LearningPath.ts`** — registers `web-exploitation-owasp`: the 10 Batch-2 rooms in
  dependency order, 800 XP reward.
- **`LearningPath-Rooms.test.ts`** — `getAllRoomDefs` now uses the SDK loader
  (`isSdkRoom`/`loadRoom`/`toRoomDefinition`) with a legacy `room.json` fallback, so
  path-validation covers SDK rooms (previously it silently skipped them via ENOENT).

## 3. Playability evidence

Automated playability test: `packages/simulation-engine/tests/Batch2-WebSecurity.test.ts`
loads each real Batch-2 room, starts it in the engine (with Nmap + Curl plugins registered),
plays the intended attack chain with `curl`/`nmap`, and asserts **every objective completes**,
**every flag auto-captures**, and **full score equals `metadata.points`**.

```
ok 1 - http-requests-responses              5/5  150 pts  flags: flag-http, flag-http-debug
ok 2 - cookies-and-sessions                 3/3  120 pts  flags: flag-session
ok 3 - authentication-and-authorization     3/3  150 pts  flags: flag-idor, flag-admin
ok 4 - sql-injection-basics                 3/3  140 pts  flags: flag-sqli
ok 5 - sql-injection-advanced               3/3  160 pts  flags: flag-union
ok 6 - xss-reflected                        2/2  120 pts  flags: flag-xss-refl
ok 7 - xss-stored                           2/2  120 pts  flags: flag-xss-stored
ok 8 - csrf                                 2/2  120 pts  flags: flag-csrf
ok 9 - file-upload-vulnerabilities          2/2  120 pts  flags: flag-upload
ok 10 - web-exploitation-lab                3/3  240 pts  flags: flag-final-admin, flag-final-rce
# tests 10, # pass 10, # fail 0
```

Full suite after all changes: **203 tests / 203 pass / 0 fail** (both in the `/tmp` working
copy and after sync to `/mnt/c`). `validate-rooms` reports **31 rooms, all valid**.

## 4. Issues found and fixed during authoring/playtesting

- **`webapp-templates.ts:1169` esbuild transform error** — a `wrapPage(...)` call in
  `sessionLab` had a duplicated closing paren (`appName));` with no matching open). Same bug in
  the `authzLab` and `finalLab` login forms. Fixed all three; engine tests were blocked until
  then.
- **Regex-unsafe `command-executed` targets** — targets containing `?` (e.g.
  `curl .../products?id=1`) are compiled with `new RegExp(target)`, so `?` became a quantifier
  and never matched. Rewrote those objectives to regex-safe substrings (e.g.
  `10.10.20.14/products`, `ORDER BY 1`, `10.10.20.15/search`).
- **Objective sums vs `metadata.points` mismatch** — the playability test asserts
  `totalScore == metadata.points`; aligned each room's points to the sum of its objectives.
- **Engine quirks confirmed for room authors** (documented): `command-executed` completion
  matches the *command text* passed to `checkTaskCompletion`; flags auto-capture when their
  value appears in command *output*; the `vuln-sqli` template still uses
  `createVulnWebsite(db, flag)` (fresh `VirtualDatabase`).

## 5. Learning path & web-app integration

- **`LearningPathManager`** now registers `web-exploitation-owasp` (10 steps, 800 XP), building
  on the existing `cyber-foundations` (Batch 1) and `web-security-fundamentals` paths.
- **`packages/web-app/src/app/rooms/page.tsx`** — added a "🌐 Web Exploitation (OWASP Top 10)"
  learning-path card listing the 10 Batch-2 rooms in order, and included the new path in
  `getRooms()` sort ordering. Room play (`/rooms/<slug>`) works via the existing SDK loader.
- **Note:** the web-app could not be fully built in this environment (`next` binary / full
  `node_modules` are absent from the working copy and `npm install` hangs on `/mnt/c`). The
  page.tsx change is small and type-safe (verified via esbuild transform); please run
  `npm run build` on the host when convenient.

## 6. Files changed / synced to `/mnt/c`

New room directories (10): `rooms/web/{http-requests-responses, cookies-and-sessions,
authentication-and-authorization, sql-injection-basics, sql-injection-advanced,
xss-reflected, xss-stored, csrf, file-upload-vulnerabilities, web-exploitation-lab}/`

Changed / added:
- `packages/simulation-engine/src/virtual/webapp-templates.ts` — 5 new templates + fixes
- `packages/simulation-engine/src/virtual/VirtualDatabase.ts` — UNION + ORDER BY support
- `packages/simulation-engine/src/virtual/VulnerableWebsite.ts` — `/flag` literal bug fix
- `packages/simulation-engine/src/tools/builtin/curl/CurlTool.ts` — `-o`/`-c`/`-L`/Set-Cookie/status-text
- `packages/simulation-engine/src/gamification/LearningPath.ts` — `web-exploitation-owasp`
- `packages/simulation-engine/tests/LearningPath-Rooms.test.ts` — SDK-aware `getAllRoomDefs`
- `packages/simulation-engine/tests/Batch2-WebSecurity.test.ts` — new playability suite
- `packages/web-app/src/app/rooms/page.tsx` — Batch-2 learning-path card
- `scripts/generate-batch2.mjs` — reproducible Batch-2 room generator (kept in-repo)

## 7. Next steps

1. **Batch 3** (per the approved curriculum) — reuse the 5+5 web template pattern and the
   playability-test template; wire new rooms into the next learning path.
2. Verify `next build` for the web-app on the host.
3. Optional: a `renderPlayableRoom()` helper to further reduce per-room `machine.yaml`
   boilerplate for future web batches.
