# Windows Permissions

## Concept: ACLs, not bits

Unix has r/w/x bits. Windows uses **ACLs** (Access Control Lists): an ordered list of rules, each pairing a principal (user or group) with rights:

- \`F\` full control
- \`M\` modify
- \`RX\` read & execute
- \`R\` read, \`W\` write

\`icacls\` reads and edits them:

    icacls C:\\Finance\\payroll.csv              (view)
    icacls C:\\Finance\\payroll.csv /grant jdoe:F   (grant)

## Concept: inheritance and effective access

Folders pass ACLs down to children (inheritance). Effective access is the union of the user's own rules and their group memberships — unless an explicit \`Deny\` overrides.

## Exercise

1. \`whoami\` — you are jdoe.
2. \`dir /Finance\` — find payroll.csv.
3. \`icacls /Finance/payroll.csv\` — see the ACL (Administrator only).
4. \`type /Finance/payroll.csv\` — denied.
5. \`icacls /Finance/payroll.csv /grant jdoe:F\` — grant yourself access.
6. \`type /Finance/payroll.csv\` — flag!

## Defensive guidance

- Remove inherited/world access; grant by group, not by individual when possible.
- Sensitive files belong in secured folders with no \`Users\` modify rights.
- Audit ACLs with \`icacls /finance /t /q\` and restrict share permissions.

## Summary

Windows permissions live in ACLs you can read and change with icacls. If ordinary users can edit ACLs, nothing is protected.

## Next room

Windows Services — services running as SYSTEM are a favourite escalation target.
