import type { NombreTema, Paleta } from "./tipos";

// oceano: documental de fondo marino (oscuro, rayos de luz, partículas).
// noche:  oscuro neutro y cálido, para pruebas, fósiles, «expedientes».
// papel:  claro beige, para documentos, mapas, explicaciones tranquilas.
// claro:  blanco limpio, estilo «creador»: titulares con palabras en caja.
// marca:  la paleta de FlujosChat (superficie clara, acentos sky→cyan).
// consola: interfaz oscura con rejilla (vídeos de software); la [caja] es un recuadro
//         de selección azul, como en un editor de diseño.
// cine:   para tomas con CLIP de vídeo realista: texto blanco con sombra fuerte,
//         pastillas oscuras translúcidas, sin rayos ni partículas (el vídeo manda).
export const TEMAS: Record<NombreTema, Paleta> = {
  oceano: {
    arriba: "#163d52",
    abajo: "#050b11",
    texto: "#f3f1ea",
    textoSuave: "rgba(243,241,234,0.62)",
    resaltado: "#ff4d4d",
    alerta: "#ff4d4d",
    ok: "#43d17f",
    marcador: "#f3e15a",
    pastilla: "rgba(12,20,28,0.88)",
    pastillaTexto: "#f3f1ea",
    borde: "rgba(255,255,255,0.14)",
    rayos: true,
    particulas: true,
    vineta: 0.75,
    mayus: true,
    oscuro: true,
  },
  noche: {
    arriba: "#2b2721",
    abajo: "#100e0b",
    texto: "#f3efe6",
    textoSuave: "rgba(243,239,230,0.6)",
    resaltado: "#ff5a4a",
    alerta: "#ff5a4a",
    ok: "#43d17f",
    marcador: "#f3e15a",
    pastilla: "rgba(20,18,15,0.9)",
    pastillaTexto: "#f3efe6",
    borde: "rgba(255,255,255,0.14)",
    rayos: false,
    particulas: true,
    vineta: 0.7,
    mayus: true,
    oscuro: true,
  },
  papel: {
    arriba: "#f5efe3",
    abajo: "#e6dbc6",
    texto: "#1e1d1b",
    textoSuave: "rgba(30,29,27,0.55)",
    resaltado: "#e0453a",
    alerta: "#e0453a",
    ok: "#2f9e62",
    marcador: "#e2ab00",
    pastilla: "#ffffff",
    pastillaTexto: "#1e1d1b",
    borde: "rgba(0,0,0,0.12)",
    rayos: false,
    particulas: false,
    vineta: 0.25,
    mayus: false,
    oscuro: false,
  },
  claro: {
    arriba: "#ffffff",
    abajo: "#f1edef",
    texto: "#1f1f24",
    textoSuave: "rgba(31,31,36,0.55)",
    resaltado: "#ef3e4a",
    alerta: "#ef3e4a",
    ok: "#22a05a",
    marcador: "#f2b705",
    pastilla: "#ffffff",
    pastillaTexto: "#1f1f24",
    borde: "rgba(239,62,74,0.25)",
    rayos: false,
    particulas: false,
    vineta: 0.12,
    mayus: false,
    oscuro: false,
  },
  marca: {
    arriba: "#f8fafc",
    abajo: "#e0f2fe",
    texto: "#0f172a",
    textoSuave: "rgba(15,23,42,0.55)",
    resaltado: "#0284c7",
    alerta: "#ef4444",
    ok: "#10b981",
    marcador: "#06b6d4",
    pastilla: "#ffffff",
    pastillaTexto: "#0f172a",
    borde: "rgba(2,132,199,0.2)",
    rayos: false,
    particulas: false,
    vineta: 0.1,
    mayus: false,
    oscuro: false,
  },
  consola: {
    arriba: "#121418",
    abajo: "#07080a",
    texto: "#f4f4f5",
    textoSuave: "rgba(244,244,245,0.55)",
    resaltado: "#ffffff",
    alerta: "#f472b6",
    ok: "#22c55e",
    marcador: "#3b82f6",
    pastilla: "rgba(18,20,24,0.92)",
    pastillaTexto: "#f4f4f5",
    borde: "rgba(255,255,255,0.14)",
    rayos: false,
    particulas: false,
    vineta: 0.45,
    mayus: false,
    oscuro: true,
    caja: "seleccion",
  },
  cine: {
    arriba: "#111111",
    abajo: "#000000",
    texto: "#ffffff",
    textoSuave: "rgba(255,255,255,0.75)",
    resaltado: "#ffc83d",
    alerta: "#ff5a4a",
    ok: "#43d17f",
    marcador: "#ffc83d",
    pastilla: "rgba(0,0,0,0.62)",
    pastillaTexto: "#ffffff",
    borde: "rgba(255,255,255,0.22)",
    rayos: false,
    particulas: false,
    vineta: 0.45,
    mayus: true,
    oscuro: true,
    sombra: "0 2px 6px rgba(0,0,0,0.9), 0 0 28px rgba(0,0,0,0.7)",
  },
};

export const paletaDe = (tema: NombreTema | undefined, extra?: Partial<Paleta>): Paleta => ({
  ...(TEMAS[tema ?? "oceano"] ?? TEMAS.oceano),
  ...(extra ?? {}),
});

export const colorDeTono = (p: Paleta, tono: string | undefined, porDefecto: string): string => {
  if (!tono) return porDefecto;
  if (tono === "rojo") return p.alerta;
  if (tono === "verde") return p.ok;
  if (tono === "amarillo") return p.marcador;
  if (tono === "blanco") return p.texto;
  if (tono === "resaltado") return p.resaltado;
  return tono; // un color CSS cualquiera
};
