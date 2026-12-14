# Gramática visual

Lo que hace que estos vídeos se vean «de canal grande» no es la animación de personajes (casi
no la hay): es **el ritmo, el texto y la cámara**. Invierte el esfuerzo ahí.

## Escenario

- **Un solo escenario continuo** por vídeo, con variaciones: cambiar de tema en una toma se
  lee como «otro capítulo», no como otro vídeo.
- **Profundidad = oscuridad** (`fondo.profundidad` 0 → 1): cuanto más hondo o más misterioso,
  más oscuro, menos rayos de luz. Solo el sujeto queda iluminado.
- **Foco** (`fondo.foco`): cono de luz sobre el sujeto o el objeto clave («el fósil»).
- **Contraluz** (`fondo.sol`) + figura en **silueta**: misterio y escala.
- **Suelo** (`arena` / `oscuro`) cuando algo descansa en el fondo; **superficie** para «cerca
  de la superficie».
- La **viñeta** oscurece los bordes y centra la mirada (el tema ya la trae).

## Temas

| Tema | Cuándo |
|---|---|
| `oceano` | documental: oscuro azul, rayos, partículas, MAYÚSCULAS espaciadas |
| `noche` | oscuro cálido: pruebas, fósiles, «expediente», un capítulo aparte |
| `papel` | claro beige: datos, medidores, documentos, explicaciones tranquilas |
| `claro` | blanco limpio, estilo creador: titulares con palabras en `[caja]` |
| `marca` | claro con acentos sky/cyan; pon los colores del negocio con `colores` |
| `cine` | para tomas con `clip` de vídeo: texto blanco con sombra fuerte, pastillas oscuras translúcidas |

Se cambia por toma con `fondo.tema`; los colores sueltos, con `colores` en la escena.

## Sujetos

- Recortes **planos de perfil** (o de frente para el plano de amenaza). Sin frame a frame:
  el cuerpo flota, cabecea y avanza; la **cola, aletas o mandíbula oscilan** sobre su pivote.
- **Modos** de la misma figura: `silueta` (misterio, escala, «aún no sabemos qué es»),
  `fantasma` (lo que se creía, lo que ya no existe, el fondo de una comparación), `brillo`
  (lo importante en la oscuridad), `oscurecer` (sujeto secundario).
- **Cardúmenes/multitudes** con `grupo`: la misma figura repetida con variación.
- Pocas figuras y bien reutilizadas: un vídeo de 3 min vive con 2–4 figuras.

## El texto cuenta la historia

| Herramienta | Uso |
|---|---|
| `texto` | 1–6 palabras que remachan la frase, con **una** palabra clave `*en color*`; `!en rojo!` para lo negativo; `[en caja]` para titulares estilo creador |
| `pastilla` | un dato; `check: true` cuando es un rasgo que «cumple» |
| `lista` | datos que se apilan uno por golpe; **el último, el que impacta, en rojo** |
| `sello` | un veredicto girado: «NUNCA SE PROBÓ» (rojo), «LA REGLA» (verde) |
| `circulo` | rotulador amarillo que señala un rasgo de la figura |
| `tachar` | descartar una idea («se creía que medía 10 m») |
| `etiqueta` | esquina superior: el sujeto, la época, la fuente («ESTUDIO DE 2023») |
| `numero` | una cifra protagonista que cuenta hasta su valor |
| `barra` | una magnitud (fuerza, decibelios, velocidad) con su número |
| `iconos` | proporciones: «cada icono = 10.000»; los perdidos se apagan en rojo |
| `regla` + `cota` + `tarjeta` | comparaciones de tamaño |

## Barcos, ríos y vistas en corte

- `fondo.agua` con `delante: true`: el barco flota y lo sumergido (hélice, rueda, remo) se ve
  a través del agua. Para enseñar una hélice trabajando, **vista en corte**: superficie alta
  (`y` ≈ 420) y el barco grande, con el casco y la hélice bajo el agua.
- Sobre el agua el texto oscuro del tema no se lee: pies **arriba** (en el cielo/papel) o, si
  arriba está el barco, abajo y entre `[corchetes]` (caja oscura). Flechas sobre el agua en
  blanco o ámbar claro.
- Calcula la flotación: la línea de agua del dibujo (en coordenadas del `viewBox`) tiene que
  caer en `agua.y`: `y_centro = agua.y − (y_flotación − alto/2) × ancho/anchoViewBox`.

## Cámara

- Empuje lento: `zoomDe: 1` → `zoomA: 1.15–1.3`, con `x`/`y` en el punto que importa.
- Paneo suave (`panX` ±60–150 px) para acompañar a un sujeto que nada.
- Lo de encima (textos, pastillas, sellos) **no** se mueve con la cámara; las figuras sí
  (`capa: "mundo"` para que un círculo siga a la figura al hacer zoom).

## Ritmo

- **Algo cambia cada 1,5–3 s.** Si en una toma pasan más de 3 s sin evento, añade uno.
- Tomas de **3–8 s**. Corte seco en el golpe de voz; fundido a negro (`entrada`/`salida`)
  solo entre capítulos y al principio/final.
- El texto entra **en la palabra acentuada** y se queda hasta el golpe siguiente.
- **Nunca la misma receta dos tomas seguidas**: alterna plano general, detalle, dato, comparación.

## Menú de tomas

| # | Receta | Elementos |
|---|---|---|
| 1 | **Establecimiento** | profundidad baja, rayos, figura pequeña en `silueta`, `grupo` al fondo, `etiqueta` de época, `texto` del gancho, empuje lento |
| 2 | **Retrato con foco** | `foco` sobre la figura grande, `circulo` al rasgo, `sello` con el veredicto |
| 3 | **Expediente** | tema `noche`, figura a un lado, `lista` de rasgos apilándose (último en rojo) |
| 4 | **La cifra** | `numero` grande en el centro + `grupo` en `fantasma` de fondo + `texto` abajo |
| 5 | **Comparación de tamaño** | `regla` con medidas, la versión antigua en `fantasma` + `tachar`, la real + `cota`, `sello` verde |
| 6 | **Medidor** | tema `papel`, `barra` con su número, `iconos` con perdidos, `pastilla` roja |
| 7 | **Amenaza de frente** | figura de frente con `acercar` (0,08 → 1,3) en silueta, profundidad alta, `sello` rojo al final |
| 8 | **Contraluz** | `sol` + figura grande en `silueta` cruzando, `texto` de misterio |
| 9 | **Detalle** | cámara con zoom 1,3–1,6 a una parte de la figura, `circulo` (`capa: "mundo"`) + `pastilla` |
| 10 | **Antes / después** | dos figuras, una en `fantasma`, `tachar` sobre la vieja, `texto` con `!rojo!` y `*color*` |

## Formato vertical (Reels/TikTok/Shorts)

- 1080×1920. Las coordenadas son las del lienzo vertical.
- **Zonas seguras**: deja libre el 12 % de arriba y el **20 % de abajo** (la interfaz de la
  app tapa ahí) y ~120 px a la derecha (botones). Los pies de texto ya se colocan dentro.
- Texto más grande (el motor ya sube el tamaño por defecto) y figuras más centradas.
- Ritmo más rápido: un evento cada 1–2 s, tomas de 2–5 s.
