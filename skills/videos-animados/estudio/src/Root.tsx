import { loadFont } from "@remotion/fonts";
import React from "react";
import { Composition, staticFile } from "remotion";
import ejemplo from "../public/ejemplo/escena.json";
import type { Escena } from "./tipos";
import { calcularShort, Short, type ShortProps } from "./Short";
import { calcularMetadatos, Video } from "./Video";

for (const [peso, archivo] of [
  ["400", "Poppins-Regular.ttf"],
  ["500", "Poppins-Medium.ttf"],
  ["600", "Poppins-SemiBold.ttf"],
  ["700", "Poppins-Bold.ttf"],
  ["800", "Poppins-ExtraBold.ttf"],
] as const) {
  loadFont({ family: "Poppins", url: staticFile(`fuentes/${archivo}`), weight: peso });
}

// Un único «Video»: la escena llega por --props=public/<carpeta>/escena.json.
// Sin --props se ve el ejemplo.
// «Short»: vertical 1080×1920 recortado de un vídeo YA renderizado (props de _fuente/shorts.py).
const shortVacio: ShortProps = { fuente: "helice/shorts/fuente.mp4", tramos: [{ ini: 0, fin: 3 }], titulo: "Short de *prueba*", subs: [] };

export const RemotionRoot: React.FC = () => (
  <>
  <Composition
    id="Video"
    component={Video}
    defaultProps={ejemplo as Escena}
    calculateMetadata={calcularMetadatos}
    durationInFrames={300}
    fps={30}
    width={1920}
    height={1080}
  />
  <Composition
    id="Short"
    component={Short}
    defaultProps={shortVacio}
    calculateMetadata={calcularShort}
    durationInFrames={90}
    fps={30}
    width={1080}
    height={1920}
  />
  </>
);
