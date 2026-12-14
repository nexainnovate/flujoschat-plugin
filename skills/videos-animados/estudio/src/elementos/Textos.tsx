import React from "react";
import { spring, useVideoConfig } from "remotion";
import { colorDeTono } from "../temas";
import type { Etiqueta as EtiquetaT, Lista as ListaT, Numero as NumeroT, Paleta, Pastilla as PastillaT, Sello as SelloT, Tarjeta as TarjetaT, Texto as TextoT } from "../tipos";
import { conAlfa, easeOut, lerp, prog, trocear, visible } from "../util";

const FUENTE = "Poppins, sans-serif";

const rebote = (t: number, t0: number, fps: number, rigidez = 180, amort = 13) =>
  spring({ frame: Math.max(0, (t - t0) * fps), fps, config: { stiffness: rigidez, damping: amort } });

// Pie de texto con palabras clave: *resaltado*, !alerta!, [en caja].
// No es un subtítulo completo: 1–6 palabras que remachan lo que dice la voz.
export const Texto: React.FC<{ e: TextoT; t: number; p: Paleta }> = ({ e, t, p }) => {
  const { width: W, height: H } = useVideoConfig();
  const op = visible(e, t, 0.22);
  if (op <= 0) return null;
  const vertical = H > W;
  const mayus = e.mayus ?? p.mayus;
  const tam = e.tam ?? (vertical ? 56 : mayus ? 30 : 46);
  const sube = lerp(14, 0, prog(t, e.t0 ?? 0, 0.35));
  const pos = e.pos ?? "abajo";
  const ancla: React.CSSProperties =
    e.x !== undefined && e.y !== undefined
      ? { left: e.x, top: e.y, transform: `translate(-50%, -50%) translateY(${sube}px)` }
      : pos === "arriba"
        ? { left: W / 2, top: H * (vertical ? 0.12 : 0.08), transform: `translate(-50%, 0) translateY(${sube}px)` }
        : pos === "centro"
          ? { left: W / 2, top: H / 2, transform: `translate(-50%, -50%) translateY(${sube}px)` }
          : { left: W / 2, bottom: H * (vertical ? 0.2 : 0.09), transform: `translate(-50%, 0) translateY(${sube}px)` };

  const trozos = trocear(e.texto);
  const totalPalabras = trozos.reduce(
    (n, z) => n + (z.clase === "caja" ? 1 : z.texto.trim().split(/\s+/).filter(Boolean).length),
    0,
  );
  let indice = 0;
  const durRevelado = e.dur ?? Math.min(1.2, totalPalabras * 0.18);

  return (
    <div
      style={{
        position: "absolute",
        ...ancla,
        maxWidth: e.ancho ?? W * 0.82,
        width: "max-content",
        textAlign: "center",
        fontFamily: FUENTE,
        fontWeight: e.peso ?? (mayus ? 700 : 600),
        fontSize: tam,
        lineHeight: 1.25,
        letterSpacing: mayus ? "0.06em" : "-0.01em",
        textTransform: mayus ? "uppercase" : "none",
        color: p.texto,
        textShadow: p.sombra ?? (p.oscuro ? "0 2px 14px rgba(0,0,0,0.55)" : "none"),
        opacity: op,
      }}
    >
      {trozos.map((z, i) =>
        // una caja [así] es un solo bloque; lo demás se trocea por palabras
        (z.clase === "caja" ? [z.texto] : z.texto.split(/(\s+)/)).map((pal, j) => {
          if (!pal.trim()) return <span key={`${i}-${j}`}>{pal}</span>;
          const n = indice++;
          const aparece =
            e.revelar === "palabra" ? prog(t, (e.t0 ?? 0) + (n / Math.max(1, totalPalabras)) * durRevelado, 0.15) : 1;
          const estilo: React.CSSProperties =
            z.clase === "res"
              ? { color: p.resaltado }
              : z.clase === "alerta"
                ? { color: p.alerta }
                : z.clase === "caja" && p.caja === "seleccion"
                  ? {
                      outline: `3px solid ${p.marcador}`,
                      outlineOffset: "0.08em",
                      padding: "0 0.12em",
                      fontWeight: 800,
                    }
                : z.clase === "caja"
                  ? {
                      background: p.oscuro ? p.texto : "#26262b",
                      color: p.oscuro ? "#111" : "#fff",
                      padding: "0.02em 0.22em",
                      borderRadius: "0.18em",
                    }
                  : {};
          return (
            <span key={`${i}-${j}`} style={{ ...estilo, opacity: aparece, display: "inline-block" }}>
              {pal}
            </span>
          );
        }),
      )}
    </div>
  );
};

const Check: React.FC<{ tam: number; color: string }> = ({ tam, color }) => (
  <svg width={tam} height={tam} viewBox="0 0 24 24" style={{ flex: "none" }}>
    <circle cx="12" cy="12" r="12" fill={color} />
    <path d="M6.5 12.5l3.6 3.6 7.4-8" stroke="#fff" strokeWidth="2.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// Pastilla: un dato corto. tono "rojo" para el dato que impacta.
export const Pastilla: React.FC<{ e: PastillaT; t: number; p: Paleta }> = ({ e, t, p }) => {
  const { fps } = useVideoConfig();
  const op = visible(e, t, 0.15);
  if (op <= 0) return null;
  const s = rebote(t, e.t0 ?? 0, fps);
  const tam = e.tam ?? 26;
  const tono = e.tono ? colorDeTono(p, e.tono, p.alerta) : null;
  return (
    <div
      style={{
        position: "absolute",
        left: e.x,
        top: e.y,
        transform: `translate(${lerp(-26, 0, s)}px, -50%) scale(${lerp(0.88, 1, s)})`,
        transformOrigin: "left center",
        opacity: op,
        display: "flex",
        alignItems: "center",
        gap: tam * 0.5,
        padding: `${tam * 0.45}px ${tam * 0.8}px`,
        borderRadius: tam * 0.45,
        background: tono ? conAlfa(tono, 0.9) : p.pastilla,
        border: `1px solid ${tono ? conAlfa(tono, 1) : p.borde}`,
        boxShadow: p.oscuro ? "0 6px 24px rgba(0,0,0,0.35)" : "0 6px 20px rgba(0,0,0,0.08)",
        color: tono ? "#fff" : p.pastillaTexto,
        fontFamily: FUENTE,
        fontWeight: 700,
        fontSize: tam,
        letterSpacing: p.mayus ? "0.05em" : "0",
        textTransform: p.mayus ? "uppercase" : "none",
        whiteSpace: "nowrap",
      }}
    >
      {e.check ? <Check tam={tam * 1.15} color={p.ok} /> : null}
      {e.texto}
    </div>
  );
};

// Lista de datos que se apilan, uno por golpe de voz. El último, en rojo.
export const Lista: React.FC<{ e: ListaT; t: number; p: Paleta }> = ({ e, t, p }) => {
  const tam = e.tam ?? 26;
  const hueco = e.hueco ?? tam * 2.6;
  return (
    <>
      {e.items.map((it, i) => (
        <Pastilla
          key={i}
          t={t}
          p={p}
          e={{ tipo: "pastilla", texto: it.texto, x: e.x, y: e.y + i * hueco, tam, tono: it.tono, check: it.check, t0: it.t0, t1: e.t1 }}
        />
      ))}
    </>
  );
};

// Sello: un veredicto («NUNCA SE PROBÓ», «LA REGLA»). Cae con rebote.
export const Sello: React.FC<{ e: SelloT; t: number; p: Paleta }> = ({ e, t, p }) => {
  const { fps } = useVideoConfig();
  const op = visible(e, t, 0.08);
  if (op <= 0) return null;
  const t0 = e.t0 ?? 0;
  const s = rebote(t, t0, fps, 260, 14);
  const temblor = t - t0 < 0.25 ? Math.sin((t - t0) * 90) * (1 - (t - t0) / 0.25) * 1.6 : 0;
  const color = colorDeTono(p, e.tono, p.alerta);
  const tam = e.tam ?? 34;
  return (
    <div
      style={{
        position: "absolute",
        left: e.x,
        top: e.y,
        transform: `translate(-50%, -50%) rotate(${(e.rotar ?? -7) + temblor}deg) scale(${lerp(1.6, 1, s)})`,
        opacity: op * Math.min(1, s * 1.5),
        border: `${Math.max(3, tam * 0.12)}px solid ${color}`,
        borderRadius: tam * 0.12,
        padding: `${tam * 0.12}px ${tam * 0.45}px`,
        color,
        background: p.oscuro ? "rgba(0,0,0,0.18)" : "rgba(255,255,255,0.5)",
        fontFamily: FUENTE,
        fontWeight: 800,
        fontSize: tam,
        letterSpacing: "0.08em",
        textTransform: "uppercase",
        whiteSpace: "nowrap",
      }}
    >
      {e.texto}
    </div>
  );
};

// Etiqueta de esquina: nombra el sujeto, la época o la fuente.
export const Etiqueta: React.FC<{ e: EtiquetaT; t: number; p: Paleta }> = ({ e, t, p }) => {
  const { width: W } = useVideoConfig();
  const op = visible(e, t, 0.3);
  if (op <= 0) return null;
  const tam = e.tam ?? 20;
  return (
    <div
      style={{
        position: "absolute",
        left: e.x ?? W * 0.035,
        top: e.y ?? W * 0.03,
        opacity: op,
        color: p.textoSuave,
        fontFamily: FUENTE,
        fontWeight: 600,
        fontSize: tam,
        letterSpacing: "0.12em",
        textTransform: "uppercase",
        paddingBottom: tam * 0.3,
        borderBottom: `2px solid ${p.textoSuave}`,
      }}
    >
      {e.texto}
    </div>
  );
};

// Tarjeta de nombre (para alineaciones de tamaño o personajes).
export const Tarjeta: React.FC<{ e: TarjetaT; t: number; p: Paleta }> = ({ e, t, p }) => {
  const op = visible(e, t, 0.25);
  if (op <= 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: e.x,
        top: e.y,
        width: e.ancho ?? 300,
        transform: `translate(-50%, ${lerp(10, 0, prog(t, e.t0 ?? 0, 0.35))}px)`,
        opacity: op,
        background: p.pastilla,
        borderLeft: `5px solid ${p.resaltado}`,
        borderRadius: 10,
        padding: "12px 16px",
        fontFamily: FUENTE,
        color: p.pastillaTexto,
      }}
    >
      <div style={{ fontWeight: 800, fontSize: 24, letterSpacing: "0.05em", textTransform: "uppercase" }}>{e.titulo}</div>
      {e.sub ? <div style={{ fontWeight: 500, fontSize: 18, opacity: 0.7, marginTop: 2 }}>{e.sub}</div> : null}
    </div>
  );
};

// Número grande que cuenta (906, 5.0M+, 236 dB).
export const Numero: React.FC<{ e: NumeroT; t: number; p: Paleta }> = ({ e, t, p }) => {
  const { fps } = useVideoConfig();
  const op = visible(e, t, 0.15);
  if (op <= 0) return null;
  const t0 = e.t0 ?? 0;
  const v = lerp(e.de ?? 0, e.a, prog(t, t0, e.dur ?? 1.2, easeOut));
  const fmt = new Intl.NumberFormat("es-PE", {
    minimumFractionDigits: e.decimales ?? 0,
    maximumFractionDigits: e.decimales ?? 0,
    useGrouping: e.agrupar ?? true,
  }).format(v);
  const tam = e.tam ?? 150;
  const s = rebote(t, t0, fps, 200, 15);
  return (
    <div
      style={{
        position: "absolute",
        left: e.x,
        top: e.y,
        transform: `translate(-50%, -50%) scale(${lerp(0.7, 1, s)})`,
        opacity: op,
        textAlign: "center",
        fontFamily: FUENTE,
        color: colorDeTono(p, e.tono, p.resaltado),
      }}
    >
      <div style={{ fontWeight: 800, fontSize: tam, lineHeight: 1, letterSpacing: "-0.02em", fontVariantNumeric: "tabular-nums" }}>
        {e.prefijo ?? ""}
        {fmt}
        {e.sufijo ?? ""}
      </div>
      {e.sub ? (
        <div
          style={{
            marginTop: tam * 0.12,
            fontWeight: 600,
            fontSize: tam * 0.2,
            color: p.texto,
            letterSpacing: p.mayus ? "0.08em" : 0,
            textTransform: p.mayus ? "uppercase" : "none",
          }}
        >
          {e.sub}
        </div>
      ) : null}
    </div>
  );
};
