// Maquetas de interfaz para vídeos de producto (estilo «explicativo de software»):
// celular con WhatsApp, panel de código, tabla de piezas, globo numerado, anillo de
// cuenta atrás, panel de campos y foto con rejilla de análisis. Todos los t0 son
// segundos desde el inicio de la toma, como el resto de elementos.
import React from "react";
import { Img, spring, useVideoConfig } from "remotion";
import type {
  Anillo as AnilloT,
  Codigo as CodigoT,
  Foto as FotoT,
  Globo as GloboT,
  Mensaje,
  Paleta,
  Panel as PanelT,
  Piezas as PiezasT,
  Telefono as TelefonoT,
} from "../tipos";
import { archivo, clamp, easeInOut, easeOut, lerp, prog, visible } from "../util";

const FUENTE = "Poppins, sans-serif";
const MONO = "'DejaVu Sans Mono', 'Courier New', monospace";
const ROSA = "#f472b6";
const WA = {
  fondo: "#0b141a",
  barra: "#1f2c34",
  entrante: "#202c33",
  saliente: "#005c4b",
  texto: "#e9edef",
  suave: "#8696a0",
  verde: "#00a884",
  aviso: "#182229",
};

const aparecer = (t: number, t0: number, fps: number) =>
  spring({ frame: Math.max(0, (t - t0) * fps), fps, config: { stiffness: 200, damping: 18 } });

// ---------- Celular con WhatsApp ----------

const Burbuja: React.FC<{ m: Mensaje; t: number; fps: number; w: number; carpeta: string }> = ({ m, t, fps, w, carpeta }) => {
  const s = aparecer(t, m.t0, fps);
  const mio = m.de === "bot";
  const tam = w * 0.058;
  const estilo: React.CSSProperties = {
    alignSelf: mio ? "flex-end" : "flex-start",
    maxWidth: "82%",
    background: mio ? WA.saliente : WA.entrante,
    color: WA.texto,
    borderRadius: tam * 0.55,
    padding: `${tam * 0.4}px ${tam * 0.55}px ${tam * 0.3}px`,
    fontSize: tam,
    lineHeight: 1.3,
    transform: `translateY(${lerp(tam, 0, s)}px) scale(${lerp(0.92, 1, s)})`,
    transformOrigin: mio ? "right bottom" : "left bottom",
    opacity: clamp(s * 1.4),
    boxShadow: m.marcar && t >= m.t0 ? `0 0 0 ${tam * 0.12}px ${ROSA}` : "none",
  };
  return (
    <div style={estilo}>
      {m.plantilla ? (
        <div style={{ fontSize: tam * 0.72, color: WA.suave, marginBottom: tam * 0.2 }}>✓ plantilla aprobada</div>
      ) : null}
      {m.imagen ? (
        <Img
          src={archivo(carpeta, m.imagen)}
          style={{ width: w * 0.55, height: w * 0.55 * 1.25, objectFit: "cover", borderRadius: tam * 0.4, display: "block", marginBottom: m.texto ? tam * 0.3 : 0 }}
        />
      ) : null}
      {m.pdf ? (
        <div style={{ display: "flex", alignItems: "center", gap: tam * 0.4, background: "rgba(0,0,0,0.22)", borderRadius: tam * 0.3, padding: tam * 0.4, marginBottom: tam * 0.25 }}>
          <div style={{ background: "#e5533d", color: "#fff", fontWeight: 700, fontSize: tam * 0.6, borderRadius: tam * 0.15, padding: `${tam * 0.15}px ${tam * 0.25}px` }}>PDF</div>
          <span style={{ fontSize: tam * 0.85 }}>{m.pdf}</span>
        </div>
      ) : null}
      {m.texto ? <span style={{ whiteSpace: "pre-wrap" }}>{m.texto}</span> : null}
      {m.botones?.length ? (
        <div style={{ marginTop: tam * 0.35, borderTop: `1px solid rgba(255,255,255,0.12)` }}>
          {m.botones.map((b, i) => (
            <div key={i} style={{ textAlign: "center", color: "#53bdeb", fontWeight: 600, padding: `${tam * 0.3}px 0`, borderBottom: i < m.botones!.length - 1 ? `1px solid rgba(255,255,255,0.08)` : "none" }}>
              {b}
            </div>
          ))}
        </div>
      ) : null}
      <div style={{ textAlign: "right", fontSize: tam * 0.62, color: mio ? "rgba(233,237,239,0.6)" : WA.suave, marginTop: tam * 0.1 }}>
        {m.hora ?? ""}
        {mio ? <span style={{ color: m.leido === false ? WA.suave : "#53bdeb", marginLeft: tam * 0.2 }}>✓✓</span> : null}
      </div>
    </div>
  );
};

export const Telefono: React.FC<{ e: TelefonoT; t: number; p: Paleta; carpeta: string }> = ({ e, t, carpeta }) => {
  const { fps } = useVideoConfig();
  const op = visible(e, t, 0.3);
  if (op <= 0) return null;
  const w = e.ancho ?? 560;
  const h = w * 2.05;
  const s = e.entrar === false ? 1 : prog(t, e.t0 ?? 0, 0.5, easeOut);
  const tam = w * 0.058;
  const visibles = e.mensajes.filter((m) => t >= m.t0);
  const escribiendo = (e.escribiendo ?? []).some(([a, b]) => t >= a && t < b);
  return (
    <div
      style={{
        position: "absolute",
        left: e.x - w / 2,
        top: e.y - h / 2,
        width: w,
        height: h,
        opacity: op,
        transform: `translateY(${lerp(60, 0, s)}px) rotate(${e.rotar ?? 0}deg) scale(${e.escala ?? 1})`,
        borderRadius: w * 0.11,
        background: "#111",
        padding: w * 0.025,
        boxShadow: "0 40px 90px rgba(0,0,0,0.6), inset 0 0 0 3px #2a2a2a",
        fontFamily: FUENTE,
      }}
    >
      <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: w * 0.09, overflow: "hidden", background: WA.fondo, display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", justifyContent: "space-between", color: WA.texto, fontSize: tam * 0.75, padding: `${tam * 0.5}px ${tam * 1.2}px ${tam * 0.2}px`, background: WA.barra }}>
          <span>{e.reloj ?? "23:04"}</span>
          <span>▮▮▮ 84%</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: tam * 0.5, background: WA.barra, padding: `${tam * 0.3}px ${tam * 0.6}px ${tam * 0.5}px`, color: WA.texto }}>
          <span style={{ fontSize: tam * 1.1 }}>←</span>
          <div style={{ width: tam * 1.8, height: tam * 1.8, borderRadius: "50%", background: "#6a7175", display: "flex", alignItems: "center", justifyContent: "center", fontSize: tam * 0.9 }}>{(e.contacto ?? "P")[0]}</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: tam * 0.95, fontWeight: 600 }}>{e.contacto ?? "Paciente"}</div>
            <div style={{ fontSize: tam * 0.68, color: escribiendo ? WA.verde : WA.suave }}>{escribiendo ? "escribiendo…" : (e.estado ?? "en línea")}</div>
          </div>
          <span style={{ fontSize: tam * 0.9, color: WA.suave }}>📹 📞</span>
        </div>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "flex-end", gap: tam * 0.45, padding: `${tam * 0.6}px ${tam * 0.6}px`, overflow: "hidden" }}>
          {visibles.length === 0 || e.aviso ? (
            <div style={{ alignSelf: "center", background: WA.aviso, color: "#ffd279", fontSize: tam * 0.65, borderRadius: tam * 0.3, padding: `${tam * 0.3}px ${tam * 0.5}px`, textAlign: "center", maxWidth: "85%", marginBottom: "auto", marginTop: tam }}>
              🔒 Los mensajes están cifrados de extremo a extremo.
            </div>
          ) : null}
          {visibles.slice(-(e.max ?? 6)).map((m, i) => (
            <Burbuja key={`${m.t0}-${i}`} m={m} t={t} fps={fps} w={w} carpeta={carpeta} />
          ))}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: tam * 0.4, padding: tam * 0.5, background: WA.fondo }}>
          <div style={{ flex: 1, background: WA.barra, borderRadius: tam, color: WA.suave, fontSize: tam * 0.85, padding: `${tam * 0.45}px ${tam * 0.7}px` }}>
            {e.tecleo ? tecleado(e.tecleo.texto, t, e.tecleo.t0, e.tecleo.dur ?? 1) || "Mensaje" : "Mensaje"}
          </div>
          <div style={{ width: tam * 2, height: tam * 2, borderRadius: "50%", background: WA.verde, color: "#111", display: "flex", alignItems: "center", justifyContent: "center", fontSize: tam }}>➤</div>
        </div>
      </div>
    </div>
  );
};

const tecleado = (texto: string, t: number, t0: number, dur: number) =>
  texto.slice(0, Math.round(texto.length * clamp((t - t0) / Math.max(dur, 0.01))));

// ---------- Panel de código (JSON) ----------

export const Codigo: React.FC<{ e: CodigoT; t: number; p: Paleta }> = ({ e, t }) => {
  const op = visible(e, t, 0.25);
  if (op <= 0) return null;
  const w = e.ancho ?? 620;
  const tam = e.tam ?? 26;
  const todo = e.lineas.join("\n");
  const n = Math.round(todo.length * clamp((t - (e.t0 ?? 0) - 0.2) / (e.dur ?? 1.2)));
  const texto = todo.slice(0, n);
  const partes = e.resaltar ? texto.split(e.resaltar) : [texto];
  const marcar = e.resaltar && t >= (e.tResaltar ?? 0);
  return (
    <div style={{ position: "absolute", left: e.x - w / 2, top: e.y, width: w, opacity: op, background: "rgba(16,18,22,0.94)", border: "1px solid rgba(255,255,255,0.14)", borderRadius: 14, overflow: "hidden", boxShadow: "0 20px 50px rgba(0,0,0,0.5)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", padding: "12px 18px", fontFamily: FUENTE, fontSize: tam * 0.75, color: "rgba(255,255,255,0.6)", borderBottom: "1px solid rgba(255,255,255,0.1)" }}>
        <span>{e.titulo ?? "Webhook de Meta"}</span>
        <span>{e.etiqueta ?? "JSON"}</span>
      </div>
      <pre style={{ margin: 0, padding: "16px 22px", fontFamily: MONO, fontSize: tam, lineHeight: 1.45, color: "#e6e6e6", whiteSpace: "pre-wrap" }}>
        {partes.map((z, i) => (
          <React.Fragment key={i}>
            {z}
            {i < partes.length - 1 ? <span style={{ background: marcar ? ROSA : "transparent", color: marcar ? "#111" : "#a5d6ff", borderRadius: 4, padding: "0 4px" }}>{e.resaltar}</span> : null}
          </React.Fragment>
        ))}
      </pre>
    </div>
  );
};

// ---------- Tabla de piezas ----------

export const Piezas: React.FC<{ e: PiezasT; t: number; p: Paleta }> = ({ e, t }) => {
  const { fps } = useVideoConfig();
  const op = visible(e, t, 0.3);
  if (op <= 0) return null;
  const w = e.ancho ?? 900;
  const tam = e.tam ?? 30;
  const filas = e.filas.filter((f) => t >= f.t0);
  return (
    <div style={{ position: "absolute", left: e.x - w / 2, top: e.y, width: w, opacity: op, fontFamily: FUENTE, color: "#e9e9e9", background: "rgba(14,16,20,0.92)", border: "1px solid rgba(255,255,255,0.14)", borderRadius: 16, overflow: "hidden" }}>
      <div style={{ display: "flex", justifyContent: "space-between", padding: `${tam * 0.6}px ${tam * 0.8}px`, fontWeight: 700, fontSize: tam, borderBottom: "1px solid rgba(255,255,255,0.12)" }}>
        <span>{e.titulo}</span>
        <span>Piezas: {filas.length}</span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1.2fr 2.4fr 3.6fr", padding: `${tam * 0.4}px ${tam * 0.8}px`, fontSize: tam * 0.75, color: "rgba(255,255,255,0.5)", fontWeight: 600 }}>
        <span>No.</span>
        <span>Clave</span>
        <span>Descripción</span>
      </div>
      {filas.map((f, i) => {
        const s = aparecer(t, f.t0, fps);
        const activa = e.activa !== undefined ? e.activa === i : i === filas.length - 1;
        return (
          <div
            key={f.clave}
            style={{
              display: "grid",
              gridTemplateColumns: "1.2fr 2.4fr 3.6fr",
              alignItems: "center",
              padding: `${tam * 0.35}px ${tam * 0.8}px`,
              fontSize: tam * 0.92,
              background: activa ? "rgba(255,255,255,0.07)" : "transparent",
              opacity: clamp(s * 1.3),
              transform: `translateX(${lerp(-30, 0, s)}px)`,
            }}
          >
            <span>
              {f.check !== undefined && t >= f.check ? <span style={{ color: "#22c55e", marginRight: 10 }}>☑</span> : null}
              {i + 1}
            </span>
            <span style={{ fontFamily: MONO }}>{f.clave}</span>
            <span>{f.desc}</span>
          </div>
        );
      })}
      <div style={{ height: tam * 0.4 }} />
    </div>
  );
};

// ---------- Globo numerado (con línea opcional) ----------

export const Globo: React.FC<{ e: GloboT; t: number; p: Paleta }> = ({ e, t }) => {
  const { fps, width: W, height: H } = useVideoConfig();
  const op = visible(e, t, 0.15);
  if (op <= 0) return null;
  const r = e.r ?? 34;
  const s = aparecer(t, e.t0 ?? 0, fps);
  const largo = prog(t, (e.t0 ?? 0) + 0.1, 0.4, easeInOut);
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible", opacity: op }}>
      {e.hasta ? (
        <line x1={e.x} y1={e.y} x2={lerp(e.x, e.hasta[0], largo)} y2={lerp(e.y, e.hasta[1], largo)} stroke="rgba(255,255,255,0.75)" strokeWidth={3} />
      ) : null}
      <g transform={`translate(${e.x} ${e.y}) scale(${s})`}>
        <circle r={r} fill="#fff" stroke="#111" strokeWidth={4} />
        <circle r={r + 8} fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth={3} />
        <text textAnchor="middle" dominantBaseline="central" fontFamily={FUENTE} fontWeight={700} fontSize={r * 1.1} fill="#111">
          {e.n}
        </text>
      </g>
    </svg>
  );
};

// ---------- Anillo de cuenta atrás (ventana de 24 h) ----------

export const Anillo: React.FC<{ e: AnilloT; t: number; p: Paleta }> = ({ e, t }) => {
  const op = visible(e, t, 0.25);
  if (op <= 0) return null;
  const r = e.r ?? 90;
  const a = prog(t, (e.t0 ?? 0) + 0.2, e.dur ?? 1.5, easeInOut);
  const frac = lerp(e.de ?? 0, e.a, a);
  const valor = Math.round(lerp(e.valorDe ?? 0, e.valorA ?? 0, a));
  const c = 2 * Math.PI * r;
  return (
    <div style={{ position: "absolute", left: e.x - r - 20, top: e.y - r - 20, width: 2 * r + 40, textAlign: "center", opacity: op, fontFamily: FUENTE }}>
      <svg width={2 * r + 40} height={2 * r + 40}>
        <circle cx={r + 20} cy={r + 20} r={r} fill="rgba(0,0,0,0.4)" stroke="rgba(255,255,255,0.15)" strokeWidth={14} />
        <circle cx={r + 20} cy={r + 20} r={r} fill="none" stroke={e.color ?? ROSA} strokeWidth={14} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - frac)} transform={`rotate(-90 ${r + 20} ${r + 20})`} />
        <text x={r + 20} y={r + 20} textAnchor="middle" dominantBaseline="central" fill="#fff" fontWeight={800} fontSize={r * 0.55}>
          {e.valorA !== undefined ? `${valor}${e.sufijo ?? ""}` : (e.texto ?? "")}
        </text>
      </svg>
      {e.sub ? <div style={{ color: "rgba(255,255,255,0.75)", fontSize: r * 0.28, marginTop: 4 }}>{e.sub}</div> : null}
    </div>
  );
};

// ---------- Panel de campos (ficha, ajustes con interruptor) ----------

export const Panel: React.FC<{ e: PanelT; t: number; p: Paleta }> = ({ e, t }) => {
  const { fps } = useVideoConfig();
  const op = visible(e, t, 0.25);
  if (op <= 0) return null;
  const w = e.ancho ?? 640;
  const tam = e.tam ?? 28;
  const s = aparecer(t, e.t0 ?? 0, fps);
  const claro = e.claro ?? true;
  const fg = claro ? "#0f172a" : "#e9e9e9";
  const suave = claro ? "rgba(15,23,42,0.55)" : "rgba(255,255,255,0.55)";
  return (
    <div style={{ position: "absolute", left: e.x - w / 2, top: e.y, width: w, opacity: op, transform: `scale(${lerp(0.9, 1, s)})`, background: claro ? "#ffffff" : "rgba(16,18,22,0.95)", color: fg, borderRadius: 20, padding: tam * 0.9, fontFamily: FUENTE, boxShadow: "0 30px 70px rgba(0,0,0,0.55)" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: tam * 0.5 }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: tam * 1.05 }}>{e.titulo}</div>
          {e.sub ? <div style={{ fontSize: tam * 0.7, color: suave }}>{e.sub}</div> : null}
        </div>
        {e.interruptor !== undefined ? (
          <div style={{ width: tam * 2.4, height: tam * 1.3, borderRadius: tam, background: t >= e.interruptor ? "#0f172a" : "#cbd5e1", position: "relative" }}>
            <div style={{ position: "absolute", top: tam * 0.15, left: t >= e.interruptor ? tam * 1.25 : tam * 0.15, width: tam, height: tam, borderRadius: "50%", background: "#fff" }} />
          </div>
        ) : null}
      </div>
      {e.campos.map((c, i) => {
        const v = t >= (c.t0 ?? 0);
        const ss = aparecer(t, c.t0 ?? 0, fps);
        return (
          <div key={i} style={{ marginTop: tam * 0.45 }}>
            <div style={{ fontSize: tam * 0.68, color: suave, fontWeight: 600 }}>{c.k}</div>
            <div style={{ fontSize: tam * 0.95, border: `1px solid ${claro ? "#e2e8f0" : "rgba(255,255,255,0.15)"}`, borderRadius: 10, padding: `${tam * 0.3}px ${tam * 0.45}px`, minHeight: tam * 1.3, background: v && c.marcar ? "rgba(244,114,182,0.18)" : "transparent" }}>
              <span style={{ opacity: v ? clamp(ss * 1.3) : 0 }}>{c.v}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
};

// ---------- Foto con rejilla de análisis («lo que mira» la IA) ----------

export const Foto: React.FC<{ e: FotoT; t: number; p: Paleta; carpeta: string }> = ({ e, t, carpeta }) => {
  const { fps } = useVideoConfig();
  const op = visible(e, t, 0.3);
  if (op <= 0) return null;
  const w = e.ancho ?? 600;
  const h = e.alto ?? w * 1.25;
  const s = aparecer(t, e.t0 ?? 0, fps);
  const barrido = e.rejilla !== undefined ? prog(t, e.rejilla, 1.2, easeInOut) : 0;
  return (
    <div style={{ position: "absolute", left: e.x - w / 2, top: e.y - h / 2, width: w, height: h, opacity: op, transform: `scale(${lerp(0.94, 1, s)})`, borderRadius: e.radio ?? 18, overflow: "hidden", boxShadow: "0 30px 70px rgba(0,0,0,0.55)" }}>
      <Img src={archivo(carpeta, e.src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: e.enfoque ?? "center" }} />
      {e.rejilla !== undefined && t >= e.rejilla ? (
        <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>
          {Array.from({ length: 9 }, (_, i) => (
            <line key={`v${i}`} x1={(w / 8) * i} y1={0} x2={(w / 8) * i} y2={h * barrido} stroke={ROSA} strokeOpacity={0.55} strokeWidth={2} />
          ))}
          {Array.from({ length: 11 }, (_, i) => (h / 10) * i)
            .filter((y) => y <= h * barrido)
            .map((y, i) => (
              <line key={`h${i}`} x1={0} y1={y} x2={w} y2={y} stroke={ROSA} strokeOpacity={0.55} strokeWidth={2} />
            ))}
          <line x1={0} y1={h * barrido} x2={w} y2={h * barrido} stroke={ROSA} strokeWidth={5} />
        </svg>
      ) : null}
    </div>
  );
};
