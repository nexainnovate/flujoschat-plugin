import React from "react";
import {
  AbsoluteFill,
  CalculateMetadataFunction,
  Freeze,
  OffthreadVideo,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Grano } from "./Fondo";
import { clamp, easeOut } from "./util";

// Short vertical (TikTok/Reels) recortado de un vídeo horizontal YA renderizado.
// Props generadas por public/<carpeta>/_fuente/shorts.py (tramos + subtítulos por palabra).

type Tramo = { ini: number; fin: number }; // segundos del MP4 fuente
type Golpe = { ini: number; fin: number; palabras: { p: string; ini: number }[] }; // segundos del short
export type ShortProps = {
  fuente: string; // ruta dentro de public/
  fps?: number;
  tramos: Tramo[];
  etiqueta?: string;
  titulo: string; // *así* se resalta
  cierre?: string;
  cola?: number; // segundos de cierre con la imagen congelada
  subs: Golpe[];
};

const W = 1080;
const PAPEL_ARRIBA = "#f5efe3";
const PAPEL_ABAJO = "#e3d6bd";
const TINTA = "#1e1d1b";
const NARANJA = "#d4600c";

// Zonas (TikTok tapa ~180 px arriba, la descripción abajo y los botones a la derecha).
// La tarjeta es algo más alta que 16:9: el vídeo llena el alto y se recorta un 6 % por cada
// lado (~116 px de 1920), así la animación sale un 14 % más grande. Más recorte corta textos:
// en la hélice hay listas y barras en x = 140–180.
const TITULO_Y = 215;
const TITULO_ALTO = 400;
const VIDEO_ANCHO = 1000;
const VIDEO_ALTO = 640;
const VIDEO_ESCALADO = Math.round((VIDEO_ALTO * 1920) / 1080);
const VIDEO_Y = TITULO_Y + TITULO_ALTO + 25;
const SUBS_Y = VIDEO_Y + VIDEO_ALTO + 38;
const estiloVideo: React.CSSProperties = {
  position: "absolute",
  top: 0,
  height: VIDEO_ALTO,
  width: VIDEO_ESCALADO,
  left: (VIDEO_ANCHO - VIDEO_ESCALADO) / 2,
};

const framesDe = (s: number, fps: number) => Math.round(s * fps);

export const calcularShort: CalculateMetadataFunction<ShortProps> = ({ props }) => {
  const fps = props.fps ?? 30;
  const voz = props.tramos.reduce((a, t) => a + framesDe(t.fin - t.ini, fps), 0);
  return { fps, width: W, height: 1920, durationInFrames: voz + framesDe(props.cola ?? 1.5, fps) };
};

export const Short: React.FC<ShortProps> = (props) => {
  const { fps } = useVideoConfig();
  const frame = useCurrentFrame();
  const t = frame / fps;
  const src = staticFile(props.fuente);

  let desde = 0;
  const tramos = props.tramos.map((tr) => {
    const dur = framesDe(tr.fin - tr.ini, fps);
    const r = { ...tr, desde, dur };
    desde += dur;
    return r;
  });
  const finVoz = desde;
  const ultimo = props.tramos[props.tramos.length - 1];
  const fundido = 3; // frames de fundido de audio en cada corte

  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${PAPEL_ARRIBA}, ${PAPEL_ABAJO})`, fontFamily: "Poppins" }}>
      <Grano cantidad={0.035} />
      <Cabecera etiqueta={props.etiqueta} titulo={props.titulo} t={t} />

      <div
        style={{
          position: "absolute",
          left: (W - VIDEO_ANCHO) / 2,
          top: VIDEO_Y,
          width: VIDEO_ANCHO,
          height: VIDEO_ALTO,
          borderRadius: 30,
          overflow: "hidden",
          background: "#000",
          boxShadow: "0 22px 60px rgba(70,45,10,0.30), 0 0 0 4px rgba(255,255,255,0.65)",
          transform: `scale(${interpolate(frame, [0, 10], [0.94, 1], { extrapolateRight: "clamp", easing: easeOut })})`,
        }}
      >
        {tramos.map((tr, i) => (
          <Sequence key={i} from={tr.desde} durationInFrames={tr.dur} layout="none">
            <OffthreadVideo
              src={src}
              trimBefore={framesDe(tr.ini, fps)}
              style={estiloVideo}
              volume={(f) => Math.min(1, (f + 1) / fundido, (tr.dur - f) / fundido)}
            />
          </Sequence>
        ))}
        <Sequence from={finVoz} layout="none">
          <Freeze frame={0}>
            <OffthreadVideo src={src} trimBefore={framesDe(ultimo.fin, fps) - 2} muted style={estiloVideo} />
          </Freeze>
        </Sequence>
      </div>

      <Subtitulos subs={props.subs} t={t} hasta={props.cierre ? finVoz / fps - 0.2 : Infinity} />
      {props.cierre ? <Cierre texto={props.cierre} t={t} desde={finVoz / fps - 0.2} /> : null}
    </AbsoluteFill>
  );
};

// «texto *resaltado* texto» → trozos
const trozos = (s: string) => s.split(/(\*[^*]+\*)/).filter(Boolean).map((x) => (x.startsWith("*") ? { t: x.slice(1, -1), r: true } : { t: x, r: false }));

const Cabecera: React.FC<{ etiqueta?: string; titulo: string; t: number }> = ({ etiqueta, titulo, t }) => {
  const a = easeOut(clamp(t / 0.45));
  // El tamaño lo marca la línea más larga (los saltos los pone el título con \n).
  const largo = Math.max(...titulo.replace(/\*/g, "").split("\n").map((l) => l.length));
  const tam = Math.min(88, Math.floor(1000 / (largo * 0.62)));
  return (
    <div
      style={{
        position: "absolute",
        left: 40,
        right: 40,
        top: TITULO_Y,
        height: TITULO_ALTO,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 26,
      }}
    >
      {etiqueta ? (
        <div
          style={{
            opacity: a,
            fontSize: 30,
            fontWeight: 700,
            letterSpacing: 3,
            textTransform: "uppercase",
            color: NARANJA,
            border: `3px solid ${NARANJA}`,
            borderRadius: 999,
            padding: "8px 26px",
          }}
        >
          {etiqueta}
        </div>
      ) : null}
      <div
        style={{
          opacity: a,
          transform: `translateY(${(1 - a) * 30}px)`,
          fontSize: tam,
          lineHeight: 1.1,
          fontWeight: 800,
          color: TINTA,
          textAlign: "center",
          textWrap: "balance",
          whiteSpace: "pre-line",
          letterSpacing: -1,
        }}
      >
        {trozos(titulo).map((x, i) =>
          x.r ? (
            <span key={i} style={{ color: NARANJA }}>
              {x.t}
            </span>
          ) : (
            <span key={i}>{x.t}</span>
          ),
        )}
      </div>
    </div>
  );
};

const Subtitulos: React.FC<{ subs: Golpe[]; t: number; hasta: number }> = ({ subs, t, hasta }) => {
  const g = t < hasta ? subs.find((s) => t >= s.ini && t < s.fin) : undefined;
  if (!g) return null;
  const pop = easeOut(clamp((t - g.ini) / 0.12));
  let activa = 0;
  g.palabras.forEach((w, i) => {
    if (t >= w.ini) activa = i;
  });
  return (
    <div
      style={{
        position: "absolute",
        left: 70,
        right: 70,
        top: SUBS_Y,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        columnGap: 22,
        rowGap: 4,
        fontSize: 76,
        lineHeight: 1.12,
        fontWeight: 800,
        textTransform: "uppercase",
        transform: `scale(${0.9 + 0.1 * pop})`,
        opacity: 0.4 + 0.6 * pop,
      }}
    >
      {g.palabras.map((w, i) => (
        <span
          key={i}
          style={{
            color: i === activa ? "#fff" : TINTA,
            background: i === activa ? NARANJA : "transparent",
            borderRadius: 16,
            padding: "0 14px",
          }}
        >
          {w.p}
        </span>
      ))}
    </div>
  );
};

const Cierre: React.FC<{ texto: string; t: number; desde: number }> = ({ texto, t, desde }) => {
  if (t < desde) return null;
  const a = easeOut(clamp((t - desde) / 0.35));
  return (
    <div
      style={{
        position: "absolute",
        left: 90,
        right: 90,
        top: SUBS_Y + 10,
        display: "flex",
        justifyContent: "center",
        opacity: a,
        transform: `translateY(${(1 - a) * 24}px)`,
      }}
    >
      <div
        style={{
          background: TINTA,
          color: "#fff",
          fontSize: 46,
          fontWeight: 700,
          lineHeight: 1.2,
          textAlign: "center",
          borderRadius: 26,
          padding: "22px 40px",
          textWrap: "balance",
        }}
      >
        {texto}
      </div>
    </div>
  );
};
