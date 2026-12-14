import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, CalculateMetadataFunction, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { Barra, Circulo, Cota, Flecha, Iconos, Regla, SvgLibre, Tachar } from "./elementos/Graficos";
import { Clip } from "./elementos/Clip";
import { Anillo, Codigo, Foto, Globo, Panel, Piezas, Telefono } from "./elementos/Interfaz";
import { Figura, Grupo } from "./elementos/Figura";
import { Etiqueta, Lista, Numero, Pastilla, Sello, Tarjeta, Texto } from "./elementos/Textos";
import { Agua, Fondo, Grano, Vineta } from "./Fondo";
import { paletaDe } from "./temas";
import type { Elemento, Escena, Paleta, Toma as TomaT } from "./tipos";
import { archivo, clamp, easeInOut, lerp } from "./util";

export const calcularMetadatos: CalculateMetadataFunction<Escena> = ({ props }) => {
  const fps = props.fps ?? 30;
  const fin = Math.max(...props.tomas.map((t) => t.fin));
  return {
    fps,
    width: props.ancho ?? 1920,
    height: props.alto ?? 1080,
    durationInFrames: Math.max(1, Math.ceil(fin * fps)),
  };
};

export const Video: React.FC<Escena> = (escena) => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {escena.tomas.map((toma, i) => {
        const desde = Math.round(toma.inicio * fps);
        const hasta = Math.round(toma.fin * fps);
        return (
          <Sequence key={i} from={desde} durationInFrames={Math.max(1, hasta - desde)} name={`Toma ${i + 1}${toma.nota ? ` · ${toma.nota.slice(0, 40)}` : ""}`}>
            <Toma toma={toma} escena={escena} indice={i} />
          </Sequence>
        );
      })}
      {escena.voz ? <Audio src={archivo(escena.carpeta, escena.voz)} /> : null}
      {escena.musica ? <Audio src={archivo(escena.carpeta, escena.musica)} volume={escena.volumenMusica ?? 0.15} loop /> : null}
    </AbsoluteFill>
  );
};

const enMundo = (e: Elemento) =>
  "capa" in e && e.capa ? e.capa === "mundo" : e.tipo === "figura" || e.tipo === "grupo" || e.tipo === "clip";

const Toma: React.FC<{ toma: TomaT; escena: Escena; indice: number }> = ({ toma, escena, indice }) => {
  const frame = useCurrentFrame();
  const { fps, width: W, height: H } = useVideoConfig();
  const t = frame / fps;
  const dur = toma.fin - toma.inicio;
  const fondo = toma.fondo ?? {};
  const p = paletaDe(fondo.tema ?? escena.tema, escena.colores);

  const cam = toma.camara ?? {};
  const avance = easeInOut(clamp(t / Math.max(dur, 0.01)));
  const zoom = lerp(cam.zoomDe ?? 1, cam.zoomA ?? cam.zoomDe ?? 1, avance);
  const panX = lerp(0, cam.panX ?? 0, avance);
  const panY = lerp(0, cam.panY ?? 0, avance);

  const elementos = toma.elementos ?? [];
  const pinta = (e: Elemento, k: number) => dibujar(e, k, t, p, escena.carpeta, fps);

  let negro = 0;
  if (toma.entrada) negro = Math.max(negro, 1 - clamp(t / toma.entrada));
  if (toma.salida) negro = Math.max(negro, 1 - clamp((dur - t) / toma.salida));

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Fondo f={fondo} p={p} t={toma.inicio + t} semilla={indice + 1} />
      <AbsoluteFill
        style={{
          transformOrigin: `${cam.x ?? W / 2}px ${cam.y ?? H / 2}px`,
          transform: `translate(${panX}px, ${panY}px) scale(${zoom})`,
        }}
      >
        {fondo.agua ? <Agua a={fondo.agua} p={p} t={toma.inicio + t} capa="atras" /> : null}
        {elementos.filter(enMundo).map(pinta)}
        {fondo.agua?.delante ? <Agua a={fondo.agua} p={p} t={toma.inicio + t} capa="delante" /> : null}
      </AbsoluteFill>
      <Vineta fuerza={fondo.vineta ?? p.vineta} />
      <AbsoluteFill>{elementos.filter((e) => !enMundo(e)).map(pinta)}</AbsoluteFill>
      <Grano cantidad={escena.grano ?? (p.oscuro ? 0.06 : 0.03)} />
      {negro > 0 ? <AbsoluteFill style={{ background: "#000", opacity: negro }} /> : null}
    </AbsoluteFill>
  );
};

function dibujar(e: Elemento, k: number, t: number, p: Paleta, carpeta: string, fps: number): React.ReactNode {
  switch (e.tipo) {
    case "clip":
      return <Clip key={k} e={e} t={t} carpeta={carpeta} />;
    case "figura":
      return <Figura key={k} e={e} t={t} carpeta={carpeta} />;
    case "grupo":
      return <Grupo key={k} e={e} t={t} carpeta={carpeta} />;
    case "texto":
      return <Texto key={k} e={e} t={t} p={p} />;
    case "pastilla":
      return <Pastilla key={k} e={e} t={t} p={p} />;
    case "lista":
      return <Lista key={k} e={e} t={t} p={p} />;
    case "sello":
      return <Sello key={k} e={e} t={t} p={p} />;
    case "circulo":
      return <Circulo key={k} e={e} t={t} p={p} />;
    case "tachar":
      return <Tachar key={k} e={e} t={t} p={p} />;
    case "etiqueta":
      return <Etiqueta key={k} e={e} t={t} p={p} />;
    case "numero":
      return <Numero key={k} e={e} t={t} p={p} />;
    case "barra":
      return <Barra key={k} e={e} t={t} p={p} />;
    case "iconos":
      return <Iconos key={k} e={e} t={t} p={p} carpeta={carpeta} />;
    case "regla":
      return <Regla key={k} e={e} t={t} p={p} />;
    case "tarjeta":
      return <Tarjeta key={k} e={e} t={t} p={p} />;
    case "cota":
      return <Cota key={k} e={e} t={t} p={p} />;
    case "flecha":
      return <Flecha key={k} e={e} t={t} p={p} />;
    case "telefono":
      return <Telefono key={k} e={e} t={t} p={p} carpeta={carpeta} />;
    case "codigo":
      return <Codigo key={k} e={e} t={t} p={p} />;
    case "piezas":
      return <Piezas key={k} e={e} t={t} p={p} />;
    case "globo":
      return <Globo key={k} e={e} t={t} p={p} />;
    case "anillo":
      return <Anillo key={k} e={e} t={t} p={p} />;
    case "panel":
      return <Panel key={k} e={e} t={t} p={p} />;
    case "foto":
      return <Foto key={k} e={e} t={t} p={p} carpeta={carpeta} />;
    case "svg":
      return <SvgLibre key={k} e={e} t={t} />;
    case "sonido":
      return (
        <Sequence key={k} from={Math.round((e.t0 ?? 0) * fps)} layout="none">
          <Audio src={archivo(carpeta, e.src)} volume={e.volumen ?? 0.6} />
        </Sequence>
      );
    default: {
      const desconocido = (e as { tipo?: string }).tipo;
      throw new Error(`Elemento desconocido: "${desconocido}". Mira referencias/escena.md.`);
    }
  }
}
