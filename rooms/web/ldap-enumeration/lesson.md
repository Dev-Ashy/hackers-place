# LDAP Enumeration

LDAP (Lightweight Directory Access Protocol) is how AD exposes its object tree on port 389.
**ldapsearch** `-x` (simple auth) with a **base DN** and an **LDAP filter** selects objects.

## Filter cheatsheet

- `(objectClass=user)` — user objects
- `(ou=Service Accounts)` — entries under an OU
- `(memberOf=cn=Domain Admins,...)` — group membership
- `(sAMAccountName=svc-ldap)` — one account

## Approach

1. Base query to observe.
2. Enumerate users & groups.
3. Inspect service-account attributes; they often leak what admins forgot.
4. Capture the service account flag.
