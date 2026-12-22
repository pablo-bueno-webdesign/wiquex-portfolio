/**
 * main.js — Punto de entrada del portfolio de wiquex.
 *
 * Se carga con `defer` después de `data/songs.js` (y, en remix.html, después de
 * `assets/js/audio/remix-player.js`). Todo el archivo está envuelto en una IIFE
 * para no crear variables globales: los módulos internos (también IIFE) solo
 * son visibles aquí dentro. No se expone nada nuevo en `window.App`.
 *
 * Módulos:
 *   Dom          · helpers de selección por `data-js`.
 *   SongsData    · acceso a `window.App.data` y al `?id=` de la URL.
 *   LazyImages   · carga diferida de imágenes con IntersectionObserver.
 *   LoadingScreen· overlay de bienvenida de index.html.
 *   SongGrid     · render de las tarjetas de index.html.
 *   CardTilt     · inclinación 3D de las tarjetas con el ratón.
 *   SongPage     · render de song.html.
 *   RemixPage    · render de la cabecera de remix.html.
 *   RemixUI      · UI del secuenciador y enlace con `window.App.remixPlayer`.
 */
(() => {
  'use strict';

  /* ------------------------------------------------------------------ */
  /* Dom: selección exclusivamente por data-js                           */
  /* ------------------------------------------------------------------ */
  const Dom = (() => {
    'use strict';

    const selector = (hook) => `[data-js="${hook}"]`;

    const one = (hook, root = document) => root.querySelector(selector(hook));

    const all = (hook, root = document) => Array.from(root.querySelectorAll(selector(hook)));

    const setText = (element, text) => {
      if (element) {
        element.textContent = text;
      }
    };

    /** Clona el primer elemento de un <template data-js="..."> */
    const cloneTemplate = (template) => {
      const source = template && template.content && template.content.firstElementChild;
      return source ? source.cloneNode(true) : null;
    };

    const prefersReducedMotion = () =>
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    return { selector, one, all, setText, cloneTemplate, prefersReducedMotion };
  })();

  /* ------------------------------------------------------------------ */
  /* SongsData: datos de window.App.data (sin fetch, funciona en file://) */
  /* ------------------------------------------------------------------ */
  const SongsData = (() => {
    'use strict';

    const getData = () => {
      const app = window.App;
      return app && app.data && Array.isArray(app.data.songs) ? app.data : null;
    };

    const getAll = () => {
      const data = getData();
      return data ? data.songs.slice() : [];
    };

    const getById = (id) => getAll().find((song) => song.id === id) || null;

    const getArtist = () => {
      const data = getData();
      return data && typeof data.artist === 'string' ? data.artist : 'wiquex';
    };

    const getIdFromUrl = () => new URLSearchParams(window.location.search).get('id');

    /** Canción del ?id= o null (y redirige a index.html si no existe). */
    const getSongFromUrlOrRedirect = () => {
      const song = getById(getIdFromUrl());
      if (!song) {
        window.location.replace('index.html');
        return null;
      }
      return song;
    };

    /** "Single · 2025" o "Single" si el año es null. */
    const getMeta = (song) =>
      [song.type, song.year].filter((part) => part !== null && part !== undefined && part !== '').join(' · ');

    const getSongUrl = (song) => `song.html?id=${encodeURIComponent(song.id)}`;

    const getRemixUrl = (song) => `remix.html?id=${encodeURIComponent(song.id)}`;

    const hasRemix = (song) => Boolean(song && song.remix && song.remix.enabled === true);

    return {
      getAll,
      getById,
      getArtist,
      getIdFromUrl,
      getSongFromUrlOrRedirect,
      getMeta,
      getSongUrl,
      getRemixUrl,
      hasRemix,
    };
  })();

  /* ------------------------------------------------------------------ */
  /* LazyImages: IntersectionObserver + fallback                         */
  /* ------------------------------------------------------------------ */
  const LazyImages = (() => {
    'use strict';

    const ROOT_MARGIN = '200px 0px';
    const pending = new WeakSet();
    let observer = null;

    const loadImage = (img) => {
      const { src, srcset, sizes } = img.dataset;
      if (!src) {
        return;
      }

      const cleanup = () => {
        img.removeEventListener('load', handleLoad);
        img.removeEventListener('error', handleError);
      };
      const handleLoad = () => {
        cleanup();
        img.classList.remove('is-error');
        img.classList.add('is-loaded');
      };
      const handleError = () => {
        cleanup();
        img.classList.remove('is-loaded');
        img.classList.add('is-error');
      };

      img.addEventListener('load', handleLoad);
      img.addEventListener('error', handleError);

      // Orden: sizes -> srcset -> src (R-101). `sizes` viaja en data-sizes en
      // el HTML para que sea válido sin srcset; si se pusiera después de
      // srcset/src el navegador elegiría la variante asumiendo 100vw.
      if (sizes) {
        img.sizes = sizes;
      }
      if (srcset) {
        img.srcset = srcset;
      }
      img.src = src;
    };

    const handleIntersect = (entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          currentObserver.unobserve(entry.target);
          loadImage(entry.target);
        }
      });
    };

    const getObserver = () => {
      if (!observer && 'IntersectionObserver' in window) {
        observer = new IntersectionObserver(handleIntersect, { rootMargin: ROOT_MARGIN });
      }
      return observer;
    };

    /** Observa las imágenes indicadas (solo las que ya tienen data-src). */
    const observe = (images) => {
      const io = getObserver();
      images.forEach((img) => {
        if (!img || !img.dataset.src || pending.has(img)) {
          return;
        }
        pending.add(img);
        if (io) {
          io.observe(img);
        } else {
          loadImage(img); // Fallback sin IntersectionObserver: carga directa.
        }
      });
    };

    /**
     * Rellena data-src (y data-srcset si hay variantes de tamaño) sin cargar nada.
     * `sizes` viene del HTML como data-sizes (R-004/R-101); loadImage lo copia.
     */
    const setSources = (img, src, srcset) => {
      if (!img || !src) {
        return;
      }
      img.dataset.src = src;
      if (typeof srcset === 'string' && srcset !== '') {
        img.dataset.srcset = srcset;
      }
    };

    /** Prepara una imagen (data-src/data-srcset + alt) y la observa. */
    const prepare = (img, src, alt, srcset) => {
      if (!img) {
        return;
      }
      img.alt = alt;
      if (src) {
        setSources(img, src, srcset);
        observe([img]);
      }
    };

    const init = (root = document) => observe(Dom.all('lazy-image', root));

    return { init, observe, prepare, setSources };
  })();

  /* ------------------------------------------------------------------ */
  /* GlassBackground: fondo WebGL "fractal glass" de la LoadingScreen     */
  /* ------------------------------------------------------------------ */
  /*
   * Dibuja en un <canvas> el degradado (la mancha de color) DETRÁS de un
   * cristal acanalado: cada píxel mira a través de su acanaladura (lente) y
   * toma el degradado de otro punto → el degradado sale refractado y
   * repetido en cada franja, con leve aberración cromática.
   * El ratón no mueve la mancha: deforma el degradado (que está detrás del
   * cristal) con un abombamiento al pasar, un arrastre según la velocidad y
   * unas ondas que se apagan; el cristal refracta también esa deformación.
   * Colores: se leen de las custom properties de .LoadingScreen (CSS = única
   * fuente). Sin WebGL quedan las franjas CSS. Con reduced motion se pinta un
   * fotograma estático, sin ratón.
   */
  const GlassBackground = (() => {
    'use strict';

    const MAX_DPR = 1.5;
    const STATE_CLASS = 'is-webgl';
    const CANVAS_HOOK = 'loading-canvas';
    const COLOR_VARS = [
      '--color-loader-bg',
      '--LoadingScreen-blob-1',
      '--LoadingScreen-blob-2',
      '--LoadingScreen-blob-3',
      '--LoadingScreen-blob-4',
      '--LoadingScreen-blob-5',
    ];

    const VERTEX = `
      attribute vec2 aPos;
      void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
    `;

    const FRAGMENT = `
      precision highp float;
      uniform vec2 uRes;
      uniform float uTime;
      uniform float uFlutes;
      uniform vec2 uMouse;   // 0–1, y hacia abajo
      uniform vec2 uVel;     // velocidad suavizada del puntero (uv/s)
      uniform float uHover;  // 0–1
      uniform vec3 uBase;
      uniform vec4 uC1, uC2, uC3, uC4, uC5;

      vec4 ramp(float d) {
        vec4 c = mix(uC1, uC2, smoothstep(0.0, 0.28, d));
        c = mix(c, uC3, smoothstep(0.28, 0.52, d));
        c = mix(c, uC4, smoothstep(0.52, 0.72, d));
        c = mix(c, uC5, smoothstep(0.72, 0.88, d));
        return mix(c, vec4(uC5.rgb, 0.0), smoothstep(0.88, 1.0, d));
      }

      // Degradado detrás del cristal (mancha radial con deriva lenta)
      vec3 gradient(vec2 s) {
        vec2 c = vec2(0.5 + 0.05 * sin(uTime * 0.15), 0.48 + 0.03 * sin(uTime * 0.11 + 1.3));
        vec4 g = ramp(length((s - c) / vec2(0.6, 0.44)));
        return mix(uBase, g.rgb, g.a);
      }

      // Distorsión del degradado alrededor del puntero
      vec2 warp(vec2 s) {
        vec2 asp = vec2(uRes.x / uRes.y, 1.0);
        vec2 dv = (s - uMouse) * asp;
        float r2 = dot(dv, dv);
        float f = exp(-r2 / 0.09);
        float speed = min(length(uVel), 3.0);

        s = uMouse + (s - uMouse) * (1.0 - 0.65 * uHover * f);  // abombamiento
        s -= uVel * f * 0.3;                                     // arrastre

        float a = speed * 2.6 * f;                               // remolino
        vec2 rot = vec2(dv.x * cos(a) - dv.y * sin(a), dv.x * sin(a) + dv.y * cos(a));
        s += (rot - dv) / asp;

        float len = sqrt(r2) + 1e-4;                             // ondas
        s += (dv / len) / asp * sin(len * 36.0 - uTime * 5.0) * 0.03 * f * min(speed * 3.0, 1.0);
        return s;
      }

      vec3 look(vec2 s) { return gradient(warp(s)); }

      void main() {
        vec2 uv = vec2(gl_FragCoord.x / uRes.x, 1.0 - gl_FragCoord.y / uRes.y);

        // Acanaladura: posición dentro de la franja (-0.5…0.5) y lente
        float fx = uv.x * uFlutes;
        float fi = floor(fx);
        float u = fract(fx) - 0.5;
        float lens = u * 3.6 + u * u * u * 9.0;    // comprime y estira hacia los bordes
        float cx = (fi + 0.5) / uFlutes;
        float y = uv.y + 0.006 * sin(fi * 12.9898);

        vec3 col;
        col.r = look(vec2(cx + lens * 1.04 / uFlutes, y)).r;
        col.g = look(vec2(cx + lens / uFlutes, y)).g;
        col.b = look(vec2(cx + lens * 0.96 / uFlutes, y)).b;

        // Relieve: sombra a la izquierda, luz y filo a la derecha
        float t = u + 0.5;
        col *= 1.0 - 0.45 * (1.0 - smoothstep(0.0, 0.14, t));
        col += vec3(0.75, 0.95, 0.9) * 0.1 * smoothstep(0.8, 0.94, t) * (1.0 - smoothstep(0.96, 1.0, t));
        col += 0.08 * smoothstep(0.94, 0.965, t) * (1.0 - smoothstep(0.965, 0.99, t));
        col *= 1.0 - 0.25 * smoothstep(0.97, 1.0, t);

        gl_FragColor = vec4(col, 1.0);
      }
    `;

    // Normaliza cualquier color CSS a [r, g, b, a] (0–1)
    const readColor = (screen, probe, name) => {
      probe.style.color = getComputedStyle(screen).getPropertyValue(name).trim() || 'black';
      const parts = (getComputedStyle(probe).color.match(/[\d.]+/g) || []).map(Number);
      const [r = 0, g = 0, b = 0, a = 1] = parts;
      return [r / 255, g / 255, b / 255, a];
    };

    const compile = (gl, type, source) => {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
    };

    const createProgram = (gl) => {
      const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
      const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
      if (!vertex || !fragment) {
        return null;
      }
      const program = gl.createProgram();
      gl.attachShader(program, vertex);
      gl.attachShader(program, fragment);
      gl.linkProgram(program);
      return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
    };

    const init = (screen) => {
      const container = screen.querySelector('.LoadingScreen-background');
      if (!container) {
        return null;
      }

      const canvas = document.createElement('canvas');
      canvas.className = 'LoadingScreen-canvas';
      canvas.dataset.js = CANVAS_HOOK; // gancho para teardown() (R-303)
      const gl = canvas.getContext('webgl', { antialias: false, alpha: false });
      const program = gl && createProgram(gl);
      if (!program) {
        return null; // sin WebGL: se quedan las franjas CSS
      }

      container.prepend(canvas);
      screen.classList.add(STATE_CLASS);

      gl.useProgram(program);
      const buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const aPos = gl.getAttribLocation(program, 'aPos');
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

      const loc = (name) => gl.getUniformLocation(program, name);
      const u = {
        res: loc('uRes'), time: loc('uTime'), flutes: loc('uFlutes'),
        mouse: loc('uMouse'), vel: loc('uVel'), hover: loc('uHover'),
      };

      const probe = document.createElement('span');
      screen.append(probe);
      const [base, ...blobs] = COLOR_VARS.map((name) => readColor(screen, probe, name));
      probe.remove();
      gl.uniform3f(loc('uBase'), base[0], base[1], base[2]);
      blobs.forEach((color, index) => gl.uniform4fv(loc(`uC${index + 1}`), color));

      const isStatic = Dom.prefersReducedMotion();
      const pointer = { x: 0.5, y: 0.5, inside: false };
      const mouse = { x: 0.5, y: 0.5 };
      const vel = { x: 0, y: 0 };
      let hover = 0;
      let frame = 0;
      let last = 0;
      const startTime = performance.now();

      const resize = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
        canvas.width = Math.max(1, Math.round(canvas.clientWidth * dpr));
        canvas.height = Math.max(1, Math.round(canvas.clientHeight * dpr));
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.uniform2f(u.res, canvas.width, canvas.height);
        gl.uniform1f(u.flutes, canvas.clientWidth >= 768 ? 12 : 7);
      };

      const draw = (now) => {
        const dt = Math.min((now - last) / 1000 || 0.016, 0.05);
        last = now;

        if (!isStatic) {
          const prevX = mouse.x;
          const prevY = mouse.y;
          const follow = 1 - Math.pow(0.0005, dt);      // ≈ 12 % por fotograma a 60 fps
          mouse.x += (pointer.x - mouse.x) * follow;
          mouse.y += (pointer.y - mouse.y) * follow;
          const settle = 1 - Math.pow(0.02, dt);
          vel.x += ((mouse.x - prevX) / dt - vel.x) * settle;
          vel.y += ((mouse.y - prevY) / dt - vel.y) * settle;
          hover += ((pointer.inside ? 1 : 0) - hover) * settle;
        }

        gl.uniform1f(u.time, isStatic ? 0 : (now - startTime) / 1000);
        gl.uniform2f(u.mouse, mouse.x, mouse.y);
        gl.uniform2f(u.vel, vel.x, vel.y);
        gl.uniform1f(u.hover, hover);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      };

      const loop = (now) => {
        if (screen.hidden || document.hidden) {
          frame = 0; // se para; start() lo reanuda
          return;
        }
        draw(now);
        frame = window.requestAnimationFrame(loop);
      };

      const start = () => {
        if (isStatic) {
          window.requestAnimationFrame(draw);
        } else if (!frame) {
          last = performance.now();
          frame = window.requestAnimationFrame(loop);
        }
      };

      const onResize = () => {
        resize();
        if (isStatic) {
          start();
        }
      };

      resize();
      // R-303: sin ResizeObserver (Safari < 13.1) se recurre al resize de window
      if ('ResizeObserver' in window) {
        new ResizeObserver(onResize).observe(canvas);
      } else {
        window.addEventListener('resize', onResize, { passive: true });
      }

      if (!isStatic) {
        screen.addEventListener('pointermove', (event) => {
          pointer.x = event.clientX / window.innerWidth;
          pointer.y = event.clientY / window.innerHeight;
          pointer.inside = true;
        }, { passive: true });
        screen.addEventListener('pointerleave', () => {
          pointer.inside = false;
        });
        document.addEventListener('visibilitychange', () => {
          if (!document.hidden) {
            start();
          }
        });
      }

      canvas.addEventListener('webglcontextlost', () => {
        window.cancelAnimationFrame(frame);
        screen.classList.remove(STATE_CLASS); // vuelven las franjas CSS
        canvas.remove();
      });

      start();
      return { start };
    };

    // Deshace lo que init() haya llegado a montar: vuelven las franjas CSS (R-303)
    const teardown = (screen) => {
      screen.classList.remove(STATE_CLASS);
      const canvas = Dom.one(CANVAS_HOOK, screen);
      if (canvas) {
        canvas.remove();
      }
    };

    return { init, teardown };
  })();

  /* ------------------------------------------------------------------ */
  /* LoadingScreen: overlay de bienvenida (index.html)                   */
  /* ------------------------------------------------------------------ */
  const LoadingScreen = (() => {
    'use strict';

    const STORAGE_KEY = 'wiquex:intro-seen';
    const FALLBACK_DELAY = 1000; // ms, por si no llega transitionend

    const readSeen = () => {
      try {
        return window.sessionStorage.getItem(STORAGE_KEY) === '1';
      } catch (error) {
        return false; // sessionStorage bloqueado (modo privado, file:// en algunos navegadores)
      }
    };

    const writeSeen = () => {
      try {
        window.sessionStorage.setItem(STORAGE_KEY, '1');
      } catch (error) {
        /* Sin almacenamiento: se volverá a mostrar en la próxima carga. */
      }
    };

    const clearSeen = () => {
      try {
        window.sessionStorage.removeItem(STORAGE_KEY);
      } catch (error) {
        /* Sin almacenamiento: nada que borrar. */
      }
    };

    const setBackgroundInert = (isInert) => {
      ['site-header', 'page-main'].forEach((hook) => {
        const element = Dom.one(hook);
        if (element) {
          element.toggleAttribute('inert', isInert);
        }
      });
    };

    const focusFirstCard = () => {
      const firstLink = Dom.one('song-card-link');
      if (firstLink) {
        firstLink.focus();
      }
    };

    const hide = (screen) => {
      let isDone = false;
      let timer = 0;
      const onTransitionEnd = (event) => {
        if (event.target === screen) {
          finish();
        }
      };
      const finish = () => {
        if (isDone) {
          return;
        }
        isDone = true;
        window.clearTimeout(timer);
        screen.removeEventListener('transitionend', onTransitionEnd);
        screen.hidden = true;
        focusFirstCard();
      };

      writeSeen();
      setBackgroundInert(false);
      screen.classList.add('is-hidden');

      if (Dom.prefersReducedMotion()) {
        finish();
        return;
      }
      screen.addEventListener('transitionend', onTransitionEnd);
      timer = window.setTimeout(finish, FALLBACK_DELAY);
    };

    const waitForEnter = (screen) => {
      setBackgroundInert(true);
      const enterButton = Dom.one('loading-enter', screen);
      if (enterButton) {
        enterButton.addEventListener('click', () => hide(screen), { once: true });
      }
      return enterButton;
    };

    /* Fondo WebGL perezoso (R-304): se crea solo cuando la intro va a verse,
       una única vez. Si falla, se quitan sus restos y quedan las franjas CSS
       sin bloquear "Entrar" ni el logo (R-303). */
    let glass = null;
    let isGlassInitDone = false;

    const ensureGlass = (screen) => {
      if (isGlassInitDone) {
        return glass;
      }
      isGlassInitDone = true;
      try {
        glass = GlassBackground.init(screen);
      } catch (error) {
        glass = null;
        GlassBackground.teardown(screen);
      }
      return glass;
    };

    /* Logo de la cabecera de index.html: vuelve a la pantalla de entrada */
    const show = (screen) => {
      clearSeen();
      document.documentElement.classList.remove('is-introSeen');
      screen.hidden = false;
      void screen.offsetWidth; // fuerza el estilo inicial para que se anime la entrada
      screen.classList.remove('is-hidden');
      const wasReady = isGlassInitDone;
      const background = ensureGlass(screen);
      if (background && wasReady) {
        background.start(); // init() ya lo arranca la primera vez
      }
      const enterButton = waitForEnter(screen);
      if (enterButton) {
        enterButton.focus({ preventScroll: true });
      }
    };

    const init = () => {
      const screen = Dom.one('loading-screen');
      if (!screen) {
        return;
      }

      const homeLogo = Dom.one('home-logo');
      if (homeLogo) {
        homeLogo.addEventListener('click', (event) => {
          // Ctrl/Cmd/Mayús + clic: comportamiento normal del enlace
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
            return;
          }
          event.preventDefault();
          show(screen);
        });
      }

      if (readSeen()) {
        // intro-gate.js (en el <head>, sin defer) ya lo ha ocultado antes del primer
        // pintado con `is-introSeen` en <html> (R-005); aquí se deja en estado final.
        screen.classList.add('is-hidden');
        screen.hidden = true;
        return;
      }

      ensureGlass(screen);
      waitForEnter(screen);
    };

    return { init };
  })();

  /* ------------------------------------------------------------------ */
  /* SongGrid: tarjetas de index.html desde los datos                    */
  /* ------------------------------------------------------------------ */
  const SongGrid = (() => {
    'use strict';

    const buildCard = (template, song) => {
      const item = Dom.cloneTemplate(template);
      if (!item) {
        return null;
      }
      const card = Dom.one('song-card', item);
      const link = Dom.one('song-card-link', item);
      const img = Dom.one('lazy-image', item);

      if (card) {
        card.dataset.theme = song.theme || song.id;
      }
      if (link) {
        link.href = SongsData.getSongUrl(song);
        link.textContent = song.title;
      }
      Dom.setText(Dom.one('song-card-meta', item), SongsData.getMeta(song));
      if (img) {
        img.alt = `Portada de ${song.title}`;
        LazyImages.setSources(img, song.cover, song.coverSrcset); // se observa en SongGrid.init
      }
      return item;
    };

    const init = () => {
      const list = Dom.one('song-grid');
      const template = Dom.one('song-card-template');
      if (!list || !template) {
        return;
      }

      const fragment = document.createDocumentFragment();
      SongsData.getAll().forEach((song) => {
        const item = buildCard(template, song);
        if (item) {
          fragment.appendChild(item);
        }
      });
      list.appendChild(fragment);
      LazyImages.init(list);
    };

    return { init };
  })();

  /* ------------------------------------------------------------------ */
  /* CardTilt: inclinación 3D (±8°) con el ratón                         */
  /* Excepción documentada a "sin estilos inline": solo se escriben las  */
  /* custom properties --tilt-x / --tilt-y que consume el CSS (T-038).   */
  /* ------------------------------------------------------------------ */
  const CardTilt = (() => {
    'use strict';

    const MAX_DEG = 8;
    let frameId = 0;
    let pending = null;
    let isEnabled = true;

    const reset = (card) => {
      card.style.removeProperty('--tilt-x');
      card.style.removeProperty('--tilt-y');
      card.classList.remove('is-tilting');
    };

    const paint = () => {
      frameId = 0;
      if (!pending) {
        return;
      }
      const { card, clientX, clientY } = pending;
      pending = null;

      const rect = card.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) {
        return;
      }
      const x = (clientX - rect.left) / rect.width - 0.5; // -0.5 … 0.5
      const y = (clientY - rect.top) / rect.height - 0.5;
      const rotateY = (x * 2 * MAX_DEG).toFixed(2);
      const rotateX = (-y * 2 * MAX_DEG).toFixed(2);

      card.style.setProperty('--tilt-x', `${rotateX}deg`);
      card.style.setProperty('--tilt-y', `${rotateY}deg`);
      card.classList.add('is-tilting');
    };

    const onPointerMove = (event) => {
      if (!isEnabled || event.pointerType !== 'mouse') {
        return;
      }
      const card = event.target.closest(Dom.selector('song-card'));
      if (!card) {
        return;
      }
      pending = { card, clientX: event.clientX, clientY: event.clientY };
      if (!frameId) {
        frameId = window.requestAnimationFrame(paint);
      }
    };

    // pointerleave no burbujea: se usa pointerout + relatedTarget para delegar.
    const onPointerOut = (event) => {
      const card = event.target.closest(Dom.selector('song-card'));
      if (!card || card.contains(event.relatedTarget)) {
        return;
      }
      if (pending && pending.card === card) {
        pending = null;
      }
      reset(card);
    };

    const resetAll = () => {
      pending = null;
      Dom.all('song-card').forEach(reset);
    };

    const init = () => {
      const list = Dom.one('song-grid');
      if (!list || typeof window.matchMedia !== 'function') {
        return;
      }

      const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
      isEnabled = !motionQuery.matches;
      const onMotionChange = (event) => {
        isEnabled = !event.matches;
        if (!isEnabled) {
          resetAll();
        }
      };
      if (typeof motionQuery.addEventListener === 'function') {
        motionQuery.addEventListener('change', onMotionChange);
      }

      list.addEventListener('pointermove', onPointerMove);
      list.addEventListener('pointerout', onPointerOut);
    };

    return { init };
  })();

  /* ------------------------------------------------------------------ */
  /* Utilidades compartidas por song.html y remix.html                   */
  /* ------------------------------------------------------------------ */
  const SongHeader = (() => {
    'use strict';

    /* Canonical por canción (R-302): song.html y remix.html no la traen estática */
    const setCanonical = (relativeUrl) => {
      const head = document.head;
      if (!head || typeof relativeUrl !== 'string') {
        return;
      }
      let link = head.querySelector('link[rel="canonical"]');
      if (!link) {
        link = document.createElement('link');
        link.setAttribute('rel', 'canonical');
        head.appendChild(link);
      }
      link.setAttribute('href', new URL(relativeUrl, window.location.href).href);
    };

    const apply = (song) => {
      document.body.dataset.theme = song.theme || song.id;
      Dom.setText(Dom.one('song-title'), song.title);

      const cover = Dom.one('song-cover');
      const img = cover ? Dom.one('lazy-image', cover) : Dom.one('lazy-image');
      LazyImages.prepare(img, song.cover, `Portada de ${song.title}`, song.coverSrcset);
    };

    return { apply, setCanonical };
  })();

  /* ------------------------------------------------------------------ */
  /* SongPage: song.html                                                 */
  /* ------------------------------------------------------------------ */
  const SongPage = (() => {
    'use strict';

    const renderPlatforms = (song) => {
      const section = Dom.one('platforms');
      if (!section) {
        return;
      }
      const links = song.links || {};
      let visibleCount = 0;

      Dom.all('platform-item', section).forEach((item) => {
        const url = links[item.dataset.platform];
        const link = Dom.one('platform-link', item);
        if (typeof url === 'string' && url !== '' && link) {
          link.href = url;
          item.hidden = false;
          visibleCount += 1;
        } else {
          item.hidden = true;
        }
      });

      section.hidden = visibleCount === 0;
    };

    const renderRemixLink = (song) => {
      const remixLink = Dom.one('remix-link');
      if (!remixLink) {
        return;
      }
      if (SongsData.hasRemix(song)) {
        remixLink.href = SongsData.getRemixUrl(song);
        remixLink.hidden = false;
      } else {
        remixLink.hidden = true;
      }
    };

    const init = () => {
      const song = SongsData.getSongFromUrlOrRedirect();
      if (!song) {
        return;
      }
      document.title = `${song.title} · ${SongsData.getArtist()}`;
      SongHeader.setCanonical(SongsData.getSongUrl(song));
      SongHeader.apply(song);
      Dom.setText(Dom.one('song-meta'), SongsData.getMeta(song));
      renderRemixLink(song);
      renderPlatforms(song);
    };

    return { init };
  })();

  /* ------------------------------------------------------------------ */
  /* RemixUI: secuenciador ↔ window.App.remixPlayer (audio-builder)      */
  /* ------------------------------------------------------------------ */
  const RemixUI = (() => {
    'use strict';

    const EVENTS = {
      ready: 'remix:ready',
      error: 'remix:error',
      step: 'remix:step',
      state: 'remix:state',
    };

    const EFFECT_LABELS = { reverb: 'Reverb', delay: 'Delay' };

    const TEXTS = {
      loading: 'Cargando sonidos…',
      noPlayer: 'El reproductor de audio no está disponible: puedes editar el patrón, pero no escucharlo.',
      playFailed: 'No se ha podido iniciar el audio. Inténtalo de nuevo.',
      errors: {
        unsupported: 'Tu navegador no puede reproducir el remix (no admite Web Audio API).',
        'file-protocol':
          'Los sonidos no se pueden cargar abriendo el archivo directamente. Abre la web con un servidor local (por ejemplo, Live Server).',
        network: 'No se han podido descargar los sonidos. Revisa la conexión y recarga la página.',
        decode: 'Tu navegador no ha podido decodificar los sonidos del remix.',
      },
      genericError: 'No se ha podido cargar el remix.',
    };

    /* Aleatorio local: mismo criterio que shuffle() de remix-player (T-111). */
    const SHUFFLE_PROBABILITY = 0.3;
    const SHUFFLE_KICK_EXTRA_PROBABILITY = 0.12;
    const KICK_BEATS = [0, 4, 8, 12];

    /* Tempo: valores del contrato de Fase 6 si la canción no trae bpm/bpmMin/bpmMax. */
    const TEMPO_DEFAULTS = { bpm: 120, min: 100, max: 150 };

    /* Estado de la UI (espejo del reproductor; fuente propia si no hay reproductor). */
    const model = {
      tracks: new Map(), // id → { id, label, group, type, pattern: number[], muted, effects: { reverb, delay } }
      soloTrackId: null, // id de la pista en solo (exclusivo) o null
      bpm: TEMPO_DEFAULTS.bpm, // tempo aplicado
      defaultBpm: TEMPO_DEFAULTS.bpm, // tempo original (remix.bpm), destino de "Restablecer"
      bpmMin: TEMPO_DEFAULTS.min,
      bpmMax: TEMPO_DEFAULTS.max,
      isPlaying: false,
      isLoaded: false,
      // false hasta que, en remix:ready, se envían al reproductor los cambios hechos durante
      // la carga (R-015). Mientras sea false, el modelo local manda sobre las pistas.
      isSynced: false,
      hasError: false,
      filterOn: false,
    };

    const view = {
      rows: new Map(), // id → { row, controls, mute, solo, effects: { reverb, delay }, pads: [] }
      columns: [], // paso → [StepIndicator, pads de ese paso]
      play: null,
      stop: null,
      filter: null,
      shuffle: null,
      tempoInput: null,
      tempoValue: null,
      tempoReset: null,
      headerBpm: null,
      hint: null,
      defaultHint: '',
      currentStep: -1,
    };

    let pendingStep = null;
    let stepFrame = 0;

    const getPlayer = () => {
      const app = window.App;
      return app && app.remixPlayer && typeof app.remixPlayer === 'object' ? app.remixPlayer : null;
    };

    /** Llama a un método del reproductor si existe; nunca lanza. */
    const callPlayer = (method, ...args) => {
      const player = getPlayer();
      if (!player || typeof player[method] !== 'function') {
        return undefined;
      }
      try {
        return player[method](...args);
      } catch (error) {
        return undefined;
      }
    };

    const toPattern = (pattern, length) =>
      Array.from({ length }, (_, index) => (Array.isArray(pattern) && pattern[index] ? 1 : 0));

    /** Patrón inicial: el de songs.js; un loop sin patrón empieza con todos los pasos abiertos. */
    const initialPattern = (data, length) =>
      data.type === 'loop' && !Array.isArray(data.pattern)
        ? Array.from({ length }, () => 1)
        : toPattern(data.pattern, length);

    /* ---------- Tempo ---------- */
    const isFiniteNumber = (value) => typeof value === 'number' && Number.isFinite(value);

    const clampBpm = (value) => Math.min(model.bpmMax, Math.max(model.bpmMin, value));

    /** "126" o "126.5" (sin ceros de más). */
    const formatBpm = (bpm) => String(Math.round(bpm * 10) / 10);

    const setPressed = (button, isOn) => {
      if (!button) {
        return;
      }
      button.setAttribute('aria-pressed', String(isOn));
      button.classList.toggle('is-active', isOn);
    };

    /* ---------- Hint ---------- */
    const setHint = (text, isError = false) => {
      if (!view.hint) {
        return;
      }
      view.hint.textContent = text;
      view.hint.classList.toggle('is-error', isError);
    };

    /* ---------- Render ---------- */
    const renderTrack = (track) => {
      const parts = view.rows.get(track.id);
      if (!parts) {
        return;
      }
      const isSolo = model.soloTrackId === track.id;
      // La pista en solo suena aunque tenga mute (el reproductor conserva su `muted`):
      // no se atenúa, pero el botón de mute sigue pulsado.
      const looksMuted = track.muted && !isSolo;
      parts.row.classList.toggle('is-muted', looksMuted);
      parts.row.classList.toggle('is-solo', isSolo);
      parts.row.classList.toggle('is-soloMuted', model.soloTrackId !== null && !isSolo);
      setPressed(parts.solo, isSolo);
      if (parts.controls) {
        parts.controls.classList.toggle('is-muted', looksMuted);
      }
      setPressed(parts.mute, track.muted);
      Object.keys(parts.effects).forEach((effect) => {
        setPressed(parts.effects[effect], Boolean(track.effects[effect]));
      });
      parts.pads.forEach((pad, step) => {
        const isOn = track.pattern[step] === 1;
        pad.setAttribute('aria-pressed', String(isOn));
        pad.classList.toggle('is-active', isOn);
        pad.classList.toggle('is-muted', looksMuted);
      });
    };

    const renderTransport = () => {
      if (view.play) {
        view.play.disabled = !model.isLoaded || model.hasError || !getPlayer();
        setPressed(view.play, model.isPlaying);
      }
      setPressed(view.filter, model.filterOn);
    };

    const renderTempo = () => {
      const text = formatBpm(model.bpm);
      const input = view.tempoInput;
      if (input) {
        // Solo se reescribe si cambia: no interfiere con el arrastre del propio control.
        if (Number(input.value) !== model.bpm) {
          input.value = String(model.bpm);
        }
        input.setAttribute('aria-valuetext', `${text} BPM`);
      }
      if (view.tempoValue) {
        view.tempoValue.textContent = text;
      }
      Dom.setText(view.headerBpm, text);
    };

    const renderAll = () => {
      model.tracks.forEach(renderTrack);
      renderTransport();
      renderTempo();
    };

    /* ---------- Paso actual (is-current) ---------- */
    const paintStep = (step) => {
      if (step === view.currentStep) {
        return;
      }
      const previous = view.columns[view.currentStep];
      if (previous) {
        previous.forEach((element) => element.classList.remove('is-current'));
      }
      const next = view.columns[step];
      if (next) {
        next.forEach((element) => element.classList.add('is-current'));
      }
      view.currentStep = next ? step : -1;
    };

    const clearStep = () => {
      pendingStep = null;
      if (stepFrame) {
        window.cancelAnimationFrame(stepFrame);
        stepFrame = 0;
      }
      paintStep(-1);
    };

    const flushStep = () => {
      stepFrame = 0;
      if (pendingStep !== null && model.isPlaying) {
        paintStep(pendingStep);
      }
      pendingStep = null;
    };

    /** Rango del tempo (de songs.js o de getState()); el tempo original queda siempre dentro. */
    const updateTempoRange = (min, max) => {
      if (!isFiniteNumber(min) || !isFiniteNumber(max) || min <= 0 || max <= min) {
        return;
      }
      model.bpmMin = Math.min(min, model.defaultBpm);
      model.bpmMax = Math.max(max, model.defaultBpm);
      if (view.tempoInput) {
        // min/max antes que value: si no, el navegador recortaría el valor al rango anterior.
        view.tempoInput.min = String(model.bpmMin);
        view.tempoInput.max = String(model.bpmMax);
      }
    };

    /* ---------- Sincronización con el reproductor ---------- */
    const syncFromState = (state) => {
      if (!state || typeof state !== 'object') {
        return;
      }
      model.isPlaying = Boolean(state.isPlaying);
      model.isLoaded = Boolean(state.isLoaded) || model.isLoaded;
      if (typeof state.filter === 'boolean') {
        model.filterOn = state.filter;
      }

      // Antes de sincronizar (R-015) no se copian pistas, solo ni tempo: el modelo local
      // conserva lo que el usuario ha tocado durante la carga.
      if (model.isSynced) {
        updateTempoRange(state.bpmMin, state.bpmMax);
        if (isFiniteNumber(state.bpm)) {
          model.bpm = clampBpm(state.bpm);
        }
        const remoteSolo = getRemoteSolo(state);
        if (remoteSolo !== undefined) {
          model.soloTrackId = remoteSolo;
        }
      }
      if (model.isSynced && Array.isArray(state.tracks)) {
        state.tracks.forEach((remote) => {
          const track = remote && model.tracks.get(remote.id);
          if (!track) {
            return;
          }
          if (Array.isArray(remote.pattern)) {
            track.pattern = toPattern(remote.pattern, track.pattern.length);
          }
          if (typeof remote.muted === 'boolean') {
            track.muted = remote.muted;
          }
          if (remote.effects && typeof remote.effects === 'object') {
            Object.keys(track.effects).forEach((effect) => {
              track.effects[effect] = Boolean(remote.effects[effect]);
            });
          }
        });
      }

      if (!model.isPlaying) {
        clearStep();
      }
      renderAll();
    };

    /**
     * Pista en solo según el reproductor: `soloTrackId` (string | null) o, si no viene,
     * la primera pista con `solo: true`. undefined = el estado no informa del solo.
     */
    const getRemoteSolo = (state) => {
      if (typeof state.soloTrackId === 'string' && model.tracks.has(state.soloTrackId)) {
        return state.soloTrackId;
      }
      if (state.soloTrackId === null) {
        return null;
      }
      if (Array.isArray(state.tracks) && state.tracks.some((remote) => remote && typeof remote.solo === 'boolean')) {
        const soloed = state.tracks.find((remote) => remote && remote.solo === true && model.tracks.has(remote.id));
        return soloed ? soloed.id : null;
      }
      return undefined;
    };

    const applyPatterns = (patterns) => {
      if (!patterns || typeof patterns !== 'object') {
        return;
      }
      model.tracks.forEach((track) => {
        if (Array.isArray(patterns[track.id])) {
          track.pattern = toPattern(patterns[track.id], track.pattern.length);
        }
      });
    };

    /**
     * Patrón aleatorio local (sin reproductor o mientras cargan los samples), igual que
     * shuffle() de remix-player: solo se barajan los one-shots; los loops (puerta) quedan
     * como están; el bombo conserva 0-4-8-12 y suma algún golpe extra.
     */
    const localShuffle = () => {
      const patterns = {};
      model.tracks.forEach((track) => {
        if (track.type === 'loop') {
          patterns[track.id] = track.pattern.slice();
          return;
        }
        const isKick = track.group === 'kick';
        patterns[track.id] = track.pattern.map((_, step) => {
          if (isKick) {
            return KICK_BEATS.includes(step) || Math.random() < SHUFFLE_KICK_EXTRA_PROBABILITY ? 1 : 0;
          }
          return Math.random() < SHUFFLE_PROBABILITY ? 1 : 0;
        });
      });
      return patterns;
    };

    /**
     * R-015: envía al reproductor lo que difiere entre el modelo local (cambios del usuario
     * durante la carga) y el estado recién cargado. Se trabaja sobre una copia porque cada
     * set* emite remix:state de forma síncrona.
     */
    const pushLocalChanges = (state) => {
      if (!state || !Array.isArray(state.tracks)) {
        return;
      }
      const remoteById = new Map();
      state.tracks.forEach((remote) => {
        if (remote && typeof remote.id === 'string') {
          remoteById.set(remote.id, remote);
        }
      });
      const desired = Array.from(model.tracks.values()).map((track) => ({
        id: track.id,
        pattern: track.pattern.slice(),
        muted: track.muted,
        effects: { ...track.effects },
      }));
      const desiredFilter = model.filterOn;
      const desiredSolo = model.soloTrackId;
      const desiredBpm = model.bpm;

      desired.forEach((track) => {
        const remote = remoteById.get(track.id);
        if (!remote) {
          return;
        }
        const remotePattern = toPattern(remote.pattern, track.pattern.length);
        track.pattern.forEach((value, step) => {
          if (value !== remotePattern[step]) {
            callPlayer('setPad', track.id, step, value === 1);
          }
        });
        if (Boolean(remote.muted) !== track.muted) {
          callPlayer('setMuted', track.id, track.muted);
        }
        const remoteEffects = remote.effects && typeof remote.effects === 'object' ? remote.effects : {};
        Object.keys(track.effects).forEach((effect) => {
          if (Boolean(remoteEffects[effect]) !== track.effects[effect]) {
            callPlayer('setEffect', track.id, effect, track.effects[effect]);
          }
        });
      });

      if (typeof state.filter === 'boolean' && state.filter !== desiredFilter) {
        callPlayer('setFilter', desiredFilter);
      }

      const remoteSolo = getRemoteSolo(state);
      if (remoteSolo !== undefined && remoteSolo !== desiredSolo) {
        // El solo es exclusivo: activar uno sustituye al anterior; si no se quiere ninguno, se quita.
        if (desiredSolo !== null) {
          callPlayer('setSolo', desiredSolo, true);
        } else {
          callPlayer('setSolo', remoteSolo, false);
        }
      }

      if (isFiniteNumber(state.bpm) && state.bpm !== desiredBpm) {
        callPlayer('setTempo', desiredBpm);
      }
    };

    /* ---------- Eventos del reproductor ---------- */
    const onReady = () => {
      if (!model.isSynced) {
        pushLocalChanges(callPlayer('getState'));
        model.isSynced = true;
      }
      model.isLoaded = true;
      model.hasError = false;
      syncFromState(callPlayer('getState'));
      renderTransport();
      setHint(view.defaultHint);
    };

    const showError = (detail) => {
      const info = detail || {};
      model.hasError = true;
      model.isPlaying = false;
      clearStep();
      renderTransport();
      const message =
        (typeof info.message === 'string' && info.message !== '' && info.message) ||
        TEXTS.errors[info.reason] ||
        TEXTS.genericError;
      setHint(message, true);
    };

    const onError = (event) => showError(event.detail);

    const onStep = (event) => {
      const step = event.detail ? Number(event.detail.step) : NaN;
      if (!Number.isInteger(step)) {
        return;
      }
      pendingStep = step;
      if (!stepFrame) {
        stepFrame = window.requestAnimationFrame(flushStep);
      }
    };

    const onState = (event) => syncFromState(event.detail);

    /* ---------- Acciones de la UI ---------- */
    const stopPlayback = () => {
      callPlayer('stop');
      model.isPlaying = false;
      clearStep();
      renderTransport();
    };

    const onPlayClick = () => {
      if (!getPlayer() || !model.isLoaded || model.hasError) {
        return;
      }
      if (model.isPlaying) {
        stopPlayback();
        return;
      }
      model.isPlaying = true;
      renderTransport();
      setHint(view.defaultHint);
      // play() se llama dentro del gesto del usuario (click); puede devolver una Promise.
      // remix-player resuelve `false` si no pudo arrancar (no rechaza); se cubren ambos casos.
      const onPlayFailed = () => {
        model.isPlaying = false;
        renderTransport();
        if (!model.hasError) {
          setHint(TEXTS.playFailed, true);
        }
      };
      Promise.resolve(callPlayer('play'))
        .then((started) => {
          if (started === false && model.isPlaying) {
            onPlayFailed();
          }
        })
        .catch(onPlayFailed);
    };

    const onFilterClick = () => {
      model.filterOn = !model.filterOn;
      callPlayer('setFilter', model.filterOn);
      renderTransport();
    };

    const onShuffleClick = () => {
      // Durante la carga el reproductor aún no tiene pistas (shuffle() devolvería {}):
      // se baraja en local y se envía al reproductor en remix:ready (R-015).
      const result = getPlayer() && model.isSynced ? callPlayer('shuffle') : localShuffle();
      applyPatterns(result);
      model.tracks.forEach(renderTrack);
    };

    /** Aplica un tempo (clampado al rango); el reproductor devuelve el bpm aplicado. */
    const applyTempo = (value) => {
      if (!isFiniteNumber(value)) {
        return;
      }
      model.bpm = clampBpm(value);
      const applied = callPlayer('setTempo', model.bpm);
      // Antes de remix:ready el reproductor aún no conoce el rango de la canción: manda el
      // modelo local y se envía en onReady (R-015).
      if (model.isSynced && isFiniteNumber(applied)) {
        model.bpm = clampBpm(applied);
      }
      renderTempo();
    };

    const onTempoInput = () => applyTempo(Number(view.tempoInput.value));

    const onTempoReset = () => applyTempo(model.defaultBpm);

    const onTracksClick = (event) => {
      const button = event.target.closest('button');
      const row = button ? button.closest(Dom.selector('track-row')) : null;
      const track = row ? model.tracks.get(row.dataset.trackId) : null;
      if (!track) {
        return;
      }

      switch (button.dataset.js) {
        case 'sequencer-pad': {
          const step = Number(button.dataset.step);
          if (!Number.isInteger(step) || step < 0 || step >= track.pattern.length) {
            return;
          }
          const isOn = track.pattern[step] !== 1;
          track.pattern[step] = isOn ? 1 : 0;
          callPlayer('setPad', track.id, step, isOn);
          break;
        }
        case 'track-mute': {
          track.muted = !track.muted;
          callPlayer('setMuted', track.id, track.muted);
          break;
        }
        case 'track-solo': {
          // Exclusivo: afecta a todas las filas (is-solo / is-soloMuted), no solo a esta.
          const isSolo = model.soloTrackId !== track.id;
          model.soloTrackId = isSolo ? track.id : null;
          callPlayer('setSolo', track.id, isSolo);
          model.tracks.forEach(renderTrack);
          return;
        }
        case 'track-effect': {
          const effect = button.dataset.effect;
          if (!Object.prototype.hasOwnProperty.call(track.effects, effect)) {
            return;
          }
          track.effects[effect] = !track.effects[effect];
          callPlayer('setEffect', track.id, effect, track.effects[effect]);
          break;
        }
        default:
          return;
      }
      renderTrack(track);
    };

    /* ---------- Construcción de filas ---------- */
    /** stepsPerBeat: pasos por tiempo; los pasos múltiplos son tiempo fuerte (R-204). */
    const buildRow = (template, track, index, stepsPerBeat) => {
      const row = Dom.cloneTemplate(template);
      if (!row) {
        return null;
      }
      row.dataset.trackId = track.id;
      row.setAttribute('aria-label', track.label);

      Dom.setText(Dom.one('track-number', row), String(index + 1).padStart(2, '0'));
      Dom.setText(Dom.one('track-name', row), track.label);

      const mute = Dom.one('track-mute', row);
      if (mute) {
        mute.setAttribute('aria-label', `Silenciar ${track.label}`);
      }

      const solo = Dom.one('track-solo', row);
      if (solo) {
        solo.setAttribute('aria-label', `Solo ${track.label}`);
      }

      const effects = {};
      Dom.all('track-effect', row).forEach((button) => {
        const effect = button.dataset.effect;
        if (EFFECT_LABELS[effect]) {
          button.setAttribute('aria-label', `${EFFECT_LABELS[effect]} en ${track.label}`);
          effects[effect] = button;
        }
      });

      const pads = [];
      Dom.all('sequencer-pad', row).forEach((pad) => {
        const step = Number(pad.dataset.step);
        if (Number.isInteger(step)) {
          const isBeat = step % stepsPerBeat === 0;
          pad.setAttribute('aria-label', `${track.label}, paso ${step + 1}${isBeat ? ', tiempo fuerte' : ''}`);
          pads[step] = pad;
        }
      });

      view.rows.set(track.id, { row, controls: Dom.one('track-controls', row), mute, solo, effects, pads });
      return row;
    };

    const buildColumns = (stepCount) => {
      view.columns = Array.from({ length: stepCount }, () => []);
      Dom.all('step-indicator').forEach((indicator) => {
        const step = Number(indicator.dataset.step);
        if (view.columns[step]) {
          view.columns[step].push(indicator);
        }
      });
      view.rows.forEach(({ pads }) => {
        pads.forEach((pad, step) => {
          if (pad && view.columns[step]) {
            view.columns[step].push(pad);
          }
        });
      });
    };

    const bindControls = (container) => {
      if (view.play) {
        view.play.addEventListener('click', onPlayClick);
      }
      if (view.stop) {
        view.stop.addEventListener('click', stopPlayback);
      }
      if (view.filter) {
        view.filter.addEventListener('click', onFilterClick);
      }
      if (view.shuffle) {
        view.shuffle.addEventListener('click', onShuffleClick);
      }
      container.addEventListener('click', onTracksClick);
      if (view.tempoInput) {
        view.tempoInput.addEventListener('input', onTempoInput);
      }
      if (view.tempoReset) {
        view.tempoReset.addEventListener('click', onTempoReset);
      }

      document.addEventListener(EVENTS.ready, onReady);
      document.addEventListener(EVENTS.error, onError);
      document.addEventListener(EVENTS.step, onStep);
      document.addEventListener(EVENTS.state, onState);
    };

    const startLoading = (song) => {
      const player = getPlayer();
      if (!player || typeof player.load !== 'function') {
        setHint(TEXTS.noPlayer, true);
        renderTransport();
        return;
      }
      setHint(TEXTS.loading);
      Promise.resolve(callPlayer('load', song))
        .then(() => {
          const state = callPlayer('getState');
          if (!model.isSynced && !model.hasError && state && state.isLoaded) {
            onReady(); // por si remix:ready se emitió antes de escucharlo
          }
        })
        .catch((error) => {
          // Normalmente ya llegó remix:error; si no, se usa el reason (sin mostrar mensajes técnicos).
          if (!model.hasError) {
            showError({ reason: error && typeof error === 'object' ? error.reason : undefined });
          }
        });
    };

    /** Rango y valor inicial del tempo desde remix.bpm / bpmMin / bpmMax. */
    const setupTempo = (remix) => {
      const bpm = isFiniteNumber(remix.bpm) && remix.bpm > 0 ? remix.bpm : TEMPO_DEFAULTS.bpm;
      const min = isFiniteNumber(remix.bpmMin) && remix.bpmMin > 0 ? remix.bpmMin : TEMPO_DEFAULTS.min;
      const max = isFiniteNumber(remix.bpmMax) && remix.bpmMax > min ? remix.bpmMax : TEMPO_DEFAULTS.max;
      model.defaultBpm = bpm;
      model.bpm = bpm;

      view.tempoInput = Dom.one('tempo-input');
      view.tempoValue = Dom.one('tempo-value');
      view.tempoReset = Dom.one('tempo-reset');
      view.headerBpm = Dom.one('remix-bpm');
      updateTempoRange(min, max);
      if (view.tempoInput) {
        view.tempoInput.value = String(bpm);
      }
    };

    const init = (song) => {
      const container = Dom.one('remix-tracks');
      const template = Dom.one('track-row-template');
      const remix = song.remix || {};
      const tracks = Array.isArray(remix.tracks) ? remix.tracks : [];
      if (!container || !template) {
        return;
      }

      view.play = Dom.one('transport-play');
      view.stop = Dom.one('transport-stop');
      view.filter = Dom.one('transport-filter');
      view.shuffle = Dom.one('transport-shuffle');
      view.hint = Dom.one('remix-hint');
      view.defaultHint = view.hint ? view.hint.textContent : '';

      const stepCount = Number.isInteger(remix.steps) && remix.steps > 0 ? remix.steps : 16;
      // Mismo valor por defecto que remix-player (DEFAULT_STEPS_PER_BEAT = 4)
      const stepsPerBeat = Number.isInteger(remix.stepsPerBeat) && remix.stepsPerBeat > 0 ? remix.stepsPerBeat : 4;
      setupTempo(remix);
      const fragment = document.createDocumentFragment();

      tracks.forEach((data, index) => {
        if (!data || typeof data.id !== 'string') {
          return;
        }
        const track = {
          id: data.id,
          label: data.label || data.id,
          group: data.group || data.id,
          type: data.type === 'oneshot' ? 'oneshot' : 'loop', // sin type = loop, como remix-player
          pattern: initialPattern(data, stepCount),
          muted: data.muted === true,
          effects: { reverb: false, delay: false },
        };
        const row = buildRow(template, track, index, stepsPerBeat);
        if (row) {
          model.tracks.set(track.id, track);
          fragment.appendChild(row);
        }
      });
      container.appendChild(fragment);

      buildColumns(stepCount);
      bindControls(container);
      renderAll();
      startLoading(song);
    };

    return { init };
  })();

  /* ------------------------------------------------------------------ */
  /* RemixPage: remix.html                                               */
  /* ------------------------------------------------------------------ */
  const RemixPage = (() => {
    'use strict';

    const init = () => {
      const song = SongsData.getSongFromUrlOrRedirect();
      if (!song) {
        return;
      }
      if (!SongsData.hasRemix(song)) {
        window.location.replace(SongsData.getSongUrl(song));
        return;
      }

      const remix = song.remix;
      document.title = `Remix de ${song.title} · ${SongsData.getArtist()}`;
      SongHeader.setCanonical(SongsData.getRemixUrl(song));
      SongHeader.apply(song);

      const back = Dom.one('back-to-song');
      if (back) {
        back.href = SongsData.getSongUrl(song);
      }
      Dom.setText(Dom.one('artist-name'), SongsData.getArtist());
      if (typeof remix.bpm === 'number') {
        Dom.setText(Dom.one('remix-bpm'), String(remix.bpm));
      }
      if (typeof remix.steps === 'number') {
        Dom.setText(Dom.one('remix-steps'), String(remix.steps));
      }

      RemixUI.init(song);
    };

    return { init };
  })();

  /* ------------------------------------------------------------------ */
  /* Arranque                                                            */
  /* ------------------------------------------------------------------ */
  const PAGES = {
    index: () => {
      SongGrid.init();
      LoadingScreen.init();
      CardTilt.init();
    },
    song: () => SongPage.init(),
    remix: () => RemixPage.init(),
  };

  const start = () => {
    const page = document.body ? document.body.dataset.page : '';
    const initPage = PAGES[page];
    if (typeof initPage === 'function') {
      initPage();
    }
    LazyImages.init(); // cualquier otra imagen lazy que ya tenga data-src
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
