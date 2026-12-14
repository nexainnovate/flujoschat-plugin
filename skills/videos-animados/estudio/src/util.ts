import { Easing, staticFile } from "remotion";
import type { Base } from "./tipos";

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
export const easeOut = Easing.out(Easing.cubic);
export const easeInOut = Easing.inOut(Easing.cubic);
export const easeIn = Easing.in(Easing.quad);

// progreso 0..1 de una animación que empieza en t0 y dura dur
export const prog = (t: number, t0: number, dur: number, ease: (x: number) => number = easeOut) =>
  ease(clamp(dur <= 0 ? 1 : (t - t0) / dur));

// Opacidad de un elemento con t0/t1/fundido. 0 = no se pinta.
export const visible = (e: Base, t: number, fundidoPorDefecto = 0.25) => {
  const t0 = e.t0 ?? 0;
  const f = e.fundido ?? fundidoPorDefecto;
  if (t < t0) return 0;
  if (e.t1 !== undefined && t >= e.t1) return 0;
  const entrada = t0 <= 0 && f > 0 ? 1 : clamp((t - t0) / Math.max(f, 1e-3));
  const salida = e.t1 === undefined ? 1 : clamp((e.t1 - t) / Math.max(f, 1e-3));
  return Math.min(entrada, salida);
};

// PRNG determinista: el render tiene que dar lo mismo en cada fotograma.
export const azar = (semilla: number) => {
  let a = semilla >>> 0 || 1;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let r = Math.imul(a ^ (a >>> 15), 1 | a);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
};

// "figuras/x.svg" = dentro de public/<carpeta>/ · "/comun/x.svg" = desde public/
// (para figuras que se reutilizan entre vídeos) · https://… = tal cual
export const archivo = (carpeta: string, src: string) => {
  if (/^(https?:)?\/\//.test(src)) return src;
  if (src.startsWith("/")) return staticFile(src.slice(1));
  return staticFile(`${carpeta}/${src}`.replace(/\/+/g, "/"));
};

// Mezcla dos colores hex (#rrggbb).
export const mezcla = (a: string, b: string, p: number) => {
  const h = (c: string) => {
    const s = c.replace("#", "");
    const n = s.length === 3 ? s.split("").map((x) => x + x).join("") : s;
    return [0, 2, 4].map((i) => parseInt(n.slice(i, i + 2), 16));
  };
  if (!a.startsWith("#") || !b.startsWith("#")) return p < 0.5 ? a : b;
  const [x, y] = [h(a), h(b)];
  const r = x.map((v, i) => Math.round(lerp(v, y[i], clamp(p))));
  return `#${r.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
};

export const conAlfa = (hex: string, alfa: number) => {
  if (!hex.startsWith("#")) return hex;
  const s = hex.replace("#", "");
  const n = s.length === 3 ? s.split("").map((x) => x + x).join("") : s;
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(n.slice(i, i + 2), 16));
  return `rgba(${r},${g},${b},${alfa})`;
};

// "*palabra*" → resaltado, "!palabra!" → alerta, "[palabra]" → en caja
export type Trozo = { texto: string; clase: "normal" | "res" | "alerta" | "caja" };
export const trocear = (texto: string): Trozo[] =>
  texto
    .split(/(\*[^*]+\*|![^!]+!|\[[^\]]+\])/g)
    .filter(Boolean)
    .map((s) => {
      if (/^\*[^*]+\*$/.test(s)) return { texto: s.slice(1, -1), clase: "res" as const };
      if (/^![^!]+!$/.test(s)) return { texto: s.slice(1, -1), clase: "alerta" as const };
      if (/^\[[^\]]+\]$/.test(s)) return { texto: s.slice(1, -1), clase: "caja" as const };
      return { texto: s, clase: "normal" as const };
    });
