# TASK — Tablero de tareas

Formato: `- [ ] T-XXX · descripción · (origen)`. Marca `[x]` al terminar. Las tareas de revisión llevan el id del informe (`R-XXX`).

## Fase 0 — Orden del proyecto
### code-checker
- [x] T-001 · Crear la estructura de carpetas definida en `PLAN.md`.
- [x] T-002 · Mover `Web exportada/*.pdf` a `reference/` renombrando sin tildes, espacios ni `·` (ej. `diseno-remix-page-free-your-mind.pdf`).
- [x] T-003 · Mover `Free Your Mind Samples/*.wav` a `src/assets/audio/free-your-mind/` en kebab-case (ej. `Bass(LowTom).wav` → `bass-low-tom.wav`).
- [x] T-004 · Copiar fuentes web (`.woff2`/`.ttf`) a `src/assets/fonts/`; mover originales y licencias a `source-fonts/`.
- [x] T-005 · Eliminar todos los `.DS_Store`.

## Fase 1 — Diseño
### design-system
- [x] T-010 · Extraer variables y estilos del nodo Figma 89:634.
- [x] T-011 · Escribir `docs/design-system.md` con inventario de componentes SUIT.
- [x] T-012 · Generar `src/assets/css/base/tokens.css`.
- [x] T-013 · Ajustes tras decisiones del usuario: contraste WCAG AA en los 9 temas (`--color-on-accent-secondary`, `--color-accent-text`, `--color-text-disabled`, on-accent oscuro en Keep Going/Eclipse/Firefly, tertiary aclarado), tokens de logo (`--font-size-logo`, `--font-size-logo-hero`), `--color-loader-bg` y tabla 6.2 de componentes. · (decisiones Fase 1)

### design-creator
- [x] T-020 · Extraer pantallas del nodo Figma 108:921 y documentarlas en `docs/design-specs.md`.
- [x] T-021 · Descargar imágenes/assets a `src/assets/img/`.
- [x] T-022 · Crear `src/data/songs.js` con los enlaces externos de las canciones.
- [x] T-023 · Crear en este archivo las tareas de implementación para html/css/js-builder.
- [x] T-024 · Copiar iconos de `docs/img/icons/` a `src/assets/img/icons/` con `currentColor` (6 SVG; los pares activo/hover tenían el mismo trazado).

## Fase 2 — Marcado
### html-builder
- [x] T-030 · `src/index.html`: `LoadingScreen` (overlay con 7 `LoadingScreen-stripe`, `Logo--hero`, `Button--primary` "Entrar", `data-theme="transitions"`) + `SiteHeader` con `Logo` + `SongGrid` con contenedor `data-js="song-grid"` y una plantilla `<template>` de `SongCard` (enlace, `Cover` con `data-src` + `data-js="lazy-image"`, título, meta, cta "→" + `SongCard-ctaLabel` "Ver canción"). Spec §3–§4. · (T-023)
- [x] T-031 · `src/song.html`: `SiteHeader` (`BackLink` "← Canciones" + `Logo`) y `SongDetail` (cover, meta, `<h1>`, `Button--primary` "Remix" con `data-js="remix-link"` y `hidden` por defecto, `<ul>` de 4 `PlatformLink` con `target="_blank" rel="noopener noreferrer"`, icono `icon-arrow-up-right` inline). Contenido rellenable por JS desde `songs.js` (`data-js` en cada hueco). Spec §5. · (T-023)
- [x] T-032 · `src/remix.html`: `RemixPage` (header con cover 250, "wiquex", `<h1>`, meta BPM/pasos, `BackLink` "← Volver a la canción") + `Remixer` (`Panel`): `TransportButton--play/--stop/--filter/--shuffle` como `<button aria-pressed>` con iconos SVG inline, contenedor `Remixer-tracks` y `Sequencer` con `<template>` de fila (`TrackControls` + 16 `SequencerPad` `<button aria-pressed aria-label>`), fila de 16 `StepIndicator`, divisor y hint. Spec §6.1–§6.3. · (T-023)
- [x] T-033 · Accesibilidad común: `lang="es"`, `<main>`, títulos únicos, `u-visuallyHidden` para textos de iconos, `alt="Portada de <título>"`, orden de foco lógico; enlaces de `<head>` a `assets/css/main.css` y scripts `defer`. · (T-023)
- [ ] T-034 · ⏸ EN ESPERA · Nada que marcar para Remix de Transitions/Keep Going: `remix.html` debe servir para cualquier canción solo con datos. · (T-023) — Verificado por html-builder: `remix.html` no tiene nada específico de Free Your Mind (filas por `<template>`, textos por `data-js`).

### design-creator (derivada de Fase 2)
- [x] T-067 · (hecho por orquestador) Crear `src/assets/img/placeholder.svg` (cuadrado neutro, p. ej. fondo `#262634`, `viewBox="0 0 1 1"`): las `<img>` lazy de los 3 HTML lo usan como `src` inicial. · (html-builder)

## Fase 3 — Estilo e interacción
### css-builder
- [x] T-035 · Base: `fonts.css` (@font-face woff2), `base.css` (reset, `--color-bg`, tipografía body, foco `:focus-visible` propuesto), utilidades (`u-visuallyHidden`, `u-container`, `u-textMono`, `u-textUpper`). Mobile-first. · (T-023) → `u-textMono`/`u-textUpper` no se crean: ningún HTML los usa (ver MEMORY).
- [x] T-036 · Componentes comunes: `Logo` (+`--hero` con `clamp()`), `SiteHeader`, `BackLink`, `Button--primary` (+hover `--color-accent-secondary`), `PlatformLink` (+hover), `Cover` (+`--featured`), `Panel`. Iconos con `color` / `currentColor`. · (T-023)
- [x] T-037 · `LoadingScreen`: fondo "cristal acanalado" en CSS (7 franjas con radial-gradient desplazado 82px por franja + relieve lineal + fundido vertical; ver spec §3), transición de salida `is-hidden`, animación suave opcional desactivada con `prefers-reduced-motion`. · (T-023)
- [x] T-038 · `SongGrid` + `SongCard`: 1 col <768px, 2 col (505px máx., gap 64/48) ≥768px; hover/foco con borde acento 2px, `--shadow-cover`, cta "Ver canción →" en acento; `transform-style`/`perspective` para el tilt (lo mueve JS con custom properties `--tilt-x`/`--tilt-y`). `SongDetail` centrado 924px máx. Spec §4–§5, §7. · (T-023)
- [x] T-039 · `RemixPage`, `Remixer`, `TransportButton` (estados), `TrackControls` (normal/`is-muted`, chips efecto con estado activo propuesto), `Sequencer` (grid 16 columnas, 2 grupos de 8 + divisor), `StepIndicator`, `SequencerPad` (`is-active`, `is-current` con anillo 2px `--color-text`, `is-muted` opacidad 0.3). Responsive <1024px con scroll horizontal y `TrackControls` sticky. Spec §6, §7. · (T-023) → Responsive final distinto: reflujo < 1024 y scroll + sticky solo en 1024–~1290 (ver MEMORY).

- [x] T-060 · `[hidden] { display: none !important; }` en `base.css`: varios elementos (`Button`, `PlatformLink`, `SongDetail-platforms`) llevan `hidden` y JS lo quita; un `display` del componente no debe anularlo. · (html-builder)
- [x] T-061 · `SongCard` con **enlace estirado**: el `<a class="SongCard-link">` está dentro del `<h2 class="SongCard-title">`; `.SongCard { position: relative }` + `.SongCard-link::after { content: ''; position: absolute; inset: 0 }`. Estado hover/foco con `.SongCard:hover` y `.SongCard:focus-within` (el foco visible va en el `::after` o en la tarjeta). `SongCard-ctaLabel` oculto hasta hover/foco (el cta entero es `aria-hidden`). Contenedor `SongGrid-list` (`<ul>`, sin viñetas) con `SongGrid-item`. · (html-builder)
- [x] T-062 · Remix: cada fila es `Sequencer-row` = `TrackControls` + `Sequencer-pads` (16 `SequencerPad`) en la misma fila, dentro de `Remixer-tracks`. `Sequencer-steps` (`<ol>` de 16 `StepIndicator`) debe alinearse con las columnas de pads (desplazado el ancho de `TrackControls`); `Sequencer-divider` es un único elemento para todo el `Sequencer` (entre la columna 8 y la 9). Nuevas partes: `Remixer-controls` (fila transporte + global), `RemixPage-info`, `TrackControls-muteIcon`. Con 11 filas el panel crece en alto (el Figma fija 580 px con 6). · (html-builder)
- [x] T-063 · `assets/css/noscript.css` (enlazado desde `<noscript>` en `index.html`): oculta `.LoadingScreen` para que sin JS no tape la página y muestra `SongGrid-empty`. · (html-builder)
- [x] T-064 · `SongDetail-heading` es un `<hgroup>` (meta antes del `<h1>`); `SongDetail-linkItem` (`<li>`), `SongDetail-actions`, `SongDetail-remix`. `TransportButton[disabled]` con `--opacity-disabled` y `cursor: not-allowed`. · (html-builder)
- [x] T-068 · Estados que pone `main.js` (js-builder): `LoadingScreen.is-hidden` debe animar una propiedad con `transition` (p. ej. `opacity`) para que llegue `transitionend` (hay fallback de 1 s); `Cover-img.is-loaded` / `.is-error` (fundido de entrada y estado de error, p. ej. fondo `--color-surface`); `Remixer-hint.is-error` (mensaje de error de carga, p. ej. `--color-text` en vez de terciario); `SongCard.is-tilting` (opcional: quitar la transición del transform mientras se mueve el ratón y dejarla para el reset); `TrackControls-effect.is-active`, `TrackControls-mute.is-active`, `TransportButton.is-active` (además de `aria-pressed="true"`); `Sequencer-row.is-muted` + `TrackControls.is-muted` + `SequencerPad.is-muted` (los tres se ponen a la vez); `is-current` en `StepIndicator` y en los `SequencerPad` de la columna (también en filas silenciadas: ocultar el anillo con CSS si se sigue el Figma). Tilt: `--tilt-x`/`--tilt-y` en grados sobre `[data-js="song-card"]` (`.SongCard`), sin valor = 0. · (js-builder)

### design-system (derivada de Fase 3)
- [x] T-069 · (baja prioridad, opcional) Tokenizar medidas del Figma que css-builder ha dejado como custom properties locales con comentario "sin token": `--SongCard-perspective` 1000px, `--SongGrid-column` 505px, `--SongDetail-width` 924px, `--RemixPage-cover` 160px/250px; y valorar pasar `--font-size-*` y `--space-*` de px a rem (la regla de css-builder pide unidades relativas y hoy los tokens están en px). Si se crean, css-builder sustituye los locales. · (css-builder) **Fase 5 (design-system)**: `--font-size-*` (incl. logo y overrides responsive) y `--space-*` pasados a rem (px/16, mismo resultado a 16px; el px de Figma queda en el comentario). Las medidas locales de componente **no** se tokenizan: son medidas de una sola pantalla y como custom properties locales documentadas ya cumplen; queda abierto por si css-builder prefiere moverlas.

### js-builder
- [x] T-040 · Módulo `LazyImages` con IntersectionObserver (+ fallback y estados `is-loaded`/`is-error`).
- [x] T-041 · Módulo `SongsData` (IIFE): leer `window.App.data` (cargado por `data/songs.js`, sin `fetch`), helpers `getAll()`, `getById(id)`; lectura de `?id=` y redirección a `index.html` si no existe. · (T-023)
- [x] T-042 · `LoadingScreen` (IIFE): ENTRAR oculta el overlay con transición (`is-hidden` + `hidden` al acabar), foco al primer `SongCard`, `sessionStorage` para no repetir en la sesión. Render de `SongGrid` desde datos (plantilla) aplicando `data-theme` por tarjeta y meta "Single · <año>" (sin año si `null`). · (T-023)
- [x] T-043 · `CardTilt` (IIFE): tilt 3D ±8° con `pointermove` (solo `pointerType === 'mouse'`), escribe `--tilt-x`/`--tilt-y`, reset en `pointerleave`; desactivado con `prefers-reduced-motion`. Throttle con `requestAnimationFrame`. · (T-023)
- [x] T-044 · Render de `song.html` y cabecera de `remix.html` desde datos: `data-theme` en `<body>`, título, meta, cover (lazy), enlaces (ocultar `PlatformLink` con URL `null`), botón Remix solo si `remix.enabled`, `<title>` de la página. Render de filas del `Sequencer` desde `remix.tracks` y bind UI ↔ audio (eventos de `audio-builder`). · (T-023)

- [x] T-065 · Ganchos de `html-builder` (lista completa en `MEMORY.md`, entrada Fase 2). Notas: los datos ya no se piden con `fetch` (T-041 está desfasada): se leen de `window.App.data` (cargado por `data/songs.js` antes que `main.js`). Usar `document.body.dataset.page` (`index` | `song` | `remix`) para decidir qué inicializar. Rellenar `data-src` **y** `alt="Portada de <título>"` de cada `[data-js="lazy-image"]` antes de observarla (en HTML no llevan `data-src`). Etiquetas accesibles por fila: `aria-label` del `Sequencer-row` = label de la pista; `track-mute` → "Silenciar <label>"; `track-effect` → "Reverb en <label>" / "Delay en <label>"; `sequencer-pad` → "<label>, paso N"; `track-number` con 2 dígitos. Mientras el `LoadingScreen` esté visible, poner `inert` en `[data-js="site-header"]` y `[data-js="page-main"]`. `remix.html` con canción sin `remix.enabled` → redirigir a `song.html?id=<slug>`. Plataformas: quitar `hidden` a `[data-js="platforms"]` solo si hay al menos un enlace, y a cada `[data-js="platform-item"]` con URL (fijando `href` en su `[data-js="platform-link"]`). `document.title` = "<título> · wiquex" / "Remix de <título> · wiquex". · (html-builder)

### audio-builder
- [x] T-045 · Remix Page **Free Your Mind**: carga de samples, reproducción sincronizada en loop, mute por pista, play/stop y volumen maestro.
- [x] T-048 · Secuenciador por *step gates* (spec §6.5): loops sincronizados de `remix.tracks[].samples[]` (`.m4a`, `loopStart/loopEnd` con `frames` y priming AAC), reloj de 16 pasos (`loopFrames/sampleRate/16`) con lookahead, `GainNode` gate por fila según `pattern` y `muted`, API para alternar pads, emitir paso actual (`remix:step`). Mute por fila desde `TrackControls`. Play/Stop con `is-active`. Deshabilitar Play hasta decodificar los 11 buffers. · (T-023)
- [x] T-049 · Efectos y controles globales: toggles REVERB (Convolver con impulso generado) y DELAY (corchea con puntillo, feedback ~0.35) por fila; `TransportButton--filter` (lowpass global con rampa) y `--shuffle` (patrón aleatorio). Parar y cerrar el `AudioContext` en `pagehide`. · (T-023)
- [x] T-066 · `assets/js/audio/remix-player.js` se carga **antes** que `main.js` (ambos `defer`). Propuesta de contrato: expone una API sin DOM en `window.App.remixPlayer` (`load(remix)`, `play()`, `stop()`, `setPad(trackId, step, on)`, `setMuted(trackId, on)`, `setEffect(trackId, 'reverb'|'delay', on)`, `setFilter(on)`, `shuffle()` → nuevo patrón) y emite `remix:ready`, `remix:step` (`detail.step`), `remix:state`; `main.js` (js-builder) pinta y enlaza la UI. Acordar el reparto exacto con js-builder. `transport-play` viene con `disabled` en el HTML: quitarlo al terminar de decodificar. `remix-hint` es `aria-live="polite"` (sirve para "Cargando sonidos…"). Play y Filtro son toggles (`aria-pressed`); Stop y Aleatorio son acciones (sin `aria-pressed`). · (html-builder) → Hecho: contrato final en `MEMORY.md` (entrada audio-builder Fase 3).
- [ ] T-046 · ⏸ EN ESPERA · Remix Page **Transitions** (faltan samples).
- [ ] T-047 · ⏸ EN ESPERA · Remix Page **Keep Going** (faltan samples).

## Fase 4 — Revisión
### code-checker
- [x] T-050 · Revisión completa de calidad y generación de `docs/reviews/review-AAAA-MM-DD.md`. → `docs/reviews/review-2026-12-22.md` (19 fallos: 2 altos, 3 medios, 14 bajos).

## Fase 5 — Correcciones (review `docs/reviews/review-2026-12-22.md`)
Orden sugerido: R-002 → R-003 + R-004 (dependen de las portadas nuevas).

### code-checker
- [x] T-070 · R-001 (alta) · (resuelto: carpeta borrada por decisión del usuario) · `ffmpeg-9.1/` (118 MB) en la raíz: **decisión del usuario** (borrar o mover fuera del proyecto). Ya está en `.gitignore`.
- [x] T-071 · R-018 (baja) · Borrar `.DS_Store` y `.gitkeep` sobrantes; sacar de `src/` los assets sin usar (loader, iconos, woff2 estáticas); crear `.gitignore`.
- [x] T-072 · R-017 (baja) · Nombres PascalCase de `css/components/*.css` vs regla kebab-case de `PLAN.md`: decidir (orquestador/usuario) si se anota la excepción en `PLAN.md` o se renombran. **Decisión del orquestador: renombrar a kebab-case.** Hecho por css-builder (18 archivos, `main.css`, `PLAN.md`, `.claude/agents/css-builder.md`).
- [x] T-073 · R-019 (baja) · `source-audio/` (14 MB) y `reference/` (27 MB) entrarán en el repo: decisión del usuario (mantener o `.gitignore`). **Resuelto** (usuario): `source-*` y `reference/` en `.gitignore`; verificado en la review b.

### design-creator
- [x] T-074 · R-002 (alta) · Portadas en dos tamaños (`<slug>-640.jpg`, `<slug>-1280.jpg`, JPEG ~q80, con `sips`); originales de 1600 px fuera de `src/`; en `songs.js` `cover` → 1280 y nuevo `coverSrcset`. **Hecho** según el contrato del orquestador: `cover` → **640** (valor de `src`) + `coverSrcset` 640w/1280w. JPEG progresivas q80; portadas de `src/` 7,1 MB → 1,0 MB (640) + 4,0 MB (1280); maestros en `source-images/covers/`.
- [x] T-075 · R-007 (baja) · Crear `src/assets/img/favicon.svg` (para que html-builder lo enlace). **Hecho**: "w" de Space Grotesk Bold convertida a trazado (sin dependencia de fuente) en `#f2c14e` sobre `#0a0a0f`, 305 B.

### design-system
- [x] T-076 · R-006 (media) · Pad apagado 1,24:1 sobre el panel (WCAG 1.4.11 pide 3:1): subir `--color-pad-off` o crear token de borde del pad (y pedir a css-builder que lo aplique); o dejar constancia de que el usuario mantiene el Figma. **Hecho**: token nuevo `--color-pad-off-border: #66667e` (3.31:1 sobre `--color-surface`, 3.54:1 sobre `--color-bg`); relleno de Figma sin cambios. Ratios en `docs/design-system.md` §1.4. Aplicación → T-092 (css-builder).
- [x] T-077 · R-016 (baja) · Actualizar el comentario de `tokens.css:47-49` (las woff2 estáticas están ahora en `source-fonts/space-grotesk/static-woff2/`).

### html-builder
- [x] T-078 · R-004 (media) · Atributo `sizes` en las `<img>` lazy de `index.html:52`, `song.html:24`, `remix.html:23` (valores propuestos en la review). Tras T-074. **Hecho** con anchos calculados del CSS real (`u-container`, `song-grid.css`, `song-detail.css`, `remix-page.css`); sin `srcset` en el HTML (lo pone js-builder en T-087).
- [x] T-079 · R-007 (baja) · `<link rel="icon" href="assets/img/favicon.svg" type="image/svg+xml">` en las 3 páginas (tras T-075). **Hecho** (enlazado aunque el SVG aún dependa de T-075).
- [x] T-080 · R-008 (baja) · `<link rel="preload" … as="font" type="font/woff2" crossorigin>` de Space Grotesk variable (y opcional Necto Mono). **Hecho** solo Space Grotesk (logo/títulos arriba del todo); Necto Mono sin precarga.
- [x] T-081 · R-012 (baja) · `<title>` iniciales con el mismo orden que JS: "Canciones · wiquex", "Canción · wiquex", "Remix · wiquex".
- [x] T-082 · R-013 (baja) · Enlace "Saltar al contenido" a `#contenido` (o quitar el `id`); estilo visible al foco con css-builder. **Hecho**: componente `SkipLink` (estilo en T-090).
- [x] T-083 · R-014 (baja) · `<noscript>` con aviso en `song.html` y `remix.html`. **Hecho**: componente `NoscriptNotice` + `noscript.css` enlazado en ambas (estilo en T-091).
- [x] html-builder · quitar SoundCloud (decisión del usuario) · Eliminado el `li[data-platform="soundcloud"]` de `song.html` y la mención en su `meta description`. Sin referencias en CSS/JS: nada pendiente para css-builder ni js-builder.
- [x] T-093 · R-005 · En `src/index.html`, dentro del `<head>` y **después** del `<link rel="stylesheet" href="assets/css/main.css">`, añadir `<script src="assets/js/intro-gate.js"></script>` **sin `defer` ni `async`** (debe ejecutarse antes del primer pintado; son ~0,5 KB). Solo en index.html. Mantener `data/songs.js` y `main.js` con `defer` como están. · (js-builder) **Hecho** (html-builder, línea 12 de `index.html`).

### css-builder
- [x] T-084 · R-009 (baja, opcional) · 22 `@import` encadenados en `main.css`: valorar agrupar o pasar a `<link>` (con html-builder). **Decisión: se mantiene `@import`** (justificado en la cabecera de `main.css`); sin tareas para html-builder.
- [x] T-085 · R-010 (baja) · Quitar los selectores `.SongCard.is-active` sin uso (`SongCard.css:39,45,119,125`). Hecho en `song-card.css`.
- [x] T-086 · R-011 (baja) · `TrackControls.css` (ahora `track-controls.css`): fusionar los dos `@media (min-width: 1024px)` y `left: 0` → `inset-inline-start: 0`.
- [x] T-090 · R-013 · Nuevo componente `SkipLink` (`<a class="SkipLink" href="#contenido">`): oculto fuera de pantalla y **visible al recibir foco** (`:focus`/`:focus-visible`), con foco visible y contraste AA. Debe ir `position: absolute` (fuera del flujo): en `index.html` está como primer hijo de `.SiteHeader`, que es `display: grid`, y no debe ocupar celda ni descentrar el logo; en `song.html` y `remix.html` es el primer hijo de `<body>`. `z-index` por encima de la cabecera (`--z-header`) y por debajo de `--z-overlay` (en index queda inerte mientras se ve la `LoadingScreen`). · (html-builder) **Hecho**: `components/skip-link.css` (fondo `--color-text`, texto `--color-bg`, `z-index: calc(var(--z-header) + 1)`, oculto con `translateY` por encima del borde superior hasta `:focus`).
- [x] T-092 · R-006 · Aplicar `--color-pad-off-border` en `src/assets/css/components/sequencer-pad.css`: en `.SequencerPad` cambiar `border: var(--border-width-thick) solid transparent` → `border: var(--border-width-thick) solid var(--color-pad-off-border)`; en `.SequencerPad.is-active` añadir `border-color: transparent` (el acento llena el pad; `is-current` sigue poniendo `--color-text` porque va después). Revisar `.SequencerPad.is-muted.is-current { border-color: transparent; }`: para que un pad **apagado** de una fila silenciada no pierda el borde al pasar el cabezal, debe quedar `--color-pad-off-border` (y `transparent` solo con `.is-muted.is-active.is-current`). Hover (`--color-border-strong`) sin cambios: conserva el borde. · (design-system) **Hecho** tal cual (`.is-muted.is-current` → `--color-pad-off-border`; nueva `.is-muted.is-active.is-current` → `transparent`).
- [x] T-091 · R-014 · Nuevo componente `NoscriptNotice` (`<p>` dentro de `<noscript>`, primer hijo de `<main>` en `song.html` y `remix.html`): mismo aspecto que `SongGrid-empty` (superficie, borde sutil, texto secundario, centrado). `noscript.css` ya está enlazado en el `<head>` de ambas páginas (dentro de `<noscript>`): ahí, opcionalmente, ocultar el contenido de relleno sin JS (`.SongDetail` en song; `.RemixPage-header` y `.Remixer` en remix) para que solo se vea el aviso. · (html-builder) **Hecho**: `components/noscript-notice.css` + `noscript.css` oculta `.SongDetail`, `.RemixPage-header` y `.Remixer`.
- [x] T-094 · R-005 · En `src/assets/css/components/loading-screen.css`: `.is-introSeen .LoadingScreen { display: none; }` (sin transición). La clase la pone `assets/js/intro-gate.js` en `<html>` antes del primer pintado cuando la intro ya se vio en la sesión; `main.js` pone después `hidden` + `is-hidden` como hasta ahora. · (js-builder) **Hecho** (activo con T-093 ya enlazado).

### js-builder
- [x] T-087 · R-003 (media) · Usar `data-srcset` con `song.coverSrcset` en `SongGrid.buildCard` (`main.js:314-319`) y `SongHeader.apply`/`LazyImages.prepare` (`:447-454`). Tras T-074. **Hecho**: `LazyImages.setSources(img, src, srcset)` (usado por `buildCard` y por `prepare(img, src, alt, srcset)`); `sizes` sigue en el HTML.
- [x] T-088 · R-015 (baja) · Cambios en pads/mute/efectos/Aleatorio antes de `remix:ready` se pierden: enviar el modelo local al reproductor en `onReady` o deshabilitar esos controles hasta entonces. **Hecho**: `model.isSynced`; en `onReady` se envía al reproductor lo que difiere (`setPad`/`setMuted`/`setEffect`/`setFilter`) y luego se sincroniza; Aleatorio durante la carga baraja en local.
- [x] T-089 · R-005 (baja, verificar antes) · Posible destello de la `LoadingScreen` al volver a index con la intro ya vista; si se confirma, script mínimo no diferido que marque `<html data-intro="seen">` (coordinar con html-builder y css-builder). **Confirmado** (Chrome headless: se pinta ≥ 1 frame con el overlay visible antes de que `main.js` lo oculte, 3 de 6 cargas). **Hecho** `src/assets/js/intro-gate.js` (IIFE estricta, añade la clase de estado `is-introSeen` a `<html>` en vez de `data-intro`, para cambiar el aspecto solo con `is-*`). Pendiente: T-093 (html-builder) y T-094 (css-builder).

## Fase 4 (2.ª pasada) — Revisión
### code-checker
- [x] T-095 · Repetir la revisión tras la Fase 5 → `docs/reviews/review-2026-12-22-b.md` (R-002..R-019 corregidos, R-001 pendiente del usuario; 4 fallos nuevos, todos bajos).

## Fase 5 (2.ª ronda) — Correcciones (review `docs/reviews/review-2026-12-22-b.md`)
Todos de gravedad baja: no bloquean el cierre (no quedan altos/medios salvo R-001, que decide el usuario).

### html-builder
- [x] T-096 · R-101 (baja) · `sizes` sin `srcset` en el HTML estático (validador Nu): cambiar `sizes="…"` → `data-sizes="…"` (mismos valores) en `index.html:57`, `song.html:33`, `remix.html:32`. **Hacer junto con T-097** (js-builder). · **Hecho** (html-builder): `sizes` → `data-sizes` con el mismo valor en las 3 `<img data-js="lazy-image">`.

### js-builder
- [x] T-097 · R-101 (baja) · En `LazyImages.loadImage` (`main.js:122-149`), copiar `img.dataset.sizes` → `img.sizes` antes de asignar `srcset` y `src`. **Hacer junto con T-096** (html-builder). · **Hecho** (js-builder): `loadImage` asigna `sizes` → `srcset` → `src` (vale también para el fallback sin IntersectionObserver, que llama a `loadImage`). Comprobado en Chrome headless por HTTP.

### design-system
- [x] T-098 · R-102 (baja) · `tokens.css:201-219`: pasar los overrides responsive a mobile-first (valores de móvil en `:root`, `@media (min-width: 768px)` y `(min-width: 1024px)`), con resultado idéntico (`--layout-margin` 16/32/64 px).
- [x] T-099 · R-104 (baja) · `docs/design-system.md:255, 258`: quitar SoundCloud y `PlatformLink--soundcloud` (decisión del usuario).

### design-creator
- [x] T-100 · R-103 (baja) · `docs/design-specs.md:33, 55, 115, 231, 243`: 3 `PlatformLink` (Spotify, YouTube, Bandcamp), SoundCloud retirado por decisión del usuario. Opcional: quitar `links.soundcloud` de `src/data/songs.js`.

## Fase 6 — Rediseño del remix como step sequencer (decisión del usuario 2026-12-22)
Contrato completo en `MEMORY.md`, entrada "Fase 6 · contrato del step sequencer".

### audio-fixer
- [x] T-110 · Free Your Mind: limpiar y recortar samples desde `source-audio/free-your-mind/` (one-shots WAV: toda la percusión, bajo si es de una nota, `secondary-melody`; loops m4a: `vocals`, `main-melody`), detectar ataques, patrón por defecto en 16 semicorcheas, actualizar `remix` en `songs.js` e informe `docs/audio/free-your-mind-analysis.md`.

### audio-builder
- [x] T-111 · Reescribir `remix-player.js` como step sequencer: one-shots disparados por paso, loops con puerta, `setTempo`, `setSolo` exclusivo, `gain` por pista; API del contrato.
  - Nota de audio-builder para js-builder (T-113): `getState()` incluye además `bpmMin`/`bpmMax`; `shuffle()` devuelve el patrón de **todas** las pistas (las `loop` sin cambios) y fija el bombo en 0-4-8-12; la pista en solo suena aunque tenga su mute (el `muted` se conserva). `localShuffle()` de `main.js` debería imitar este criterio (no barajar pistas `loop`).

### html-builder
- [x] T-112 · `remix.html`: botón **Solo** en la plantilla de fila (`data-js="track-solo"`, `<button aria-pressed>`), control de **tempo** (`data-js="tempo-input"` `<input type="range">` con `<label>`, `data-js="tempo-value"` `<output>`, `data-js="tempo-reset"` botón "Restablecer"), y separación visual de los 16 pads en 2 grupos de 8 con marca de los tiempos fuertes (clase de modificador en pads 1-5-9-13: `SequencerPad--beat`).

### js-builder
- [x] T-113 · `main.js`: enlazar Solo y Tempo a la API (`setSolo`, `setTempo`), mostrar el BPM actual, estados `is-solo` / `is-soloMuted` en filas, actualizar `aria-pressed`, inicializar el tempo con `remix.bpm`/`bpmMin`/`bpmMax`, pintar patrones por defecto de `songs.js`. **Hecho** (js-builder): Solo/Tempo enlazados y sincronizados con `remix:state`, también antes de `remix:ready` (R-015); `localShuffle` con el criterio de `shuffle()` (T-111); la fila en solo no se atenúa aunque tenga mute. Probado en Chrome por HTTP con los datos de T-110 y el reproductor de T-111. Sin estados nuevos para css-builder.

### css-builder
- [x] T-114 · Estilos de `TrackControls-solo` (+`is-active`), filas `is-soloMuted`, control de tempo (componente `TempoControl`), `SequencerPad--beat` y separación entre los 2 grupos de 8 (después de T-112).
  - Nota de html-builder (T-112): `TempoControl` es un tercer hijo de `Remixer-controls` (entre `Remixer-transport` y `Remixer-global`), con descendientes `TempoControl-label`, `TempoControl-input` (range), `TempoControl-readout` (envuelve `<output class="TempoControl-value">` + texto " BPM") y `TempoControl-reset`. `TrackControls-solo` es un chip de texto "S" tras el botón de mute. Los pads/indicadores NO se han envuelto en grupos: se mantiene la columna hueca + `:nth-child(9)` actual; `SequencerPad--beat` está en `data-step` 0, 4, 8, 12.
  - **Hecho** (css-builder): `components/tempo-control.css` (nuevo, importado tras `remixer.css`), Solo y estados de fila en `track-controls.css`/`sequencer.css`, `--beat` en `sequencer-pad.css`. TrackControls pasa a 6 columnas (subgrid ≥1024: 6 + pads en la 7.ª). Ver `MEMORY.md`.
- [x] T-116 · Secuenciador sin scroll horizontal entre 1024 y 1511 px a 100 % de zoom (decisión del usuario). **Hecho** (css-builder): modo compacto solo en ese rango (huecos 4 px, chips con 4 px laterales, nombre de 88 px mín. con elipsis, pads 28–44 px, grupos a 8 px, `Remixer` con 12 px laterales); ≥1512 sin cambios respecto al Figma. Archivos: `sequencer.css`, `track-controls.css`, `remixer.css`. Ver `MEMORY.md`.

### code-checker
- [x] T-115 · Revisión de la Fase 6 (incluida prueba en Chrome por HTTP). **Hecho** → `docs/reviews/review-2026-12-22-c.md`: 0 altos, 1 medio, 6 bajos (+ R-208 corregido en la revisión). Contrato, audio y Chrome sin errores.

## Fase 6 · Correcciones (review `docs/reviews/review-2026-12-22-c.md`)
Sin fallos altos. Solo R-201 es medio.

### design-creator
- [x] T-117 · R-201 (media) · `docs/design-specs.md` §6 (líneas 122-199) desactualizada: reescribir §6.1 (`TempoControl` entre transporte y globales), §6.2 (columna Solo, `is-solo`/`is-soloMuted`), §6.3 (`SequencerPad--beat`), §6.4 (11 pistas: 9 one-shots `.wav` y 2 loops `.m4a` con `type`/`frames`/`gain`; quitar `loopFrames` y "paso = corchea") y §6.5 (16 semicorcheas, tiempos fuertes 0-4-8-12, one-shots por paso, loops con puerta, tempo 100–150 con `playbackRate`, Solo exclusivo). Remitir al contrato de `MEMORY.md` y a `docs/audio/free-your-mind-analysis.md`. Marcar Tempo y Solo como "no existen en Figma". **Hecho** (design-creator): §6 reescrita al modelo de step sequencer (11 filas, one-shots WAV / loops m4a con puerta, `gain`, patrones por pista, `TempoControl`, Solo exclusivo, `SequencerPad--beat`, shuffle); §2 y dudas D-01…D-03 actualizadas.

### design-system
- [x] T-118 · R-202 (baja) · `docs/design-system.md` §6 (líneas 279-287 y 300-315): añadir `TempoControl` (`-label`, `-input`, `-readout`, `-value`, `-reset`), `TrackControls-solo`, estados `is-solo`/`is-soloMuted` y `SequencerPad--beat`, con sus tokens y contrastes (tabla §5 de la review). **Hecho** (design-system): §6.1 con `TempoControl` (5 partes), `TrackControls-solo`, estados de fila `is-solo`/`is-soloMuted`, `SequencerPad--beat` y tabla de contraste de la Fase 6; §6.2 con `Remixer-controls` y estados de `Sequencer-row`. Sin tokens nuevos.

### html-builder
- [x] T-119 · R-203 (baja) · `src/remix.html:59-62`: añadir `aria-live="off"` al `<output class="TempoControl-value">` (evita el doble anuncio al mover el range) y quitar `role="group"` + `aria-labelledby` del `div.TempoControl`, o renombrarlo (`aria-label="Control de tempo"`), para que "Tempo" no se anuncie dos veces.

### js-builder
- [x] T-120 · R-204 (baja) · `src/assets/js/main.js:1127` (`buildRow`): en los pads de tiempo fuerte (`SequencerPad--beat` / `step % stepsPerBeat === 0`), `aria-label` = `` `${track.label}, paso ${step + 1}, tiempo fuerte` ``.

### audio-fixer
- [x] T-121 · R-205 (baja) · `tools/audio/process_remix.py:46-48` y `tools/audio/update_remix_data.py:47-51`: el tempo (126) y el rango (100–150), `steps` y `stepsPerBeat` están fijados en el código. Pasarlos al `CONFIG` de cada slug, calcular `STEP`/`BAR` con ese tempo, escribirlos en `summary.json` y que `update_remix_data.py` los lea de ahí (rango por defecto ±20 %), con aviso si el tempo medido se aleja del nominal. Comprobar que Free Your Mind sale idéntico. Opcional: anotar en `docs/audio/free-your-mind-analysis.md` que el usuario mantiene el patrón de 6 notas de `secondary-melody`. Hacer después de T-123 (nombres nuevos). **Hecho (audio-fixer)**: `tools/audio/config/free-your-mind.json` + argumentos/`--help`; regenerado idéntico.

### code-checker
- [x] T-122 · (hecho por orquestador) R-206 (baja) · `PLAN.md:42-57`: proponer al orquestador la estructura actualizada (`audio/<slug>/` ← one-shots `.wav` + loops `.m4a`; añadir `tools/audio/` y `docs/audio/`).
- [x] T-123 · R-207 (baja) · Renombrar `tools/audio/process_remix.py` → `process-remix.py` y `update_remix_data.py` → `update-remix-data.py` (anotar en `MEMORY.md` antes), y actualizar las referencias en `docs/audio/free-your-mind-analysis.md` y en las docstrings de los scripts. **Hecho (audio-fixer)**.
- [x] R-208 (baja) · `src/assets/img/.DS_Store` borrado durante la revisión.

## Fase 7 — Revisión general tras meta tags (review `docs/reviews/review-2026-12-22-d.md`)
### code-checker
- [x] T-124 · Revisión general de `src/` (meta tags, workflow, HTML/CSS/JS). **Hecho** → `docs/reviews/review-2026-12-22-d.md`: 0 altos, 2 medios, 5 bajos.
- [x] T-131 · R-306 (baja) · Borrar `./.DS_Store` y `./source-fonts/.DS_Store`.
- [x] T-132 · R-307 (baja) · Mover `src/assets/img/logo-wiquex.svg` → `docs/img/logo-wiquex.svg` (anotar antes en `MEMORY.md`) y actualizar la ruta en los comentarios de `tokens.css:103` y `logo.css:2`.

### html-builder
- [x] T-125 · R-301 (media) · `src/song.html:9,13` y `src/remix.html:9,13`: quitar `<link rel="canonical">` y `<meta property="og:url">` (apuntan a la URL sin `?id=`, que redirige a `index.html`). `index.html` no se toca.
- [x] T-127 · R-305 (baja) · Quitar ganchos sin uso: `data-js="remixer"`, `"sequencer"` y `"track-pads"` y el `id="tempo-label"` (remix.html:60,96,142,78), y `data-js="song-detail"` (song.html:48). Antes, comprobar con grep que JS no los usa.

### js-builder
- [x] T-126 · R-302 (media) · `main.js` `SongPage.init` / `RemixPage.init`: crear o actualizar `<link rel="canonical">` con la URL absoluta de `getSongUrl(song)` / `getRemixUrl(song)` (con `createElement`/`setAttribute`). Opcional: meta description con el título. Después de T-125.
- [x] T-128 · R-303 (baja) · `main.js:456,603`: comprobar que existe `ResizeObserver` (si no, usar `resize`) y envolver `GlassBackground.init` en `try/catch` dentro de `LoadingScreen.init`, para que un fallo del fondo WebGL no deje sin enlazar "Entrar" ni el logo.
- [x] T-129 · R-304 (baja) · `main.js:603`: inicializar `GlassBackground` de forma perezosa (solo si la intro no se ha visto, o en el primer `show()`).
