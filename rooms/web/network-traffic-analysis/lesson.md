# Network Traffic Analysis

A **packet capture** (pcap) records conversations. **tshark -r <file>** reads it; flags like **-Y / -T**
filter fields.

## Signals

- Repeated connections to one IP (beacon)
- **ICMP flood** = DoS / ICMP tunnels
- Large data transfer to external host = exfiltration

## Examine

`tshark -r file` to list sessions, then focus on the outliers.
