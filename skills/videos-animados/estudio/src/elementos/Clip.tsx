import { Video } from "@remotion/media";
import React from "react";
import { AbsoluteFill, Sequence, useVideoConfig } from "remotion";
import type { Clip as ClipT } from "../tipos";
import { archivo, visible } from "../util";

// Un clip de vídeo (realista, generado o grabado) como fondo de la toma o en un
// recuadro. Por defecto ocupa todo el lienzo, recortado para cubrirlo, y va MUDO:
// la voz en off manda. El clip empieza a sonar/moverse cuando aparece (t0).
export const Clip: React.FC<{ e: ClipT; t: number; carpeta: string }> = ({ e, t, carpeta }) => {
  const { fps, width: W, height: H } = useVideoConfig();
  const op = visible(e, t, 0) * (e.opacidad ?? 1);
  if (op <= 0) return null;
  const ancho = e.ancho ?? W;
  const alto = e.alto ?? H;
  const x = e.x ?? W / 2;
  const y = e.y ?? H / 2;
  const desde = Math.round((e.t0 ?? 0) * fps);
  return (
    <Sequence from={desde} layout="none">
      <div
        style={{
          position: "absolute",
          left: x - ancho / 2,
          top: y - alto / 2,
          width: ancho,
          height: alto,
          opacity: op,
          overflow: "hidden",
          borderRadius: e.radio ?? 0,
        }}
      >
        <Video
          src={archivo(carpeta, e.src)}
          trimBefore={e.desde ? Math.round(e.desde * fps) : undefined}
          playbackRate={e.velocidad ?? 1}
          volume={e.volumen ?? 0}
          muted={!e.volumen}
          loop={e.bucle ?? false}
          objectFit={e.ajuste === "contener" ? "contain" : "cover"}
          style={{ width: "100%", height: "100%" }}
        />
        {e.oscurecer ? <AbsoluteFill style={{ background: "#000", opacity: e.oscurecer }} /> : null}
      </div>
    </Sequence>
  );
};
