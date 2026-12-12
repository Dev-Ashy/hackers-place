# Browser Simulator

`@cyber-arena/browser-simulator` provides an in-process HTTP browser so students can interact with simulated web apps (the target's `VirtualWebApp`) the way they would in a real browser — with cookies, history, storage, redirects, and downloads — all without leaving the engine.

## Why a Simulator?

Cyber Arena rooms expose web apps (login forms, dashboards) served by the target machine. Instead of building a real network stack, the browser simulator is a stateful HTTP client that talks directly to the engine's virtual web server. It preserves the *feel* of web exploitation (cookies, sessions, pages) deterministically and safely.

## Core Exports

| Export | Purpose |
|--------|---------|
| `Browser` | High-level browser: `navigate(url)`, forms, cookies, history |
| `HttpClient` | Low-level HTTP client with request/response objects |
| `CookieJar` | Cookie storage across requests |
| `History` | Navigation history (back/forward semantics) |
| `SessionStorage`, `LocalStorage` | Web storage API emulation |
| `DownloadSimulator` | Record downloads |
| `NetworkLog` | Log network requests for recon/detection |
| `renderHtmlToText`, `extractLinks`, `extractForms`, `extractTitle` | HTML parsing helpers |

```ts
import { Browser } from '@cyber-arena/browser-simulator';

const browser = new Browser();
const res = await browser.navigate('http://10.10.20.15/');
console.log(res.title);            // extracted from HTML
const links = extractLinks(res.body);
```

## Usage Patterns

### Recon

```ts
import { Browser, extractLinks } from '@cyber-arena/browser-simulator';

const browser = new Browser();
const home = await browser.navigate('http://10.10.20.15/');
const login = extractLinks(home.body).find((l) => l.includes('/login'));
```

### Form submission (login bypass)

```ts
const loginPage = await browser.navigate('http://10.10.20.15/login');
const form = extractForms(loginPage.body)[0]; // POST /login { username, password }
const result = await browser.submit(form, { username: "' OR 1=1 --", password: 'x' });
// result.body contains the dashboard + flag for a successful SQLi bypass
```

### Session continuity

`Browser` keeps a `CookieJar` and `History`, so a successful login cookie persists for subsequent `navigate` calls — mirrors real browser behavior.

## Integration with the Engine

The browser talks to the machine's `VirtualWebApp`, which:

- serves `static` pages from `webApp.pages[]`
- executes `sqli-login` pages against the machine's `VirtualDatabase`
- honors the simulated HTTP surface (`VirtualNetwork` port 80)

Typical wiring: `Browser` configured with the target hostname/port from the room, pointed at the session's web app.

## Testing

The package ships its own tests:

```bash
cd packages/browser-simulator
npm test      # node --test tests/*.test.mjs
```

Coverage includes cookie jar behavior, redirects, storage, history, and HTML rendering — see `tests/browser-simulator.test.mjs`.

## Notes & Limits

- Content is **simulated HTML** — no real network I/O, no TLS, no JavaScript execution. Pages are served from room definitions.
- The simulator is deterministic, so exploit flows (SQLi login, auth bypass) are reproducible and testable.
- Downloads are recorded as metadata (`DownloadRecord`), not real files.
