# Cross-Site Scripting (Stored)

## Concept: stored vs reflected

**Reflected** XSS lives only in a URL. **Stored** XSS is **persistent**: the payload is written to a database (a comment, a profile field, a forum post) and rendered later for anyone who views it — including admins.

That makes stored XSS far more dangerous. A single planted payload can hit every visitor.

## Concept: the attack flow

1. Attacker posts a comment containing `<script>...`.
2. The server saves it **unsanitized**.
3. When an admin loads the review page, the payload executes in the admin browser.
4. The script steals the admin session (or triggers admin-only actions).

## Exercise

1. Post a normal comment:
   ```
   curl -X POST -d "author=tester&message=hello" http://10.10.20.16/guestbook
   ```
2. Plant the payload:
   ```
   curl -X POST -d "author=attacker&message=<script>alert('xss')</script>" http://10.10.20.16/guestbook
   ```
3. Trigger the admin page:
   ```
   curl http://10.10.20.16/admin
   ```
   Your payload fired in the admin review and the flag appears.

## Remediation

- **Sanitize input** on the server: allowlist tags/attributes.
- **Encode output** everywhere user content is rendered.
- CSP + cookie HttpOnly/Secure limit the damage of any XSS.

## Recap

- Stored XSS persists and spreads to every viewer.
- Combine server-side sanitization with output encoding and CSP.
- Never render user content unescaped, even "trusted" roles.
