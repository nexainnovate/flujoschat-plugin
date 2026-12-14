#!/usr/bin/env bash
# Instala o actualiza el estudio de vídeos animados.
#   bash <carpeta de la skill>/instalar.sh [destino]     (por defecto ~/videos-animados)
# Copia el motor (src, scripts, fuentes, ejemplo, figuras comunes que falten),
# instala dependencias, crea .venv con faster-whisper y hace un fotograma de prueba.
# Re-ejecutarlo actualiza el motor y NO toca los vídeos de public/<carpeta>/.
set -euo pipefail
ORIGEN="$(cd "$(dirname "$0")" && pwd)/estudio"
DESTINO="${1:-$HOME/videos-animados}"
ok() { echo "  ✓ $1"; }
falta() { echo "  ✗ $1"; exit 1; }

echo "Estudio de vídeos animados → $DESTINO"
command -v node >/dev/null || falta "falta Node.js 18+"
[ "$(node -p 'process.versions.node.split(".")[0]')" -ge 18 ] || falta "Node demasiado viejo (necesita 18+)"
ok "Node $(node -v)"
command -v ffmpeg >/dev/null || falta "falta ffmpeg"
command -v ffprobe >/dev/null || falta "falta ffprobe"
ok "ffmpeg"

# Salvaguarda: solo se escribe en una carpeta vacía o en un estudio ya instalado.
if [ -d "$DESTINO" ] && [ -n "$(ls -A "$DESTINO" 2>/dev/null)" ] && [ ! -f "$DESTINO/.videos-animados" ]; then
  falta "$DESTINO no está vacía y no es un estudio de videos-animados (falta .videos-animados): elige otro destino"
fi
mkdir -p "$DESTINO/public" "$DESTINO/out"
touch "$DESTINO/.videos-animados"
# El motor se reemplaza entero; los vídeos no se tocan.
rm -rf "$DESTINO/src" "$DESTINO/scripts"
cp -r "$ORIGEN/src" "$ORIGEN/scripts" "$DESTINO/"
for f in package.json package-lock.json tsconfig.json remotion.config.ts eslint.config.mjs .prettierrc .gitignore; do
  cp "$ORIGEN/$f" "$DESTINO/$f"
done
rm -rf "$DESTINO/public/fuentes" "$DESTINO/public/ejemplo"
cp -r "$ORIGEN/public/fuentes" "$ORIGEN/public/ejemplo" "$DESTINO/public/"
mkdir -p "$DESTINO/public/comun"
cp -n "$ORIGEN/public/comun/"* "$DESTINO/public/comun/" 2>/dev/null || true
ok "motor copiado"

(cd "$DESTINO" && npm install --no-audit --no-fund --loglevel=error)
ok "dependencias de Node"

if command -v python3 >/dev/null; then
  if [ ! -x "$DESTINO/.venv/bin/python" ]; then python3 -m venv "$DESTINO/.venv"; fi
  if "$DESTINO/.venv/bin/pip" install -q --upgrade faster-whisper; then
    ok "faster-whisper en $DESTINO/.venv (tiempos por palabra)"
  else
    echo "  ! no se pudo instalar faster-whisper: sin tiempos automáticos (estima 2,5 palabras/s)"
  fi
else
  echo "  ! sin Python 3: sin tiempos automáticos"
fi

echo "Prueba…"
(cd "$DESTINO" && node scripts/revisar.mjs public/ejemplo/escena.json out/prueba-instalacion.png --en 5 >/dev/null)
ok "listo: $DESTINO/out/prueba-instalacion.png"
