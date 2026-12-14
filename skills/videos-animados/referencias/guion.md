# Nicho, idea, guion y voz

## Nicho

Este estilo (sujetos planos + texto que cuenta la historia) funciona cuando el tema se puede
**dibujar con formas simples** y vive de **datos sorprendentes y comparaciones**. Los canales
que lo popularizaron hacen criaturas marinas; **no copies ese nicho**: el mismo estilo vale
para animales prehistóricos, ciencia, historia, cuerpo humano, supervivencia, psicología,
economía doméstica, tecnología explicada, o el negocio del usuario.

Si no hay nicho, propón **6–8 subnichos** en una tabla con estas columnas y recomienda uno:

| Columna | Qué mirar |
|---|---|
| Subnicho | concreto («peces acorazados del Devónico», no «animales») |
| Por qué engancha | la curiosidad o el miedo que explota |
| ¿Se dibuja fácil? | sujetos de perfil, objetos, siluetas; sin caras expresivas ni escenas de acción |
| Fuente de datos | dónde se verifican las cifras (estudios, museos, organismos) |
| Competencia | saturado / hay hueco |
| 3 ideas de título | para ver si da para una serie |

## Ideas de vídeo

Con el subnicho elegido, propón **10 títulos**. Un buen título aquí:

- Promete **una sola** cosa rara y concreta: «El pez acorazado que no necesitaba dientes».
- Tiene tensión o contradicción: «más corto, pero no más pequeño», «nadie sabe por qué…».
- Se puede contar con 5–8 datos verificables, no con opiniones.

Marca 2–3 favoritos con el motivo y deja elegir.

## Duración → longitud

Voz en español ≈ **150 palabras/minuto** (2,5 palabras/s): 1 min ≈ 150, 3 min ≈ 450,
10 min ≈ 1.500. Para Reels/TikTok: 30–60 s (75–150 palabras).

## Estructura del guion

1. **Gancho (0–5 s)**: el dato imposible o la pregunta, sin presentación. «Hace 360 millones
   de años, uno de los cazadores más temidos abrió la boca… y no tenía dientes».
2. **Contexto (5–20 s)**: qué es, dónde, cuándo — una frase por cosa.
3. **3–6 golpes**: cada uno, un dato concreto con su cifra o su comparación («pesaba como un
   tiburón blanco varios metros más largo»).
4. **Giro**: lo que se creía y no era así, o lo que aún no se sabe.
5. **Cierre**: la idea que se queda + llamada a la acción breve (suscribirse, comentar,
   escribir DEMO…).

Reglas de escritura (para el oído, no para leer):

- Frases de **8–16 palabras**. Una idea por frase y **una imagen por frase**: si no se te
  ocurre qué se ve mientras suena, reescríbela.
- Cifras redondas y comparaciones físicas («del tamaño de un bus») en vez de unidades raras.
- Pausas con puntos y «…», no con comas largas.
- Nada de «en este vídeo veremos». Nada de relleno.
- **Cada cifra con su fuente** en `fuentes.md`. Si un dato no se puede verificar, se quita o
  se dice como hipótesis («se cree que…»).

Formato de `guion.md`: el texto de la voz por párrafos y, entre corchetes, la idea visual de
cada frase (`[silueta pequeña en la oscuridad]`) — sirve después para la hoja de golpes. Los
corchetes **no** se mandan a la voz.

## Voz

**Coste**: cada llamada a ElevenLabs gasta saldo. Pide permiso al usuario, y no regeneres por
gusto. Unos 1 crédito por carácter con `eleven_multilingual_v2`; un guion de 8 min ≈ 7.600.

**Plan de la cuenta** (comprobado el 2026-11-07 con la cuenta conectada aquí):
- `mcp__elevenlabs__check_subscription` falla con 401 si la clave no tiene permiso `user_read`:
  no se puede ver el saldo desde aquí; díselo al usuario en vez de suponerlo.
- En el **plan gratuito**, las voces de la **biblioteca** (categoría `professional`, p. ej.
  «Jaider») dan **402 `paid_plan_required`** por la API. Solo valen las `premade` (Will, Sarah,
  Roger, River, Matilda, Lily, Liam, Laura, Jessica). «River – neutral, informativa» con
  `eleven_multilingual_v2` y `language: "es"` se entiende bien (Whisper la transcribió sin un
  error), aunque no es nativa.
- El plan gratuito **no da licencia comercial y exige citar a ElevenLabs**. Si el vídeo es de
  una marca o un canal monetizado, avísalo antes de generar.
- Velocidad medida con River: **≈ 2,15 palabras/s** (más lenta que las 2,5 de la regla).

Con `mcp__elevenlabs__text_to_speech`:

- `language: "es"`, `model_id: "eleven_multilingual_v2"` (o `eleven_v3` si se quiere más
  expresividad), `output_directory` = la carpeta del vídeo.
- Elige la voz una vez (`mcp__elevenlabs__search_voices`) y usa la **misma** voz y los mismos
  `stability` / `similarity_boost` / `style` / `speed` en todos los trozos, o se nota el corte.
- Trozos por **sección** del guion (≤ ~2.000 caracteres): si uno sale mal, se repite solo ese.
  Las llamadas se pueden lanzar en paralelo; el archivo sale como `tts_<5 primeras letras>_<hora>.mp3`,
  así que renómbralos enseguida (`voz-01.mp3`…).
- Une los trozos con **1 s de silencio** entre secciones (los cambios de capítulo respiran y
  dan sitio al fundido) y unos segundos al final para el cierre en pantalla:

```bash
cd ~/videos-animados/public/<carpeta>
python3 - <<'PY'
import subprocess
N, pausa, final = 10, 1.0, 4.0          # secciones, silencio entre ellas, silencio al final
ins = []
silencio = ["-f", "lavfi", "-t", None, "-i", "anullsrc=r=44100:cl=mono"]
for i in range(1, N + 1):
    ins += ["-i", f"voz/voz-{i:02d}.mp3"]
    s = silencio.copy(); s[3] = str(pausa if i < N else final); ins += s
n = len([x for x in ins if x == "-i"])
fc = "".join(f"[{k}:a]" for k in range(n)) + f"concat=n={n}:v=0:a=1,loudnorm=I=-16:TP=-1.5:LRA=11[a]"
subprocess.run(["ffmpeg", "-y", "-v", "error", *ins, "-filter_complex", fc, "-map", "[a]",
                "-ar", "44100", "-c:a", "libmp3lame", "-b:a", "160k", "voz.mp3"], check=True)
PY
```

(La voz de ElevenLabs sale en mono a 44,1 kHz; si no, ajusta `cl=` y `r=` del silencio.)

- O, sin pausas, une y normaliza:

```bash
cd ~/videos-animados/public/<carpeta>
printf "file '%s'\n" voz-01.mp3 voz-02.mp3 voz-03.mp3 > lista.txt
ffmpeg -y -f concat -safe 0 -i lista.txt -af loudnorm=I=-16:TP=-1.5:LRA=11 -ar 44100 voz.mp3
```

Si el usuario trae su propia grabación, solo cópiala como `voz.mp3` (ffmpeg convierte de
cualquier formato: `ffmpeg -i grabacion.m4a voz.mp3`).

## Música y efectos (opcional)

- Música de fondo baja (`volumenMusica` 0,12–0,18), ambiental, sin voz. Con
  `mcp__elevenlabs__compose_music` (`force_instrumental: true`) o una pista libre de derechos.
- Efectos cortos con `mcp__elevenlabs__text_to_sound_effects` (0,5–2 s): «whoosh suave» para
  pastillas, «golpe sordo de sello» para sellos, «ping de sonar». Van como elementos
  `sonido` dentro de su toma. Los dos cuestan saldo: pide permiso.
