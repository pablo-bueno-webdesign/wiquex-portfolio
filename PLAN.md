# PLAN — Portfolio de músico/productor de música electrónica (PEC06-IA)

## Objetivo
Construir una web portfolio estática (HTML + CSS + JS vanilla, sin frameworks ni bundler) a partir del diseño de Figma, aplicando un design system extraído del mismo archivo.

- Design system (Figma): https://www.figma.com/design/rVKgWGUbZWkOwr3ZUzXlUq/CEI---PEC-03?node-id=89-634
- Diseño de pantallas (Figma): https://www.figma.com/design/rVKgWGUbZWkOwr3ZUzXlUq/CEI---PEC-03?node-id=108-921
- Referencia local: PDFs exportados (pantalla de carga, All Songs, Song Clicked, Remix Page × 3).
- Assets locales: fuentes Space Grotesk y Necto Mono; samples de audio de "Free Your Mind".

## Agentes (`.claude/agents/`)
| Agente | Responsabilidad | Archivos que puede editar |
|---|---|---|
| `design-system` | Tokens y documentación del design system desde Figma | `docs/design-system.md`, `src/assets/css/base/tokens.css` |
| `design-creator` | Especificación de pantallas desde Figma + enlaces de canciones | `docs/design-specs.md`, `src/data/songs.js`, `src/assets/img/` |
| `html-builder` | HTML semántico con nomenclatura SUIT CSS | `src/*.html` |
| `css-builder` | Estilos SUIT CSS con tokens, mobile-first | `src/assets/css/**` (excepto `tokens.css`) |
| `js-builder` | JS estricto, IIFE, arrow functions, IntersectionObserver | `src/assets/js/**` |
| `audio-fixer` | Limpieza y recorte de samples (one-shots / loops), análisis de ataques y patrón por defecto | `src/assets/audio/**`, `source-audio/*/processed/`, `tools/audio/`, `docs/audio/`, sección `remix` de `src/data/songs.js` |
| `audio-builder` | Remix Page con Web Audio API (pistas sincronizadas, mute, volumen) | `src/assets/js/audio/**` |
| `code-checker` | Estructura de carpetas, renombrado y revisión de calidad; asigna correcciones | estructura, nombres de archivo, `docs/reviews/` |

### Alcance de la Remix Page
- **Free Your Mind**: se implementa (samples disponibles).
- **Transitions** y **Keep Going**: **en espera** hasta que haya samples. El código debe estar preparado para añadirlas solo con datos.

Regla común: cada agente lee `PLAN.md`, `TASK.md` y `MEMORY.md` al empezar, y al terminar marca sus tareas en `TASK.md` y registra lo hecho en `MEMORY.md`. Ningún agente edita archivos fuera de su ámbito: lo pide como tarea en `TASK.md`.

## Convenciones
- **Nombres de archivo**: minúsculas, kebab-case, sin tildes, ñ, espacios ni símbolos.
- **CSS**: SUIT CSS → `ComponentName`, `ComponentName--modifier`, `ComponentName-descendant`, `is-state`, `u-utility`. Las clases van en SUIT, pero los archivos siguen la regla de nombres: un archivo por componente en kebab-case (`.SongCard` → `components/song-card.css`).
- **JS**: ganchos con `data-js="..."`; estados visuales con clases `is-*`; `'use strict'` dentro de IIFE; funciones flecha; `const`/`let`.
- **Imágenes**: `data-src` + `data-js="lazy-image"`, cargadas con IntersectionObserver.

## Estructura objetivo
```
PEC06-IA/
  .claude/agents/
  PLAN.md  TASK.md  MEMORY.md
  docs/
    design-system.md
    design-specs.md
    img/
    reviews/
    audio/                   ← informes de análisis de samples (<slug>-analysis.md)
  tools/audio/               ← scripts de procesado de samples (audio-fixer)
  .github/workflows/         ← publicación en GitHub Pages
  reference/                 ← PDFs del diseño exportado (diseno-*.pdf)
  source-fonts/              ← fuentes originales (glyphs, ufo, licencias)
  source-audio/              ← samples .wav originales (+ processed/ intermedios)
  source-images/             ← portadas originales de 1600 px
  src/
    index.html  song.html  remix.html
    data/songs.js
    assets/
      css/ (main.css, noscript.css, base/, components/<component-name>.css, utils/)
      js/  (main.js, intro-gate.js, audio/remix-player.js)
      img/ (covers/<slug>-640|1280.jpg, favicon.svg, placeholder.svg)
      fonts/ (solo .woff2 usados: space-grotesk variable, necto-mono; cada una con su licencia; las estáticas woff2 en source-fonts/space-grotesk/static-woff2/)
      audio/<slug>/           ← one-shots .wav (16 bit) + loops .m4a (AAC), en kebab-case
```
Nota: `reference/`, `source-fonts/`, `source-audio/` y `source-images/` están en `.gitignore`. Dentro de `source-fonts/` se conservan los nombres originales (paquetes `.glyphspackage`/`.ufo` y backups `.glyphs`); es la única excepción a la convención de nombres y queda fuera de `src/`.

## Publicación
- GitHub Pages vía GitHub Actions (`.github/workflows/deploy-pages.yml`), publica `src/`. Rutas siempre relativas; el remix necesita servidor (GitHub Pages o Live Server en local).

## Fase 6 — Rediseño del remix (step sequencer)
`audio-fixer` prepara samples y datos → en paralelo `audio-builder` (motor), `html-builder` (solo + tempo) y `js-builder` (UI) con el contrato de `MEMORY.md` → `css-builder` → `code-checker`.

## Fases
1. **Fase 0 — Orden del proyecto** (`code-checker`): crear estructura, mover y renombrar archivos existentes.
2. **Fase 1 — Diseño** (`design-system` y `design-creator`, en paralelo): tokens, documentación, specs de pantallas, assets y `songs.js`.
3. **Fase 2 — Marcado** (`html-builder`): todas las páginas según `design-specs.md`.
4. **Fase 3 — Estilo e interacción** (`css-builder`, `js-builder` y `audio-builder`, en paralelo).
5. **Fase 4 — Revisión** (`code-checker`): informe y tareas de corrección asignadas.
6. **Fase 5 — Correcciones**: cada agente resuelve lo suyo; se repite la fase 4 hasta que no queden fallos de gravedad alta/media.

## Decisiones pendientes (usuario)
Ver sección "Preguntas abiertas" en `MEMORY.md`.
