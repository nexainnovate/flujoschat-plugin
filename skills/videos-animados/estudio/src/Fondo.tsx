import React, { useMemo } from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import type { Agua as AguaT, Fondo as FondoT, Paleta } from "./tipos";
import { azar, clamp, mezcla } from "./util";

// Escenario: degradado + rayos de luz + partículas + foco + suelo.
// La viñeta va aparte (Vineta) porque se pinta ENCIMA de las figuras.
export const Fondo: React.FC<{ f: FondoT; p: Paleta; t: number; semilla: number }> = ({ f, p, t, semilla }) => {
  const { width: W, height: H } = useVideoConfig();
  const prof = clamp(f.profundidad ?? 0.4);
  const arriba = f.arriba ?? (p.oscuro ? mezcla(p.arriba, p.abajo, prof * 0.85) : p.arriba);
  const abajo = f.abajo ?? (p.oscuro ? mezcla(p.abajo, "#000000", prof * 0.6) : p.abajo);
  const conRayos = (f.rayos ?? p.rayos) && prof < 0.85;
  const nParticulas =
    typeof f.particulas === "number" ? f.particulas : (f.particulas ?? p.particulas) ? Math.round(W / 26) : 0;

  const rayos = useMemo(() => {
    const r = azar(semilla * 7 + 3);
    return Array.from({ length: 7 }, (_, i) => ({
      x: (W * (i + 0.5)) / 7 + (r() - 0.5) * W * 0.08,
      w0: W * (0.012 + r() * 0.02),
      w1: W * (0.05 + r() * 0.07),
      inc: (r() - 0.3) * W * 0.18,
      op: 0.08 + r() * 0.12,
      fase: r() * 6.28,
    }));
  }, [W, semilla]);

  const particulas = useMemo(() => {
    const r = azar(semilla * 13 + 1);
    return Array.from({ length: nParticulas }, () => ({
      x: r() * W,
      y: r() * H,
      rad: 0.8 + r() * 2.6,
      vel: 4 + r() * 16,
      deriva: (r() - 0.5) * 6,
      op: 0.15 + r() * 0.45,
      borroso: r() < 0.35,
    }));
  }, [W, H, nParticulas, semilla]);

  const luz = p.oscuro ? "255,255,255" : "255,255,255";
  const sueloY = f.sueloY ?? H * 0.86;

  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${arriba} 0%, ${abajo} 100%)` }}>
      {f.superficie ? (
        <AbsoluteFill
          style={{
            background: `linear-gradient(180deg, rgba(210,245,255,0.55) 0%, rgba(210,245,255,0.12) 9%, transparent 22%)`,
          }}
        />
      ) : null}

      {f.cuadricula ? <Cuadricula paso={typeof f.cuadricula === "number" ? f.cuadricula : 60} color={p.texto} W={W} H={H} /> : null}

      {conRayos ? (
        <svg width={W} height={H} style={{ position: "absolute", inset: 0, filter: `blur(${W / 120}px)` }}>
          <defs>
            <linearGradient id={`rayo-${semilla}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={`rgb(${luz})`} stopOpacity="1" />
              <stop offset="0.75" stopColor={`rgb(${luz})`} stopOpacity="0.15" />
              <stop offset="1" stopColor={`rgb(${luz})`} stopOpacity="0" />
            </linearGradient>
          </defs>
          {rayos.map((r, i) => {
            const giro = Math.sin(t * 0.35 + r.fase) * 2.2;
            const op = r.op * (1 - prof) * (0.75 + 0.25 * Math.sin(t * 0.6 + r.fase));
            const x1 = r.x + r.inc;
            return (
              <polygon
                key={i}
                transform={`rotate(${giro} ${r.x} 0)`}
                points={`${r.x - r.w0},-20 ${r.x + r.w0},-20 ${x1 + r.w1},${H} ${x1 - r.w1},${H}`}
                fill={`url(#rayo-${semilla})`}
                opacity={op}
              />
            );
          })}
        </svg>
      ) : null}

      {f.sol ? (
        <AbsoluteFill
          style={{
            background: `radial-gradient(circle at ${f.sol.x}px ${f.sol.y}px, rgba(220,244,255,0.95) 0px, rgba(150,210,240,0.55) ${f.sol.r * 0.55}px, rgba(90,160,200,0.18) ${f.sol.r}px, transparent ${f.sol.r * 1.9}px)`,
          }}
        />
      ) : null}

      {f.foco ? <Foco foco={f.foco} semilla={semilla} W={W} H={H} sueloY={f.suelo ? sueloY : H * 0.92} /> : null}

      {nParticulas > 0 ? (
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          <defs>
            <filter id={`desenfoque-${semilla}`}>
              <feGaussianBlur stdDeviation="2.2" />
            </filter>
          </defs>
          {particulas.map((q, i) => {
            const y = (((q.y - q.vel * t) % (H + 20)) + H + 20) % (H + 20) - 10;
            const x = q.x + Math.sin(t * 0.5 + i) * q.deriva;
            return (
              <circle
                key={i}
                cx={x}
                cy={y}
                r={q.borroso ? q.rad * 2.2 : q.rad}
                fill={p.oscuro ? "#dff4ff" : "#ffffff"}
                opacity={q.op * (p.oscuro ? 0.55 : 0.8) * (1 - prof * 0.4)}
                filter={q.borroso ? `url(#desenfoque-${semilla})` : undefined}
              />
            );
          })}
        </svg>
      ) : null}

      {f.suelo ? <Suelo tipo={f.suelo} W={W} H={H} y={sueloY} /> : null}
    </AbsoluteFill>
  );
};

const Foco: React.FC<{ foco: NonNullable<FondoT["foco"]>; semilla: number; W: number; H: number; sueloY: number }> = ({
  foco,
  semilla,
  W,
  sueloY,
}) => {
  const a = foco.ancho ?? 520;
  const i = foco.intensidad ?? 1;
  return (
    <svg width={W} height={sueloY + 80} style={{ position: "absolute", inset: 0, filter: `blur(${W / 110}px)` }}>
      <defs>
        <linearGradient id={`cono-${semilla}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity={0.5 * i} />
          <stop offset="1" stopColor="#ffffff" stopOpacity={0.12 * i} />
        </linearGradient>
        <radialGradient id={`charco-${semilla}`}>
          <stop offset="0" stopColor="#ffffff" stopOpacity={0.35 * i} />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <polygon
        points={`${foco.x - a * 0.12},-10 ${foco.x + a * 0.12},-10 ${foco.x + a / 2},${sueloY} ${foco.x - a / 2},${sueloY}`}
        fill={`url(#cono-${semilla})`}
      />
      <ellipse cx={foco.x} cy={sueloY} rx={a * 0.62} ry={a * 0.11} fill={`url(#charco-${semilla})`} />
    </svg>
  );
};

const Suelo: React.FC<{ tipo: "arena" | "oscuro"; W: number; H: number; y: number }> = ({ tipo, W, H, y }) => {
  const puntos: string[] = [];
  for (let x = 0; x <= W; x += W / 24) {
    const dy = Math.sin(x / (W / 7)) * 10 + Math.sin(x / (W / 17) + 1.3) * 6;
    puntos.push(`${x},${y + dy}`);
  }
  const relleno = tipo === "arena" ? "#b9a37a" : "#070c10";
  const filo = tipo === "arena" ? "#d6c39a" : "#0f171d";
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      <polygon points={`0,${H} ${puntos.join(" ")} ${W},${H}`} fill={relleno} />
      <polyline points={puntos.join(" ")} fill="none" stroke={filo} strokeWidth={6} opacity={0.8} />
    </svg>
  );
};

export const Vineta: React.FC<{ fuerza: number }> = ({ fuerza }) => (
  <AbsoluteFill
    style={{
      pointerEvents: "none",
      background: `radial-gradient(ellipse at 50% 45%, transparent 45%, rgba(0,0,0,${0.85 * fuerza}) 100%)`,
    }}
  />
);

// Grano fijo (no cambia por fotograma: barato de renderizar).
export const Grano: React.FC<{ cantidad: number }> = ({ cantidad }) => {
  const { width: W, height: H } = useVideoConfig();
  if (!cantidad) return null;
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: cantidad, mixBlendMode: "overlay" }}>
      <filter id="grano-fijo">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" />
      </filter>
      <rect width={W} height={H} filter="url(#grano-fijo)" />
    </svg>
  );
};

// Rejilla de cuaderno o de plano.
const Cuadricula: React.FC<{ paso: number; color: string; W: number; H: number }> = ({ paso, color, W, H }) => {
  const lineas: React.ReactNode[] = [];
  for (let x = paso; x < W; x += paso) lineas.push(<line key={`v${x}`} x1={x} y1={0} x2={x} y2={H} />);
  for (let y = paso; y < H; y += paso) lineas.push(<line key={`h${y}`} x1={0} y1={y} x2={W} y2={y} />);
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      <g stroke={color} strokeWidth={1} opacity={0.07}>
        {lineas}
      </g>
    </svg>
  );
};

// Superficie de agua con oleaje. Va en la capa «mundo» (se mueve con la cámara, como los
// barcos). Con delante=true se pinta otra vez, translúcida, ENCIMA de las figuras: lo que
// queda por debajo de la superficie se ve sumergido (una rueda que se hunde, una hélice).
export const Agua: React.FC<{ a: AguaT; p: Paleta; t: number; capa: "atras" | "delante" }> = ({ a, p, t, capa }) => {
  const { width: W, height: H } = useVideoConfig();
  const color = a.color ?? (p.oscuro ? "#1d4a63" : "#5d93b5");
  const A = a.oleaje ?? 8;
  const v = a.velocidad ?? 1;
  const x0 = -W * 0.6;
  const x1 = W * 1.6;
  const ola = (fase: number, amp: number, largo: number) => {
    const pts: string[] = [];
    for (let x = x0; x <= x1; x += 24) {
      const y = a.y + Math.sin(x / largo + t * 1.6 * v + fase) * amp + Math.sin(x / (largo * 0.43) - t * 1.1 * v + fase * 2) * amp * 0.35;
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return pts;
  };
  const fondoY = H * 2;
  if (capa === "delante") {
    const pts = ola(0, A, 90);
    return (
      <svg width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <polygon points={`${x0},${fondoY} ${pts.join(" ")} ${x1},${fondoY}`} fill={color} opacity={0.62} />
        <polyline points={pts.join(" ")} fill="none" stroke="#ffffff" strokeWidth={3} opacity={0.55} />
      </svg>
    );
  }
  const atras = ola(1.7, A * 0.8, 130);
  const media = ola(0, A, 90);
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <defs>
        <linearGradient id={`agua-${a.y}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={color} />
          <stop offset="1" stopColor={mezcla(color, "#0b1a24", 0.55)} />
        </linearGradient>
      </defs>
      <polygon points={`${x0},${fondoY} ${atras.join(" ")} ${x1},${fondoY}`} fill={mezcla(color, "#0b1a24", 0.25)} transform="translate(0,-10)" />
      <polygon points={`${x0},${fondoY} ${media.join(" ")} ${x1},${fondoY}`} fill={`url(#agua-${a.y})`} />
      <polyline points={media.join(" ")} fill="none" stroke="#ffffff" strokeWidth={3} opacity={0.5} />
    </svg>
  );
};
