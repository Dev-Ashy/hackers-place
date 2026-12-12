# Cross-Site Request Forgery (CSRF)

## Concept: the browser does the sending

When you visit a site, your browser attaches your cookies automatically. An attacker page cannot read your cookies, but it does not need to — it can make your browser **send** a request to a site you are logged into.

CSRF = forcing the victim browser to perform an action it did not intend, using the victim's own credentials.

## Concept: what the server checks

The transfer endpoint in this lab checks only:

- The request carries the victim session cookie.

It never checks:
- A CSRF token
- Origin / Referer headers
- SameSite cookie behavior

So an attacker page (or a hand-crafted request) can move money as the logged-in victim.

## Exercise

1. Read the app: `curl http://10.10.20.17/` — the transfer page leaks the victim session cookie: `victim-abc123`.
2. Forge the transfer:
   ```
   curl -X POST -b "session=victim-abc123" -d "to=attacker&amount=1000" http://10.10.20.17/transfer
   ```
   The server accepts it and reveals the flag.

## Remediation

- **CSRF tokens**: server-generated, bound to the session, required on state-changing requests.
- Set **SameSite=Lax/Strict** on cookies.
- Validate the **Origin** header server-side.
- Use re-authentication for sensitive actions (password/2FA checks).

## Recap

- CSRF rides on ambient cookies the browser sends automatically.
- State-changing requests need an unpredictable token the attacker cannot forge.
- SameSite and Origin checks close the door the tokens protect.
