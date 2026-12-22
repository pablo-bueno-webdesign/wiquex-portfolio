# Free Your Mind · análisis y preparación de samples (T-110)

Agente: audio-fixer · 2026-12-22

- Fuente: `source-audio/free-your-mind/*.wav` (11 archivos, PCM 16 bit estéreo, 44,1 kHz). No se han modificado.
- Scripts (reproducibles): `tools/audio/process-remix.py` (análisis, recorte, exportación) y `tools/audio/update-remix-data.py` (escribe `remix` en `src/data/songs.js`). Los dos tienen `--help`.
- Configuración de la canción: `tools/audio/config/free-your-mind.json` (slug, `sampleRate` 44100, `bpm` 126, `bpmMin` 100, `bpmMax` 150, `steps` 16, `stepsPerBeat` 4 y la lista de pistas con su tipo y opciones). Ningún valor de la canción está fijado en el código.
- Intermedios: `source-audio/free-your-mind/processed/` (`<id>.wav` y `summary.json` con todas las medidas, incluidos el tempo y la rejilla usados).
- Servidos: `src/assets/audio/free-your-mind/` (9 one-shots `.wav` + 2 loops `.m4a`).

### Cómo reproducirlo

Desde la raíz del proyecto, con un entorno con numpy y scipy **fuera del proyecto** (p. ej. un venv en el scratchpad: `python3 -m venv <scratchpad>/audioenv && <scratchpad>/audioenv/bin/pip install numpy scipy`):

```sh
<scratchpad>/audioenv/bin/python -I tools/audio/process-remix.py \
  --config tools/audio/config/free-your-mind.json
python3 -I tools/audio/update-remix-data.py src/data/songs.js \
  source-audio/free-your-mind/processed/summary.json
```

- Rutas por defecto (derivadas del `slug` y de la raíz del proyecto): `--src source-audio/<slug>/`, `--processed source-audio/<slug>/processed/`, `--out src/assets/audio/<slug>/`, `--summary <processed>/summary.json`. Se pueden cambiar con esos argumentos (p. ej. para generar en una carpeta temporal y comparar).
- `--bpm`, `--bpm-min`, `--bpm-max`, `--steps` y `--steps-per-beat` sustituyen a los del JSON. Si el JSON no trae `bpmMin`/`bpmMax`, se usa ±20 % del `bpm`.
- `update-remix-data.py` lee el slug, el tempo, el rango y la rejilla del `summary.json` (opcional `--slug`, `--bpm-min`, `--bpm-max`). Solo toca `remix` de esa canción y conserva `id`, `label`, `group` y el orden de las pistas que ya haya en `songs.js`.
- Comprobaciones: error si el paso (`sampleRate·60 / (bpm·stepsPerBeat)`) no es un número entero de muestras, si un loop no dura un múltiplo exacto del compás o si el `bpm` queda fuera del rango; aviso si el tempo medido por regresión se aleja más de un 1 % del nominal.
- Verificado (T-121, 2026-12-22): la regeneración da los 9 one-shots `.wav` (servidos e intermedios) idénticos byte a byte y `songs.js` idéntico. Los 2 `.m4a` difieren solo en 12 bytes (fechas de creación/modificación de la cabecera MP4 que escribe `afconvert`); decodificados a PCM son idénticos.

### Otra canción (p. ej. Transitions o Keep Going)

1. Copiar los WAV originales (PCM 16 bit, un archivo `<id>.wav` por pista, ids en kebab-case) a `source-audio/<slug>/`.
2. Crear `tools/audio/config/<slug>.json` a partir de `free-your-mind.json`: `slug`, `bpm` nominal (comprobar con la duración de los loops: un compás de 4/4 = `sampleRate·240/bpm` muestras), rango, rejilla y una entrada por pista (`type` `oneshot` o `loop`; `max` en segundos para los one-shots; `pitched` en melodías y bajos; `echo_guard` y `exclude_steps` solo si hacen falta).
3. Ejecutar `process-remix.py --config tools/audio/config/<slug>.json` y revisar la salida: tempo medido (y el aviso, si sale), notas detectadas por pista (si una pista `oneshot` tiene varias notas, pasarla a `loop`) y golpe elegido.
4. La canción debe tener ya en `songs.js` una sección `remix` con `samplesPath` y las pistas (`id`, `label`, `group`); después, `update-remix-data.py src/data/songs.js source-audio/<slug>/processed/summary.json`.
5. Escribir `docs/audio/<slug>-analysis.md` con el mismo esquema que este informe.

## Tempo

- Duraciones: 168000 muestras (2 compases) en 8 pistas, 336000 (4) en main-melody, 672000 (8) en secondary-melody y 1344000 (16) en vocals → 84000 muestras/compás = **126,000 BPM** exactos a 44,1 kHz.
- Comprobación por ataques: regresión lineal muestra ↔ semicorchea sobre 78 ataques claros de los one-shots (flujo > 0,6 y desviación < 10 ms): **126,01 BPM** (5249,4 muestras/semicorchea), desfase +1,0 ms, residuo típico 1,1 ms (máx. 2,4 ms). Se confirma **126 BPM, paso = 5250 muestras (0,119 s), compás = 84000**.

## Método

- **Ataques**: flujo espectral (log-magnitud, ventana Hann 512, salto 64), picos ≥ 35 % del máximo de la pista separados ≥ 50 ms; cada ataque se afina a la muestra (primer punto que supera 1,5 × la cola previa + 3 % del pico local) y se cuantiza a la semicorchea más cercana. Golpe fantasma = pico < 10 % (-20 dB) del golpe más fuerte de la pista: descartado (no hubo ninguno por encima del umbral de flujo).
- **Patrón por defecto**: posiciones de los ataques plegadas a un compás (`paso mod 16`). Pistas loop: 16 pasos activos (puerta).
- **Tono**: autocorrelación en la parte estable de cada golpe (desde +40 ms); los tonos a menos de medio semitono se agrupan como la misma nota.
- **Golpe elegido**: entre los golpes con cola previa < -20 dB respecto a su pico, el que tiene más espacio libre hasta el siguiente ataque y la intensidad más cercana a la mediana; se excluyen los golpes que empiezan en las primeras 256 muestras del archivo (el transitorio podría estar cortado por la exportación).
- **Recorte**: desde el paso por cero anterior al ataque; final cuando la cola cae bajo -60 dBFS (medido tras normalizar), o en el siguiente golpe de la pista / máximo por pista (`truncado`). Fade-in 0,5 ms; fade-out 10 ms (20 ms si se corta con cola audible, curva cuadrática).
- **Limpieza**: offset DC (media del archivo) restado en los one-shots (era < 0,0001 en todas: inapreciable); loops sin tocar (|DC| < 0,0005). Mono si la correlación L/R del golpe > 0,99. Pico normalizado a -1 dBFS y `gain` = pico original / pico normalizado (al aplicar `gain` suena al mismo nivel que en el original; los loops quedan a su nivel con `gain` 1).

## Resultado por pista

| Pista | Tipo | Ataques en el loop original (semicorcheas) | Golpe elegido | Duración | Truncado | Pico orig. | L/R corr. | Canales | gain | Patrón (16) |
|---|---|---|---|---|---|---|---|---|---|---|
| kick | one-shot | 0 4 8 12 16 20 24 28 | paso 20 | 476,3 ms (21004) | sí (sig. bombo, cola a -26 dB) | -11,4 dBFS | 1,000 | mono | 0,303 | `x---x---x---x---` |
| snare-1 | one-shot | 10 | paso 10 (único) | 440,0 ms (19404) | no | -16,2 dBFS | 0,982 | estéreo | 0,174 | `----------x-----` |
| snare-2 | one-shot | 1 16 17 | paso 1 | 490,0 ms (21609) | no | -21,2 dBFS | 0,992 | mono | 0,098 | `xx--------------` |
| hi-hat-1 | one-shot | 4 12 20 25 28 | paso 4 | 160,0 ms (7056) | sí (antes del 1.er eco) | -21,9 dBFS | 0,622 | estéreo | 0,090 | `----x----x--x---` |
| hi-hat-2 | one-shot | 2 14 18 30 | paso 2 | 130,0 ms (5733) | no | -20,0 dBFS | 0,227 | estéreo | 0,112 | `--x-----------x-` |
| hi-hats-16th | one-shot | 0–31 (todas) | paso 22 | 119,1 ms (5252) | sí (sig. golpe) | -28,1 dBFS | 0,784 | estéreo | 0,044 | `xxxxxxxxxxxxxxxx` |
| low-hats | one-shot | 0–31 (todas) | paso 2 | 119,9 ms (5288) | sí (sig. golpe) | -19,5 dBFS | 0,922 | estéreo | 0,119 | `xxxxxxxxxxxxxxxx` |
| bass-low-tom | one-shot | 0 2 5 8 10 16 18 21 24 26 30 | paso 21 | 357,2 ms (15751) | sí (sig. golpe) | -11,1 dBFS | 0,990 | estéreo | 0,311 | `x-x--x--x-x---x-` |
| main-melody | loop | 34 notas en 4 compases | — | 7619,0 ms (336000) | — | -11,5 dBFS | 0,982 | estéreo | 1,0 | `xxxxxxxxxxxxxxxx` |
| secondary-melody | one-shot | cada 6 semicorcheas, reinicia cada 2 compases: 0 6 12 18 24 30 \| 32 38 … (24 golpes en 8 compases) | paso 114 | 714,3 ms (31500) | sí (sig. nota, cola a -47 dB) | -18,9 dBFS | 0,685 | estéreo | 0,128 | `x-x---x-x---x-x-` |
| vocals | loop | — (frases) | — | 30476,2 ms (1344000) | — | -14,6 dBFS | 0,775 | estéreo | 1,0 | `xxxxxxxxxxxxxxxx` |

Loops (`afconvert -f m4af -d aac -b 192000 -q 127 -s 3`): `afinfo` main-melody **336000 valid frames** + 2112 priming; vocals **1344000 valid frames** + 2112 priming (las `frames` de `songs.js` coinciden).

Pasos: índices 0-based; el paso 1 del secuenciador es el índice 0, los tiempos fuertes 1-5-9-13 son 0-4-8-12.

## Notas detectadas (pistas tonales)

- **bass-low-tom**: 11 golpes, todos a **70,9 Hz** (C#2 +40 c, dispersión ±1 Hz) en la parte estable → **una sola nota → one-shot**. Hay dos articulaciones: 7 golpes (pasos 0 5 8 16 21 24 30) empiezan con una caída de tono ~116 → 94 → 71 Hz (tom) y 4 golpes (pasos 2 10 18 26, siempre 2 semicorcheas después de otro) empiezan ya en ~71 Hz (correlación con el primer golpe 0,85 frente a 0,99 del resto). Se usa la articulación principal (la de la caída) y se excluyen esos 4 golpes de la elección; siguen en el patrón.
- **secondary-melody**: 24 golpes, todos a **516,7 Hz** (C5 -22 c) → una sola nota → one-shot (coincide con lo indicado por el usuario).
- **main-melody**: 4 notas distintas → **loop**: 252 Hz (B3, 4 golpes), ~380 Hz (F#4/G4, 16), 409 Hz (G#4, 2), 504 Hz (B4, 12). (La pista parece afinada ~+40 c; las etiquetas de nota son aproximadas, lo relevante es que hay varias alturas.)
- **vocals**: loop por definición (voz); no se analiza el tono.

## Observaciones y decisiones

- **kick**: es un bombo largo (cola de ~1 tiempo que el siguiente bombo corta). El one-shot dura exactamente 1 tiempo (4 pasos) con fade-out de 20 ms; si se programan bombos más separados, la cola termina en ese punto. El análisis previo del orquestador no veía el bombo del paso 4; en el envolvente y en el flujo está (pico 0,88 del máximo, sin cola previa): es un cuatro por cuatro.
- **snare-2**: en el 2.º compás hay dos golpes seguidos (16 y 17, el segundo idéntico). Al plegar quedan los pasos 1 y 2 (`xx--…`) en cada compás.
- **hi-hat-1**: la pista lleva un **delay grabado** (ecos a ~180 ms ≈ 3/32, a -23 dB, -25 dB, -30 dB…). El one-shot es el golpe seco cortado justo antes del primer eco (160 ms); el remix tiene su propio efecto de delay.
- **hi-hats-16th / low-hats**: hay un golpe en cada semicorchea con acentos fijos por posición (hi-hats-16th: el 4.º de cada tiempo ~8 dB más fuerte que el resto; low-hats: el 1.º el más fuerte y el 4.º ~10 dB más débil). Un one-shot con un solo `gain` no reproduce esos acentos: se eligió un golpe de intensidad mediana. Duran una semicorchea (el siguiente golpe los corta en el original).
- **secondary-melody** (la decisión más discutible): el original es una figura de 2 compases (3 notas por compás, desplazadas 2 semicorcheas en el 2.º). Plegar a 16 pasos da 6 notas por compás (`x-x---x-x---x-x-`), el doble de densidad que el original. Se sigue la regla de plegado del contrato; alternativa si suena demasiado densa: solo el 1.er compás, `x-----x-----x---`. **Decisión del usuario (2026-12-22): se mantiene el patrón de 6 notas por compás `x-x---x-x---x-x-`.**
- **hi-hat-1** pliega 4 12 20 25 28 → 4 9 12 (el golpe 25 solo existe en el 2.º compás); **bass-low-tom** pliega a 0 2 5 8 10 14 (el 14 solo existe en el 2.º compás).
- **Niveles**: los stems originales están bajos (bombo -11 dBFS); con `gain` se conserva el balance de la mezcla original, por lo que la suma también sonará al nivel original.
- Tamaño servido: **1 055 561 B (≈ 1,06 MB)**, frente a 1 167 328 B de los 11 `.m4a` anteriores. Eliminados de `src/assets/audio/free-your-mind/`: los 9 `.m4a` de las pistas que ahora son one-shot.
