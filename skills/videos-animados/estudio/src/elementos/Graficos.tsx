import React from "react";
import { Img, useVideoConfig } from "remotion";
import { colorDeTono } from "../temas";
import type { Barra as BarraT, Circulo as CirculoT, Cota as CotaT, Flecha as FlechaT, Iconos as IconosT, Paleta, Regla as ReglaT, SvgLibre as SvgLibreT, Tachar as TacharT } from "../tipos";
import { archivo, azar, easeInOut, easeOut, lerp, prog, visible } from "../util";

const FUENTE = "Poppins, sans-serif";

const Lienzo: React.FC<{ children: React.ReactNode; opacity?: number }> = ({ children, opacity = 1 }) => {
  const { width: W, height: H } = useVideoConfig();
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible", opacity }}>
      {children}
    </svg>
  );
};

// Círculo de rotulador hecho a mano que se dibuja solo (señala un detalle).
export const Circulo: React.FC<{ e: CirculoT; t: number; p: Paleta }> = ({ e, t, p }) => {
  const op = visible(e, t, 0.01);
  if (op <= 0) return null;
  const r = azar(e.semilla ?? Math.round(e.x * 7 + e.y));
  const rx = e.rx ?? 120;
  const ry = e.ry ?? rx * 0.8;
  const inicio = r() * Math.PI * 2;
  const f1 = r() * 6;
  const f2 = r() * 6;
  const pts: [number, number][] = [];
  const N = 56;
  for (let i = 0; i <= N; i++) {
    const a = inicio + (i / N) * Math.PI * 2 * 1.1; // da un poco más de una vuelta
    const k = 1 + 0.045 * Math.sin(3 * a + f1) + 0.03 * Math.sin(5 * a + f2) + 0.06 * (i / N);
    pts.push([e.x + Math.cos(a) * rx * k, e.y + Math.sin(a) * ry * k]);
  }
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [x, y] = pts[i];
    const [nx, ny] = pts[i + 1];
    d += ` Q${x},${y} ${(x + nx) / 2},${(y + ny) / 2}`;
  }
  const avance = prog(t, e.t0 ?? 0, e.dur ?? 0.45, easeInOut);
  return (
    <Lienzo opacity={op}>
      <path
        d={d}
        pathLength={1}
        fill="none"
        stroke={colorDeTono(p, e.tono, p.marcador)}
        strokeWidth={e.grosor ?? 5}
        strokeLinecap="round"
        strokeDasharray="1 1"
        strokeDashoffset={1 - avance}
      />
    </Lienzo>
  );
};

// Aspa roja: descarta una idea.
export const Tachar: React.FC<{ e: TacharT; t: number; p: Paleta }> = ({ e, t, p }) => {
  const op = visible(e, t, 0.01);
  if (op <= 0) return null;
  const s = (e.tam ?? 160) / 2;
  const t0 = e.t0 ?? 0;
  const a1 = prog(t, t0, 0.18);
  const a2 = prog(t, t0 + 0.14, 0.18);
  const color = colorDeTono(p, e.tono, p.alerta);
  const linea = (x1: number, y1: number, x2: number, y2: number, a: number) => (
    <path
      d={`M${x1},${y1} L${x2},${y2}`}
      pathLength={1}
      stroke={color}
      strokeWidth={Math.max(6, s * 0.09)}
      strokeLinecap="round"
      strokeDasharray="1 1"
      strokeDashoffset={1 - a}
    />
  );
  return (
    <Lienzo opacity={op}>
      {linea(e.x - s, e.y - s, e.x + s, e.y + s, a1)}
      {linea(e.x + s, e.y - s, e.x - s, e.y + s, a2)}
    </Lienzo>
  );
};

// Medidor: barra verde→amarillo→rojo que se llena con su número.
export const Barra: React.FC<{ e: BarraT; t: number; p: Paleta }> = ({ e, t, p }) => {
  const op = visible(e, t, 0.2);
  if (op <= 0) return null;
  const ancho = e.ancho ?? 900;
  const alto = 30;
  const a = prog(t, e.t0 ?? 0, e.dur ?? 1.4, easeOut);
  return (
    <div style={{ position: "absolute", left: e.x, top: e.y, width: ancho, opacity: op, fontFamily: FUENTE, color: p.texto }}>
      {e.titulo ? (
        <div style={{ fontWeight: 700, fontSize: 24, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 14, color: p.textoSuave }}>
          {e.titulo}
        </div>
      ) : null}
      <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
        <div style={{ position: "relative", flex: 1, height: alto, borderRadius: alto, background: p.oscuro ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.08)", overflow: "hidden" }}>
          <div
            style={{
              position: "absolute",
              inset: 0,
              width: `${Math.max(0, Math.min(1, e.valor)) * a * 100}%`,
              borderRadius: alto,
              background: `linear-gradient(90deg, ${p.ok}, ${p.marcador}, ${p.alerta})`,
              backgroundSize: `${ancho}px 100%`,
            }}
          />
        </div>
        {e.numero !== undefined ? (
          <div style={{ fontWeight: 800, fontSize: 64, minWidth: 220, fontVariantNumeric: "tabular-nums" }}>
            {Math.round(e.numero * a).toLocaleString("es-PE")}
            {e.unidad ? <span style={{ fontSize: 30, marginLeft: 8, color: p.textoSuave }}>{e.unidad}</span> : null}
          </div>
        ) : null}
      </div>
    </div>
  );
};

const Persona: React.FC<{ color: string }> = ({ color }) => (
  <svg viewBox="0 0 24 24" width="100%" height="100%">
    <circle cx="12" cy="6" r="4.2" fill={color} />
    <path d="M4 23c0-6 3.6-9.5 8-9.5s8 3.5 8 9.5z" fill={color} />
  </svg>
);

// Isotipo: una rejilla de iconos que se llena (cada icono = N unidades).
export const Iconos: React.FC<{ e: IconosT; t: number; p: Paleta; carpeta: string }> = ({ e, t, p, carpeta }) => {
  const op = visible(e, t, 0.2);
  if (op <= 0) return null;
  const cols = e.cols ?? 10;
  const celda = e.celda ?? 54;
  const dur = e.dur ?? 1.4;
  const t0 = e.t0 ?? 0;
  const color = colorDeTono(p, e.tono, p.texto);
  const filas = Math.ceil(e.cantidad / cols);
  return (
    <div style={{ position: "absolute", left: e.x, top: e.y, opacity: op, fontFamily: FUENTE }}>
      <div style={{ position: "relative", width: cols * celda, height: filas * celda }}>
        {Array.from({ length: e.cantidad }, (_, i) => {
          const a = prog(t, t0 + (i / e.cantidad) * dur, 0.2);
          const perdido = e.perdidos && i >= e.perdidos.desde ? prog(t, e.perdidos.t, 0.4) : 0;
          const c = perdido > 0.5 ? p.alerta : color;
          const lado = celda * 0.78;
          const icono = e.icono ?? "persona";
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: (i % cols) * celda,
                top: Math.floor(i / cols) * celda,
                width: lado,
                height: lado,
                opacity: a * lerp(1, 0.35, perdido),
                transform: `scale(${lerp(0.4, 1, a)})`,
              }}
            >
              {icono === "persona" ? (
                <Persona color={c} />
              ) : icono === "circulo" ? (
                <div style={{ width: "100%", height: "100%", borderRadius: "50%", background: c }} />
              ) : icono === "cuadro" ? (
                <div style={{ width: "100%", height: "100%", borderRadius: lado * 0.18, background: c }} />
              ) : (
                <Img src={archivo(carpeta, icono)} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
              )}
            </div>
          );
        })}
      </div>
      {e.leyenda ? (
        <div style={{ marginTop: 18, fontSize: 22, fontWeight: 600, color: p.textoSuave, letterSpacing: "0.06em", textTransform: p.mayus ? "uppercase" : "none" }}>
          {e.leyenda}
        </div>
      ) : null}
    </div>
  );
};

// Regla de alturas: líneas horizontales con su medida (para comparar tamaños).
export const Regla: React.FC<{ e: ReglaT; t: number; p: Paleta }> = ({ e, t, p }) => {
  const { width: W } = useVideoConfig();
  const op = visible(e, t, 0.3);
  if (op <= 0) return null;
  const x0 = e.x0 ?? W * 0.08;
  const x1 = e.x1 ?? W * 0.92;
  const a = prog(t, e.t0 ?? 0, 0.7, easeInOut);
  return (
    <Lienzo opacity={op}>
      {e.lineas.map((l, i) => (
        <g key={i}>
          <line x1={x0} y1={l.y} x2={lerp(x0, x1, a)} y2={l.y} stroke={p.textoSuave} strokeWidth={2} strokeDasharray="10 10" opacity={0.6} />
          <text x={x0} y={l.y - 12} fill={p.textoSuave} fontFamily={FUENTE} fontWeight={600} fontSize={20} letterSpacing="0.08em">
            {l.texto}
          </text>
        </g>
      ))}
    </Lienzo>
  );
};

// Cota: una medida entre dos puntos con su texto («~3,4 m»).
export const Cota: React.FC<{ e: CotaT; t: number; p: Paleta }> = ({ e, t, p }) => {
  const op = visible(e, t, 0.2);
  if (op <= 0) return null;
  const a = prog(t, e.t0 ?? 0, 0.5, easeInOut);
  const color = colorDeTono(p, e.tono, p.marcador);
  const ang = Math.atan2(e.y2 - e.y1, e.x2 - e.x1);
  const nx = -Math.sin(ang) * 12;
  const ny = Math.cos(ang) * 12;
  const xm = lerp(e.x1, e.x2, a);
  const ym = lerp(e.y1, e.y2, a);
  return (
    <Lienzo opacity={op}>
      <line x1={e.x1} y1={e.y1} x2={xm} y2={ym} stroke={color} strokeWidth={4} strokeLinecap="round" />
      <line x1={e.x1 - nx} y1={e.y1 - ny} x2={e.x1 + nx} y2={e.y1 + ny} stroke={color} strokeWidth={4} strokeLinecap="round" />
      {a > 0.98 ? <line x1={e.x2 - nx} y1={e.y2 - ny} x2={e.x2 + nx} y2={e.y2 + ny} stroke={color} strokeWidth={4} strokeLinecap="round" /> : null}
      {e.texto ? (
        <text
          x={(e.x1 + e.x2) / 2 + nx * 2.4}
          y={(e.y1 + e.y2) / 2 + ny * 2.4 + 8}
          textAnchor="middle"
          fill={color}
          fontFamily={FUENTE}
          fontWeight={700}
          fontSize={24}
          opacity={prog(t, (e.t0 ?? 0) + 0.35, 0.25)}
        >
          {e.texto}
        </text>
      ) : null}
    </Lienzo>
  );
};

// Válvula de escape: SVG escrito a mano, centrado en x,y.
export const SvgLibre: React.FC<{ e: SvgLibreT; t: number }> = ({ e, t }) => {
  const op = visible(e, t, 0.25);
  if (op <= 0) return null;
  return (
    <div
      style={{ position: "absolute", left: e.x, top: e.y, width: e.ancho, transform: "translate(-50%, -50%)", opacity: op }}
      dangerouslySetInnerHTML={{ __html: e.marcado }}
    />
  );
};

// Flecha: fuerza, sentido o flujo. Se dibuja sola; con fluir=true el trazo corre en su
// sentido sin parar (agua empujada, viento, vapor, empuje).
export const Flecha: React.FC<{ e: FlechaT; t: number; p: Paleta }> = ({ e, t, p }) => {
  const op = visible(e, t, 0.15);
  if (op <= 0) return null;
  const color = colorDeTono(p, e.tono, p.resaltado);
  const g = e.grosor ?? 6;
  const t0 = e.t0 ?? 0;
  const a = prog(t, t0, e.dur ?? 0.5, easeInOut);
  const mx = (e.x1 + e.x2) / 2;
  const my = (e.y1 + e.y2) / 2;
  const largo = Math.hypot(e.x2 - e.x1, e.y2 - e.y1) || 1;
  const nx = -(e.y2 - e.y1) / largo;
  const ny = (e.x2 - e.x1) / largo;
  const c = e.curva ?? 0;
  const cx = mx + nx * c;
  const cy = my + ny * c;
  const d = `M${e.x1},${e.y1} Q${cx},${cy} ${e.x2},${e.y2}`;
  // dirección de la punta = tangente al final de la curva
  const ang = Math.atan2(e.y2 - cy, e.x2 - cx);
  const pt = g * 3.2;
  const punta = [
    [e.x2, e.y2],
    [e.x2 - Math.cos(ang - 0.45) * pt, e.y2 - Math.sin(ang - 0.45) * pt],
    [e.x2 - Math.cos(ang + 0.45) * pt, e.y2 - Math.sin(ang + 0.45) * pt],
  ]
    .map(([x, y]) => `${x},${y}`)
    .join(" ");
  const paso = g * 4;
  return (
    <Lienzo opacity={op}>
      {e.fluir ? (
        <path
          d={d}
          fill="none"
          stroke={color}
          strokeWidth={g}
          strokeLinecap="round"
          strokeDasharray={`${paso} ${paso * 0.9}`}
          strokeDashoffset={-((t - t0) * paso * 3)}
          opacity={a}
        />
      ) : (
        <path d={d} pathLength={1} fill="none" stroke={color} strokeWidth={g} strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - a} />
      )}
      {a > 0.92 ? <polygon points={punta} fill={color} /> : null}
      {e.texto ? (
        <text
          x={cx + nx * 26}
          y={cy + ny * 26 + 8}
          textAnchor="middle"
          fill={color}
          fontFamily={FUENTE}
          fontWeight={700}
          fontSize={26}
          opacity={prog(t, t0 + 0.3, 0.25)}
        >
          {e.texto}
        </text>
      ) : null}
    </Lienzo>
  );
};
