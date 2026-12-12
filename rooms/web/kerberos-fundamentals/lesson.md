# Kerberos Fundamentals

Kerberos is AD's default authentication protocol. The **KDC** (Key Distribution Center) — the DC —
issues tickets.

## The dance

1. **AS-REQ**: user asks the Authentication Server for a TGT using their password-derived key.
2. **TGT** is returned (Ticket-Granting Ticket).
3. **TGS**: the user presents the TGT to the Ticket-Granting Service for a service ticket.
4. The service ticket authorizes access to a resource.

`kinit principal` requests a TGT and stores it; `klist` shows the cache. A **valid ticket** is what
opens the protected vault here.
