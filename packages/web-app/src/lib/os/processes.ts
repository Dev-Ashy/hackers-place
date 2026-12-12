import { useEffect, useState } from "react";

export interface ProcessInfo {
  pid: number;
  user: string;
  cpu: number;
  mem: number;
  name: string;
}

const BASE_PROCESSES: Array<[string, string, number]> = [
  ["systemd", "root", 0.4],
  ["networkd", "systemd-network", 0.1],
  ["sshd", "root", 0.0],
  ["nginx", "www-data", 0.3],
  ["apache2", "www-data", 0.4],
  ["mysql", "mysql", 1.2],
  ["redis", "redis", 0.2],
  ["cron", "root", 0.0],
  ["docker", "root", 0.1],
  ["bash", "target", 0.0],
  ["node", "target", 2.4],
  ["firefox", "target", 1.8],
  ["Xorg", "target", 0.9],
  ["getty", "root", 0.0],
];

function seed(): ProcessInfo[] {
  return BASE_PROCESSES.map(([name, user, base], i) => ({
    pid: 200 + i * 7 + Math.floor(Math.random() * 4),
    name,
    user,
    cpu: Math.round(base * 100) / 100,
    mem: Math.round(6 + Math.random() * 120),
  }));
}

function jitter(value: number, amp: number): number {
  return Math.max(0, Math.round((value + (Math.random() - 0.5) * amp) * 100) / 100);
}

export function useProcessManager(intervalMs = 1500) {
  const [procs, setProcs] = useState<ProcessInfo[]>(seed);
  const [uptime, setUptime] = useState(0);

  useEffect(() => {
    const iv = setInterval(() => {
      setProcs((prev) => prev.map((p) => ({ ...p, cpu: jitter(p.cpu, 1.2), mem: jitter(p.mem, 8) })));
      setUptime((u) => u + 1);
    }, intervalMs);
    return () => clearInterval(iv);
  }, [intervalMs]);

  const totalMem = 4096;
  const usedMem = Math.round(procs.reduce((s, p) => s + p.mem, 0));
  const cpuAvg = Math.round(procs.reduce((s, p) => s + p.cpu, 0) / Math.max(1, procs.length));

  return { procs, uptime, totalMem, usedMem, cpuAvg };
}
