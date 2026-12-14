#!/usr/bin/env node
// Hoja de contactos para revisar una escena SIN renderizar el vídeo entero:
// un fotograma por toma (al 70 % de cada una), en mosaico.
//
//   node scripts/revisar.mjs public/<carpeta>/escena.json [salida.png] [--en 3.2,7,12.5] [--escala 0.3]
//
// --en            segundos concretos en vez de uno por toma
// --solo-validar  solo comprueba la escena (archivos, tipos, tomas), sin renderizar
// Antes de renderizar VALIDA la escena: con errores, para. Después imprime qué
// casilla es qué toma: mírala con Read y corrige antes del render final.
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const args = process.argv.slice(2);
const opcion = (n, d) => {
  const i = args.indexOf(`--${n}`);
  return i < 0 ? d : args[i + 1];
};
const posicionales = args.filter((a, i) => !a.startsWith("--") && !args[i - 1]?.startsWith("--"));
const [rutaEscena, salida = path.join(path.dirname(posicionales[0] ?? "."), "revision.png")] = posicionales;
if (!rutaEscena) {
  console.error("uso: node scripts/revisar.mjs public/<carpeta>/escena.json [salida.png] [--en 3,7.5] [--escala 0.3]");
  process.exit(1);
}

const escena = JSON.parse(fs.readFileSync(rutaEscena, "utf8"));
const fps = escena.fps ?? 30;
const raiz = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");

// ---------- validación ----------
const TIPOS = new Set(["clip", "figura", "grupo", "texto", "pastilla", "lista", "sello", "circulo", "tachar", "etiqueta", "numero", "barra", "iconos", "regla", "tarjeta", "cota", "flecha", "svg", "sonido", "telefono", "codigo", "piezas", "globo", "anillo", "panel", "foto"]);
const errores = [];
const avisos = [];
const rutaDe = (src) =>
  /^(https?:)?\/\//.test(src) ? null : src.startsWith("/") ? path.join(raiz, "public", src.slice(1)) : path.join(raiz, "public", escena.carpeta ?? "", src);
const existe = (src, donde) => {
  const r = rutaDe(src);
  if (r && !fs.existsSync(r)) errores.push(`${donde}: no existe ${path.relative(raiz, r)}`);
};
const duracionAudio = (src) => {
  const r = rutaDe(src);
  if (!r || !fs.existsSync(r)) return null;
  const out = spawnSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", r], { encoding: "utf8" });
  return out.status === 0 ? Number(out.stdout.trim()) : null;
};

if (!escena.carpeta) errores.push("falta \"carpeta\" en la escena");
if (escena.carpeta && path.basename(path.dirname(path.resolve(rutaEscena))) !== escena.carpeta)
  avisos.push(`"carpeta" es "${escena.carpeta}" pero el escena.json está en ${path.dirname(rutaEscena)}`);
if (!Array.isArray(escena.tomas) || !escena.tomas.length) errores.push("no hay tomas");
if (escena.voz) existe(escena.voz, "voz");
if (escena.musica) existe(escena.musica, "musica");
(escena.tomas ?? []).forEach((t, i) => {
  const n = `toma ${i + 1}`;
  if (!(t.fin > t.inicio)) errores.push(`${n}: fin (${t.fin}) debe ser mayor que inicio (${t.inicio})`);
  const ant = escena.tomas[i - 1];
  if (i === 0 && t.inicio > 0) avisos.push(`${n}: empieza en ${t.inicio}s, antes queda negro`);
  if (ant && Math.abs(ant.fin - t.inicio) > 0.001)
    (t.inicio < ant.fin ? errores : avisos).push(`${n}: inicio ${t.inicio} ≠ fin de la anterior ${ant.fin} (${t.inicio < ant.fin ? "se solapan" : "hueco en negro"})`);
  const dur = t.fin - t.inicio;
  if (dur > 9) avisos.push(`${n}: dura ${dur.toFixed(1)}s (> 8 s: pártela o mete más eventos)`);
  (t.elementos ?? []).forEach((e, j) => {
    const d = `${n}, elemento ${j + 1} (${e.tipo})`;
    if (!TIPOS.has(e.tipo)) errores.push(`${d}: tipo desconocido`);
    if ((e.t0 ?? 0) >= dur) avisos.push(`${d}: t0 ${e.t0} no llega a verse (la toma dura ${dur.toFixed(2)}s; los t0 son relativos a la toma)`);
    if (e.src) existe(e.src, d);
    (e.partes ?? []).forEach((p) => existe(p.src, d));
    if (e.tipo === "iconos" && e.icono && !["persona", "circulo", "cuadro"].includes(e.icono)) existe(e.icono, d);
    if (e.tipo === "figura" || e.tipo === "grupo") if (!e.src && !e.partes?.length) errores.push(`${d}: sin src ni partes`);
    if (e.tipo === "clip") {
      if (!e.src) errores.push(`${d}: sin src`);
      const dc = e.src ? duracionAudio(e.src) : null; // ffprobe vale igual para vídeo
      const necesita = (Math.min(e.t1 ?? dur, dur) - (e.t0 ?? 0)) * (e.velocidad ?? 1) + (e.desde ?? 0);
      if (dc && !e.bucle && necesita > dc + 0.05)
        avisos.push(`${d}: el clip dura ${dc.toFixed(2)}s y la toma necesita ${necesita.toFixed(2)}s (se congela/queda en negro): baja "velocidad" a ${((dc - (e.desde ?? 0)) / (Math.min(e.t1 ?? dur, dur) - (e.t0 ?? 0))).toFixed(2)}, acorta la toma o pon "bucle"`);
    }
    (e.mensajes ?? []).forEach((m) => {
      if (m.imagen) existe(m.imagen, d);
      if (m.t0 >= dur) avisos.push(`${d}: mensaje «${(m.texto ?? "").slice(0, 30)}» t0 ${m.t0} fuera de la toma`);
    });
    if (e.tipo === "lista") (e.items ?? []).forEach((it) => it.t0 >= dur && avisos.push(`${d}: «${it.texto}» t0 ${it.t0} fuera de la toma`));
  });
});
const finEscena = Math.max(...(escena.tomas ?? []).map((t) => t.fin));
if (escena.voz) {
  const dv = duracionAudio(escena.voz);
  if (dv && Math.abs(dv - finEscena) > 0.3)
    avisos.push(`la voz dura ${dv.toFixed(2)}s y la última toma acaba en ${finEscena}s (${dv > finEscena ? "la voz se corta" : "queda silencio al final"})`);
}
for (const a of avisos) console.log(`aviso: ${a}`);
for (const e of errores) console.log(`ERROR: ${e}`);
if (errores.length) {
  console.log(`${errores.length} error(es): corrige la escena antes de revisar.`);
  process.exit(1);
}
console.log(`Escena válida: ${escena.tomas.length} tomas, ${finEscena}s${avisos.length ? `, ${avisos.length} aviso(s)` : ""}.`);
if (args.includes("--solo-validar")) process.exit(0);
// ---------------------------------
const escala = Number(opcion("escala", 0.3));
const momentos = opcion("en")
  ? opcion("en").split(",").map(Number).map((s) => ({ s, rotulo: `${s}s` }))
  : escena.tomas.map((t, i) => ({
      s: t.inicio + (t.fin - t.inicio) * 0.7,
      rotulo: `toma ${i + 1} (${t.inicio}–${t.fin}s)${t.nota ? ` · ${t.nota}` : ""}`,
    }));

console.log("Empaquetando…");
const serveUrl = await bundle({ entryPoint: path.join(raiz, "src/index.ts"), publicDir: path.join(raiz, "public") });
const composition = await selectComposition({ serveUrl, id: "Video", inputProps: escena });
fs.mkdirSync(path.dirname(path.resolve(salida)), { recursive: true });
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "revision-"));

for (const [i, m] of momentos.entries()) {
  const frame = Math.min(Math.max(0, Math.round(m.s * fps)), composition.durationInFrames - 1);
  await renderStill({
    composition,
    serveUrl,
    frame,
    inputProps: escena,
    output: path.join(tmp, `f${String(i).padStart(3, "0")}.jpeg`),
    imageFormat: "jpeg",
    scale: escala,
  });
  console.log(`  casilla ${i + 1}: ${m.rotulo}`);
}

const cols = Math.min(3, momentos.length);
const filas = Math.ceil(momentos.length / cols);
const ff = spawnSync(
  "ffmpeg",
  ["-y", "-v", "error", "-i", path.join(tmp, "f%03d.jpeg"), "-vf", `tile=${cols}x${filas}:padding=6:color=white`, "-frames:v", "1", salida],
  { stdio: "inherit" },
);
fs.rmSync(tmp, { recursive: true, force: true });
if (ff.status !== 0) process.exit(ff.status ?? 1);
console.log(`Hoja de contactos: ${path.resolve(salida)} (casillas de izquierda a derecha, de arriba abajo)`);
