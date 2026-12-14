# Formato de `escena.json`

La fuente de verdad es `~/videos-animados/src/tipos.ts`; el ejemplo probado,
`estudio/public/ejemplo/escena.json`. Los `//` de abajo son explicación: **el JSON real no
lleva comentarios**. Un campo desconocido se ignora en silencio (revisa la ortografía); un
`tipo` desconocido o un archivo que no existe los para `revisar.mjs` antes de renderizar.

## Escena

```json
{
  "carpeta": "pez-acorazado",          // = nombre de la carpeta en public/ (obligatorio)
  "tema": "oceano",                    // oceano | noche | papel | claro | marca
  "ancho": 1920, "alto": 1080,         // vertical: 1080 × 1920
  "fps": 30,
  "voz": "voz.mp3",                    // relativo a la carpeta
  "musica": "fondo.mp3", "volumenMusica": 0.15,
  "colores": { "resaltado": "#f5a623" }, // pisa colores del tema (ver Paleta en tipos.ts)
  "grano": 0.05,                       // 0 = sin grano
  "tomas": [ … ]
}
```

Rutas de archivos (`voz`, `src`, `icono`…): `"figuras/x.svg"` = dentro de la carpeta del
vídeo; `"/comun/x.svg"` = desde `public/` (figuras compartidas); `https://…` tal cual.

## Toma

```json
{
  "inicio": 3.5, "fin": 7.5,            // segundos ABSOLUTOS de la voz
  "nota": "Abrió la boca… y no tenía dientes",  // lo que dice la voz (sale en la revisión)
  "fondo": { … },
  "camara": { "zoomDe": 1, "zoomA": 1.2, "x": 1130, "y": 520, "panX": -80, "panY": 0 },
  "entrada": 0.5, "salida": 0,          // fundido desde/hacia negro, en s
  "elementos": [ … ]
}
```

`fondo`:

| campo | qué hace |
|---|---|
| `tema` | cambia el tema solo en esta toma |
| `profundidad` | 0 claro … 1 casi negro (0,4 por defecto); apaga los rayos por encima de 0,85 |
| `rayos`, `particulas` | `true`/`false`; `particulas` admite un número (cantidad) |
| `foco` | `{x, ancho?, intensidad?}` cono de luz desde arriba |
| `sol` | `{x, y, r}` disco de contraluz |
| `suelo`, `sueloY` | `"arena"` o `"oscuro"`; altura (86 % por defecto) |
| `superficie` | banda de luz arriba |
| `arriba`, `abajo` | colores del degradado a mano |
| `vineta` | 0..1, pisa la del tema |
| `cuadricula` | rejilla de cuaderno/plano; `true` o la separación en px (60) |
| `agua` | `{y, color?, oleaje?, velocidad?, delante?}` superficie con olas. Va con la cámara, como los barcos. `delante: true` pinta otra capa translúcida ENCIMA de las figuras: lo que queda por debajo de `y` se ve sumergido (hélice, rueda que se hunde, remo dentro del agua) |

`camara`: se interpola a lo largo de TODA la toma (suave al principio y al final). Solo mueve
la capa «mundo» (figuras y lo marcado `capa: "mundo"`).

## Campos comunes de todos los elementos

`t0` (aparece, s desde el inicio de la toma; 0 por defecto) · `t1` (desaparece) · `fundido`
(s de fundido) · `capa`: `"mundo"` (se mueve con la cámara; por defecto en `figura` y
`grupo`) o `"encima"` (fijo en pantalla; por defecto en el resto).

## Elementos

### `figura`
```json
{ "tipo": "figura", "x": 900, "y": 540, "ancho": 760,
  "partes": [
    { "src": "figuras/pez-cola.svg", "pivote": [0.28, 0.5], "vaiven": 8, "periodo": 1.4 },
    { "src": "figuras/pez-cuerpo.svg" },
    { "src": "figuras/pez-aleta.svg", "pivote": [0.66, 0.58], "vaiven": 10, "periodo": 1.1 }
  ],
  "nadar": { "vx": 12, "vy": 0 }, "balanceo": 6, "cabeceo": 1.5, "periodo": 2.4,
  "modo": "normal", "espejo": false, "escala": 1, "rotar": 0, "opacidad": 1 }
```
- `x`,`y` = centro. `ancho` en px a escala 1 (400 por defecto); el alto sale del `viewBox`.
- `src` (una imagen) o `partes` (capas con el MISMO `viewBox`, de atrás a delante). `pivote`
  en fracción del lienzo de la figura; `vaiven` en grados.
- `nadar` px/s · `ir: {x, y, t0, dur}` desplazamiento suave a un punto · `acercar: {de, a, t0,
  dur}` escala de frente a cámara (amenaza) · `balanceo: 0, cabeceo: 0` para una figura quieta ·
  `girar` grados/s de la figura entera (una hélice de frente, una rueda suelta).
- Movimiento de cada PARTE (además de `vaiven`): `girar` grados/s sobre su `pivote` (rueda de
  paletas, volante) · `girarDeLado` s por vuelta de una hélice vista de PERFIL (se aplasta y
  se estira) · `mover: {dx, dy, periodo}` vaivén recto en fracción del lienzo (pistón) ·
  `t0`/`t1` para que una parte aparezca o se vaya (la vela que se despliega, los ojos rojos).
- `modo`: `normal` · `silueta` · `fantasma` · `brillo`. `oscurecer` 0..1. `espejo`: mira a
  la izquierda.

### `grupo`
Lo mismo que `figura` más `cantidad` (8), `area: {ancho, alto}` y `semilla` (cambiarla
reparte distinto). Tamaño, fase y velocidad varían solos.

### `texto`
```json
{ "tipo": "texto", "texto": "uno de los cazadores más *temidos*", "t0": 1.4,
  "pos": "abajo", "tam": 30, "mayus": true, "revelar": "palabra", "dur": 0.8 }
```
`*palabra*` color de resaltado · `!palabra!` rojo · `[varias palabras]` en caja. `pos`:
`abajo` | `arriba` | `centro`, o `x`,`y` (centro). `ancho` máximo (82 % por defecto).
`revelar: "palabra"` lo escribe palabra a palabra en `dur` s.

### `pastilla`
`{ "tipo": "pastilla", "texto": "Armadura de hueso", "x": 150, "y": 380, "check": true, "tono": "rojo", "tam": 26 }`
— `x`,`y` = borde izquierdo y centro vertical. `tono`: `rojo` | `verde` | `amarillo` | un color.

### `lista`
```json
{ "tipo": "lista", "x": 150, "y": 380, "hueco": 68, "tam": 26,
  "items": [ { "texto": "Armadura de hueso", "t0": 0.3, "check": true },
             { "texto": "Hasta 4 metros", "t0": 2.2, "tono": "rojo" } ] }
```
Los `t0` de cada item son **desde el inicio de la toma** (como todo).

### `sello`
`{ "tipo": "sello", "texto": "Nunca se probó", "x": 1500, "y": 330, "tono": "rojo", "rotar": -7, "tam": 34 }` — centrado; cae con rebote.

### `circulo`
`{ "tipo": "circulo", "x": 1225, "y": 545, "rx": 85, "ry": 62, "tono": "amarillo", "grosor": 5, "dur": 0.45, "semilla": 3 }`
— se dibuja solo. Con `capa: "mundo"` sigue a la figura en los zooms.

### `tachar`
`{ "tipo": "tachar", "x": 1250, "y": 560, "tam": 220, "tono": "rojo" }`

### `etiqueta`
`{ "tipo": "etiqueta", "texto": "Estudio de 2023" }` — esquina superior izquierda (o `x`,`y`).

### `numero`
`{ "tipo": "numero", "de": 0, "a": 906, "x": 960, "y": 500, "dur": 1.6, "prefijo": "", "sufijo": "+", "decimales": 0, "tam": 150, "tono": "rojo", "sub": "especies comparadas" }`
— formato es-PE (1,250 · 3.5). **Para años, `agrupar: false`** o sale «1,829».

### `barra`
`{ "tipo": "barra", "x": 160, "y": 230, "ancho": 1000, "valor": 0.82, "titulo": "Fuerza de mordida", "numero": 4400, "unidad": "N", "dur": 1.4 }`
— `valor` 0..1 es el relleno; `numero` el que cuenta.

### `iconos`
`{ "tipo": "iconos", "x": 160, "y": 520, "cantidad": 20, "cols": 10, "celda": 64, "icono": "persona", "dur": 1.0, "perdidos": { "desde": 4, "t": 2.4 }, "leyenda": "cada icono = 5 fósiles" }`
— `icono`: `persona` | `circulo` | `cuadro` | ruta a un SVG. Los de índice ≥ `desde` se
apagan en rojo en el segundo `t`.

### `regla`, `cota`, `tarjeta`
```json
{ "tipo": "regla", "lineas": [ { "y": 330, "texto": "10 M" }, { "y": 600, "texto": "4 M" } ], "x0": 150, "x1": 1770 }
{ "tipo": "cota", "x1": 390, "y1": 830, "x2": 655, "y2": 830, "texto": "~3,4 m adulto", "tono": "amarillo" }
{ "tipo": "tarjeta", "titulo": "Megalodón", "sub": "sospechoso 1", "x": 600, "y": 820, "ancho": 300 }
```

### `flecha`
`{ "tipo": "flecha", "x1": 820, "y1": 770, "x2": 420, "y2": 770, "tono": "#ffffff", "grosor": 7, "curva": 0, "dur": 0.5, "texto": "agua", "fluir": true }`
— fuerza, sentido o recorrido. Se dibuja sola y pone la punta al final. `curva` en px (comba).
`fluir: true` = trazo discontinuo que corre sin parar en su sentido: agua empujada, viento,
vapor. ⚠️ En el tema `papel`, `tono: "blanco"` es la tinta OSCURA del tema: para blanco de
verdad, `"#ffffff"`. Sobre agua azul, ni naranja ni tinta: blanco o ámbar claro (`#ffb54d`).

### `svg` (válvula de escape)
`{ "tipo": "svg", "marcado": "<svg viewBox='0 0 100 100'>…</svg>", "x": 960, "y": 540, "ancho": 300 }`

### `clip` (vídeo realista o grabado)

`{ "tipo": "clip", "src": "clips/01.mp4" }` — un MP4 de fondo que ocupa todo el lienzo
(recortado para cubrirlo) y va en la capa «mundo», así la `camara` de la toma le hace zoom.
Ponlo como PRIMER elemento. Mudo por defecto (`volumen` para oírlo). Opcionales: `desde`
(s del clip donde empieza), `velocidad` (< 1 lo estira), `bucle`, `ajuste`
(`"cubrir"`/`"contener"`), `oscurecer` (0..1, para que se lea el texto), `opacidad`, y
`x`/`y`/`ancho`/`alto`/`radio` para un recuadro. Empieza a reproducirse en su `t0`.
`revisar.mjs` avisa si la toma dura más que el clip. Con clips usa el tema `cine`. Los clips los
pone el usuario (grabados o generados con la herramienta que tenga).

### `sonido`
`{ "tipo": "sonido", "src": "sfx/golpe.mp3", "t0": 2.1, "volumen": 0.6 }` — se corta al acabar su toma.

## Comprobaciones antes de revisar

- Tomas ordenadas, sin huecos ni solapes (`fin` de una = `inicio` de la siguiente).
- La última `fin` = duración del audio (primera línea de `palabras.txt`).
- Ningún `t0` mayor que la duración de su toma.
- Los `src` existen. Sin el validador, un SVG que falta hace que el render reintente varias
  veces y acabe fallando con un 404.

`node scripts/revisar.mjs public/<carpeta>/escena.json --solo-validar` comprueba todo eso
(tipos, archivos, huecos y solapes entre tomas, `t0` que no llegan a verse, duración frente a
la voz) sin renderizar. `revisar.mjs` lo hace siempre antes de la hoja de contactos.
