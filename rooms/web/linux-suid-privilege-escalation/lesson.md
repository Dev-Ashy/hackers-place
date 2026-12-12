# SUID Privilege Escalation

## Concept: the setuid bit

Normally a program runs with the privileges of the user who launched it. The **setuid** bit changes that: the program runs with the privileges of the file's **owner**.

In \`ls -l\` the setuid bit shows as an \`s\` in the owner execute position:

    -rwsr-xr-x  1 root root  ...  /usr/bin/secret_admin_tool
    ^^^

That binary executes as **root**, no matter who runs it.

## Concept: why this is dangerous

A setuid-root binary is an intentional privilege boundary. If it can be abused to read files or run commands as root, any local user becomes root.

- \`find / -perm -4000\` — find every setuid binary.
- Inspect the list for suspicious, home-grown, or outdated tools.

## Exercise

1. \`find / -perm -4000\` — find the suid binary.
2. \`ls -la /usr/bin/secret_admin_tool\` — spot the \`s\`.
3. \`cat /root/flag.txt\` — denied as a normal user.
4. \`/usr/bin/secret_admin_tool\` — runs as root and reads the flag.

## Defensive guidance

- Remove the setuid bit unless genuinely required (\`chmod u-s\`).
- Never let a setuid program read arbitrary root files or accept untrusted input.
- Audit: \`find / -perm -4000 -type f\`.

## Summary

Setuid = execute as the owner. A root-owned, world-executable suid binary is the classic local privilege-escalation bug.

## Next room

Cron Job Exploitation — scheduled tasks that run as root.
