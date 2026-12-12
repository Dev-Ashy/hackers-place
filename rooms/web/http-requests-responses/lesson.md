# HTTP Requests & Responses

## Concept: the request

A request is a block of text a client sends to a server:

    GET /dashboard?page=2 HTTP/1.1
    Host: example.com
    User-Agent: curl/8.0
    Cookie: session=abc

- **Request line**: METHOD + path + query string + HTTP version.
- **Headers**: key-value metadata. Host, User-Agent, Cookie are common.
- **Body** (optional): data sent with POST/PUT.

## Concept: the response

The server answers with a status line, headers, and a body:

    HTTP/1.1 200 OK
    Content-Type: text/html

    <h1>Welcome</h1>

**Status codes** you must recognize:
- 2xx success: 200 OK, 201 Created, 204 No Content
- 3xx redirection: 301 Moved Permanently, 302 Found
- 4xx client error: 400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found
- 5xx server error: 500 Internal Server Error

## Exercise

1. Fetch the homepage: `curl http://10.10.20.10/`
2. See the headers: `curl -i http://10.10.20.10/`
3. Break something: `curl http://10.10.20.10/crash` — the 500 page leaks a flag.
4. Change the method: `curl -X POST -d "note=hi" http://10.10.20.10/notes`
5. Use a custom header: `curl -H "X-Debug: on" http://10.10.20.10/debug`

## Remediation

- Error pages must never expose stack traces or configuration.
- Debug features should be disabled in production, not hidden behind a client-supplied header.
- Validate every HTTP method your endpoints accept.

## Recap

- Methods: GET, POST, PUT, DELETE, OPTIONS.
- Status codes tell you what happened.
- Headers carry metadata — and servers trusting them blindly is a vulnerability.
