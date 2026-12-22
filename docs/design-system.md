# Design system · wiquex

Fuente: Figma `CEI - PEC 03`, página **Design System (Wiquex - AI)** (`fileKey rVKgWGUbZWkOwr3ZUzXlUq`, nodo `89:634`).
La página tiene dos frames: **01 · Fundamentos** (`90:591`) y **02 · Componentes** (`89:679`).
Tokens CSS: [`src/assets/css/base/tokens.css`](../src/assets/css/base/tokens.css).

Capturas de referencia:
- [`docs/img/design-system-fundamentos.png`](img/design-system-fundamentos.png)
- [`docs/img/design-system-componentes.png`](img/design-system-componentes.png)

> Principios del Figma: *"Base oscura fija; cada canción aporta su color de acento, sacado de su portada. Estética limpia: sin efectos decorativos. Tipografía: Space Grotesk (principal) y Necto Mono (secundaria)."*

Todo lo marcado **PROPUESTO** no existe en Figma: es un valor razonable propuesto por design-system y está registrado en `MEMORY.md`.
Todo lo marcado **AA** es un ajuste de legibilidad (WCAG 2.1 AA) sobre un valor de Figma, decidido por el usuario tras la Fase 1 (ver §1.4).

---

## 1. Color

### 1.1 Base (siempre oscuro) · colección `wiquex / Base`

| Token CSS | Variable Figma | Valor | Uso |
|---|---|---|---|
| `--color-bg` | `bg/canvas` | `#0A0A0F` | Fondo de página |
| `--color-surface` | `bg/surface` | `#13131B` | Paneles, tarjetas, enlace plataforma, chip de pista silenciada |
| `--color-surface-raised` | `bg/surface-raised` | `#1C1C27` | Botón transporte, chip de pista, hover de enlace plataforma |
| `--color-pad-off` | `bg/pad-off` | `#262634` | Relleno del pad del secuenciador apagado |
| `--color-pad-off-border` | — (**AA**, no existe en Figma) | `#66667E` | Borde 2px del pad apagado (WCAG 1.4.11, ver §1.4) |
| `--color-border-subtle` | `border/subtle` | `#2A2A38` | Bordes por defecto, divisores |
| `--color-border-strong` | `border/strong` | `#454557` | Borde del botón secundario, paso inactivo |
| `--color-text` | `text/primary` | `#F3EFE6` | Texto principal, iconos |
| `--color-text-secondary` | `text/secondary` | `#A6A2B0` | Texto secundario, botón fantasma, chips de efecto |
| `--color-text-tertiary` | `text/tertiary` (**AA**) | `#8A8696` (Figma `#6A6777`) | Numeración, meta de `SongCard`, cta "→", hint del remix, nombre de pista silenciada |
| `--color-text-disabled` | `text/tertiary` original | `#6A6777` | **Solo** controles desactivados (`disabled`/`is-disabled`); WCAG exime el texto inactivo. No usar para información |
| `--color-overlay-hover` | `overlay/hover` | `#F3EFE614` (text/primary al 8 %) | Fondo hover de botón secundario y fantasma |
| `--color-loader-bg` | — (fondo del frame `111:592`) | `#0A0B1C` | Fondo del `LoadingScreen` y base del "Fundido vertical" (`color-mix(in srgb, var(--color-loader-bg) 90%, transparent)`) |

### 1.2 Acento por canción · colección `wiquex / Acento por canción`

Cuatro roles; cada canción es un **modo** de la colección. En CSS se cambia con `data-theme="<slug>"` en `<body>` o en un contenedor. Por defecto (`:root`) = Free Your Mind.

| Rol (token CSS) | Variable Figma | Uso |
|---|---|---|
| `--color-accent` | `accent/primary` | Botón primario, pad activo, botón transporte activo, paso actual, borde hover de enlace plataforma, botón silenciar activo |
| `--color-accent-secondary` | `accent/secondary` | Hover del botón primario, pad "activo + cabezal" |
| `--color-accent-deep` | `accent/deep` | Fondos tintados / paleta secundaria |
| `--color-on-accent` | `accent/on-primary` (**AA** en 3 temas) | Texto e iconos sobre `--color-accent` |
| `--color-on-accent-secondary` | — (**AA**, nuevo) | Texto e iconos sobre `--color-accent-secondary`: **hover/focus del botón primario**, pad "activo + cabezal" si lleva contenido |
| `--color-accent-text` | — (**AA**, nuevo) | El acento **usado como texto** sobre `--color-bg`, `--color-surface` o `--color-surface-raised`: meta de `SongDetail` y `RemixPage`, cta "Ver canción →", chip de efecto activo. Para fondos, bordes, pads e iconos se sigue usando `--color-accent` |

Los colores de marca (`primary`, `secondary`, `deep`) son los de Figma **sin cambios**. Solo cambian los colores de texto que van encima o el acento cuando se usa como texto.

| Canción (`data-theme`) | primary | secondary | deep | on-primary | on-secondary | accent-text | Origen |
|---|---|---|---|---|---|---|---|
| `free-your-mind` | `#F2C14E` | `#E2337A` | `#7B2569` | `#160F05` | `#0B0702` | = primary | mostaza + magenta |
| `keep-going` | `#EE3D6B` | `#FBCCCE` | `#5C1634` | `#1F0611` **AA** (Figma `#FFFFFF`) | `#1F0611` | `#F05077` **AA** | frambuesa + rosa |
| `transitions` | `#6FD8BC` | `#84B7A5` | `#194F5A` | `#06201C` | `#06201C` | = primary | verde agua sobre azul noche |
| `amphion` | `#DCE85A` | `#A58BD0` | `#2C2C44` | `#14160A` | `#14160A` | = primary | lima + lavanda |
| `eclipse` | `#E8343B` | `#E9A35B` | `#4A0F1C` | `#0D0304` **AA** (Figma `#FFFFFF`) | `#0D0304` | `#EE5258` **AA** | rojo + naranja tostado |
| `firefly` | `#5B6CFF` | `#A9B4FF` | `#12156B` | `#03041A` **AA** (Figma `#FFFFFF`) | `#03041A` | `#7383FF` **AA** | azul eléctrico |
| `reborn` | `#5BE37A` | `#E8443A` | `#3B1E5E` | `#07200F` | `#0F0507` | = primary | verde + rojo |
| `warm-up` | `#D77BEA` | `#8EE6C4` | `#4A1D5C` | `#1A0820` | `#1A0820` | = primary | lila + menta |
| `distant-voices` | `#8FD3E0` | `#C9E7EE` | `#0E3A47` | `#06222A` | `#06222A` | = primary | turquesa hielo |

### 1.3 Pantalla de carga

- Fondo: `--color-loader-bg` (`#0A0B1C`), token propio porque solo lo usa el `LoadingScreen` y no es ningún modo de acento.
- Acento del botón ENTRAR: **tema fijo vía `data-theme="transitions"`** en el elemento `LoadingScreen` (no token propio). Así el botón usa el `Button--primary` normal (`--color-accent` `#6FD8BC`, texto `--color-on-accent` `#06201C`, hover `--color-accent-secondary` + `--color-on-accent-secondary`) sin duplicar colores ni CSS, y el foco/hover heredan los ajustes AA. Las manchas de color del "cristal acanalado" son ilustración y se escriben literales en el CSS del componente (ver `docs/design-specs.md` §3).
- Contraste: logo `--color-text` sobre `#0A0B1C` 16.98:1 · botón 9.93:1 · hover 7.55:1.

### 1.4 Contraste (WCAG 2.1 AA)

Umbrales: **4.5:1** texto normal (todo el texto del sistema por debajo de 24px, incluidos Button 14, Label 12 y Micro 10), **3:1** texto grande (≥24px, o ≥18.66px bold: Display, Heading, Logo) y componentes/gráficos de interfaz (bordes, iconos, pads). Calculado con la fórmula de luminancia relativa de WCAG (script `python3`).

**Base** (texto sobre fondos base):

| Texto | `--color-bg` | `--color-surface` | `--color-surface-raised` | `--color-loader-bg` | Estado |
|---|---|---|---|---|---|
| `--color-text` `#F3EFE6` | 17.21 | 16.10 | 14.70 | 16.98 | OK |
| `--color-text-secondary` `#A6A2B0` | 7.92 | 7.40 | 6.76 | 7.81 | OK |
| `--color-text-tertiary` antes `#6A6777` | 3.59 ✗ | 3.36 ✗ | 3.07 ✗ | 3.54 ✗ | Falla AA |
| `--color-text-tertiary` después `#8A8696` | **5.58** | **5.22** | **4.76** | **5.50** | OK (sigue por debajo de secondary: jerarquía intacta) |
| `--color-text-disabled` `#6A6777` | 3.59 | 3.36 | 3.07 | — | Exento (solo inactivos) |

**Temas** (antes → después; ✗ = falla 4.5:1):

| Tema | on-primary / primary (botón) | on-secondary / secondary (hover botón) | acento como texto / surface-raised | acento como texto / bg | primary / pad-off (UI 3:1) | secondary / pad-off (UI 3:1) |
|---|---|---|---|---|---|---|
| `free-your-mind` | 11.33 → **11.33** | 4.52 → **4.77** | 10.05 → **10.05** | 11.77 → 11.77 | 8.88 | 3.54 |
| `keep-going` | 3.81 ✗ → **5.05** | 1.44 ✗ → **13.39** | 4.43 ✗ → **4.92** | 5.19 → 5.76 | 3.91 | 10.38 |
| `transitions` | 9.93 → **9.93** | 7.55 → **7.55** | 9.82 → **9.82** | 11.50 → 11.50 | 8.67 | 6.60 |
| `amphion` | 13.69 → **13.69** | 6.27 → **6.27** | 12.64 → **12.64** | 14.80 → 14.80 | 11.16 | 5.11 |
| `eclipse` | 4.21 ✗ → **4.83** | 2.13 ✗ → **9.55** | 4.01 ✗ → **4.81** | 4.69 → 5.63 | 3.54 | 6.99 |
| `firefly` | 4.17 ✗ → **4.86** | 1.97 ✗ → **10.29** | 4.04 ✗ → **5.16** | 4.73 → 6.04 | 3.57 | 7.56 |
| `reborn` | 10.40 → **10.40** | 4.35 ✗ → **5.09** | 10.21 → **10.21** | 11.96 → 11.96 | 9.02 | 3.77 |
| `warm-up` | 7.19 → **7.19** | 12.97 → **12.97** | 6.36 → **6.36** | 7.44 → 7.44 | 5.61 | 10.12 |
| `distant-voices` | 9.89 → **9.89** | 12.72 → **12.72** | 10.09 → **10.09** | 11.82 → 11.82 | 8.91 | 11.46 |

Cambios aplicados:
1. **Texto oscuro en el botón primario** de Keep Going, Eclipse y Firefly (también en reposo, no solo en hover): con blanco ninguno llegaba a 4.5:1 y Necto Mono 14px no cuenta como texto grande. El color oscuro es un tono casi negro del `deep` de cada canción.
2. **`--color-on-accent-secondary`** por tema para el hover del primario: corrige Keep Going, Eclipse, Firefly y también **Reborn** (4.35, no detectado en la Fase 1); en Free Your Mind sube de 4.52 a 4.77 por margen.
3. **`--color-accent-text`** por tema: en Keep Going, Eclipse y Firefly el acento como texto pequeño no llega a 4.5:1 sobre paneles (`surface`/`surface-raised`); se aclara ligeramente (mezcla con blanco) solo cuando hace de texto.
4. **`--color-text-tertiary` aclarado** a `#8A8696`; el gris original pasa a `--color-text-disabled`.

Comprobado y sin cambios:
- Focus ring `--color-accent` sobre `--color-bg`: ≥4.69:1 en todos los temas (>3:1).
- Iconos sobre acento (transporte activo, mute activo): mismos ratios que on-primary (≥4.83 tras el ajuste).
- Distinción de estado de los pads (acento vs `pad-off`, y `accent-secondary` vs `pad-off`): ≥3.54:1 en todos los temas.
- **Pad apagado (R-006, Fase 5):** el relleno de Figma `--color-pad-off` sobre el panel `--color-surface` da **1.24:1** (WCAG 1.4.11 pide 3:1 para componentes de UI). Se mantiene el relleno de Figma y se añade un borde de 2px (el mismo grosor que el anillo del cabezal) con el token nuevo **`--color-pad-off-border: #66667E`** (gris azulado de la misma familia que `border/strong`). Ratios (calculados con python3, fórmula de luminancia relativa WCAG 2.1):

  | Par | Ratio | Requisito |
  |---|---|---|
  | `--color-pad-off` (relleno) / `--color-surface` | 1.24:1 | — (antes, único indicio) |
  | `--color-pad-off-border` / `--color-surface` (panel) | **3.31:1** | ≥3:1 ✔ |
  | `--color-pad-off-border` / `--color-bg` | 3.54:1 | ≥3:1 ✔ |
  | `--color-pad-off-border` / `--color-pad-off` | 2.67:1 | (borde interior, informativo) |
  | Pad activo `--color-accent` / `--color-pad-off` | 3.54 (Eclipse) · 3.57 (Firefly) · 3.91 (Keep Going) · 5.61 (Warm Up) · 8.67 (Transitions) · 8.88 (Free Your Mind) · 9.02 (Reborn) · 11.16 (Amphion) | ≥3:1 ✔ |
  | Pad activo `--color-accent` / `--color-surface` | ≥4.39:1 en todos los temas | ≥3:1 ✔ |
  | Activo + cabezal `--color-accent-secondary` / `--color-pad-off` | ≥3.54:1 en todos los temas | ≥3:1 ✔ |

  Descartados: `#62627A` (3.12:1, poco margen) y `--color-border-strong` `#454557` (1.97:1). En el pad **activo** el borde pasa a `transparent` (se ve el acento de borde a borde): el borde gris contra el acento daría 1.4–4.4:1 y ensuciaría el pad; el activo ya contrasta ≥4.39:1 con el panel por su relleno.
- **Limitaciones aceptadas (decisión de diseño, no se cambian colores de Figma):**
  - Borde del botón secundario `--color-border-strong` sobre `--color-bg`: 2.11:1. Superficie de baja jerarquía; el botón se identifica por su texto (14.80:1).
  - `StepIndicator` actual (`--color-accent`) vs inactivo (`--color-border-strong`) en Keep Going/Eclipse/Firefly: 2.2–2.5:1. Es información redundante: el anillo `--color-text` del pad `is-current` (16.1:1) marca el mismo paso.
  - Pad `is-muted` (opacidad 0.3): 1.4–2.3:1; es estado inactivo (exento) y la fila lo indica también con `TrackControls.is-muted`.

---

## 2. Tipografía

### 2.1 Familias (coinciden con las fuentes locales)

| Token | Familia | Rol | Archivo web |
|---|---|---|---|
| `--font-family-display` / `--font-family-body` | **Space Grotesk** | Principal: títulos de canción (Bold con tracking negativo), titulares e interfaz | `src/assets/fonts/space-grotesk/space-grotesk-variable-wght.woff2` (variable, recomendado) · estáticas (no usadas por la web) en `source-fonts/space-grotesk/static-woff2/space-grotesk-{regular,medium,bold}.woff2` |
| `--font-family-mono` | **Necto Mono** | Secundaria: botones, etiquetas, datos del secuenciador, texto pequeño | `src/assets/fonts/necto-mono/necto-mono-regular.woff2` |

Pesos usados: Space Grotesk **400 Regular**, **500 Medium**, **700 Bold** (`--font-weight-regular|medium|bold`). Necto Mono solo **400 Regular**. Las estáticas `light` (300) y `semibold` (600) existen pero el design system no las usa: si css-builder usa la variable, no hace falta declararlas.

Los `@font-face` los escribe css-builder en `fonts.css` (recomendado `font-display: swap`).

### 2.2 Estilos de texto (`wiquex/*`)

| Estilo Figma | Clase sugerida / elemento | Familia · peso | Tamaño | Interlineado | Tracking | Caja |
|---|---|---|---|---|---|---|
| Display XL | título de canción en hero/remix | Space Grotesk 700 | `--font-size-display-xl` 160px | 0.9 | −4 % (`-0.04em`) | minúsculas (diseño) |
| Display L | título grande | Space Grotesk 700 | 96px | 0.95 | −3 % (`-0.03em`) | minúsculas |
| Display M | título medio (`h1` de canción y remix) | Space Grotesk 700 | 56px | 1 | −2 % (`-0.02em`) | minúsculas |
| Logo (cabecera) | `Logo` en `SiteHeader` | Space Grotesk 700 | `--font-size-logo` **64px** (Figma) · 52px tablet · 40px móvil (PROPUESTO) | 1 | −2 % | minúsculas |
| Logo hero | `Logo--hero` en `LoadingScreen` | Space Grotesk 700 | `--font-size-logo-hero` `clamp(64px, 18vw, 271px)` (Figma 271px a 1512px; mínimo PROPUESTO) | 0.9 | −4 % (`-0.04em`) | minúsculas |
| Heading | `h2` de sección | Space Grotesk 700 | 32px | 1.15 | −0.5px | normal |
| Title | `h3`, nombre + año de canción | Space Grotesk 500 | 22px | 1.25 | −0.2px | normal |
| Body | párrafo | Space Grotesk 400 | 17px | 1.5 | 0 | normal |
| Body S | notas, descripciones cortas | Space Grotesk 400 | 14px | 1.45 | 0 | normal |
| Button | botones y enlaces de plataforma | Necto Mono 400 | 14px | 1 | 1.5px | **MAYÚSCULAS** |
| Label | etiquetas, pistas del remix | Necto Mono 400 | 12px | 1.3 | 1.2px | **MAYÚSCULAS** |
| Micro | créditos, metadatos | Necto Mono 400 | 10px | 1.4 | 0.5px | normal |

Unidades (Fase 5, T-069): los `--font-size-*` están en **rem** (px de Figma / 16; p. ej. Body 17px = `1.0625rem`, Logo hero `clamp(4rem, 18vw, 16.9375rem)`). Con el tamaño de letra por defecto del navegador (16px) el resultado es idéntico al px de Figma; si el usuario lo agranda, el texto y los `--space-*` escalan con él. Ningún CSS cambia el `font-size` de `<html>`: no hacerlo, o todos los tokens cambiarían. Las tablas de este documento siguen dando el px de Figma. Tracking, grosores de borde, radios y `--size-*` siguen en px.

Tokens: `--font-size-*`, `--line-height-*`, `--letter-spacing-*` con sufijo `display-xl`, `display-l`, `display-m`, `heading`, `title`, `body`, `body-s`, `button`, `label`, `micro`, `logo`, `logo-hero`.

Responsive (**PROPUESTO**, Figma solo tiene desktop): en `< 768px` Display XL 64px, L 48px, M 36px, Heading 24px, Logo 40px; en `768–1023px` Display XL 104px, L 72px, M 44px, Logo 52px. El logo hero escala solo con `clamp()` (≈18vw). En `tokens.css` es mobile-first: el `:root` base lleva los valores de móvil y se redefinen con `@media (min-width: 768px)` y `(min-width: 1024px)` (desde 1024px, valores de Figma), así los componentes no cambian.

---

## 3. Espaciado, radios, bordes, sombras, opacidad

### Espaciado · base 4px (`wiquex / Espaciado y radios`)
`--space-4` 4 · `--space-8` 8 · `--space-12` 12 · `--space-16` 16 · `--space-24` 24 · `--space-32` 32 · `--space-48` 48 · `--space-64` 64 · `--space-96` 96 · `--space-128` 128 (px de Figma). El número del token es el valor en px, igual que en Figma (`space/16`); en `tokens.css` el valor está en **rem** (px / 16: `--space-16: 1rem`) desde la Fase 5 (T-069).

Excepción encontrada: *Controles de pista* usa un gap de **10px** (fuera de la escala) → `--gap-track`.

### Radios
| Token | Valor | Uso |
|---|---|---|
| `--radius-sm` | 6px | chips, controles de pista |
| `--radius-md` | 12px | portadas |
| `--radius-lg` | 20px | paneles |
| `--radius-full` | 999px | botones, pads, indicadores |

### Bordes
`--border-width-thin` 1px (enlace plataforma, transporte, chips) · `--border-width-medium` 1.5px (botón secundario, enlace plataforma hover) · `--border-width-thick` 2px (pad con cabezal). Estilo siempre `solid`.

### Sombras
Única elevación: **`wiquex/Elevación portada`** → `--shadow-cover: 0 24px 60px -12px #0000008C`. Solo para portadas destacadas. Sin otros efectos decorativos (sin blur, glow ni gradientes).

### Opacidad
`--opacity-muted` 0.3 (pad silenciado, de Figma) · `--opacity-disabled` 0.4 (**PROPUESTO**).

### Animación (**PROPUESTO** · Figma no define motion)
`--duration-fast` 120ms (hover, pads) · `--duration-base` 200ms (botones, enlaces) · `--duration-slow` 400ms (cambio de tema, fade-in de imágenes lazy) · `--ease-standard` `cubic-bezier(0.2, 0, 0, 1)` · `--ease-out` `cubic-bezier(0, 0, 0.2, 1)`. Con `prefers-reduced-motion: reduce` las duraciones pasan a 0.

### Capas (**PROPUESTO**)
`--z-base` 0 · `--z-header` 10 · `--z-overlay` 100 (pantalla de carga).

---

## 4. Breakpoints y grid

El Figma solo contiene diseño **desktop de 1512px de ancho** (frames de pantallas a 1512 × 982; capturas en `docs/img/`). No hay grid de columnas definido en el design system.

| Token | Valor | Estado |
|---|---|---|
| `--bp-sm` | 480px | PROPUESTO |
| `--bp-md` | 768px | PROPUESTO |
| `--bp-lg` | 1024px | PROPUESTO |
| `--bp-xl` | 1512px | Figma (ancho del frame desktop) |
| `--layout-max-width` | 1512px | Figma |
| `--layout-gutter` | 24px | PROPUESTO |
| `--layout-margin` | 16px → 32px (≥768) → 64px (≥1024) | PROPUESTO (ajustar con `docs/design-specs.md`) |

Las custom properties no funcionan dentro de `@media`: en las media queries escribir los valores literales (`@media (min-width: 768px)`), mobile-first.

---

## 5. Iconografía y assets

Iconos lineales/sólidos simples, trazo 1.6–1.8px con extremos redondeados. Descargados del Figma como referencia en `docs/img/icons/` (cada uno en dos colores: default y activo):

| Icono | Archivo | Tamaño | Uso |
|---|---|---|---|
| Play | `icon-play.svg` / `icon-play-active.svg` | 20 | Botón transporte |
| Stop | `icon-stop.svg` / `icon-stop-active.svg` | 20 | Botón transporte |
| Filtro | `icon-filter.svg` / `icon-filter-active.svg` | 20 | Botón transporte |
| Aleatorio | `icon-shuffle.svg` / `icon-shuffle-active.svg` | 20 | Botón transporte |
| Flecha ↗ | `icon-arrow-up-right.svg` / `icon-arrow-up-right-hover.svg` | 16 | Enlace plataforma (default `text/secondary`, hover `accent/primary`) |
| Altavoz | `icon-mute.svg` / `icon-mute-active.svg` | 14 | Botón silenciar pista |

Las variantes solo cambian de color. **Recomendación**: usar un único SVG por icono con `fill`/`stroke="currentColor"` (inline o `<svg><use>`) y controlar el color desde CSS con los tokens. Versión `currentColor` en `docs/img/icons/current-color/`; los HTML los llevan inline (no hay SVG de iconos en `src/`).

Otros assets del Figma (los gestiona design-creator):
- **Portadas** (componente *Portada*, `89:721`): 9 variantes de 400×400, radio 12. Originales en la sección "05 · Imágenes originales" (nodos `103:875`–`103:884`).
- **Foto de perfil** (`103:881`).
- **Logo**: texto "wiquex" en Space Grotesk Bold. **Decisión del usuario: se mantiene como texto** (no hay vector oficial; se ignora la nota *"Sustituir por el vector oficial"* del Figma). Tamaños en §2.2 (`--font-size-logo`, `--font-size-logo-hero`).

---

## 6. Inventario de componentes (SUIT CSS)

Convención: `ComponentName`, `ComponentName--modifier`, `ComponentName-descendant`, `is-state`, `u-utility`. Ganchos JS con `data-js`.

### 6.1 Componentes definidos en el design system de Figma

#### `Button` · Figma "Botón" (`89:693`)
Píldora, `padding: 16px 32px`, `border-radius: --radius-full`, texto estilo **Button** (Necto Mono 14, MAYÚS, +1.5px).
| Variante | Clase | Default | Hover/focus |
|---|---|---|---|
| Primario | `Button` o `Button--primary` | bg `--color-accent`, texto `--color-on-accent` | bg `--color-accent-secondary`, texto `--color-on-accent-secondary` (**AA**) |
| Secundario | `Button--secondary` | borde 1.5px `--color-border-strong`, texto `--color-text` | borde `--color-text`, bg `--color-overlay-hover` |
| Fantasma | `Button--ghost` | sin fondo, texto `--color-text-secondary` | bg `--color-overlay-hover`, texto `--color-text` |
Partes: `Button-label`, `Button-icon` (opcional). Estados: `:hover`, `:focus-visible`, `is-disabled` (opacidad PROPUESTA, texto `--color-text-disabled` en secundario/fantasma).

#### `PlatformLink` · Figma "Enlace plataforma" (`89:702`)
Enlace externo a Spotify / YouTube / Bandcamp. Ancho 320px, `padding: 16px 24px`, radio full, `justify-content: space-between`.
- Default: bg `--color-surface`, borde 1px `--color-border-subtle`; flecha `--color-text-secondary`.
- Hover: bg `--color-surface-raised`, borde 1.5px `--color-accent`; flecha `--color-accent`.
Partes: `PlatformLink-label` (estilo Button), `PlatformLink-icon` (↗ 16px). Modificadores opcionales por plataforma: `PlatformLink--spotify`, `--youtube`, `--bandcamp`. (El enlace a SoundCloud se retiró por decisión del usuario el 2026-12-22.)

#### `TransportButton` · Figma "Botón transporte" (`89:755`)
Círculo 52px, icono 20px.
- Default: bg `--color-surface-raised`, borde 1px `--color-border-subtle`, icono `--color-text`.
- Activo: bg `--color-accent`, sin borde, icono `--color-on-accent` → `is-active` (+ `aria-pressed="true"`).
Modificadores por icono: `TransportButton--play`, `--stop`, `--filter`, `--shuffle`. Parte: `TransportButton-icon`.

#### `SequencerPad` · Figma "Pad secuenciador" (`89:727`)
Círculo 44px (`--size-pad`). *"Cabezal = paso que está sonando ahora."*
| Estado Figma | Clase | Estilo |
|---|---|---|
| Apagado | (base) | bg `--color-pad-off` + borde 2px `--color-pad-off-border` (**AA**, R-006) |
| Activo | `is-active` | bg `--color-accent`, borde `transparent` |
| Cabezal | `is-current` | bg `--color-pad-off` + borde 2px `--color-text` |
| Activo + Cabezal | `is-active is-current` | bg `--color-accent-secondary` + borde 2px `--color-text` (si lleva icono/texto: `--color-on-accent-secondary`) |
| Silenciado | `is-muted` | bg `--color-accent`, `opacity: --opacity-muted` (0.3) |

Modificador **`SequencerPad--beat`** (T-114 · **no existe en Figma, propuesta**): tiempo fuerte, pasos 1-5-9-13 (`data-step` 0, 4, 8, 12; los golpes fuertes de la rejilla de 16 semicorcheas). Punto central de 8px (`radial-gradient` de radio `--space-4`, borde suavizado `--border-width-thin`) en `--color-text-secondary` sobre el pad apagado: **5.97:1** frente a `--color-pad-off` (3.75:1 en hover), WCAG 1.4.11 ✔. Desaparece con `is-active` (solo marca pasos apagados). Es un punto y no un borde para no confundirse con el anillo de `is-current` ni con el relleno de `is-active`. No cambia la rejilla: los 2 grupos de 8 siguen separados por la columna hueca (`:nth-child(9)` desde 768px). Con `is-current` o `is-muted` mantiene el punto.

#### `StepIndicator` · Figma "Indicador de paso" (`89:730`)
Punto 12px, radio full. Inactivo: `--color-border-strong`. Actual: `is-current` → `--color-accent`. Contenedor sugerido: `StepIndicator` con partes `StepIndicator-step`.

#### `TrackControls` · Figma "Controles de pista" (`89:778`)
Fila con `gap: 10px` (`--gap-track`), texto estilo **Label**.
Partes:
- `TrackControls-number` (`01`, `--color-text-tertiary`).
- `TrackControls-name`: chip 96px de ancho, `padding: 8px 14px`, radio 6, bg `--color-surface-raised`, texto `--color-text`.
- `TrackControls-effect`: chip `padding: 8px 12px`, radio 6, borde 1px `--color-border-subtle`, texto `--color-text-secondary` ("Reverb", "Delay").
- `TrackControls-mute`: botón 32×32, radio 6, borde 1px `--color-border-subtle`, icono altavoz 14px `--color-text-secondary`.
Estado `is-muted` (Figma "Silenciada=Sí"): nombre con bg `--color-surface` y texto `--color-text-tertiary` (ya AA: 5.22:1); botón mute con bg `--color-accent` sin borde e icono `--color-on-accent`.
Estado de efecto activado (`TrackControls-effect.is-active`): **no definido en Figma** → PROPUESTO borde `--color-accent` y texto `--color-accent-text` (**AA**).

Parte **`TrackControls-solo`** (T-114 · **no existe en Figma, propuesta**): sexto control de la fila, después de `-mute`. Botón de texto "S" (`aria-pressed`, `aria-label="Solo <pista>"`), mismas reglas que `-mute`: 32×32 (`--size-track-button`), radio `--radius-sm`, borde `--border-width-thin` `--color-border-subtle`, texto `--color-text-secondary` (7.40:1 sobre `--color-surface`); hover → borde `--color-border-strong`, texto `--color-text`. `line-height: --line-height-button` y `letter-spacing: 0` para centrar la letra. Activo `is-active` → bg y borde `--color-accent`, texto `--color-on-accent` (≥**4.83:1**, mínimo en Eclipse). Transiciones `--duration-fast` `--ease-standard`. Layout: <480 los controles van en 2 líneas (número + nombre · Reverb, Delay, Silenciar, Solo); ≥480 grid de 6 columnas; ≥1024 ocupan las columnas `1 / 7` del subgrid de `Sequencer`.

**Estados de fila con Solo** (los pone JS en `Sequencer-row`; el Solo es exclusivo y los pads se seleccionan desde la fila porque JS no los marca):
| Estado | Clase | Estilo | Contraste |
|---|---|---|---|
| Fila en solo | `Sequencer-row.is-solo` | chip `-name` con anillo interior `--border-width-thin` `--color-accent` (`box-shadow: inset`) y texto `--color-accent-text`. No se atenúa aunque tenga mute (el mute de esa pista sigue pulsado). | nombre **4.81:1** sobre `--color-surface-raised` (Eclipse) |
| Resto de filas mientras hay solo | `Sequencer-row.is-soloMuted` | igual que `is-muted`: chip `-name` con bg `--color-surface`, sin anillo, texto `--color-text-tertiary`; pads `is-active` a `--opacity-muted` (0.3) y sin anillo de cabezal; pads apagados conservan `--color-pad-off-border` al pasar el cabezal | nombre **5.22:1**; pads atenuados exentos (estado inactivo) |

#### `Cover` · Figma "Portada" (`89:721`)
Imagen cuadrada (`aspect-ratio: 1`), radio `--radius-md`, `overflow: hidden`, `object-fit: cover`. Modificador `Cover--featured` → `box-shadow: --shadow-cover`. Parte `Cover-img` (lazy: `data-src` + `data-js="lazy-image"`, estados `is-loaded` / `is-error`).

#### `Logo` · Figma "Logo wiquex" (`89:779`)
Texto "wiquex" (definitivo, sin SVG), Space Grotesk Bold, `--color-text`, minúsculas. En la cabecera es enlace a `index.html`.
- Base (cabecera): `font-size: var(--font-size-logo)` (64 → 52 → 40), `line-height: var(--line-height-logo)`, `letter-spacing: var(--letter-spacing-logo)`.
- `Logo--hero` (pantalla de carga): `--font-size-logo-hero`, `--line-height-logo-hero`, `--letter-spacing-logo-hero`.

#### `TempoControl` · **no existe en Figma (propuesta, T-112/T-114)**
Control de tempo del remix. Tercer hijo de `Remixer-controls`, entre `Remixer-transport` y `Remixer-global`. Grid en Necto Mono, estilo **Label** (`--font-size-label`, `--line-height-label`, `--letter-spacing-label`, MAYÚS). Orden visual = orden del DOM en todos los anchos. Rango 100–150 BPM (`bpmMin`/`bpmMax` de `songs.js`), valor inicial el tempo original (126 en Free Your Mind).
| Parte | Elemento | Estilo / tokens |
|---|---|---|
| `TempoControl-label` | `<label for>` "Tempo" | `--color-text-secondary` |
| `TempoControl-input` | `<input type="range">` (`data-js="tempo-input"`, `aria-valuetext` "126 BPM") | `appearance: none`, alto `--size-track-button`. Pista 4px (`--space-4`), `--radius-full`, `--color-pad-off-border`. Pulgar 16px (`--space-16`), `--radius-full`, bg `--color-accent`, borde `--border-width-thick` `--color-surface`; hover bg `--color-accent-secondary`; `:focus-visible` = outline global + anillo `--border-width-thick` `--color-text` en el pulgar. Reglas separadas por motor (`::-webkit-slider-*`, `::-moz-range-*`). Medidas en variables locales `--TempoControl-track` / `--TempoControl-thumb`. |
| `TempoControl-readout` | `<span>` "126 BPM" | `--color-text-secondary`, `font-variant-numeric: tabular-nums`, sin salto de línea |
| `TempoControl-value` | `<output>` (`data-js="tempo-value"`, `aria-live="off"`) dentro de `-readout` | `--color-accent-text` |
| `TempoControl-reset` | `<button>` "Restablecer" (`data-js="tempo-reset"`) | chip fantasma como `TrackControls-effect`: alto mín. `--size-track-button`, `padding: --space-8 --space-12`, borde `--border-width-thin` `--color-border-subtle`, `--radius-sm`, texto `--color-text-secondary`; hover borde `--color-border-strong`, texto `--color-text` |

Sin modificadores ni estados `is-*` (el valor lo refleja el propio range). Transiciones `--duration-fast` `--ease-standard` (0ms con `prefers-reduced-motion`).
Responsive: <480 etiqueta · range · lectura en una línea y Restablecer debajo a la izquierda; 480–767 los 4 en una línea propia (100% de `Remixer-controls`); ≥768 en la misma línea que transporte y globales (`flex: 1 1 0`, `margin-inline: --space-12`; ≥1024 `--space-32`).

#### Contraste de los elementos de la Fase 6 (Tempo, Solo, tiempo fuerte)
Calculado con los tokens en los 9 temas (css-builder T-114, confirmado en `docs/reviews/review-2026-12-22-c.md` §5). Se da el mínimo entre temas.
| Elemento | Par | Mínimo | Criterio |
|---|---|---|---|
| `TempoControl-label`, `-readout` "BPM", `-reset`, `TrackControls-solo` inactivo | `--color-text-secondary` / `--color-surface` | 7.40:1 | 1.4.3 ✔ |
| `TempoControl-value` | `--color-accent-text` / `--color-surface` | 5.26:1 (Eclipse) | 1.4.3 ✔ |
| Pulgar del range | `--color-accent` / `--color-surface` | 4.39:1 (Eclipse) | 1.4.11 ✔ |
| Pulgar en hover | `--color-accent-secondary` / `--color-surface` | 4.39:1 (Free Your Mind) | 1.4.11 ✔ |
| Pista del range | `--color-pad-off-border` / `--color-surface` | 3.31:1 | 1.4.11 ✔ |
| `TrackControls-solo.is-active` | `--color-on-accent` / `--color-accent` | 4.83:1 (Eclipse) | 1.4.3 ✔ |
| Nombre en fila `is-solo` | `--color-accent-text` / `--color-surface-raised` | 4.81:1 (Eclipse) | 1.4.3 ✔ |
| Nombre en fila `is-soloMuted` | `--color-text-tertiary` / `--color-surface` | 5.22:1 | 1.4.3 ✔ |
| Punto `SequencerPad--beat` | `--color-text-secondary` / `--color-pad-off` | 5.97:1 (3.75:1 en hover) | 1.4.11 ✔ |

No se han necesitado tokens nuevos: todo usa tokens existentes (las medidas del range son `--space-4`/`--space-16` y los breakpoints van literales en `@media`, como indica §4).

#### `ColorPalette` (solo documentación)
La tarjeta "Paleta · <canción>" del Figma (panel `--color-surface`, borde subtle, radio 20, padding 20, gap 16) sirve de referencia de **panel**: ver `Panel` más abajo.

### 6.2 Componentes de página (confirmados con `docs/design-specs.md` §2)

| Componente | Partes (`-descendant`) | Modificadores / estados | Tokens clave |
|---|---|---|---|
| `LoadingScreen` | `-background`, `-stripe`, `-logo` (usa `Logo--hero`), `-action` (usa `Button--primary`) | `is-hidden`; lleva `data-theme="transitions"` | `--color-loader-bg`, `--z-overlay`, `--font-size-logo-hero` |
| `SiteHeader` | `-logo` (usa `Logo`), `-back` (usa `BackLink`) | — | `--font-size-logo` |
| `BackLink` *(nuevo, de design-specs)* | — | `:hover`/`:focus-visible` → `--color-text` | Label, `--color-text-secondary` |
| `SongGrid` | `-item` | — | `--space-64` / `--space-48` |
| `SongCard` | `-link`, `-cover`, `-footer`, `-title`, `-meta`, `-cta`, `-ctaLabel` | `is-active` (hover/tilt); `data-theme` por tarjeta | meta y cta `--color-text-tertiary`; cta en hover `--color-accent-text` |
| `SongDetail` | `-cover`, `-meta`, `-title`, `-actions`, `-platforms` | `data-theme` en `<body>` | meta `--color-accent-text` |
| `RemixPage` | `-header`, `-cover`, `-artist`, `-title`, `-meta`, `-back` | — | meta `--color-accent-text` |
| `Remixer` (+ `Panel`) | `-controls` (contiene `-transport`, `TempoControl` y `-global`), `-transport`, `-global`, `-tracks`, `-hint` | `is-playing`, `is-loading` | hint `--color-text-tertiary` |
| `Sequencer` | `-steps`, `-row`, `-pads`, `-divider` (usa `SequencerPad`, `SequencerPad--beat`, `StepIndicator`, `TrackControls`) | `is-playing`; en `-row`: `is-muted`, `is-solo`, `is-soloMuted` (ver `TrackControls`) | — |
| `Panel` | `-header`, `-body` | `Panel--raised` (bg `--color-surface-raised`) · base: bg `--color-surface`, borde 1px `--color-border-subtle`, radio `--radius-lg`, padding 20–32px | — |

Descartados (no existen en el diseño): `SiteFooter`, `SectionTitle`.

### 6.3 Utilidades sugeridas
`u-visuallyHidden`, `u-textMono`, `u-textUpper`, `u-container` (max-width `--layout-max-width` + `--layout-margin`).

---

## 7. Notas de implementación

- Tema por canción: `<body data-theme="free-your-mind">`. Todo componente que use `--color-accent*` se tiñe automáticamente; no crear modificadores por canción en los componentes.
- Contraste: resuelto en §1.4. Reglas para css-builder: texto sobre `--color-accent` → `--color-on-accent`; texto sobre `--color-accent-secondary` → `--color-on-accent-secondary`; acento como **texto** sobre fondos oscuros → `--color-accent-text` (nunca `--color-accent`); texto informativo atenuado → `--color-text-tertiary`; `--color-text-disabled` solo para elementos desactivados.
- Foco: Figma no define `:focus-visible`. **PROPUESTO**: `outline: 2px solid var(--color-accent); outline-offset: 2px`.
