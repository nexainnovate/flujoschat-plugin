# Cómo dibujar las figuras

Las figuras son SVG escritos a mano, planos, que el motor anima como recortes. No hace falta
que sean bonitos uno por uno: lo que vende el estilo es la **coherencia** (mismos tonos,
mismo grosor, misma vista en todo el vídeo). Ejemplo completo en
`estudio/public/comun/pez-*.svg`.

## Reglas del dibujo

- **Vista de perfil mirando a la DERECHA** (el motor la voltea con `espejo`). Para el plano de
  amenaza haz además una vista **de frente**.
- `viewBox` con margen alrededor: `0 0 400 200` para cuerpos alargados, `0 0 400 400` para
  compactos. Nada pegado al borde (al oscilar, una cola se cortaría).
- **Relleno plano, 3 tonos por sujeto**: base, claro (vientre, contrasombra — la mitad de
  abajo más clara) y oscuro (aletas, detalles, líneas internas). Sin degradados, sin sombras.
- **Sin contorno** en los temas oscuros (`oceano`, `noche`); con contorno oscuro de 4–6 px si
  se quiere un aire de cómic (`papel`, `claro`).
- El **ojo** es lo que da vida: círculo blanco + pupila oscura desplazada hacia delante.
  Para amenaza, una parte aparte con ojos rojos que se muestra con `t0`.
- Paleta de sujetos que funciona sobre los fondos oscuros: grises cálidos `#8e9aa3` /
  `#c9d1d6` / `#6f7c86`, arena `#c2a878`, óxido `#a65a3a`. Evita el blanco puro en grande
  (compite con el texto).
- Formas simples: pocas curvas `C`, polígonos para aletas. Si cuesta dibujarlo, simplifícalo:
  a 1080p y en movimiento nadie ve el detalle.

## Partes que se mueven

Separa en archivos lo que oscila, **todos con el mismo `viewBox`** y dibujados en su sitio
(no en el origen): así se apilan y encajan sin calcular nada.

| Parte | Pivote (dónde se une) | `vaiven` | `periodo` |
|---|---|---|---|
| cola | la unión con el cuerpo | 6–14° | 0,7–1,8 s (más rápido = más pequeño o con prisa) |
| aleta pectoral | su base | 8–12° | 1–1,3 s |
| mandíbula | la bisagra | 4–10° | lento, o `t0` para un mordisco |
| brazo / pierna | hombro / cadera | 10–25° | 0,6–1 s |

El **pivote** va en fracción del lienzo: `[x / anchoViewBox, y / altoViewBox]`. La cola del
ejemplo se une al cuerpo en `(112, 100)` de un `viewBox` de 400×200 → `[0.28, 0.5]`.

**Orden de `partes`** = de atrás a delante: la cola va antes que el cuerpo (queda detrás), la
aleta pectoral después (queda delante).

## Variantes de la misma figura

- `modo: "silueta"`, `"fantasma"`, `"brillo"` las da el motor: no dibujes versiones.
- **Rayos X / esquema** (ver la estructura por dentro): dibuja un SVG aparte solo con trazos
  (`fill="none"`, `stroke` cian o amarillo, 4–6 px) en el mismo `viewBox`, y ponlo como otra
  `figura` encima en el mismo `x`,`y`,`ancho`, con su `t0`.
- **Partes reveladas**: un archivo por pieza (cabeza, coraza…) para enseñarlas una a una con `t0`.

## Personas y objetos

- **Persona mínima**: cabeza círculo + cuerpo bloque redondeado + brazos/piernas como
  rectángulos redondeados en archivos aparte para moverlos. Sin cara o con dos puntos.
- **Buceador, científico, vendedor…**: la persona mínima + 1–2 accesorios que la identifiquen
  (tanque y aletas amarillas; gafas y bata; delantal).
- **Objetos** (teléfono, burbuja de chat, caja, moneda, edificio): geometría simple con los
  mismos 3 tonos. Para un negocio que atiende por WhatsApp: teléfono con burbujas de chat como partes que aparecen con
  `t0`.

## Reutilizar

Guarda las figuras buenas en `~/videos-animados/public/comun/` y úsalas con
`"/comun/archivo.svg"`. Antes de dibujar, mira qué hay ahí: `comun/LEEME.md` lista cada
figura con sus partes, pivotes y línea de flotación (personas, canoas, velero, barco egipcio,
máquina de vapor, vapor de ruedas, barco de hélice, hélices, tornillo, taller).

Para muchas figuras, **genéralas con un script** (Python que escribe los SVG): las
geometrías repetidas (radios de una rueda, palas de una hélice, remos de una galera, la
proyección de una hélice) salen exactas y los pivotes se calculan en el mismo sitio. Revisa
todas juntas en una «escena catálogo» de 3 tomas con `revisar.mjs --en` antes de usarlas.

## Ver una figura

Un SVG no se puede mirar con Read como imagen. Para verla: escena de prueba de una toma con
solo esa figura y `node scripts/revisar.mjs <escena> --en 0.5`, y abre el PNG.
