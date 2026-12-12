# Cross-Site Scripting (Reflected)

## Concept: what is reflected XSS

The search page echoes your input straight into the page:

    You searched for: <strong>INPUT</strong>

If INPUT is `<script>alert(1)</script>`, the browser treats it as **code**, not text. The script runs in the context of the site.

Reflected XSS means the payload lives only in the *request* (e.g. the URL) and is reflected back. It needs a victim to click a crafted link.

## Concept: why it matters

JavaScript running on the target site can:
- Steal cookies (session hijacking).
- Read page contents, keylog, redirect.
- Perform actions as the user (combining with CSRF).

## Exercise

1. Search normally: `curl http://10.10.20.15/search?q=hello`
2. Inject a script:
   ```
   curl "http://10.10.20.15/search?q=<script>alert(1)</script>"
   ```
   The lab confirms the script executed and returns the flag.

## Remediation

- **Output-encode** all data before placing it in HTML (use context-appropriate encoding).
- Escape `< > & " '` at minimum.
- Prefer frameworks that auto-encode, and add a CSP.

## Recap

- Reflected XSS = input echoed into the page and executed.
- Never trust user input; always encode on output.
- Test every input that appears in a response body.
