# Instalar la skill videos-animados

Viene con el plugin de FlujosChat: no hay que copiar nada a mano.

1. Necesitas **Node 18+**, **ffmpeg** (con ffprobe) y **Python 3** en tu equipo.
2. La primera vez que pidas «haz un vídeo animado sobre …», Claude corre `instalar.sh` de esta
   carpeta. Crea `~/videos-animados/` (el estudio de Remotion), instala dependencias, prepara
   `~/videos-animados/.venv` con faster-whisper y renderiza un fotograma de prueba en
   `~/videos-animados/out/prueba-instalacion.png`. Volver a correrlo actualiza el motor sin
   tocar tus vídeos.
3. Los vídeos se renderizan en TU equipo: no gastan saldo de FlujosChat.

**Voz.** O la grabas tú (`voz.mp3`), o se genera con ElevenLabs conectando su servidor MCP con
TU clave; cada llamada cuesta saldo de ElevenLabs y Claude te pide permiso antes. El plan
gratuito de ElevenLabs no da licencia comercial (ver `referencias/guion.md` § Voz).

**Remotion** es gratis para personas y empresas de hasta 3 empleados, también para uso
comercial; por encima hace falta su licencia de empresa (remotion.pro).

La fuente Poppins va incluida con su licencia (SIL OFL, `estudio/public/fuentes/OFL.txt`).
