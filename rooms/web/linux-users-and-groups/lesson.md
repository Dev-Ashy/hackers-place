# Users and Groups

## Concept: identity is a claim, groups grant access

Every action on Linux runs as some **user**. Access decisions are based on:

- who the user **is** (uid, owner bits),
- which **groups** the user is in (group bits),
- and what everyone else can do (other bits).

\`id\` and \`groups\` show your identity and memberships. \`/etc/passwd\` and \`/etc/group\` list everyone and every group on the box.

## Concept: privilege escalation via credentials

\`su\` (switch user) lets you start a shell as another user — **if you know their password**. A leaked password in a note, config, or script turns an ordinary user into an admin.

## Exercise

1. \`cat /etc/passwd\` — enumerate accounts.
2. \`groups dev\` — what groups can you use?
3. \`cat /opt/deployments/version.txt\` — group members can read it.
4. \`cat /home/dev/creds.txt\` — find the leaked admin password.
5. \`su admin Adm1n_S3cr3t!\` — switch to admin.
6. \`cat /home/admin/flag.txt\` — read the admin-only flag.

## Defensive guidance

- Never store passwords in plaintext notes, scripts, or configs.
- Use group membership to grant access to shared resources — and audit it.
- Enforce least privilege; restrict \`su\`/sudo to those who need it.

## Summary

Users are identities; groups bundle permissions; leaked credentials convert the two into full compromise.

## Next room

SUID Privilege Escalation — executables that run with the owner's privileges.
