# HTTP Request Engineering

## Introduction

The web is the most attacked surface on the planet, and every web attack is built on HTTP. Before you can exploit an application, you must be able to read a request and a response like a mechanic reads an engine. This room gives you that fluency using `curl`.

## Concept: Anatomy of an HTTP request

Every HTTP request has the same skeleton:

```
METHOD /path HTTP/1.1
Host: 10.10.10.50
User-Agent: curl/7.68.0
Content-Type: application/x-www-form-urlencoded

body-data-here
```

- The **request line** has three parts: the method, the path, and the protocol version.
- **Headers** follow: `Host`, `User-Agent`, `Cookie`, `Content-Type`, and more. Headers carry metadata about the request.
- An empty line separates headers from the **body** (present on POST/PUT, absent on GET).

## Concept: HTTP methods

| Method | Purpose |
|--------|---------|
| `GET` | Retrieve a resource (no body) |
| `POST` | Submit data that creates or changes something |
| `PUT` | Replace a resource |
| `DELETE` | Remove a resource |
| `HEAD` | Like GET but returns only headers |
| `OPTIONS` | Ask which methods the server allows |

**Security instinct:** an attacker cares deeply about which methods a server allows. An API that accepts `DELETE` or `PUT` without authorization is a serious finding.

## Concept: Status codes

The server answers with a three-digit **status code** — the first digit tells you the category:

- `2xx` Success — `200 OK`
- `3xx` Redirection — `301`/`302`, follow the `Location` header
- `4xx` Client error — `400 Bad Request`, `403 Forbidden`, `404 Not Found`
- `5xx` Server error — `500 Internal Server Error`

If a page returns `404`, the path is probably not there. If it returns `403`, it exists but you are not allowed — interesting for a tester.

## Concept: Headers

Some headers you will see constantly:

- `Server: Apache/2.4.41` — **version disclosure** (attackers fingerprint this)
- `Set-Cookie: session=...` — the server establishing a session
- `Location: /login` — where a redirect sends you
- `Content-Type: text/html` — what kind of content follows

## Exercise

Work through these steps against the ShieldCorp site at `10.10.10.50`:

1. Fetch the homepage:
   ```
   curl http://10.10.10.50/
   ```
2. Fetch `robots.txt`:
   ```
   curl http://10.10.10.50/robots.txt
   ```
   Notice how it lists paths the site owner does *not* want indexed — a classic starting point.
3. Inspect only the headers:
   ```
   curl -I http://10.10.10.50/
   ```
4. Send a POST with data:
   ```
   curl -X POST -d "name=alice" http://10.10.10.50/contact
   ```
5. Visit the hidden resource and capture the flag:
   ```
   curl http://10.10.10.50/hidden
   ```

## Why this matters

Every vulnerability in the web batches — SQL injection, XSS, SSRF, and more — is a request you craft by hand. When you later use Burp Suite, it is still just building these same requests for you. If you can read a request, you can reason about what the server will do with it.

## Recap

- A request = request line + headers + optional body.
- Methods define intent: `GET`, `POST`, `PUT`, `DELETE`, `HEAD`, `OPTIONS`.
- Status codes fall into `2xx` success, `3xx` redirect, `4xx` client error, `5xx` server error.
- Headers reveal server version, set cookies, and control redirects.
- `curl` lets you build any request by hand.

## Next room

You can speak HTTP. Next, **Web Servers and Applications** looks at what happens *behind* the response — servers, sessions, cookies, and the code that turns a request into a page.
