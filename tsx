import { useEffect, useRef } from "react";

export type OrbState = "idle" | "listening" | "thinking" | "speaking" | "error";

type Props = { size?: number; state?: OrbState; points?: number };

// Drehgeschwindigkeit pro Frame je Zustand
const SPEED: Record<OrbState, number> = {
  idle: 0.0026, listening: 0.004, thinking: 0.011, speaking: 0.005, error: 0.0015,
};
const LABEL: Record<OrbState, string> = {
  idle: "JARVIS bereit", listening: "JARVIS hört zu", thinking: "JARVIS denkt nach",
  speaking: "JARVIS spricht", error: "JARVIS Fehler",
};

export default function PlexusSphere({ size = 320, state = "idle", points = 520 }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef<OrbState>(state);
  stateRef.current = state;

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Punkte gleichmäßig auf der Kugel verteilen (Fibonacci), leicht verrauscht
    const N = points;
    const P = Array.from({ length: N }, (_, i) => {
      const y = 1 - (2 * (i + 0.5)) / N;
      const r = Math.sqrt(1 - y * y);
      const a = i * Math.PI * (3 - Math.sqrt(5));
      const j = 0.92 + Math.random() * 0.16;
      return { x: Math.cos(a) * r * j, y: y * j, z: Math.sin(a) * r * j,
               ph: Math.random() * Math.PI * 2, s: 0.6 + Math.random() * 1.2 };
    });

    // Verbindungen einmal berechnen: je Punkt die 3 nächsten Nachbarn
    const links: [number, number][] = [];
    const seen = new Set<number>();
    for (let i = 0; i < N; i++) {
      const d: [number, number][] = [];
      for (let k = 0; k < N; k++) {
        if (k === i) continue;
        const dx = P[i].x - P[k].x, dy = P[i].y - P[k].y, dz = P[i].z - P[k].z;
        d.push([dx * dx + dy * dy + dz * dz, k]);
      }
      d.sort((a, b) => a[0] - b[0]);
      for (const [dist, k] of d.slice(0, 3)) {
        if (dist > 0.07) continue;
        const key = Math.min(i, k) * N + Math.max(i, k);
        if (!seen.has(key)) { seen.add(key); links.push([i, k]); }
      }
    }

    const px = new Float32Array(N), py = new Float32Array(N), pa = new Float32Array(N), pf = new Float32Array(N);
    const tilt = 0.35, cT = Math.cos(tilt), sT = Math.sin(tilt);
    const c = size / 2, R = size * 0.4;
    let rot = 0, t = 0, raf = 0, spd = SPEED[stateRef.current], amp = 0;

    const frame = () => {
      const st = stateRef.current;
      const rgb = st === "error" ? "255,184,77" : "255,72,86";
      spd += (SPEED[st] - spd) * 0.04; // weiche Übergänge zwischen Zuständen
      if (!reduce) { rot += spd; t += 1; }
      const ampT = st === "speaking" ? 0.035 : st === "listening" ? 0.02 : 0;
      amp += (ampT - amp) * 0.06;
      const pulse = 1 + amp * Math.sin(t * (st === "speaking" ? 0.18 : 0.07));
      const cR = Math.cos(rot), sR = Math.sin(rot);

      for (let i = 0; i < N; i++) {
        const p = P[i];
        const m = 1 + 0.03 * Math.sin(t * 0.02 + p.ph);
        const x1 = (p.x * cR + p.z * sR) * m;
        const z1 = (-p.x * sR + p.z * cR) * m;
        const y2 = p.y * m * cT - z1 * sT;
        const z2 = p.y * m * sT + z1 * cT;
        const f = 1 + z2 * 0.12;
        px[i] = c + x1 * R * f * pulse;
        py[i] = c + y2 * R * f * pulse;
        pf[i] = f;
        const tw = 0.75 + 0.25 * Math.sin(t * 0.05 + p.ph);
        pa[i] = Math.min(1, Math.max(0.12, 0.4 + 0.6 * (z2 + 1) / 2)) * tw;
      }

      ctx.clearRect(0, 0, size, size);
      ctx.lineWidth = 0.6;
      for (const [i, k] of links) {
        ctx.strokeStyle = `rgba(${rgb},${Math.min(pa[i], pa[k]) * 0.55})`;
        ctx.beginPath(); ctx.moveTo(px[i], py[i]); ctx.lineTo(px[k], py[k]); ctx.stroke();
      }
      for (let i = 0; i < N; i++) {
        ctx.fillStyle = `rgba(${rgb},${pa[i]})`;
        ctx.beginPath(); ctx.arc(px[i], py[i], P[i].s * pf[i] * 0.9, 0, Math.PI * 2); ctx.fill();
      }
      raf = requestAnimationFrame(frame);
    };
    frame();
    return () => cancelAnimationFrame(raf);
  }, [size, points]);

  return <canvas ref={ref} role="img" aria-label={LABEL[state]} style={{ width: size, height: size, display: "block" }} />;
}
