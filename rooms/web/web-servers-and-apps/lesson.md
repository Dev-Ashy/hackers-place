# Web Servers and Applications

## Introduction

In the previous room you learned to read HTTP. Now you will learn what happens *behind* the response: the server, the application, and the database that produce every page. Understanding this architecture is what separates someone who can fire off `curl` from someone who can reason about where a vulnerability lives.

## Concept: What happens when you load a page?

A browser request does not just hit "a website". It flows through a stack:

1. The **web server** (Apache or nginx) receives the request on port 80/443.
2. It hands the request to the **application** (PHP, Python, Node.js).
3. The application often queries a **database** (MySQL, PostgreSQL).
4. The application builds an HTML **response**, and the server returns it.

The web server is only the front door. The real logic — and the real vulnerabilities — live in the application and the database.

## Concept: The LAMP stack

The most common classic web stack is called **LAMP**:

```
L  Linux       — the operating system
A  Apache      — the web server
M  MySQL       — the database
P  PHP         — the application language
```

Modern stacks swap pieces (nginx, PostgreSQL, Node), but the idea is the same. Each component is a potential attack surface: the server can be misconfigured, the application can mishandle input, and the database can hold the data attackers want.

## Concept: Sessions and cookies

HTTP is **stateless** — every request is a stranger. To remember you, servers use **sessions**:

1. You log in and the server creates a session record.
2. The server sends you a **session ID** in a cookie (`Set-Cookie: session=abc123`).
3. Your browser sends that cookie back on every request.
4. The server looks up the session and knows who you are.

Cookie attributes matter enormously:

| Attribute | What it does | Why it matters |
|-----------|--------------|----------------|
| `HttpOnly` | Blocks JavaScript from reading the cookie | Blocks XSS-based cookie theft |
| `Secure` | Cookie only sent over HTTPS | Blocks sniffing on plain HTTP |
| `SameSite` | Limits cross-site sends | Defeats most CSRF attacks |

**The session ID is the key to your account.** If an attacker steals it, they become you — this is called session hijacking, and you will exploit it in the XSS room.

## Exercise

Work through these steps against the storefront at `10.10.10.60`:

1. Fetch the homepage:
   ```
   curl http://10.10.10.60/
   ```
2. Inspect the response headers:
   ```
   curl -I http://10.10.10.60/
   ```
   Note the `Server` header — it advertises the server version.
3. Read the server architecture briefing:
   ```
   cat /etc/webapps/docs/servers.txt
   ```
4. Read the sessions and cookies briefing:
   ```
   cat /etc/webapps/docs/sessions-cookies.txt
   ```
5. Capture the flag:
   ```
   cat /etc/webapps/docs/flag.txt
   ```

## Why this matters

Every web vulnerability maps to a piece of this stack:

- The **server** gets misconfigured (default pages, verbose errors).
- The **application** mishandles input (SQL injection, XSS).
- The **database** holds what attackers want (the flag).
- The **session** is what attackers try to steal.

When a bug report says "the admin panel has no rate limiting", you now know exactly which layer that is: the application.

## Recap

- A page is produced by a stack: web server, application, database.
- LAMP = Linux, Apache, MySQL, PHP.
- Sessions + cookies make stateless HTTP remember you; the session ID is the crown jewel.
- Cookie flags `HttpOnly`, `Secure`, `SameSite` are your first line of defense.

## Next room

The web is a target, but the attacker starts long before touching it. In **OSINT and Reconnaissance** you will learn how attackers gather information about a target passively — and how defenders do the same to assess their own exposure.
