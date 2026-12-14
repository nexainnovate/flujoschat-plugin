# Figuras comunes

Se usan con `"/comun/<archivo>.svg"`. Todas miran a la DERECHA; las partes de una figura
comparten `viewBox` y se apilan en el orden de la tabla. Vienen del vídeo «helice».

| Figura | Partes (en orden) y movimiento | Notas |
|---|---|---|
| pez | `pez-cola` (pivote [0.28,0.5], vaiven 8–14) · `pez-cuerpo` · `pez-aleta` ([0.66,0.58], vaiven 10) | viewBox 400×200 |
| persona | `persona` · `persona-brazo` ([0.5,0.4], vaiven 4) | 200×400, lleva un fardo; pies en y=0.95 |
| remero | `remero` · `remero-pala` ([0.583,0.373], vaiven 22, periodo 1.6) | 600×300, flotación ≈ y 240 |
| canoa | `canoa` | 600×200, flotación ≈ y 140 |
| orilla | `orilla` | 600×300; la derecha con `espejo: true` |
| velero | `velero` | 700×600, flotación ≈ y 470 |
| barco egipcio | `barco-egipcio` · `barco-egipcio-vela` (con `t0` = la vela se despliega) | 600×500, flotación ≈ y 395 |
| máquina de vapor | `maquina` · `maquina-fuego` ([0.229,0.707], vaiven 5, periodo 0.35) · `maquina-piston` (mover dx 0.05, periodo 1.2) · `maquina-volante` ([0.85,0.478], girar 300) | 800×450; pistón y volante a la par con periodo 1.2 ↔ 300°/s |
| vapor de ruedas | `vapor-ruedas` · `vapor-ruedas-rueda` ([0.5,0.655], girar 120) · `vapor-ruedas-caja` | 800×400, flotación ≈ y 270 |
| rueda de paletas | `rueda-paletas` ([0.5,0.5], girar) | 400×400; girar positivo = empuja el agua hacia atrás por abajo |
| barco de hélice | `barco-helice` · `barco-helice-helice` ([0.135,0.75], girarDeLado 0.35) | 800×400, flotación ≈ y 270 |
| hélices de frente | `helice-6palas`, `helice-3palas`, `helice-moderna` con `girar` en la figura | 400×400 |
| tornillo helicoidal | `tornillo-a` · `tornillo-b` (la segunda vuelta, para separarla) | 640×240 |
| pala, taller | `pala` (160×600, pala abajo), `taller` (800×420) | |
