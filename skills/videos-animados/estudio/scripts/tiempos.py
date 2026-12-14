#!/usr/bin/env python3
"""Voz -> marcas de tiempo por palabra, para cuadrar las tomas con la locución.

Uso:
  ~/videos-animados/.venv/bin/python scripts/tiempos.py public/<carpeta>/voz.mp3 [--idioma es] [--modelo small]

Escribe, junto al audio:
  palabras.json  {"duracion", "palabras": [{"p","ini","fin"}], "frases": [{"texto","ini","fin"}]}
  palabras.txt   lo mismo en legible: cada frase con el segundo en que empieza cada palabra.
                 Es lo que hay que leer para poner inicio/fin de las tomas y los t0.

Necesita faster-whisper (lo instala instalar.sh en ~/videos-animados/.venv).
La primera vez descarga el modelo (small ≈ 480 MB); corre en CPU.
"""
import json
import os
import subprocess
import sys


def opcion(nombre, defecto):
    if f"--{nombre}" in sys.argv:
        return sys.argv[sys.argv.index(f"--{nombre}") + 1]
    return defecto


def main():
    args = [a for i, a in enumerate(sys.argv[1:], 1) if not a.startswith("--") and not sys.argv[i - 1].startswith("--")]
    if not args:
        sys.exit(__doc__)
    audio = args[0]
    idioma = opcion("idioma", "es")
    modelo = opcion("modelo", "small")
    try:
        from faster_whisper import WhisperModel
    except ImportError:
        sys.exit("Falta faster-whisper: corre instalar.sh o usa ~/videos-animados/.venv/bin/python")

    # Se decodifica con ffmpeg y no con PyAV: faster-whisper llama a av.open con
    # un argumento que las versiones nuevas de PyAV ya no aceptan.
    import numpy as np

    crudo = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", audio, "-f", "f32le", "-ac", "1", "-ar", "16000", "-"],
        check=True,
        capture_output=True,
    ).stdout
    onda = np.frombuffer(crudo, dtype=np.float32)

    m = WhisperModel(modelo, device="cpu", compute_type="int8")
    segmentos, info = m.transcribe(onda, language=idioma, word_timestamps=True, vad_filter=True)
    palabras, frases = [], []
    for s in segmentos:
        frases.append({"texto": s.text.strip(), "ini": round(s.start, 2), "fin": round(s.end, 2)})
        for w in s.words or []:
            palabras.append({"p": w.word.strip(), "ini": round(w.start, 2), "fin": round(w.end, 2)})

    carpeta = os.path.dirname(os.path.abspath(audio))
    with open(os.path.join(carpeta, "palabras.json"), "w", encoding="utf-8") as f:
        json.dump({"duracion": round(info.duration, 2), "palabras": palabras, "frases": frases}, f, ensure_ascii=False, indent=1)

    lineas = [f"duración del audio: {info.duration:.2f} s  (la última toma termina aquí)", ""]
    for i, fr in enumerate(frases, 1):
        lineas.append(f"FRASE {i}  {fr['ini']:.2f}–{fr['fin']:.2f}  {fr['texto']}")
        dentro = [p for p in palabras if fr["ini"] - 0.05 <= p["ini"] <= fr["fin"] + 0.05]
        lineas.append("  " + "  ".join(f"{p['ini']:.2f} {p['p']}" for p in dentro))
    with open(os.path.join(carpeta, "palabras.txt"), "w", encoding="utf-8") as f:
        f.write("\n".join(lineas) + "\n")
    print(f"{len(palabras)} palabras, {len(frases)} frases, {info.duration:.2f} s -> {carpeta}/palabras.txt")


if __name__ == "__main__":
    main()
