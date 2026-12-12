# Windows Privilege Escalation

## Concept: secrets live where you least expect them

Windows environments are littered with credentials:

- scripts and batch files (\`.bat\`, \`.cmd\`)
- config files, unattend.xml, web.config
- environment variables and scheduled tasks
- registry \`HKCU\\...\\Password\` values

A readable script containing the Administrator password turns any user into an admin.

## Concept: escalate with the password

Once you have a password, switch to that account (simulated here with \`su\`):

    su Administrator P@ssw0rd_Adm1n

Then read what the account can read.

## Exercise

1. \`whoami\` — you are bob.
2. \`dir /Users/bob\` — find the scripts folder.
3. \`type /Users/bob/scripts/backup.cmd\` — extract ADMIN_PASSWORD.
4. \`su Administrator P@ssw0rd_Adm1n\` — elevate.
5. \`type /Users/Administrator/Desktop/flag.txt\` — capture the flag.

## Defensive guidance

- Never hardcode passwords in scripts; use Windows Credential Manager / secrets vaults.
- Remove read access to admin-adjacent scripts and configs.
- Rotate the Administrator password and use a dedicated break-glass account.
- Monitor for \`net use\`, scheduled tasks, and new services as signs of credential abuse.

## Summary

Stored credentials are the #1 Windows privesc find. Enumerate scripts and configs, then use the password you find.

## Next room

This completes the Operating Systems track. Continue to Batch 4 (networking or forensics) when approved.
