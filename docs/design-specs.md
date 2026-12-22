# Design specs — wiquex (portfolio)

Fuente: Figma `rVKgWGUbZWkOwr3ZUzXlUq`, página "PEC 03 - Web 2 (Proyecto con IA)" (nodo `108:921`).
Autor: `design-creator` · 2026-12-22.

> **Frames de referencia.** La página tiene dos filas: arriba los *wireframes* de baja fidelidad (`108:922`, `108:1100`, `108:1128`) y debajo, bajo el título "Diseño", los frames finales. **Se implementan los frames "Diseño · …"**; los wireframes solo sirven de contexto.
>
> **Tokens.** Todas las medidas y colores se expresan con los tokens de `src/assets/css/base/tokens.css` (propiedad de `design-system`). Cuando un valor no tiene token se indica en px y se marca *(sin token)*.
>
> **Nombres SUIT.** Se usan los nombres de `docs/design-system.md` §6. De su tabla 6.2 (provisional) se **confirman** `LoadingScreen`, `SiteHeader`, `SongGrid`, `SongCard`, `SongDetail`, `RemixPage`, `Remixer`, `Sequencer` y `Panel`; **no se usan** `SiteFooter` ni `SectionTitle` (no hay pie ni títulos de sección en el diseño); se **añade** `BackLink`. Partes y estados concretos en §2.
>
> **Mobile.** No hay diseño mobile en Figma (solo desktop 1512 × 982). La adaptación es mobile-first a partir del desktop (propuesta en §7).
>
> **Prototipo.** El Figma no tiene interacciones de prototipo (`get_interaction_context`: 0). La navegación y los estados se deducen de los textos, de las variantes de componentes y de la anotación de All Songs.

## 1. Pantallas y navegación

| # | Pantalla | Frame Figma | Captura | Página HTML propuesta |
|---|---|---|---|---|
| 1 | Pantalla de carga | `111:592` Diseño · Desktop - pantalla de carga | `docs/img/pantalla-carga.png` | `index.html` (overlay inicial) |
| 2 | All Songs (catálogo) | `111:603` Diseño · All Songs | `docs/img/all-songs.png` | `index.html` |
| 3 | Song Clicked (detalle) | `111:690` Diseño · Song Clicked | `docs/img/song-clicked.png` | `song.html?id=<slug>` |
| 4 | Remix Page · Free Your Mind | `114:697` | `docs/img/remix-page-free-your-mind.png` | `remix.html?id=free-your-mind` |
| 5 | Remix Page · Transitions (EN ESPERA) | `111:720` | `docs/img/remix-page-transitions.png` | — |
| 6 | Remix Page · Keep Going (EN ESPERA) | `114:837` | `docs/img/remix-page-keep-going.png` | — |

Flujo:

```
Pantalla de carga ──[ENTRAR]──▶ All Songs ──[clic en tarjeta]──▶ Song Clicked ──[REMIX]──▶ Remix Page
                                   ▲                                  │   ▲                     │
                                   └──────────[← CANCIONES]───────────┘   └─[← VOLVER A LA CANCIÓN]┘
                                                       Song Clicked ──[Spotify/YouTube/Bandcamp]──▶ web externa (nueva pestaña)
```

- Las páginas `song.html` y `remix.html` se rellenan con JS a partir de `src/data/songs.js` según `?id=`. Un `id` inexistente redirige a `index.html`. *(Propuesta: pendiente de confirmar con el usuario "una página vs. varias", ver `MEMORY.md`.)*
- `fetch('data/songs.js')` necesita servidor local (Live Server o similar); no funciona con `file://`.
- El botón **REMIX** solo se muestra si `remix.enabled === true` (hoy solo Free Your Mind). Para `remix.status === "on-hold"` (Transitions, Keep Going) no se muestra; las demás canciones no tienen remix.
- Cada página aplica el tema de la canción con `data-theme="<slug>"` en `<body>` (acento por canción, ver tokens). All Songs no tiene tema global: cada tarjeta lleva su `data-theme` para el hover.
- Enlaces a plataformas: `target="_blank" rel="noopener noreferrer"`. Si el enlace es `null` en `songs.js`, **no se pinta** (o se pinta deshabilitado con `aria-disabled="true"`; decidir en html-builder, recomendado no pintarlo).

## 2. Componentes

| Componente SUIT | Componente Figma (id) | Uso | Partes / estados usados |
|---|---|---|---|
| `LoadingScreen` | frame "Cristal acanalado (efecto)" `113:697` + logo + botón | Pantalla de carga | `-background`, `-stripe`, `-logo`, `-action`; `is-hidden` |
| `SiteHeader` | "Logo wiquex" + "← Canciones" | Cabecera de All Songs y Song Clicked | `-logo` (usa `Logo`), `-back` (usa `BackLink`) |
| `Logo` | "Logo wiquex" `89:779` (texto, Space Grotesk Bold) | Cabecera; versión gigante en LoadingScreen | `Logo--hero` |
| `BackLink` *(nuevo)* | textos "← Canciones" / "← Volver a la canción" | Enlace de retorno | — |
| `Button` | "Botón" `89:693` | ENTRAR, REMIX | `Button--primary` |
| `SongGrid` | frame "caratulas" | Rejilla de All Songs | `-item` |
| `SongCard` | "caratula · <título>" | Tarjeta (portada + pie), enlace a la canción | `-link`, `-cover`, `-footer`, `-title`, `-meta`, `-cta`, `-ctaLabel`; `is-active` (hover/tilt) |
| `Cover` | "Portada" `89:721` (9 variantes) | Imagen de portada, radio 12 | `Cover--featured` (borde + sombra en hover) |
| `SongDetail` | frame "Details" `111:694` | Bloque central de Song Clicked | `-cover`, `-meta`, `-title`, `-actions`, `-platforms` |
| `PlatformLink` | "Enlace plataforma" `89:702` | Spotify, YouTube, Bandcamp (SoundCloud retirado, ver §8) | `-label`, `-icon` |
| `RemixPage` | frame "Diseño · Remix Page" | Página del remix | `-header`, `-cover`, `-artist`, `-title`, `-meta`, `-back` |
| `Remixer` (+ `Panel`) | frame "Sound-console" `114:705` | Consola | `-transport`, `-global`, `-tracks`, `-hint`; `is-playing`, `is-loading` |
| `TransportButton` | "Botón transporte" (Play/Stop/Filtro/Aleatorio × Default/Activo) | Transporte y controles globales | `--play`, `--stop`, `--filter`, `--shuffle`; `is-active` |
| `TrackControls` | "Controles de pista" (silenciada true/false) | Fila de controles de una pista | `-number`, `-name`, `-effect`, `-mute`, `-solo` *(no Figma)*; `is-muted`; fila `is-solo` / `is-soloMuted` *(no Figma)* |
| `TempoControl` *(no Figma)* | — | Tempo del remix (100–150 BPM) | `-label`, `-input`, `-readout`, `-value`, `-reset` |
| `Sequencer` | indicadores + pads + divisor | Rejilla pistas × 16 (11 × 16 en Free Your Mind) | `-steps`, `-row`, `-pads`, `-divider`; `is-playing` |
| `StepIndicator` | "Indicador de paso" (Inactivo/Actual) | Puntos de paso | `is-current` |
| `SequencerPad` | "Pad secuenciador" (Apagado/Activo/Cabezal/Silenciado) | Círculo de la rejilla | `SequencerPad--beat` *(no Figma)*; `is-active`, `is-current`, `is-muted` |

Iconos (fuente en `docs/img/icons/current-color/`, copiados de `docs/img/icons/`; insertados **inline** en los HTML, por eso ya no están en `src/` con `fill`/`stroke` en **`currentColor`**, `aria-hidden="true"`, `focusable="false"`): `icon-play.svg` (20), `icon-stop.svg` (20), `icon-filter.svg` (20), `icon-shuffle.svg` (20), `icon-mute.svg` (14), `icon-arrow-up-right.svg` (16).
- Las 12 SVG de referencia eran 6 pares default/activo/hover **con el mismo trazado** y solo distinto color; con `currentColor` basta una por icono y el estado lo da el `color` del botón (ej. Play activo: `color: var(--color-on-accent)`; Default: `--color-text`; mute: `--color-text-secondary` / activo `--color-on-accent`; flecha: `--color-text-secondary` / hover `--color-accent`).
- `currentColor` **solo funciona con SVG inline** (no con `<img src>`): html-builder debe insertar el `<svg>` inline (copiando el contenido del archivo) o css-builder usar `mask-image: url(...)` + `background-color: currentColor`.

Tipografías (estilos Figma → tokens): Display XL `--font-size-display-xl` (logo del LoadingScreen, 271 px en Figma *(sin token: usar `clamp()`)*), Display M 56 (títulos), Logo cabecera 64 px *(sin token; Display M es 56: usar 64 px o `--font-size-display-m`, a decidir por design-system)*, Title 22, Body S 14, Button 14 mono MAYÚS, Label 12 mono MAYÚS, Micro 10 mono.

## 3. Pantalla de carga (`LoadingScreen`)

Captura: `docs/img/pantalla-carga.png`. Frame 1512 × 982, fondo `#0a0b1c` *(sin token; es más azulado que `--color-bg`)*.

Estructura (orden en el DOM):
1. `LoadingScreen-background` — "Cristal acanalado": 7 franjas verticales de 217 px (solapadas 1 px) que cubren todo el ancho. Cada franja contiene la **misma mancha de color** (elipse 880 × ~800 con desenfoque 15 px y degradado radial `#6FCDB5 → #3E95A0 28% → #2B5C98 52% → #2E3A85 72% (85%) → #2A2668 88% (40%) → #0A0B1C 100% (0%)`) desplazada 82 px por franja, más un relieve lineal horizontal (negro 45% → 0 a 14%, blanco 0 a 80%, `#BFF2E6` 10% a 96%, negro 25% al 100%). Encima, "Fundido vertical": `linear-gradient(180deg, rgba(10,11,28,.9) 0%, rgba(10,11,28,0) 18%, rgba(10,11,28,0) 82%, rgba(10,11,28,.95) 100%)`.
   - Assets (solo referencia; el fondo está hecho en CSS): `docs/img/loader/franja-1.svg` … `franja-7.svg` (SVG exportados de Figma, 217 × 982, `preserveAspectRatio="none"`).
   - Recomendado para responsive: reproducir en CSS (7 `<span>` en flex con `background: radial-gradient(...)` posicionado por franja + `linear-gradient` de relieve) en lugar de las SVG; las SVG quedan como referencia/fallback.
2. `Logo Logo--hero` — texto "wiquex", Space Grotesk Bold, 271 px, `line-height: .9`, `letter-spacing: -0.04em`, color `--color-text`, centrado (x 316, y 339 en 1512 × 982 → centrado horizontal y vertical aprox.). Usar `font-size: clamp(64px, 18vw, 271px)`.
3. `Button Button--primary` — "ENTRAR", centrado, 46 px de alto, padding `--space-16` × `--space-48`+8 (56 px *(sin token)*), radio `--radius-full`, fondo `--color-accent` del tema **transitions** (`#6fd8bc`, texto `#06201c`). Posición: a 84 px del borde inferior (y 852).

Comportamiento:
- Se muestra al cargar `index.html` como overlay fijo (`--z-overlay`) sobre All Songs. Aplicar `data-theme="transitions"` al LoadingScreen para el color del botón.
- Clic en ENTRAR (o Enter/Espacio): fade-out del overlay (`--duration-slow`, `--ease-out`), luego `hidden` y foco al primer `SongCard`. Guardar en `sessionStorage` para no volver a mostrarlo en la misma sesión *(propuesta)*.
- Animación propuesta *(no está en Figma)*: entrada del logo con fade + ligera subida; las manchas de color con una deriva horizontal lenta (desactivar con `prefers-reduced-motion`).
- Accesibilidad: `role="dialog"`/`aria-modal` no necesario; basta un `<section aria-label="Bienvenida">` con el botón como único foco.

## 4. All Songs (`index.html`)

Captura: `docs/img/all-songs.png`. Frame 1512 × 3613, fondo `--color-bg`.

1. Cabecera: `Logo` "wiquex" centrado, 64 px, a `--space-48` (50 px) del borde superior. Es enlace a `index.html`.
2. `SongGrid` — 2 columnas de 505 px, ancho total 1058 px centrado (márgenes 227 px), empieza en y 258 (≈ `--space-128` + `--space-12` bajo el logo). Gap: fila `--space-64`, columna `--space-48`.
   Orden (= orden de `songs.js`): Free Your Mind · Keep Going · Transitions · Amphion · Eclipse · Firefly · Reborn · Warm Up · Distant Voices.
3. `SongCard` (enlace completo a `song.html?id=<slug>`, `data-theme="<slug>"`):
   - `Cover` 505 × 505, `--radius-md`, `<img data-src="assets/img/covers/<slug>.jpg" data-js="lazy-image" alt="Portada de <título>">`.
   - `SongCard-footer` (separación portada–pie 20 px *(sin token)*): a la izquierda `SongCard-title` (Title 22, Medium, `--color-text`) y debajo, a `--space-4`+2 (6 px), `SongCard-meta` (Label, `--color-text-tertiary`) con "Single · 2025" / "Single · 2024" / "Single" (sin año si `year` es `null`). A la derecha `SongCard-cta`: "→" (Label, `--color-text-tertiary`).
   - Textos reales: ver tabla de §8.
4. Nota de diseño al pie (texto "Carátulas con efecto 3D…") es una **anotación** del diseñador: **no se renderiza**.

Hover/foco (mostrado en Keep Going):
- `Cover`: borde `--border-width-thick` `--color-accent` (acento de la canción), `--shadow-cover`, elevación (`translateZ`/`translateY(-4px)` propuesto).
- **Tilt 3D** que sigue al ratón: `perspective(1000px) rotateX/rotateY` máx. ±8° según la posición del puntero sobre la tarjeta; vuelve a 0 al salir (`--duration-base`). Sin tilt con `prefers-reduced-motion` ni en táctil.
- `SongCard-cta`: el texto pasa de "→" a "VER CANCIÓN →" y su color a `--color-accent`. Implementar con un `<span class="SongCard-ctaLabel">Ver canción</span>` visualmente oculto que se muestra en hover/`:focus-visible`.
- El mismo estado se aplica con `:focus-visible` (teclado).

## 5. Song Clicked (`song.html?id=<slug>`)

Captura: `docs/img/song-clicked.png` (Free Your Mind; el resto igual con su tema). Frame 1512 × 1820.

1. Cabecera: `BackLink` "← CANCIONES" (Label, `--color-text-secondary`) a la izquierda (x `--space-64`, alineado verticalmente con el logo, y 80) → `index.html`. `Logo` centrado (64 px, top 50).
2. `SongDetail` — columna centrada de 924 px, empieza en y 262, gap vertical `--space-48`−8 = 40 px *(sin token)*, alineación centrada:
   1. `Cover` 924 × 924 (máx.; en pantallas menores `width: 100%`), `--radius-md`, `--shadow-cover`. `loading` diferido con `data-src`.
   2. `SongDetail-heading`: `SongDetail-meta` "SINGLE · 2025" (Label, `--color-accent`) y debajo, a `--space-8`, `<h1>` título (Display M 56, Bold, `--color-text`).
   3. `Button Button--primary` "REMIX", 320 × 46 (`--size-platform-link`), fondo `--color-accent`, texto `--color-on-accent` → `remix.html?id=<slug>`. Solo si `remix.enabled`.
   4. `SongDetail-links` (`<ul>`, gap `--space-16`): 3 × `PlatformLink` 320 px, padding `--space-16` × `--space-24`, fondo `--color-surface`, borde `--border-width-thin` `--color-border-subtle`, radio `--radius-full`, texto Button (mono 14, MAYÚS, `--color-text`) a la izquierda e icono `icon-arrow-up-right.svg` 16 px a la derecha. Orden y textos: SPOTIFY, YOUTUBE, BANDCAMP. *(El Figma tiene 4, con SOUNDCLOUD en 2.º lugar; retirado, ver §8.)*
3. Margen inferior ≈ 140 px (`--space-128` + `--space-12`).

Interacciones:
- `PlatformLink:hover/focus-visible`: según design-system, borde `--border-width-medium` y fondo `--color-surface-raised` *(confirmar en `docs/design-system.md`)*; el icono se desplaza 2 px arriba-derecha *(propuesto)*.
- `Button--primary:hover`: fondo `--color-accent-secondary` (según tokens).

## 6. Remix Page (`remix.html?id=free-your-mind`)

Captura: `docs/img/remix-page-free-your-mind.png`. Frame 1512 × 982. Fondo `--color-bg`. Tema `data-theme="free-your-mind"`.

> **Actualizado en la Fase 6 (T-117, 2026-12-22).** La Remix Page funciona como **step sequencer**: 1 compás de 16 semicorcheas, one-shots disparados por paso y loops con puerta. Fuente de verdad: el contrato de `MEMORY.md` ("Fase 6 · contrato del step sequencer (decisiones del usuario)") y las entradas de esa fase (audio-fixer T-110, audio-builder T-111, html-builder T-112, js-builder T-113, css-builder T-114/T-116), el análisis de samples `docs/audio/free-your-mind-analysis.md`, `src/remix.html` y `remix` en `src/data/songs.js`. Si algo de esta sección no coincide con ellos, mandan ellos.
>
> **No existen en Figma (propuesta implementada):** `TempoControl`, el botón Solo (`TrackControls-solo`) y sus estados de fila (`is-solo`, `is-soloMuted`), la marca de tiempo fuerte `SequencerPad--beat` y la fila por sample (11 filas en lugar de las 6 del diseño). El Figma solo dibuja 6 filas, Play/Stop/Filtro/Aleatorio, Reverb/Delay/Silenciar y los estados de pad.

### 6.1 Estructura

1. `BackLink` "← VOLVER A LA CANCIÓN" arriba a la derecha (x 1270, y 60; margen derecho `--space-64`) → `song.html?id=free-your-mind`.
2. `RemixPage-header` (x 59, y 46; flex, gap 28 px *(sin token)*, centrado vertical):
   - `Cover` 250 × 250, `--radius-md`.
   - Info (gap 6 px): "WIQUEX" (Label, `--color-text-secondary`), `<h1>` "Free Your Mind" (Display M 56), meta "<bpm> BPM · 16 PASOS" (Label, `--color-accent`). El Figma dice "120 BPM"; se genera desde datos (`remix-bpm`, `remix-steps`) y **sigue al tempo actual** (126 por defecto, cambia al mover `TempoControl`).
3. `Remixer` (`Panel`; x 59, y 340; 1381 de ancho en Figma; fondo `--color-surface`, borde `--border-width-thin` `--color-border-subtle`, `--radius-lg`, padding `--space-24` lateral / 30 px superior; entre 1024 y 1511 px padding lateral `--space-12`, ver T-116):
   - `Remixer-controls` (fila superior), en este orden del DOM y visual:
     1. `Remixer-transport` (`role="group"`, gap `--space-12`): `TransportButton` **Play** (`transport-play`, `aria-pressed`; `disabled` hasta `remix:ready`; activo = fondo `--color-accent`, icono `--color-on-accent`) y **Stop** (`transport-stop`; Default: fondo `--color-surface-raised`, borde subtle).
     2. **`TempoControl`** *(no existe en Figma)*: `TempoControl-label` "Tempo" (`for="tempo-input"`), `TempoControl-input` (`<input type="range">`, `data-js="tempo-input"`, `min` 100, `max` 150, `step` 1, `value` 126; JS los toma de `remix.bpmMin`/`bpmMax`/`bpm`), `TempoControl-readout` = `<output class="TempoControl-value" data-js="tempo-value" aria-live="off">126</output>` + " BPM" fuera del `output`, y `TempoControl-reset` (`data-js="tempo-reset"`, "Restablecer", vuelve a `remix.bpm` = 126). ≥768 px ocupa el hueco entre transporte y globales (`flex: 1 1 0`), centrado con los botones de 52 px; <768 px baja a su propia línea (detalle en `MEMORY.md`, css-builder T-114).
     3. `Remixer-global` (`role="group"`, gap `--space-12`): `TransportButton` **Filtro** (`transport-filter`, `aria-pressed`) y **Aleatorio** (`transport-shuffle`).
     - Todos los `TransportButton` 52 px (`--size-transport`), icono 20 px.
   - `Sequencer` (`data-js="sequencer"`, CSS Grid; ≥1024 px subgrid `repeat(6, max-content) auto`: `TrackControls` en las columnas 1–6 y pasos/pads/divisor en la 7):
     - `Sequencer-steps`: `<ol aria-hidden="true">` con 16 `StepIndicator` (12 px, `--size-step`, `data-step` 0–15) centrados sobre cada columna de pads. Inactivo `--color-border-strong`; Actual (`is-current`) `--color-accent`.
     - `Remixer-tracks` (`data-js="remix-tracks"`): **una fila `Sequencer-row` por pista de `remix.tracks`** (11 en Free Your Mind), generada desde `<template data-js="track-row-template">`. Cada fila = `TrackControls` + `Sequencer-pads` con 16 `SequencerPad`.
     - Rejilla: 16 columnas en **2 grupos de 8** (pasos 1–8 y 9–16) separados por una columna hueca con el divisor vertical `Sequencer-divider` (1 px `--color-border-strong`). No hay envoltorio por grupo: la separación la hace el CSS (columna hueca + `:nth-child(9)`).
     - Medidas a 1512 px (Figma): pad 44 px (`--size-pad`), paso horizontal 55 px (gap 11 px *(sin token)*), paso vertical 63 px. Entre 1024 y 1511 px el modo compacto (T-116) reduce huecos a 4 px y pads a 28–44 px para que quepa sin scroll horizontal; `overflow-x: auto` + controles sticky quedan como red de seguridad.
   - `Remixer-hint` (`data-js="remix-hint"`, `aria-live="polite"`): "Pulsa los círculos para activar sonidos · el anillo blanco marca el paso que suena" (Micro 10, `--color-text-tertiary`). Durante la carga muestra "Cargando sonidos…".

Cada pad es `<button type="button" class="SequencerPad" data-step="n" aria-pressed="true|false">`; JS pone `aria-label` "<Pista>, paso n" (T-120 propone añadir ", tiempo fuerte" en 1-5-9-13). Cada fila lleva `role="group"` y `aria-label` = nombre de la pista.

### 6.2 `TrackControls` (fila, alto mín. 44 px)

Orden: número · nombre · Reverb · Delay · Silenciar · **Solo**.

| Parte | Normal | Silenciada (`is-muted`) / tapada por solo (`is-soloMuted`) |
|---|---|---|
| Número "01"…"11" (`aria-hidden`) | Label `--color-text-tertiary` | igual |
| Nombre (chip `--size-track-name` 96 px, padding 8 × 14, `--radius-sm`; ≥1024 mín. 88 px con elipsis) | fondo `--color-surface-raised`, texto `--color-text` | fondo `--color-surface`, texto `--color-text-tertiary` |
| "REVERB" / "DELAY" (chips con borde subtle, `<button aria-pressed>`) | texto `--color-text-secondary`; activo *(propuesto)*: borde y texto `--color-accent` | igual |
| Silenciar (`track-mute`, 32 × 32, `--radius-sm`, icono 14) | borde subtle, icono `--color-text-secondary` | pulsado (`is-active`): fondo `--color-accent`, icono `--color-on-accent` |
| **Solo** (`track-solo`, chip "S" 32 × 32) *(no existe en Figma)* | mismo estilo que Silenciar | pulsado (`is-active`): fondo `--color-accent`, texto `--color-on-accent` |

Estados de fila (`Sequencer-row`):
- `is-muted`: mute propio y la fila **no** está en solo (`muted && !solo`). Nombre sin relleno y terciario; pads activos a `--opacity-muted`; sin anillo de cabezal.
- `is-solo` *(no Figma)*: la fila tiene el solo. Anillo interior de acento en el chip del nombre y nombre en `--color-accent-text`. No se atenúa aunque tenga mute (el botón de mute sigue pulsado y su `muted` se conserva).
- `is-soloMuted` *(no Figma)*: cualquier otra fila mientras haya un solo. Mismo aspecto que `is-muted`.

`aria-label`: Silenciar "Silenciar <Pista>", Solo "Solo <Pista>", ambos con `aria-pressed`.
Responsive: <480 px flex con salto (número + nombre arriba; Reverb · Delay · Silenciar · Solo debajo); ≥480 grid de 6 columnas.

### 6.3 `SequencerPad` (círculo, `--radius-full`)

| Estado | Clase | Estilo |
|---|---|---|
| Apagado (Figma) | — | fondo `--color-pad-off` |
| Activo (Figma) | `is-active` | fondo `--color-accent` |
| Cabezal (Figma) | `is-current` | fondo `--color-pad-off` + borde `--border-width-thick` `--color-text` (anillo blanco) |
| Silenciado (Figma) | fila `is-muted` o `is-soloMuted` | activos a `--opacity-muted`, sin anillo de cabezal |
| **Tiempo fuerte** *(no Figma)* | `SequencerPad--beat` (en el HTML, pads `data-step` 0, 4, 8, 12 = pasos 1-5-9-13) | punto central de 8 px en `--color-text-secondary` sobre el pad apagado; desaparece con `is-active`. Se eligió un punto (no un borde) para no confundirlo con el anillo de `is-current` |

- Activo + cabezal: fondo `--color-accent` + anillo `--color-text` (seguir design-system).
- `is-current` lo mueve JS con el evento `remix:step` (pads y `StepIndicator`); Stop lo limpia.

### 6.4 Pistas y samples (Free Your Mind)

Una fila por sample (11 filas; se descarta la agrupación en 6 filas del Figma, D-01). Datos en `songs.js → remix`:

- `bpm` 126, `bpmMin` 100, `bpmMax` 150, `steps` 16, `stepsPerBeat` 4, `sampleRate` 44100, `barFrames` 84000 (1 compás a 126 BPM = 1,905 s), `samplesPath` `assets/audio/free-your-mind/`.
- **Paso = 1 semicorchea** = 5250 muestras = 0,119 s a 126 BPM (0,150 s a 100; 0,100 s a 150). Los 16 pasos = 1 compás 4/4.
- Cada pista: `id`, `label`, `group` (kick/snare/hi-hat/bass/synth/vox; agrupa por familia, no por fila), `type` (`oneshot` | `loop`), `file`, `frames` (muestras válidas), `gain` (nivel para conservar el balance de la mezcla original; los one-shots están normalizados a -1 dBFS), `pattern[16]` (0/1) y `muted` (todas `false`).
- **One-shots**: WAV 16 bit (sin retardo de codificador), un golpe limpio y recortado. **Loops**: m4a AAC (con 2112 muestras de priming que el reproductor detecta).

Patrones por defecto = los ataques del loop original plegados a un compás (`paso mod 16`); en los loops, los 16 pasos abiertos (puerta). `x` = activo, pasos 1→16:

| # | Label | id | group | type | Archivo | frames | gain | Patrón por defecto |
|---|---|---|---|---|---|---|---|---|
| 01 | Kick | `kick` | kick | oneshot | `kick.wav` | 21004 | 0,303 | `x---x---x---x---` |
| 02 | Snare 1 | `snare-1` | snare | oneshot | `snare-1.wav` | 19404 | 0,174 | `----------x-----` |
| 03 | Snare 2 | `snare-2` | snare | oneshot | `snare-2.wav` | 21609 | 0,098 | `xx--------------` |
| 04 | Hi-hat 1 | `hi-hat-1` | hi-hat | oneshot | `hi-hat-1.wav` | 7056 | 0,090 | `----x----x--x---` |
| 05 | Hi-hat 2 | `hi-hat-2` | hi-hat | oneshot | `hi-hat-2.wav` | 5733 | 0,112 | `--x-----------x-` |
| 06 | Hi-hats 16th | `hi-hats-16th` | hi-hat | oneshot | `hi-hats-16th.wav` | 5252 | 0,044 | `xxxxxxxxxxxxxxxx` |
| 07 | Low hats | `low-hats` | hi-hat | oneshot | `low-hats.wav` | 5288 | 0,119 | `xxxxxxxxxxxxxxxx` |
| 08 | Bass | `bass-low-tom` | bass | oneshot | `bass-low-tom.wav` | 15751 | 0,311 | `x-x--x--x-x---x-` |
| 09 | Melody | `main-melody` | synth | **loop** | `main-melody.m4a` | 336000 (4 compases) | 1,0 | `xxxxxxxxxxxxxxxx` (puerta) |
| 10 | Melody 2 | `secondary-melody` | synth | oneshot | `secondary-melody.wav` | 31500 | 0,128 | `x-x---x-x---x-x-` (6 notas, decisión del usuario) |
| 11 | Vox | `vocals` | vox | **loop** | `vocals.m4a` | 1344000 (16 compases) | 1,0 | `xxxxxxxxxxxxxxxx` (puerta) |

Clasificación (audio-fixer, T-110): one-shot = toda la percusión y las melodías de **una sola nota** (`bass-low-tom` a 70,9 Hz, `secondary-melody` a 516,7 Hz); loop = `vocals` y `main-melody` (4 notas). Detalle de ataques, recortes y niveles en `docs/audio/free-your-mind-analysis.md`.

### 6.5 Comportamiento del audio (`window.App.remixPlayer`, `src/assets/js/audio/remix-player.js`)

API y eventos: ver el contrato en `MEMORY.md` (`load`, `play`, `stop`, `setPad`, `setMuted`, `setSolo`, `setEffect`, `setFilter`, `setTempo` → bpm aplicado, `shuffle`, `setVolume`, `getState`; eventos `remix:ready`, `remix:error`, `remix:step` con `{ step }` 0-based, `remix:state`).

- **Rejilla y reloj**: paso = `60 / bpm / stepsPerBeat`. Scheduler cada 25 ms con *lookahead* de 100 ms; los sonidos se programan en el reloj de `AudioContext` (nunca con `setTimeout` el audio). Tiempos fuertes 1-5-9-13 = índices 0-4-8-12.
- **One-shots**: en cada paso activo se crea una fuente nueva que arranca en el instante exacto del paso. *Choke*: el golpe anterior de la misma pista se funde a 0 en 5 ms antes del siguiente. No cambian de tono con el tempo.
- **Loops**: suenan sincronizados con el compás y cada paso es una **puerta** (gain 1 si el pad está activo, 0 si no; rampa de 4 ms). Por defecto los 16 pasos abiertos (suena el loop entero).
- **Tempo** *(no existe en Figma)*: arranca en el tempo original (`remix.bpm` = 126); rango 100–150 (`setTempo` acota: 170 → 150). El cambio se aplica en el siguiente límite de paso. Los loops cambian **velocidad y tono** (`playbackRate = bpm / 126`, decisión del usuario); los one-shots conservan su tono. El delay sigue la corchea con puntillo del tempo actual. "Restablecer" vuelve a 126.
- **Mezcla**: `gain` de cada pista en su nodo de nivel. **Mute** por pista (`muted`).
- **Solo** *(no existe en Figma)*: exclusivo. La pista en solo suena (aunque tenga mute) y todas las demás callan; pulsar el Solo de otra pista lo traslada; pulsar el mismo lo quita y cada pista vuelve a su propio mute.
- **Efectos por pista**: REVERB = `ConvolverNode` con impulso generado por código (2,4 s); DELAY = `DelayNode` a corchea con puntillo + feedback 0,35. Toggles por envío.
- **Filtro** (global): lowpass en el master, 800 Hz / Q 0,8 activo, barrido de 0,6 s; botón activo = variante "Activo".
- **Aleatorio** (global): baraja solo los **one-shots** (probabilidad 0,3 por paso); el bombo mantiene siempre 1-5-9-13 (+ golpes extra con probabilidad 0,12); los **loops no se tocan** (su patrón es una puerta). Antes de `remix:ready` la UI aplica el mismo criterio en local.
- **Play/Stop**: Play hace `resume()` del contexto (gesto del usuario) y arranca desde el paso 1; Stop funde 15 ms, para y limpia `is-current`.
- **Carga**: Play deshabilitado (`disabled`, `--opacity-disabled`) hasta que los 11 buffers estén decodificados; hint "Cargando sonidos…". Los cambios hechos durante la carga (pads, mute, solo, tempo, aleatorio) se envían al reproductor en `remix:ready`.
- Al salir de la página (`pagehide`) se para y se cierra el contexto.

**Decisiones del usuario (2026-12-22)**: rejilla de 1 compás de semicorcheas con golpes fuertes en 1-5-9-13 mostrada en 2 grupos de 8; one-shots para todo salvo vocals y melodías de varias notas (una melodía de una sola nota, como `secondary-melody`, pasa a one-shot); loops con puerta por pasos; tempo variable que empieza en el original y cambia velocidad y tono de los loops; Solo por pista; pads por defecto en la posición original de cada sonido; patrón de `secondary-melody` de 6 notas por compás (`x-x---x-x---x-x-`); secuenciador sin scroll horizontal de 1024 a 1511 px.

### 6.6 Transitions y Keep Going (EN ESPERA)

Mismo layout y componentes que Free Your Mind; cambian portada, título y tema (`data-theme="transitions"` verde agua `#6fd8bc`, `data-theme="keep-going"` frambuesa `#ee3d6b`). En Figma: 6 pistas (KICK, SNARE, HI-HAT, BASS, SYNTH, VOX), patrón de ejemplo y "120 BPM · 16 PASOS"; al implementarlas tendrán una fila por sample, como Free Your Mind (§6.4). No hay samples: en `songs.js` llevan `"remix": { "enabled": false, "status": "on-hold" }`; no se enlaza su Remix Page. El código debe poder activarlas solo añadiendo el bloque `remix` del contrato (`bpm`, `bpmMin`, `bpmMax`, `steps`, `stepsPerBeat`, `sampleRate`, `barFrames`, `tracks[]`), generado por audio-fixer, y poniendo `enabled: true`.

## 7. Responsive (propuesta, no hay diseño mobile)

- Contenedor: `max-width: var(--layout-max-width)`, márgenes `--layout-margin`.
- All Songs: 1 columna < 768 px; 2 columnas ≥ 768 px con portada fluida (`width: 100%; aspect-ratio: 1`), máx. 505 px.
- Song Clicked: portada `width: 100%`, máx. 924 px; botón y enlaces `width: 100%`, máx. 320 px.
- Remix Page: < 1024 px la cabecera pasa a columna; la consola apila controles de pista encima de su fila de pads o permite scroll horizontal de la rejilla (`overflow-x: auto`) manteniendo pads ≥ 36 px. Recomendado: scroll horizontal con los `TrackControls` fijos a la izquierda (`position: sticky`).
- LoadingScreen: logo con `clamp()`; franjas con `flex: 1` (se estiran).

## 8. Contenido real por canción

| slug | Título | Meta en All Songs | Tema | Portada | Remix |
|---|---|---|---|---|---|
| `free-your-mind` | Free Your Mind | Single · 2025 | free-your-mind | `src/assets/img/covers/free-your-mind-{640,1280}.jpg` | sí |
| `keep-going` | Keep Going | Single · 2025 | keep-going | `…/keep-going-{640,1280}.jpg` | en espera |
| `transitions` | Transitions | Single · 2025 | transitions | `…/transitions-{640,1280}.jpg` | en espera |
| `amphion` | Amphion | Single · 2024 | amphion | `…/amphion-{640,1280}.jpg` | no |
| `eclipse` | Eclipse | Single · 2024 | eclipse | `…/eclipse-{640,1280}.jpg` | no |
| `firefly` | Firefly | Single · 2024 | firefly | `…/firefly-{640,1280}.jpg` | no |
| `reborn` | Reborn | Single · 2024 | reborn | `…/reborn-{640,1280}.jpg` | no |
| `warm-up` | Warm Up | Single · 2021 | warm-up | `…/warm-up-{640,1280}.jpg` | no |
| `distant-voices` | Distant Voices | Single · 2021 | distant-voices | `…/distant-voices-{640,1280}.jpg` | no |

Portadas (R-002, 2026-12-22): dos tamaños por canción, JPEG progresivo calidad 80 (ImageIO/`sips`), sRGB: `<slug>-640.jpg` (grid a 1x, remix a 2x) y `<slug>-1280.jpg` (grid a 2x, detalle). En `songs.js`: `cover` = la de 640 (valor de `src`) y `coverSrcset` = `"…-640.jpg 640w, …-1280.jpg 1280w"`; las `<img>` llevan `sizes` (R-004). Los maestros 1600 × 1600 (calidad 82, desde los originales de Figma 3000 × 3000) están fuera de la web en `source-images/covers/`. Usar `alt="Portada de <título>"`.

**Fuente de años y enlaces: [`docs/song-data.md`](song-data.md)** (aportado por el usuario el 2026-12-22; en Figma los `PlatformLink` solo tienen el nombre de la plataforma, sin hipervínculo). Volcados en `src/data/songs.js` (campos `year` y `links`), sin el parámetro de seguimiento `?si=`.

| slug | Año | Spotify | YouTube | Bandcamp |
|---|---|---|---|---|
| `free-your-mind` | 2025 | sí | — | sí |
| `keep-going` | 2025 | sí | — | sí |
| `transitions` | 2025 | sí | — | sí |
| `amphion` | 2024 | sí | sí | sí |
| `eclipse` | 2024 | sí | sí | sí |
| `firefly` | 2024 | sí | sí | sí |
| `reborn` | 2024 | sí | sí | sí |
| `warm-up` | 2021 | sí | sí | sí |
| `distant-voices` | 2021 | sí | sí | sí |

**SoundCloud retirado por decisión del usuario (2026-12-22, T-100/R-103):** el Figma incluía un `PlatformLink` SOUNDCLOUD, pero ninguna canción tiene enlace, así que se ha quitado del HTML y la clave `links.soundcloud` ya no existe en `src/data/songs.js`. `links` tiene 3 claves: `spotify`, `youtube`, `bandcamp`.

## 9. Dudas abiertas

- ~~**D-01** Agrupación de 11 samples en 6 filas.~~ **Resuelta (Fase 6):** una fila por sample (11 filas), ver §6.4.
- ~~**D-02** "120 BPM" en el diseño frente a 126 BPM reales.~~ **Resuelta:** el texto sale de los datos y sigue a `TempoControl` (126 por defecto).
- ~~**D-03** Patrón inicial.~~ **Resuelta (decisión del usuario, Fase 6):** cada pad por defecto en la posición original del sonido (ataques plegados a 1 compás), loops con los 16 pasos abiertos y ninguna pista silenciada (§6.4).
- ~~**D-04** Enlaces de Spotify, SoundCloud, YouTube y Bandcamp de las 9 canciones: no están en Figma.~~ **Resuelta (2026-12-22):** aportados en `docs/song-data.md` (ver §8). SoundCloud: ninguna.
- ~~**D-05** Año de Firefly, Reborn, Warm Up y Distant Voices (en Figma solo "Single").~~ **Resuelta (2026-12-22):** Firefly y Reborn 2024; Warm Up y Distant Voices 2021 (`docs/song-data.md`).
- **D-06** ¿Varias páginas (`index`, `song`, `remix`) con datos por `?id=` (propuesto) o una sola página con secciones?
- **D-07** Color del LoadingScreen: botón en acento *transitions* y fondo `#0a0b1c` (no tokenizado). ¿Token propio (`--color-loader-bg`) o tema fijo?
