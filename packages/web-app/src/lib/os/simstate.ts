// ============================================================================
// CYBER ARENA OS — Deterministic simulated metrics & networking
// ============================================================================
// All "hardware" and "network" numbers shown in the OS are derived from the
// engine snapshot plus a seeded oscillator — never from the real host.
// The same inputs always produce the same values (except the slow time bucket),
// so the simulation feels alive but stays predictable and safe.
// ============================================================================

import type { EngineSnapshot } from "./session";
import type { EnvironmentDef } from "./environments";

/** Deterministic pseudo-random value in [0,1) from a string seed. */
export function seededRandom(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 1000) / 1000;
}

/** Slow time bucket (~15s) so gauges drift smoothly without being random per-frame. */
export function timeBucket(ts: number = Date.now(), stepMs = 15000): number {
  return Math.floor(ts / stepMs);
}

export interface SimMetrics {
  cpu: number;
  memory: number;
  disk: number;
  network: number;
  processes: number;
  uptimeSeconds: number;
}

/**
 * Deterministic metrics from engine state + local activity.
 * - process count comes from the engine snapshot (services + running tools).
 * - window count (open OS apps) also contributes to CPU.
 */
export function computeMetrics(
  snapshot: EngineSnapshot | null,
  opts: { windowCount?: number; commandCount?: number; uptimeSeconds?: number } = {}
): SimMetrics {
  const procs = (snapshot?.processes?.length ?? 0) + (snapshot?.runningServices?.length ?? 0);
  const windows = opts.windowCount ?? 0;
  const commands = opts.commandCount ?? 0;

  const bucket = timeBucket();
  const base = seededRandom(`cpu-${bucket}`) * 12;
  const cpu = Math.min(
    96,
    6 + base + windows * 4 + Math.min(18, commands * 0.4) + procs * 1.2
  );

  const memBase = seededRandom(`mem-${bucket}`) * 8;
  const memory = Math.min(97, 34 + memBase + windows * 3 + procs * 2);

  const disk = Math.min(99, 38 + seededRandom("disk") * 30);

  const netBase = seededRandom(`net-${bucket}`) * 10;
  const network = Math.min(95, 4 + netBase + (commands > 0 ? Math.min(20, commands * 0.5) : 0));

  return {
    cpu: Math.round(cpu),
    memory: Math.round(memory),
    disk: Math.round(disk),
    network: Math.round(network),
    processes: Math.max(procs + 1, 2),
    uptimeSeconds: opts.uptimeSeconds ?? 0,
  };
}

/** Human readable uptime from seconds. */
export function formatUptime(seconds: number): string {
  const d = Math.floor(seconds / 86400);
  const h = Math.floor((seconds % 86400) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (d) return `${d}d ${h}h ${m}m`;
  if (h) return `${h}h ${m}m`;
  return `${m}m`;
}

export interface SimNetworkInfo {
  hostname: string;
  os: string;
  interfaces: { name: string; ip: string; netmask: string; gateway?: string; mac?: string; state: string }[];
  routes: { network: string; gateway: string; interface: string }[];
  dns: { hostname: string; ip: string; recordType: string }[];
  connections: { sourceIp: string; sourcePort: number; destinationIp: string; destinationPort: number; protocol: string; state: string }[];
  openPorts: { number: number; protocol: string; state: string; service?: string; version?: string }[];
  hostIp: string;
}

/** Deterministic network state from the engine snapshot + environment fallback. */
export function buildNetworkInfo(snapshot: EngineSnapshot | null, env: EnvironmentDef): SimNetworkInfo {
  if (snapshot) {
    const interfaces = (snapshot.interfaces ?? []).map((i: any) => ({
      name: i.name,
      ip: i.ip,
      netmask: i.netmask,
      gateway: i.gateway,
      mac: i.mac,
      state: "up",
    }));
    const dnsDefault =
      env.category === "windows"
        ? [{ hostname: snapshot.hostname, ip: snapshot.primaryIp, recordType: "A" }]
        : [
            { hostname: snapshot.hostname, ip: snapshot.primaryIp, recordType: "A" },
            { hostname: "localhost", ip: "127.0.0.1", recordType: "A" },
          ];
    return {
      hostname: snapshot.hostname,
      os: snapshot.os,
      interfaces,
      routes: interfaces
        .filter((i: any) => i.ip !== "127.0.0.1")
        .map((i: any) => ({
          network: ipToNetwork(i.ip, i.netmask),
          gateway: i.gateway ?? ipToNetwork(i.ip, i.netmask),
          interface: i.name,
        })),
      dns: dnsDefault,
      connections: (snapshot.connections ?? []).map((c: any) => ({
        sourceIp: c.sourceIp,
        sourcePort: c.sourcePort,
        destinationIp: c.destinationIp,
        destinationPort: c.destinationPort,
        protocol: c.protocol,
        state: c.state,
      })),
      openPorts: (snapshot.ports ?? []).map((p: any) => ({
        number: p.number,
        protocol: p.protocol,
        state: p.state,
        service: p.service,
        version: p.version,
      })),
      hostIp: snapshot.primaryIp,
    };
  }

  // Fallback: environment default (no live session yet).
  const ip = env.id === "windows" ? "10.10.20.20" : `10.10.20.${15 + ["ubuntu", "debian", "kali", "parrot", "arch"].indexOf(env.id)}`;
  return {
    hostname: env.id === "windows" ? "DESKTOP-SIM01" : `${env.id}-sim`,
    os: env.category,
    interfaces: [
      { name: "lo", ip: "127.0.0.1", netmask: "255.0.0.0", state: "up" },
      { name: "eth0", ip, netmask: "255.255.255.0", gateway: "10.10.20.1", mac: "02:42:ac:11:00:02", state: "up" },
    ],
    routes: [
      { network: "10.10.20.0/24", gateway: "10.10.20.1", interface: "eth0" },
      { network: "default", gateway: "10.10.20.1", interface: "eth0" },
    ],
    dns: [
      { hostname: `${env.id}-sim`, ip, recordType: "A" },
      { hostname: "localhost", ip: "127.0.0.1", recordType: "A" },
    ],
    connections: [],
    openPorts: [
      { number: 22, protocol: "tcp", state: "open", service: "ssh" },
      { number: 80, protocol: "tcp", state: "open", service: "http" },
    ],
    hostIp: ip,
  };
}

function ipToNetwork(ip: string, netmask: string): string {
  const a = ip.split(".").map(Number);
  const b = netmask.split(".").map(Number);
  const net = a.map((v, i) => v & b[i]).join(".");
  const ones = b.reduce((acc, v) => acc + (v.toString(2).match(/1/g)?.length ?? 0), 0);
  return `${net}/${ones}`;
}
