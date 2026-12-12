# Log Analysis

Logs are the first stop for any incident. Understand where logs live (`/var/log`), what each
file records, and how to extract a timeline with grep.

## Morning triage

- `/var/log/auth.log` — authentication events (SSH logins, failures)
- `/var/log/access.log` — web requests

Repeated `Failed password` lines from one IP are the classic brute-force signature.
