# Linux File Permissions

## Concept: one string, three groups

\`ls -l\` shows a permission string:

    -rwxr-x---  alice  staff  120  report.txt

- First char: \`-\` file, \`d\` directory.
- Next 9 bits, three triplets: **owner**, **group**, **other**.
- Each triplet: \`r\` read, \`w\` write, \`x\` execute.

So \`rwxr-x---\` = owner rwx, group r-x, others nothing.

## Concept: numeric modes

Each triplet is a 3-bit number:

    r=4  w=2  x=1

\`chmod 640\` = owner rw (6), group r (4), others nothing (0).
\`chmod 644\` = owner rw, group r, others r.
\`chmod 600\` = owner rw only.

## Concept: who actually decides

Two numbers matter: **owner** and **group**. If you own the file, the owner bits apply; if you are in the group, the group bits apply; otherwise the "other" bits apply. Root bypasses everything.

## Exercise

1. \`ls -la /opt/shared\` — read the permission strings.
2. \`cat /opt/shared/team-project.txt\` — mode 640 lets your group (staff) read.
3. \`cat /home/bob/confidential.txt\` — mode 600 blocks you.
4. \`chmod 644 /home/alice/shared.txt\` — grant read to others.
5. \`cat /home/alice/shared.txt\` and \`cat /announcements/bulletin.txt\`.

## Defensive guidance

- Grant the **least privilege**: default to 600/700, share deliberately.
- Sensitive data in group/world-readable files is a data leak.
- Audit with \`find / -perm -002 -type f\` (world-writable files).

## Summary

Permissions = owner/group/other x r/w/x. Mode 640 vs 600 is the difference between "team can read" and "only the owner".

## Next room

Users and Groups — who has which account, and what group membership grants.
