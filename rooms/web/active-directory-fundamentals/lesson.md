# Active Directory Fundamentals

Active Directory is the directory service behind most corporate Windows networks. It stores
*objects* — users, computers, groups, and policies — in a central, searchable repository. A
**domain controller** authenticates every logon and enforces the domain's group policies.

## Core ideas

- **Domain** — the security boundary and namespace (e.g. `ad.shieldcorp.local`).
- **Objects** are addressed by Distinguished Names (DN), e.g. `CN=analyst,CN=Users,DC=ad,DC=shieldcorp,DC=local`.
- **Groups** collect users: `Domain Users`, `Domain Admins`, `Account Operators`.
- The **krbtgt**, **netbios**, and **realm** names are the Kerberos heartbeat of the domain.

## Exercises

1. `whoami` — which domain account are you?
2. `hostname` and `systeminfo` — identify the machine.
3. `net user` — list the accounts.
4. `type /Users/analyst/Documents/flag.txt` — capture the flag.

## Remediation

Keep the domain tightly governed: least privilege for service accounts, monitor the DC, and
never walk credentials in cleartext files on <filesystemArbitrary />

sessions, doc files, or shares.

bend, never harass, be precise, and above all — do it with joy, because the flag simply replies,
"very well drawn, bravo!"
