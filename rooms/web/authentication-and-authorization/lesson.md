# Authentication & Authorization

## Concept: two different questions

- **Authentication** = who are you? (login, credentials, session)
- **Authorization** = what may you do? (roles, permissions, object ownership)

Apps frequently authenticate users correctly but get authorization wrong. That is a broken-access-control vulnerability — the #1 item on the OWASP Top 10.

## Concept: IDOR

**IDOR** (Insecure Direct Object Reference) is when an endpoint trusts an identifier a user controls:

    GET /profile?id=1

If the server never checks "does this user own profile 1?", you can read anyone's data just by changing the number.

## Concept: privilege escalation

- **Horizontal**: you access another user with the same role.
- **Vertical**: you access a resource for a higher role (e.g. user -> admin).

## Exercise

1. Log in as admin:
   ```
   curl -X POST -d "username=admin&password=s3cur3_4dm1n_pw" http://10.10.20.12/login
   ```
   Your session id is `sess_admin`.
2. Browse profiles without logging in — is there an access check?
   ```
   curl http://10.10.20.12/profile?id=1
   ```
   Profile 1 belongs to the System Administrator and contains a flag.
3. Reach the admin console:
   ```
   curl -b "session=sess_admin" http://10.10.20.12/admin
   ```

## Remediation

- Enforce authorization on every request — never trust client input for object ids.
- Use a single authorization layer (not scattered `if role == admin` checks).
- Apply the principle of least privilege and test with an IDOR audit.

## Recap

- Authentication != authorization.
- IDOR: tamper with object identifiers.
- Always authorize at the object and function level, server-side.
