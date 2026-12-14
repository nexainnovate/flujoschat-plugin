#!/usr/bin/env python3
"""Plantilla para generar escena.json con los tiempos sacados de palabras.json.

Para vídeos de más de ~1 minuto, escribir el JSON a mano es lento y se descuadra: aquí
cada evento se ancla a la PALABRA que lo dispara (w("rueda", 196) = segundo en que se
dice «rueda» a partir del 196) y los tiempos se escriben ABSOLUTOS con «T0»/«T1»; el
script los pasa a relativos a su toma. El fin de cada toma es el inicio de la siguiente.

Uso:
  mkdir -p public/<carpeta>/_fuente && cp scripts/generar_escena.py public/<carpeta>/_fuente/escena.py
  # rellena la sección TOMAS y CARPETA, y luego:
  python3 public/<carpeta>/_fuente/escena.py && node scripts/revisar.mjs public/<carpeta>/escena.json

Trampas que ya han pasado:
  - Una palabra que se repite («distintos», «cambiar», «mantener») cae en su PRIMERA
    aparición si no se le da `desde`. El script avisa si un T0 cae antes de su toma.
  - Las etiquetas de capítulo van con `t0` (minúscula, ya relativo), no con T0.
  - En tomas con agua, el pie de texto «arriba» se coloca en y=175 automáticamente;
    si el barco ocupa la parte de arriba (vista en corte), usa pos="abajo" con el texto
    entre [corchetes] (caja oscura), que se lee sobre el agua.
"""
import json
import os
import re
import unicodedata

CARPETA = "mi-video"  # = nombre de la carpeta en public/
AQUI = os.path.dirname(os.path.abspath(__file__))
VIDEO = os.path.join(AQUI, "..")
datos = json.load(open(os.path.join(VIDEO, "palabras.json")))
PALABRAS, DURACION = datos["palabras"], datos["duracion"]


def norm(s):
    s = unicodedata.normalize("NFD", s.lower())
    return re.sub(r"[^a-z0-9]", "", "".join(c for c in s if unicodedata.category(c) != "Mn"))


def w(palabra, desde=0.0):
    """Segundo en que se dice `palabra` por primera vez a partir de `desde`."""
    for p in PALABRAS:
        if p["ini"] >= desde - 0.05 and norm(p["p"]) == norm(palabra):
            return p["ini"]
    raise SystemExit(f"no encuentro «{palabra}» después de {desde}s (mira palabras.txt: Whisper puede escribirla distinto)")


f = lambda n: f"figuras/{n}"
QUIETA = dict(balanceo=0, cabeceo=0)


def fig(partes, x, y, ancho, **k):
    e = dict(tipo="figura", x=x, y=y, ancho=ancho)
    e.update({"src": f(partes)} if isinstance(partes, str) else {"partes": partes})
    e.update(k)
    return e


def cap(texto, T0, pos=None, **k):
    return dict(tipo="texto", texto=texto, T0=T0, **({"pos": pos} if pos else {}), **k)


def pill(texto, x, y, T0, **k):
    return dict(tipo="pastilla", texto=texto, x=x, y=y, T0=T0, **k)


def lista(x, y, items, **k):
    """items = [(texto, T0, {check/tono}), …]"""
    return dict(tipo="lista", x=x, y=y, items=[dict(texto=t, T0=T0, **kk) for t, T0, kk in items], **k)


def sello(texto, x, y, T0, tono="rojo", **k):
    return dict(tipo="sello", texto=texto, x=x, y=y, T0=T0, tono=tono, **k)


def tarjeta(titulo, x, y, T0, sub=None, ancho=360):
    return dict(tipo="tarjeta", titulo=titulo, x=x, y=y, T0=T0, ancho=ancho, **({"sub": sub} if sub else {}))


def circ(x, y, rx, ry, T0, tono=None, mundo=False):
    return dict(tipo="circulo", x=x, y=y, rx=rx, ry=ry, T0=T0, **({"tono": tono} if tono else {}), **({"capa": "mundo"} if mundo else {}))


def flecha(x1, y1, x2, y2, T0, **k):
    return dict(tipo="flecha", x1=x1, y1=y1, x2=x2, y2=y2, T0=T0, **k)


def anio(valor, x, y, T0, de=None, **k):
    return dict(tipo="numero", a=valor, de=valor - 30 if de is None else de, x=x, y=y, T0=T0, agrupar=False, dur=0.9, **k)


def capitulo(n, titulo):
    return dict(tipo="etiqueta", texto=f"{n:02d} · {titulo}", t0=0.2)


TOMAS = []


def toma(inicio, nota, elementos, fondo=None, camara=None, entrada=None, salida=None):
    t = dict(inicio=round(inicio, 2), nota=nota, fondo=fondo or {}, elementos=elementos)
    t.update({k: v for k, v in dict(camara=camara, entrada=entrada, salida=salida).items() if v})
    TOMAS.append(t)


# ============================================================ TOMAS
# Una llamada por toma, con el inicio = segundo de la primera palabra de su frase
# (o el final de la anterior). Ejemplo:
#
# toma(0, "Imagina que necesitas cruzar un río…", [
#     capitulo(1, "La necesidad de cruzar"),
#     fig("orilla.svg", 230, 620, 520, **QUIETA),
#     cap("cruzar un *río*", w("río"), pos="arriba"),
# ], fondo=dict(tema="papel", cuadricula=True, agua=dict(y=640, delante=True)), entrada=0.6)


# ============================================================ salida
ERRORES = []


def relativo(obj, inicio):
    if isinstance(obj, list):
        return [relativo(x, inicio) for x in obj]
    if not isinstance(obj, dict):
        return obj
    out = {}
    for k, v in obj.items():
        if k in ("T0", "T1"):
            if v is None:
                continue
            if v < inicio - 0.3:
                ERRORES.append(f"toma {inicio}s: {k}={v} cae ANTES de la toma ({obj.get('tipo') or obj.get('texto') or obj.get('src')})")
            out[k.lower()] = round(max(0.0, v - inicio), 2)
        else:
            out[k] = relativo(v, inicio)
    return out


TOMAS.sort(key=lambda t: t["inicio"])
for i, t in enumerate(TOMAS):
    t["fin"] = TOMAS[i + 1]["inicio"] if i + 1 < len(TOMAS) else round(DURACION, 2)
    t["elementos"] = relativo(t["elementos"], t["inicio"])
    for e in t["elementos"]:
        if e.get("tipo") == "texto" and "x" not in e and e.get("pos") == "arriba":
            e.pop("pos")
            e["x"], e["y"] = 960, 175  # bajo la etiqueta de capítulo, no encima

escena = dict(carpeta=CARPETA, tema="papel", ancho=1920, alto=1080, fps=30, voz="voz.mp3", tomas=[
    {k: t[k] for k in ("inicio", "fin", "nota", "fondo", "camara", "entrada", "salida", "elementos") if k in t} for t in TOMAS
])
json.dump(escena, open(os.path.join(VIDEO, "escena.json"), "w"), ensure_ascii=False, indent=1)
for e in ERRORES:
    print("ERROR:", e)
print(f"{len(TOMAS)} tomas, {DURACION}s")
