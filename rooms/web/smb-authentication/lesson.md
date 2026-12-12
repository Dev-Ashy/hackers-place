# SMB Authentication & Shares

SMB/NetBIOS on ports 445/139 lets Windows share folders. Attackers first **enumerate** shares, then
**authenticate**, then **read** files using the user's effective ACLs.

- `smbclient -L //host` — list shares
- `smbclient //host/share -U user` — open a share
- `-c "get <file>"` — fetch a file in one command
- `smbmap -H host` — map which shares you can access

## Principles

- Share ACLs and file ACLs both matter.
- **Everyone** shares are open to all; never store internal material there.
- Grant **least privilege**; keep admin shares restricted to Domain Admins.
