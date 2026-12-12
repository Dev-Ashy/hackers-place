// ============================================================================
// VIRTUAL NETWORK - Simulated network stack for machines
// ============================================================================
// Handles IP addressing, DNS resolution, port scanning, firewall rules,
// and simulated network connections. All traffic is internal to the engine.
// ============================================================================

import type {
  NetworkInterface,
  Port,
  PortState,
  Protocol,
  FirewallRule,
  DnsEntry,
  Connection,
} from '../types/machine.js';

export class VirtualNetwork {
  private interfaces: NetworkInterface[];
  private ports: Map<string, Port>;        // key: "ip:port:protocol"
  private firewallRules: FirewallRule[];
  private dns: DnsEntry[];
  private connections: Connection[];
  private arpTable: Map<string, string>;   // ip -> mac

  constructor(config: {
    interfaces: NetworkInterface[];
    ports: Port[];
    firewallRules?: FirewallRule[];
    dns?: DnsEntry[];
  }) {
    this.interfaces = config.interfaces;
    this.ports = new Map();
    this.firewallRules = config.firewallRules ?? [];
    this.dns = config.dns ?? [];
    this.connections = [];
    this.arpTable = new Map();

    // Index ports
    for (const port of config.ports) {
      const ip = this.getPrimaryIp();
      this.ports.set(this.portKey(ip, port.number, port.protocol), port);
    }
  }

  // ---------------------------------------------------------------------------
  // Interface Operations
  // ---------------------------------------------------------------------------

  getPrimaryIp(): string {
    return this.interfaces[0]?.ip ?? '127.0.0.1';
  }

  getInterfaces(): NetworkInterface[] {
    return [...this.interfaces];
  }

  getInterface(name: string): NetworkInterface | undefined {
    return this.interfaces.find((i) => i.name === name);
  }

  // ---------------------------------------------------------------------------
  // Port Operations
  // ---------------------------------------------------------------------------

  getOpenPorts(targetIp?: string): Port[] {
    const ip = targetIp ?? this.getPrimaryIp();
    const result: Port[] = [];

    for (const [, port] of this.ports) {
      if (port.state === 'open') {
        result.push(port);
      }
    }

    return result;
  }

  getPort(portNumber: number, protocol: Protocol = 'tcp'): Port | undefined {
    const ip = this.getPrimaryIp();
    return this.ports.get(this.portKey(ip, portNumber, protocol));
  }

  setPortState(portNumber: number, protocol: Protocol, state: PortState): void {
    const ip = this.getPrimaryIp();
    const key = this.portKey(ip, portNumber, protocol);
    const port = this.ports.get(key);
    if (port) {
      port.state = state;
    }
  }

  // ---------------------------------------------------------------------------
  // DNS Resolution
  // ---------------------------------------------------------------------------

  resolveDns(hostname: string): string | null {
    // Check DNS table
    const entry = this.dns.find((d) => d.hostname === hostname);
    if (entry) return entry.ip;

    // Check if hostname matches an interface
    for (const iface of this.interfaces) {
      if (hostname === iface.ip) return iface.ip;
    }

    // Check if it's already an IP
    if (/^\d+\.\d+\.\d+\.\d+$/.test(hostname)) {
      return hostname;
    }

    return null;
  }

  reverseDns(ip: string): string | null {
    const entry = this.dns.find((d) => d.ip === ip);
    return entry?.hostname ?? null;
  }

  // ---------------------------------------------------------------------------
  // Firewall
  // ---------------------------------------------------------------------------

  isAllowed(
    port: number,
    protocol: Protocol,
    sourceIp?: string
  ): boolean {
    for (const rule of this.firewallRules) {
      if (rule.port !== undefined && rule.port !== port) continue;
      if (rule.protocol !== undefined && rule.protocol !== protocol) continue;
      if (rule.source && sourceIp && rule.source !== sourceIp) continue;
      return rule.action === 'allow';
    }
    return true; // Default: allow
  }

  // ---------------------------------------------------------------------------
  // Simulated Ping
  // ---------------------------------------------------------------------------

  ping(target: string): { success: boolean; rtt: number; ttl: number } {
    const resolved = this.resolveDns(target) ?? target;

    // Loopback is always reachable on a real machine.
    if (resolved === '127.0.0.1' || resolved === '::1' || resolved === 'localhost') {
      return { success: true, rtt: Math.random() * 0.5 + 0.05, ttl: 64 };
    }

    // Check if target is reachable (any interface or known host)
    const reachable = this.interfaces.some((i) => i.ip === resolved) ||
      this.dns.some((d) => d.ip === resolved);

    return {
      success: reachable,
      rtt: reachable ? Math.random() * 10 + 1 : 0,
      ttl: reachable ? 64 : 0,
    };
  }

  // ---------------------------------------------------------------------------
  // Nmap-style Scan Simulation
  // ---------------------------------------------------------------------------

  /**
   * Simulate an nmap scan. Returns results for the specified ports.
   * If targetIp doesn't match any interface, return empty (host unreachable).
   */
  nmapScan(targetIp: string, ports?: number[]): Port[] {
    const primaryIp = this.getPrimaryIp();

    // Validate target is reachable — must match this machine's IP or a known DNS entry
    const targetReachable =
      targetIp === primaryIp ||
      targetIp === '127.0.0.1' ||
      targetIp === '::1' ||
      this.interfaces.some((i) => i.ip === targetIp) ||
      this.dns.some((d) => d.ip === targetIp);

    if (!targetReachable) {
      return []; // Host unreachable — no ports returned
    }

    const targetPorts: Port[] = [];

    if (ports) {
      for (const portNum of ports) {
        const port = this.getPort(portNum);
        if (port) {
          targetPorts.push({ ...port });
        } else {
          targetPorts.push({
            number: portNum,
            protocol: 'tcp',
            state: 'closed',
          });
        }
      }
    } else {
      // Scan common ports
      for (const [, port] of this.ports) {
        targetPorts.push({ ...port });
      }
    }

    return targetPorts;
  }

  // ---------------------------------------------------------------------------
  // Connection Management
  // ---------------------------------------------------------------------------

  addConnection(conn: Connection): void {
    this.connections.push(conn);
  }

  openConnection(targetIp: string, port: number): { read: () => string } {
    const resolved = this.resolveDns(targetIp) ?? targetIp;
    const reachable = this.interfaces.some((i) => i.ip === resolved) || this.dns.some((d) => d.ip === resolved);
    if (!reachable) throw new Error('Host unreachable');
    const targetPort = this.getPort(port);
    if (!targetPort || targetPort.state !== 'open') throw new Error('Connection refused');
    this.connections.push({
      sourceIp: this.getPrimaryIp(),
      sourcePort: 0,
      destinationIp: resolved,
      destinationPort: port,
      protocol: 'tcp',
      state: 'established',
    });
    return { read: () => targetPort.banner ?? '' };
  }

  getConnections(): Connection[] {
    return [...this.connections];
  }

  removeConnection(sourceIp: string, sourcePort: number, destIp: string, destPort: number): void {
    this.connections = this.connections.filter(
      (c) =>
        !(c.sourceIp === sourceIp &&
          c.sourcePort === sourcePort &&
          c.destinationIp === destIp &&
          c.destinationPort === destPort)
    );
  }

  // ---------------------------------------------------------------------------
  // Serialization
  // ---------------------------------------------------------------------------

  getState(): {
    interfaces: NetworkInterface[];
    ports: Port[];
    firewallRules: FirewallRule[];
    dns: DnsEntry[];
    connections: Connection[];
  } {
    return {
      interfaces: [...this.interfaces],
      ports: Array.from(this.ports.values()),
      firewallRules: [...this.firewallRules],
      dns: [...this.dns],
      connections: [...this.connections],
    };
  }

  // ---------------------------------------------------------------------------
  // Private Helpers
  // ---------------------------------------------------------------------------

  private portKey(ip: string, port: number, protocol: string): string {
    return `${ip}:${port}:${protocol}`;
  }
}
