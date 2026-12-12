# Networking Fundamentals

## Introduction

Every machine you will ever attack or defend is connected to a network. Before you can scan a target, exploit a service, or understand a firewall alert, you need to understand the concepts in this room. This is the third stop in your academy journey, after the security basics and the Linux command line.

## Concept: The OSI model

Network communication is split into **7 layers**. Each layer has a job and talks only to the layers immediately above and below it:

| Layer | Name | What happens here |
|-------|------|-------------------|
| 7 | Application | HTTP, DNS, SMTP — the services you use |
| 6 | Presentation | Encoding, encryption of data |
| 5 | Session | Managing ongoing conversations |
| 4 | Transport | TCP/UDP, **ports** |
| 3 | Network | **IP** addressing and routing |
| 2 | Data Link | MAC addresses, ARP, switches |
| 1 | Physical | Cables and radio waves |

When someone says "the firewall blocked it at layer 4", they mean it filtered by port. "Layer 7 firewall" means it understands HTTP and can block specific requests. Knowing layers lets you talk precisely about where a security control works.

## Concept: IP addresses

An **IP address** identifies a host on a network, like a postal address. IPv4 looks like `10.10.10.40`. A **netmask** (`255.255.255.0`, written as `/24`) tells you which part of the address is the network and which part is the host. `10.10.10.40/24` means the network is `10.10.10.0` and `40` identifies this specific host.

## Concept: TCP vs UDP

Two ways to carry data over the network:

- **TCP** is reliable and connection-oriented. It performs a three-way handshake (`SYN`, `SYN-ACK`, `ACK`) and retransmits lost data. Used by HTTP, HTTPS, SSH.
- **UDP** is fast but unreliable. No handshake, no retransmission. Used by DNS, DHCP, VoIP.

Think of TCP as a registered letter (delivery confirmed) and UDP as a postcard (you send it and hope).

## Concept: Ports

A **port** is a numbered door on a host, and each service lives behind a well-known one:

```
22  SSH      80  HTTP      443  HTTPS
53  DNS      23  Telnet    3389 RDP
```

Every open port is potential attack surface. This is why hardening a server starts with closing every port you do not need.

## Concept: DNS

**DNS** translates names to addresses — the internet's phonebook. `www.shieldcorp.example` becomes `10.10.10.50`. When you later learn about attacks, remember: an attacker who controls DNS can silently redirect users anywhere (DNS poisoning). DNS itself runs on UDP port 53.

## Exercise

Work through these steps on the networking server:

1. `hostname` — what is this host called?
2. `ip addr` — inspect the network interfaces and addresses.
3. Read the OSI model reference:
   ```
   cat /etc/networks/docs/osi-model.txt
   ```
4. Read the ports reference:
   ```
   cat /etc/networks/docs/ports.txt
   ```
5. Read the DNS reference:
   ```
   cat /etc/networks/docs/dns.txt
   ```
6. Capture the flag:
   ```
   cat /etc/networks/docs/flag.txt
   ```

## Why this matters

Every later room depends on these concepts. When you run `nmap 10.10.10.10` you are asking "what doors are open, and which protocol do they use?" When you see `tcp/443` in an alert you know it is encrypted web traffic. The Security+ exam tests all of this directly.

## Recap

- The **OSI model** organizes networking into 7 layers; security tools operate at specific layers.
- **IP addresses** identify hosts; netmasks define network boundaries.
- **TCP** is reliable and connection-oriented; **UDP** is fast and connectionless.
- **Ports** map to services; open ports enlarge the attack surface.
- **DNS** translates names to IPs and is a high-value attack target.

## Next room

You know the network is there. Next you will learn the exact language computers speak over it — **HTTP request engineering**. Web traffic is the most common attack channel, and you are about to take it apart by hand.
