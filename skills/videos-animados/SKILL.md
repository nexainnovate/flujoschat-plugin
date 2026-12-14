---
name: videos-animados
description: Hacer vídeos animados narrados (explicativos «sin cara» para YouTube, Reels, TikTok o Shorts) de punta a punta solo con Claude — elegir nicho e idea, escribir el guion, generar la voz, sincronizarla por palabra y animar con figuras vectoriales planas, pies de texto con palabra clave, pastillas de datos, sellos, círculos a mano, cifras que cuentan y comparaciones de tamaño; render a MP4 con Remotion, sin generadores de vídeo de pago. Usar cuando pidan «haz un vídeo animado», «vídeo explicativo», «anima este guion», «convierte esta voz en vídeo», «vídeo con voz en off», «vídeo faceless», «estilo documental animado», «un reel animado», «ideas de nicho para un canal de vídeos animados», o retocar un vídeo ya hecho con esta skill.
---

# Vídeos animados narrados

Método: **nicho → idea → guion → voz → tiempos por palabra → hoja de golpes → figuras SVG →
`escena.json` → hoja de contactos → render**. El dibujo y la animación los hace código
(Remotion + SVG); no hay imágenes ni vídeo generados por IA. El resultado típico: fondo con
profundidad, sujetos planos de perfil que flotan y se mueven, y el texto contando la historia
encima, cambiando algo en pantalla cada 1,5–3 s al ritmo de la voz.

> Origen: el método sale del vídeo «I Made Viral NEW AI Animation Videos Using ONLY Claude»
> (Grow With Kaz, 2026-11-06). Su plugin («KazChart») es **propietario** y su licencia prohíbe
> copiarlo o modificarlo: **no lo copies aquí ni lo uses de base**. Este motor es propio.

## Dónde vive cada cosa

- `estudio/` (en la carpeta de esta skill) — plantilla del proyecto Remotion (motor + ejemplo).
  **No se trabaja aquí**: se instala en `~/videos-animados/` con `instalar.sh`.
- `~/videos-animados/public/<carpeta>/` — un vídeo: `guion.md`, `fuentes.md`, `voz.mp3`,
  `palabras.txt`, `figuras/*.svg`, `escena.json`. Figuras reutilizables en `public/comun/`.
- `~/videos-animados/out/` — los MP4.
- Referencias (léelas cuando toque el paso, no antes):
  - `referencias/guion.md` — nicho, ideas, estructura del guion, voz con ElevenLabs.
  - `referencias/estilo.md` — gramática visual, ritmo y **menú de tomas**.
  - `referencias/escena.md` — formato de `escena.json` y todos los elementos.
  - `referencias/figuras.md` — cómo dibujar figuras SVG por partes que se animan.

## 0. Instalar (una vez, o tras actualizar la skill)

```bash
bash "<carpeta de esta skill>/instalar.sh"          # crea/actualiza ~/videos-animados
```

`<carpeta de esta skill>` es el directorio de este `SKILL.md` (Claude Code lo indica al cargar
la skill; con el plugin vive dentro de `~/.claude/plugins/`). Si `~/videos-animados/` ya existe
con `.videos-animados` dentro, el estudio está instalado y puedes saltarte este paso.

Copia el motor, hace `npm install`, crea `~/videos-animados/.venv` con `faster-whisper` y
renderiza un fotograma de prueba. Re-ejecutarlo **actualiza el motor sin tocar los vídeos**.
Necesita Node 18+, ffmpeg (con ffprobe) y Python 3. Si falta algo, `instalar.sh` lo dice y
hay que instalarlo antes (pídele permiso al usuario).

## 1. Encargo

Antes de escribir nada, ten claro (pregunta solo lo que no se deduzca):

- **Tema o nicho.** Si no lo hay, propón con `referencias/guion.md` § Nicho.
- **Duración** (≈ 150 palabras por minuto de voz en español).
- **Formato**: horizontal 1920×1080 (YouTube) o vertical 1080×1920 (Reels/TikTok/Shorts).
- **Tema visual**: `oceano`, `noche`, `papel`, `claro`, `marca` o `cine` (con clips de vídeo propios; ver `referencias/estilo.md`).
- **Voz**: la graba/pone el usuario, o se genera con ElevenLabs (**cuesta dinero: pide
  permiso** antes de cada llamada, como dice la propia herramienta).

## 2. Guion

Escribe `public/<carpeta>/guion.md` siguiendo `referencias/guion.md`: gancho en los primeros
5 s, frases cortas, **una imagen por frase**, cifras concretas. **No inventes datos**: cada
cifra con su fuente en `fuentes.md`. Enséñale el guion al usuario y **espera su visto bueno**
antes de generar la voz (regenerarla cuesta).

## 3. Voz

`voz.mp3` en la carpeta del vídeo. Con ElevenLabs (`mcp__elevenlabs__text_to_speech`,
`language: "es"`, `output_directory` = la carpeta del vídeo): trozos por párrafo, la MISMA voz
y ajustes en todos, y luego se unen — receta en `referencias/guion.md` § Voz.

## 4. Tiempos por palabra

```bash
cd ~/videos-animados && .venv/bin/python scripts/tiempos.py public/<carpeta>/voz.mp3 --idioma es
```

Escribe `palabras.txt` (cada frase con el segundo de cada palabra) y `palabras.json`. Lee el
`.txt`: de ahí salen `inicio`/`fin` de las tomas y los `t0`. La primera vez descarga el modelo.
Sin voz todavía: estima 2,5 palabras/s y cuadra después.

## 5. Hoja de golpes

Antes del JSON, escribe la lista en texto (en la respuesta o en `guion.md`):

- Parte la locución en **golpes de 1,5–3 s** (cada frase acentuada = un golpe).
- A cada golpe, **UN** evento visual: el sujeto se mueve, aparece una palabra clave, una
  pastilla, un sello, un círculo, una cifra…
- Agrupa los golpes en **tomas de 3–8 s** y asígnales una receta del menú de
  `referencias/estilo.md` § Menú de tomas. **Nunca la misma receta dos veces seguidas.**
- Lista las figuras que hacen falta.

## 6. Figuras

Dibuja los SVG en `public/<carpeta>/figuras/` según `referencias/figuras.md`: planos, de
perfil mirando a la derecha, partes separadas con el mismo `viewBox` (cuerpo, cola, aleta,
mandíbula) para que se muevan. Mira primero si ya existen en `public/comun/`.

## 7. `escena.json`

Escríbelo en `public/<carpeta>/escena.json` con `referencias/escena.md`. **Si el vídeo pasa de
~1 minuto, no lo escribas a mano: genéralo** con `scripts/generar_escena.py` (cópialo a
`public/<carpeta>/_fuente/escena.py`), que ancla cada evento a la palabra que lo dispara
(`w("rueda", 196)`) y pasa los tiempos a relativos solo. Así se hizo uno de 8 min y 102 tomas
(historia de la hélice; sus figuras reutilizables están en `public/comun/`). Reglas que más
fallan:

- `inicio`/`fin` de una toma son **segundos absolutos de la voz**; los `t0`/`t1` de los
  elementos son **segundos desde el inicio de su toma**.
- Las tomas van seguidas sin huecos y la última termina en la duración del audio (la da
  `palabras.txt`), o la voz se corta.
- El texto aterriza **en la palabra acentuada**: su `t0` = (segundo de la palabra − `inicio`).
- Copia la forma de `estudio/public/ejemplo/escena.json`, que está probado.

## 8. Revisar (siempre antes del render final)

```bash
cd ~/videos-animados && node scripts/revisar.mjs public/<carpeta>/escena.json
```

Primero **valida** la escena (tipos, archivos, huecos o solapes entre tomas, `t0` que no se
ven, duración frente a la voz) y para si hay errores; `--solo-validar` hace solo eso. Luego
genera `public/<carpeta>/revision.png` (un fotograma por toma) e imprime qué casilla es qué
toma. **Ábrela con Read** y corrige: texto ilegible o tapado, elementos que se pisan, tomas
vacías, sujetos fuera de cuadro, zonas seguras en vertical. Para un momento concreto:
`--en 12.4,30.1`. Repite hasta que esté limpia. Con muchas tomas, revisa **por capítulos**
(10–12 casillas por hoja; una hoja de 100 casillas no se puede leer).

## 9. Render

```bash
cd ~/videos-animados
npx remotion render Video out/<carpeta>.mp4 --props=public/<carpeta>/escena.json              # final 1080p
npx remotion render Video out/<carpeta>-borrador.mp4 --props=public/<carpeta>/escena.json --scale=0.5   # rápido
```

Medido en un portátil corriente: 21 s de vídeo a 1080p en ~14 s (≈ 2 min por cada 3 min de vídeo).
Lánzalo en segundo plano si pasa de un par de minutos.
Para revisar el movimiento sin verlo entero, saca fotogramas del MP4 con ffmpeg
(`-ss <s> -frames:v 1`) y móntalos en mosaico.

## 10. Entrega

Da la ruta absoluta del MP4 y de `escena.json` (es editable: cambiar un texto o un tiempo y
re-renderizar es barato). Para ajustar a ojo: `npx remotion studio --port 3100
--props=public/<carpeta>/escena.json` (**puerto 3100**, para no chocar con otra app en el 3000).

## 11. Shorts verticales a partir de un vídeo largo ya hecho

Para sacar clips de 30–60 s (TikTok/Reels/Shorts) de un vídeo horizontal YA renderizado, sin
rehacer la escena: composición **`Short`** (`src/Short.tsx`, 1080×1920). Título-gancho arriba,
el vídeo en una tarjeta (llena el alto y recorta un 6 % por lado: más recorte corta textos
puestos en x = 140–180), subtítulos palabra a palabra debajo y un cierre «síguenos» con la
imagen congelada. Escribe un generador pequeño en `public/<carpeta>/_fuente/shorts.py` que
produzca un JSON de props por short:

- Enlaza el MP4 dentro de `public/` (`ln -f out/<x>.mp4 public/<carpeta>/shorts/fuente.mp4`).
- Cada short = uno o varios **tramos** anclados a palabras (`("Smith", 350, "probarse", 384)`);
  corta en el silencio entre palabras. Elige capítulos que se entiendan solos, con una
  sorpresa o una pregunta: el gancho lo da el TÍTULO (`\n` para los saltos, `*así*` resalta).
- Los subtítulos salen de `palabras.json` con un mapa de **correcciones** (Whisper escribe mal
  los nombres propios: «élice», «Joseph Russell», «Siveta»…). Revísalos.
- Revisa con `npx remotion still Short … --frame=N` en varios puntos (toma vacía al inicio de
  un capítulo = está así en el original). Render:
  `npx remotion render Short out/shorts/<slug>.mp4 --props=public/<carpeta>/shorts/<slug>.json`.

## Si el vídeo es para el negocio del usuario

Vertical 1080×1920, tema `marca` con los colores del negocio en `colores`. Cierre con una
llamada a la acción concreta (escribir por WhatsApp, una palabra clave de su flujo, agendar).
Para publicarlo en Instagram o Facebook desde FlujosChat, sigue la skill **publicar-en-redes**:
pide confirmación del texto y la cuenta antes de publicar, porque es público y no se deshace.
**No inventes cifras ni promesas del producto del cliente**: cada dato con su fuente en
`fuentes.md`, y nada de afirmaciones de salud o de resultados que la propia marca no haga.

## Lo que no hay que hacer

- Copiar código, textos o diseños del plugin KazChart (propietario).
- Generar voz, música o efectos con ElevenLabs sin permiso del usuario (cuestan saldo).
- Dar por buena una escena sin mirar la hoja de contactos.
- Meter un subtítulo completo: el texto en pantalla son 1–6 palabras que remachan la voz.
- Licencia de Remotion: gratis para personas y empresas con hasta 3 empleados (también uso
  comercial); por encima hace falta licencia de empresa — mira la skill `remotion:remotion-license`.
