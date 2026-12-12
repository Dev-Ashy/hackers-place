# Linux Fundamentals

## Concept: one big tree

Linux organises everything under a single root directory \`/\`:

- \`/bin\`, \`/usr/bin\`, \`/sbin\` — programs and utilities
- \`/etc\` — system configuration files
- \`/home\` — user home directories
- \`/var\` — logs and variable data
- \`/root\` — the root user's home
- \`/tmp\` — temporary files
- \`/dev\` — devices, \`/proc\` — live kernel state

Everything, even USB drives, hangs off this one tree.

## Concept: who am I and what am I running

- \`whoami\` — your username.
- \`id\` — your uid/gid and group memberships.
- \`uname -a\` — kernel name, hostname, release, architecture.
- \`cat /etc/os-release\` — which Linux distribution and version.

## Concept: accounts and /etc/passwd

Every account on the box has a line in \`/etc/passwd\`:

    username:x:uid:gid:comment:home:shell

- \`root\` is uid 0 — the all-powerful account.
- Regular users start at uid 1000.
- System services (daemons) often run as their own low-privilege users.

## Exercise

1. \`whoami\` — who are you?
2. \`uname -a\` — what kernel are you on?
3. \`cat /etc/os-release\` — which distro?
4. \`cat /etc/passwd\` — which accounts exist?
5. \`find / -name flag.txt\` — locate and read the flag.

## Defensive guidance

- Run services as dedicated, low-privilege users, never root.
- Audit accounts: disable unused users, use strong passwords or keys.
- Keep \`/etc\` and log files readable only by who needs them.

## Summary

Linux is a tree of files; you are an account with an identity and groups; the kernel is what you are really running on. Master this before moving on.

## Next room

Linux File Permissions — who may read, write, and execute what.
