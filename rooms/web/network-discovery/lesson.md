# Network Discovery

## Introduction

In the OSINT room you learned the passive phase — reading public information. Now you take the first **active** step: discovering what is actually alive on the network. This is the "find the hosts" phase that comes before any port scan or vulnerability scan.

## Concept: Passive vs active

- **Passive** discovery watches traffic without sending anything (observing ARP broadcasts, listening for beaconing, reading public records).
- **Active** discovery sends packets and listens for replies (ping sweeps, ARP scans, port probes).

Active techniques are faster but noisier — the target sees you coming. Choosing the right balance is a real skill in an engagement.

## Concept: Three ways to find live hosts

1. **ICMP ping sweep** — send an echo request to every address in a subnet (`.1` to `.254`) and see who answers:
   ```
   ping 10.10.10.1 ... ping 10.10.10.254
   ```
2. **ARP scan** — on the local subnet, ask "who has 10.10.10.x?" for each address. ARP replies are fast and reliable because nearly every host answers. Tools like `arp-scan` do this in seconds.
3. **TCP port probe** — send a SYN packet to a common port. A reply proves a host is alive even when it blocks ICMP. This is what `nmap -sn` does.

**Rule of thumb:** hosts often block ping, so never rely on a single technique.

## Concept: The protocols behind discovery

- **ICMP** is the diagnostic protocol. Echo request/reply is `ping`; `TTL exceeded` is how traceroute maps the path; `unreachable` tells you a host or port is down.
- **ARP** maps IP addresses to MAC addresses on the local network by broadcasting "who has 10.10.10.82?" The answer goes into the local **ARP cache** (see it with `ip neigh`).

**Security angle:** ARP has no authentication. Any host can answer for any IP — that is the foundation of ARP-spoofing man-in-the-middle attacks you will study later.

## Exercise

Work through these steps on the discovery lab:

1. `ip addr` — see your interfaces and addresses on the `10.10.10.0/24` network.
2. Read the discovery techniques reference:
   ```
   cat /etc/netdisc/discovery-techniques.txt
   ```
3. Read the ICMP and ARP reference:
   ```
   cat /etc/netdisc/icmp-arp.txt
   ```
4. Check which hosts are already known on this box:
   ```
   cat /etc/hosts
   ```
5. Read the network map and pick the high-value targets:
   ```
   cat /etc/netdisc/network-map.txt
   ```
6. Capture the flag:
   ```
   cat /etc/netdisc/flag.txt
   ```

## Why this matters

Discovery scopes the entire engagement. A database server (`.82`) and a firewall management interface (`.85`) are far more interesting targets than a random workstation — and knowing they exist before scanning saves time and noise. This is the exact step that feeds the **Nmap Basics** room, where you will turn a list of live hosts into a map of open ports and services.

## Recap

- Discovery finds **live hosts**; it comes before port scanning.
- Use **ping sweeps**, **ARP scans**, and **TCP probes** — combine them.
- ICMP carries pings and traceroute info; ARP maps IP to MAC.
- ARP is spoofable, which later enables man-in-the-middle attacks.

## Next room

You can find hosts. Next, **Bash Scripting** shows you how to automate everything you just learned — because nobody pings 254 addresses by hand. Automation is a superpower in both offense and defense.
