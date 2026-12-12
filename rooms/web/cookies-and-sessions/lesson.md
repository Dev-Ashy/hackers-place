# Cookies and Sessions

## Concept: why sessions exist

HTTP is **stateless** — each request is independent. To remember you, the server:
1. Creates a **session** (server-side memory) with your data.
2. Hands you a **cookie** (a tiny client-side token) that references it.

Your browser stores the cookie and automatically sends it back on every request. The server looks up the session id and knows who you are.

## Concept: Set-Cookie and Cookie headers

The server sets a cookie with a **Set-Cookie** response header:

    HTTP/1.1 200 OK
    Set-Cookie: session=sess_admin; HttpOnly; Path=/

Your client then sends it back:

    Cookie: session=sess_admin

With curl you control this directly:
- Save cookies: `curl -c jar.txt ...`
- Send cookies: `curl -b "session=sess_admin" ...`

## Concept: session fixation

Session ids must be **unpredictable** and **server-generated**. This lab is broken on purpose:

- The id is derived from the username: `sess_<user>`.
- The server **reuses any cookie value you send**.

That is **session fixation**: an attacker can plant a known session id and wait for the victim to log in with it, then reuse the same id to become them.

## Exercise

1. Log in as admin:
   ```
   curl -X POST -d "username=admin&password=s3cur3_4dm1n_pw" http://10.10.20.11/login
   ```
   Notice the session id is predictable: `sess_admin`.
2. Replay it:
   ```
   curl -b "session=sess_admin" http://10.10.20.11/profile
   ```
3. Now visit the admin area with the same cookie:
   ```
   curl -b "session=sess_admin" http://10.10.20.11/admin
   ```

## Remediation

- Generate session ids with a strong CSPRNG (32+ random bytes).
- Never accept a session id supplied by the client.
- Regenerate the session id after login (prevent fixation).
- Set HttpOnly, Secure, and SameSite on cookies.

## Recap

- Cookies persist state; sessions hold data server-side.
- A predictable or client-controlled session id means authentication can be hijacked.
- Always verify server-side that sessions are regenerated after privilege changes.
