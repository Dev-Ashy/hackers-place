# Threat Hunting

Hunting means **hypothesis-driven** search, not waiting for an alert.

- Form a hypothesis (e.g. "a backdoor persists as a systemd service").
- Validate with artifacts: `cat` suspicious files, `ls` unusual binaries, `ps` hidden processes.
- **Persistence** lives in `/etc/`, `systemd`, cron, and startup bins.

The report triages severity, containment, and eradication steps.
