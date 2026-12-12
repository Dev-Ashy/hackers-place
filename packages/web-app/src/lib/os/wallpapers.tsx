// ============================================================================
// CYBER ARENA OS — Wallpaper library (original procedural SVG wallpapers)
// ============================================================================

import { useMemo } from "react";

export interface WallpaperProps {
  width: number;
  height: number;
}

export type WallpaperComponent = (props: WallpaperProps) => React.ReactElement;

/** Deterministic pseudo-random generator so wallpapers render identically. */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface FieldProps extends WallpaperProps {
  seed?: number;
}

const Stars: React.FC<FieldProps> = ({ width, height, seed = 7 }) => {
  const rand = useMemo(() => mulberry32(seed), [seed]);
  const stars = useMemo(() => {
    const out: { x: number; y: number; r: number; o: number; tw: number }[] = [];
    for (let i = 0; i < 140; i++) {
      out.push({
        x: rand() * width,
        y: rand() * height,
        r: 0.4 + rand() * 1.6,
        o: 0.15 + rand() * 0.7,
        tw: 2 + rand() * 6,
      });
    }
    return out;
  }, [rand, width, height]);
  return (
    <>
      {stars.map((s, i) => (
        <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#dfe9ff" opacity={s.o}>
          <animate attributeName="opacity" values={`${s.o};${s.o * 0.3};${s.o}`} dur={`${s.tw}s`} repeatCount="indefinite" />
        </circle>
      ))}
    </>
  );
};

/** Flowing aurora ribbons — Ubuntu / generic. */
const Aurora: React.FC<FieldProps & { colors?: string[] }> = ({ width, height, seed = 11, colors = ["#e95420", "#77216F", "#f47834"] }) => {
  const paths = useMemo(() => {
    const rand = mulberry32(seed);
    return Array.from({ length: 3 }, (_, i) => {
      const baseY = height * (0.15 + rand() * 0.7);
      const amp = 40 + rand() * 60;
      let d = `M -50 ${baseY}`;
      const steps = 12;
      for (let s = 1; s <= steps; s++) {
        const x = (width / steps) * s;
        const y = baseY + Math.sin(s * 1.7 + i * 2.1) * amp * (1 - s / steps * 0.6);
        d += ` Q ${x - width / steps / 2} ${baseY + (s % 2 ? -amp : amp) * 0.5}, ${x} ${y}`;
      }
      return d;
    });
  }, [width, height, seed]);
  return (
    <g>
      {paths.map((d, i) => (
        <path
          key={i}
          d={d}
          stroke={colors[i % colors.length]}
          strokeWidth={70 + i * 20}
          strokeLinecap="round"
          fill="none"
          opacity={0.18 - i * 0.04}
        >
          <animate attributeName="d" values={`${d};${paths[(i + 1) % paths.length]};${d}`} dur={`${14 + i * 6}s`} repeatCount="indefinite" />
        </path>
      ))}
    </g>
  );
};

/** Wireframe grid — Debian. */
const Grid: React.FC<FieldProps> = ({ width, height, seed = 3 }) => {
  const lines = useMemo(() => {
    const rand = mulberry32(seed);
    const vLines = [];
    for (let x = 0; x <= width; x += 90) {
      vLines.push({ x, wob: 20 + rand() * 30 });
    }
    const hLines = [];
    for (let y = 0; y <= height; y += 90) {
      hLines.push({ y, wob: 20 + rand() * 30 });
    }
    return { vLines, hLines };
  }, [width, height, seed]);
  return (
    <g stroke="#d70a53" strokeOpacity={0.14} strokeWidth={1}>
      {lines.vLines.map((l, i) => (
        <path key={i} d={`M ${l.x} 0 C ${l.x + l.wob} ${height * 0.3}, ${l.x - l.wob} ${height * 0.7}, ${l.x} ${height}`} fill="none" />
      ))}
      {lines.hLines.map((l, i) => (
        <path key={i} d={`M 0 ${l.y} C ${width * 0.3} ${l.y + l.wob}, ${width * 0.7} ${l.y - l.wob}, ${width} ${l.y}`} fill="none" />
      ))}
    </g>
  );
};

/** Network topology nodes — Kali. */
const Nodes: React.FC<FieldProps> = ({ width, height, seed = 23 }) => {
  const { nodes, links } = useMemo(() => {
    const rand = mulberry32(seed);
    const pts = Array.from({ length: 26 }, () => ({
      x: rand() * width,
      y: rand() * height,
      r: 2 + rand() * 5,
      hue: 190 + rand() * 40,
    }));
    const linksArr: { a: number; b: number }[] = [];
    for (let i = 0; i < 34; i++) {
      linksArr.push({ a: Math.floor(rand() * pts.length), b: Math.floor(rand() * pts.length) });
    }
    return { nodes: pts, links: linksArr };
  }, [width, height, seed]);
  return (
    <g>
      {links.map((l, i) => (
        <line key={i} x1={nodes[l.a].x} y1={nodes[l.a].y} x2={nodes[l.b].x} y2={nodes[l.b].y} stroke="#3f86c9" strokeOpacity={0.12} strokeWidth={1} />
      ))}
      {nodes.map((n, i) => (
        <circle key={i} cx={n.x} cy={n.y} r={n.r} fill={`hsl(${n.hue} 80% 65%)`} opacity={0.35}>
          <animate attributeName="opacity" values="0.2;0.6;0.2" dur={`${3 + (i % 5)}s`} repeatCount="indefinite" />
        </circle>
      ))}
    </g>
  );
};

/** Pulsing sound waves — Parrot. */
const Pulse: React.FC<FieldProps> = ({ width, height, seed = 5 }) => {
  const waves = useMemo(() => {
    const rand = mulberry32(seed);
    return Array.from({ length: 5 }, (_, i) => ({
      cy: height * (0.2 + i * 0.17),
      r0: 20 + rand() * 30,
      color: ["#14b8a6", "#0d9488", "#2dd4bf", "#5eead4", "#0f766e"][i],
      dur: 4 + rand() * 4,
    }));
  }, [height, seed]);
  return (
    <g opacity={0.4}>
      {waves.map((w, i) => (
        <circle key={i} cx={width / 2} cy={w.cy} r={w.r0} fill="none" stroke={w.color} strokeWidth={2}>
          <animate attributeName="r" values={`${w.r0};${w.r0 * 9};${w.r0 * 9}`} dur={`${w.dur}s`} repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.55;0;0" dur={`${w.dur}s`} repeatCount="indefinite" />
        </circle>
      ))}
    </g>
  );
};

/** Slanted light waves — Arch. */
const Waves: React.FC<FieldProps> = ({ width, height, seed = 17 }) => {
  const bands = useMemo(() => {
    const rand = mulberry32(seed);
    return Array.from({ length: 7 }, (_, i) => ({
      y: (i / 7) * height + rand() * 30,
      h: 40 + rand() * 70,
      hue: 220 + rand() * 30,
    }));
  }, [height, seed]);
  return (
    <g>
      {bands.map((b, i) => (
        <rect key={i} x={-50} y={b.y} width={width + 100} height={b.h} fill={`hsl(${b.hue} 70% ${50 + i * 4}%)`} opacity={0.16 - i * 0.014} transform={`rotate(${-6 + (i % 3)} ${width / 2} ${b.y})`} />
      ))}
    </g>
  );
};

/** Windows flow (blooming light dots + radial) — Windows. */
const Flow: React.FC<FieldProps> = ({ width, height, seed = 29 }) => {
  const dots = useMemo(() => {
    const rand = mulberry32(seed);
    return Array.from({ length: 34 }, () => ({
      x: rand() * width,
      y: rand() * height,
      r: 8 + rand() * 46,
      o: 0.05 + rand() * 0.14,
    }));
  }, [width, height, seed]);
  return (
    <g>
      {dots.map((d, i) => (
        <circle key={i} cx={d.x} cy={d.y} r={d.r} fill={i % 2 ? "#4cc2ff" : "#7a8bb0"} opacity={d.o}>
          <animate attributeName="r" values={`${d.r};${d.r * 1.25};${d.r}`} dur={`${5 + (i % 6)}s`} repeatCount="indefinite" />
        </circle>
      ))}
    </g>
  );
};

interface LibItem {
  id: string;
  label: string;
  desc: string;
  component: WallpaperComponent;
}

export const WALLPAPERS: LibItem[] = [
  {
    id: "ubuntu-aurora",
    label: "Aurora",
    desc: "Orange and aubergine light ribbons over a dark field.",
    component: ({ width, height }) => (
      <g>
        <Stars width={width} height={height} seed={7} />
        <Aurora width={width} height={height} seed={11} />
      </g>
    ),
  },
  {
    id: "kali-nodes",
    label: "Network Nodes",
    desc: "A live network topology with pulsing endpoints.",
    component: ({ width, height }) => (
      <g>
        <Stars width={width} height={height} seed={31} />
        <Nodes width={width} height={height} seed={23} />
      </g>
    ),
  },
  {
    id: "parrot-pulse",
    label: "Signal Pulse",
    desc: "Teal sonar rings expanding across the desktop.",
    component: ({ width, height }) => (
      <g>
        <Stars width={width} height={height} seed={13} />
        <Pulse width={width} height={height} seed={5} />
      </g>
    ),
  },
  {
    id: "debian-grid",
    label: "Wireframe",
    desc: "Muted red wireframe lattice.",
    component: ({ width, height }) => <Grid width={width} height={height} seed={3} />,
  },
  {
    id: "arch-waves",
    label: "Lightwaves",
    desc: "Translucent color bands, Arch signature blues.",
    component: ({ width, height }) => (
      <g>
        <Stars width={width} height={height} seed={41} />
        <Waves width={width} height={height} seed={17} />
      </g>
    ),
  },
  {
    id: "windows-flow",
    label: "Bloom",
    desc: "Soft glowing orbs drifting across a deep blue.",
    component: ({ width, height }) => <Flow width={width} height={height} seed={29} />,
  },
  {
    id: "starlit",
    label: "Starlit",
    desc: "A quiet field of twinkling stars.",
    component: ({ width, height }) => <Stars width={width} height={height} seed={97} />,
  },
  {
    id: "matrix",
    label: "Digital Rain",
    desc: "Classic falling glyphs in green.",
    component: ({ width, height }) => <MatrixRain width={width} height={height} seed={8} />,
  },
  {
    id: "circuit",
    label: "Circuit",
    desc: "Tracing signal paths across the desktop.",
    component: ({ width, height }) => <Circuit width={width} height={height} seed={4} />,
  },
  {
    id: "void",
    label: "Void",
    desc: "A minimal near-black gradient.",
    component: () => <rect width="100%" height="100%" fill="#0a0d12" />,
  },
];

function MatrixRain({ width, height, seed }: FieldProps) {
  const cols = Math.floor(width / 16);
  const rand = mulberry32(seed);
  const drops = useMemo(
    () =>
      Array.from({ length: cols }, () => ({
        x: 8 + 16 * (Math.random() * cols % cols),
        y: (rand() * 4) * 20,
        speed: 0.5 + rand(),
      })),
    [cols, rand]
  );
  return (
    <g fontFamily="monospace" fontSize={13} fill="#5ee76a" opacity={0.55}>
      {drops.map((d, i) => (
        <text key={i} x={d.x} y={d.y}>
          {String.fromCharCode(0x30a0 + Math.floor(rand() * 0x30ff))}
        </text>
      ))}
    </g>
  );
}

function Circuit({ width, height, seed }: FieldProps) {
  const rand = mulberry32(seed);
  const { pads, traces } = useMemo(() => {
    const padArr = Array.from({ length: 18 }, () => ({
      x: 20 + rand() * (width - 40),
      y: 20 + rand() * (height - 40),
      r: 3 + rand() * 3,
    }));
    const traceArr = Array.from({ length: 22 }, () => ({
      a: Math.floor(rand() * padArr.length),
      b: Math.floor(rand() * padArr.length),
    }));
    return { pads: padArr, traces: traceArr };
  }, [width, height, rand]);
  return (
    <g stroke="#2dd4bf" strokeWidth={1.2}>
      {traces.map((t, i) => {
        const a = pads[t.a];
        const b = pads[t.b];
        const midX = (a.x + b.x) / 2 + (i % 2 ? 40 : -40);
        return <path key={i} d={`M ${a.x} ${a.y} C ${midX} ${a.y}, ${midX} ${b.y}, ${b.x} ${b.y}`} fill="none" opacity={0.2} />;
      })}
      {pads.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={p.r} fill="#2dd4bf" opacity={0.3}>
          <animate attributeName="opacity" values="0.15;0.5;0.15" dur={`${3 + (i % 4)}s`} repeatCount="indefinite" />
        </circle>
      ))}
    </g>
  );
}

export function getWallpaperComponent(id: string): WallpaperComponent {
  return WALLPAPERS.find((w) => w.id === id)?.component ?? WALLPAPERS[0].component;
}
