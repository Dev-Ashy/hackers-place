# Windows Fundamentals

## Concept: the Windows command surface

Windows admins live in cmd.exe / PowerShell. Core commands:

- \`whoami\` — current user and (with /priv) privileges
- \`ver\`, \`systeminfo\` — OS version and system details
- \`dir\` — list directory contents (like ls)
- \`type\` — print a file (like cat)
- \`net user\` — list local accounts
- \`ipconfig\` — network configuration
- \`sc\` — control services

## Concept: users and privileges

- \`Administrator\` (SID ...-500) — the built-in admin.
- Regular \`Users\` have limited rights.
- \`LocalSystem\` (SYSTEM) — even more privileged than Administrator.

## Concept: profile folders

Windows keeps user data under \`C:\\Users\\<name>\`:

    C:\\Users\\tech\\Desktop
    C:\\Users\\tech\\Documents
    C:\\Users\\Public

## Exercise

1. \`whoami\` — who are you?
2. \`ver\` — which build?
3. \`systeminfo\` — full details.
4. \`dir /Users/tech\` — explore.
5. \`net user\` — list accounts.
6. \`type /Users/tech/Documents/flag.txt\` — capture the flag.

## Defensive guidance

- Rename/disable the built-in Administrator account; use least privilege.
- Enforce strong password policy and account lockout.
- Keep systems patched — version info from systeminfo is recon gold.

## Summary

Windows = accounts, profiles, and a different command set. Master whoami/ver/dir/type/net before attacking Windows.

## Next room

Windows Permissions — NTFS ACLs and the icacls command.
