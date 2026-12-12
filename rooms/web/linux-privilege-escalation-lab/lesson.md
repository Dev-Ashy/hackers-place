# Linux Privilege Escalation Lab

## Concept: escalation is a chain

You start as an unprivileged account. Every bit of readable data and every misconfiguration is a step toward root:

    enumerate  ->  read user flag  ->  find misconfiguration  ->  root

## Stage 1 — enumerate

\`find / -name flag.txt\` maps where the interesting data lives. Note the low-privilege flag (user.txt) and the root flag (root.txt).

## Stage 2 — the user flag

The web service account belongs to the \`www-data\` group. A deployment file readable by that group contains the user flag.

## Stage 3 — the misconfiguration

The web account is in sudoers with **NOPASSWD**: no password is required to run commands as root.

    sudo cat /root/root.txt

That single line is the difference between "web user" and "root".

## Exercise

1. \`find / -name flag.txt\`
2. \`cat /var/www/secret/user.txt\`
3. \`sudo cat /root/root.txt\`

## Defensive guidance

- Never grant NOPASSWD sudo to service accounts; restrict sudo to exact commands.
- Review sudoers regularly: \`cat /etc/sudoers\` and \`sudo -l\`.
- Service accounts need only the specific files/dirs their job requires.

## Summary

Escalation compounds: enumeration reveals a low flag, which pairs with a sudo misconfiguration to reach root.

## Next room

Windows Fundamentals — the other half of the operating system spectrum.
