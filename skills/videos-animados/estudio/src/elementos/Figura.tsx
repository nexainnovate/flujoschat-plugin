import React from "react";
import { Img } from "remotion";
import type { Figura as FiguraT, Grupo as GrupoT } from "../tipos";
import { archivo, azar, easeIn, easeInOut, lerp, prog, visible } from "../util";

const TAU = Math.PI * 2;

// Una figura plana (SVG) animada como recorte: flota, cabecea, avanza,
// y cada PARTE (cola, aleta, mandíbula) oscila sobre su pivote.
// Todas las partes comparten el mismo viewBox, así encajan solas.
export const Figura: React.FC<{ e: Omit<FiguraT, "tipo">; t: number; carpeta: string }> = ({ e, t, carpeta }) => {
  const op = visible(e, t, 0.3);
  if (op <= 0) return null;

  let x = e.x;
  let y = e.y;
  if (e.nadar) {
    x += (e.nadar.vx ?? 0) * t;
    y += (e.nadar.vy ?? 0) * t;
  }
  if (e.ir) {
    const p = prog(t, e.ir.t0 ?? 0, e.ir.dur ?? 1.5, easeInOut);
    x = lerp(x, e.ir.x, p);
    y = lerp(y, e.ir.y, p);
  }
  const periodo = e.periodo ?? 2.4;
  const fase = e.fase ?? 0;
  const onda = (t / periodo) * TAU + fase;
  y += Math.sin(onda) * (e.balanceo ?? 6);
  const rot = (e.rotar ?? 0) + Math.sin(onda + 1.1) * (e.cabeceo ?? 1.5) + (e.girar ?? 0) * t;

  let escala = e.escala ?? 1;
  if (e.acercar) {
    const p = prog(t, e.acercar.t0 ?? 0, e.acercar.dur ?? 2, easeIn);
    escala *= lerp(e.acercar.de ?? 0.08, e.acercar.a ?? 1, p);
  }

  const filtros: string[] = [];
  let opacidad = (e.opacidad ?? 1) * op;
  if (e.modo === "silueta") filtros.push("brightness(0)");
  if (e.modo === "fantasma") opacidad *= 0.3;
  if (e.modo === "brillo") filtros.push("drop-shadow(0 0 22px rgba(255,255,255,0.55))");
  if (e.oscurecer) filtros.push(`brightness(${1 - e.oscurecer})`);

  const partes = e.partes ?? (e.src ? [{ src: e.src }] : []);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: e.ancho ?? 400,
        transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${escala * (e.espejo ? -1 : 1)}, ${escala})`,
        opacity: opacidad,
        filter: filtros.length ? filtros.join(" ") : undefined,
      }}
    >
      {partes.map((parte, i) => {
        const giro =
          (parte.vaiven ? Math.sin((t / (parte.periodo ?? 1.2)) * TAU + (parte.fase ?? 0)) * parte.vaiven : 0) +
          (parte.girar ?? 0) * t;
        const [px, py] = parte.pivote ?? [0.5, 0.5];
        const trans: string[] = [];
        if (parte.mover) {
          const m = Math.sin((t / (parte.mover.periodo ?? 1.2)) * TAU + (parte.mover.fase ?? 0));
          trans.push(`translate(${(parte.mover.dx ?? 0) * m * 100}%, ${(parte.mover.dy ?? 0) * m * 100}%)`);
        }
        if (giro) trans.push(`rotate(${giro}deg)`);
        // una hélice vista de lado: sus palas se acortan y se alargan al girar
        if (parte.girarDeLado) trans.push(`scaleY(${Math.cos((t / parte.girarDeLado) * TAU)})`);
        // la primera parte da el tamaño a la figura: aunque aún no toque verla, ocupa su sitio
        const opParte = visible({ t0: parte.t0, t1: parte.t1 }, t, parte.fundido ?? 0.25);
        return (
          <Img
            key={i}
            src={archivo(carpeta, parte.src)}
            style={{
              ...(i === 0
                ? { display: "block", width: "100%", position: "relative" }
                : { position: "absolute", left: 0, top: 0, width: "100%", height: "100%" }),
              transformOrigin: `${px * 100}% ${py * 100}%`,
              transform: trans.length ? trans.join(" ") : undefined,
              opacity: opParte,
            }}
          />
        );
      })}
    </div>
  );
};

// Cardumen / bandada / multitud: la misma figura repetida con variación.
export const Grupo: React.FC<{ e: GrupoT; t: number; carpeta: string }> = ({ e, t, carpeta }) => {
  const r = azar(e.semilla ?? 7);
  const n = e.cantidad ?? 8;
  const area = e.area ?? { ancho: 500, alto: 220 };
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const dx = (r() - 0.5) * area.ancho;
        const dy = (r() - 0.5) * area.alto;
        const esc = (e.escala ?? 1) * (0.6 + r() * 0.5);
        const fase = r() * TAU;
        const vel = 0.85 + r() * 0.3;
        return (
          <Figura
            key={i}
            carpeta={carpeta}
            t={t}
            e={{
              ...e,
              x: e.x + dx,
              y: e.y + dy,
              escala: esc,
              fase,
              nadar: e.nadar ? { vx: (e.nadar.vx ?? 0) * vel, vy: (e.nadar.vy ?? 0) * vel } : undefined,
            }}
          />
        );
      })}
    </>
  );
};
