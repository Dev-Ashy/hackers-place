# Domain Enumeration Challenge

This challenge chains rooms 1-4. The goal is to move from a regular user toward admin by
**triangulating** across protocols.

## Path

1. LDAP reveals account names and groups.
2. SMB shows a shared ops log.
3. The log names the **backup** service account (also in LDAP).
4. The backup account opens **BackupStore**; the admin share needs corpadmin.

## Mindset

Real assessments are never one tool. Correlate evidence across LDAP, SMB, and Kerberos, then
pivot using the least-privileged account that reaches the next stage.
