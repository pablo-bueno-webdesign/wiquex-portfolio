/**
 * intro-gate.js — Evita el destello de la LoadingScreen en index.html (R-005).
 *
 * Se carga SIN `defer` en el <head> de index.html, después del CSS, para ejecutarse
 * antes del primer pintado. Si la intro ya se vio en esta sesión (misma clave que
 * `LoadingScreen` en main.js), añade la clase de estado `is-introSeen` a <html>;
 * el CSS oculta `.LoadingScreen` con ella. main.js sigue poniendo `hidden` en el
 * overlay, así que esto solo adelanta lo que ya hacía.
 *
 * No expone nada en `window`.
 */
(() => {
  'use strict';

  const STORAGE_KEY = 'wiquex:intro-seen';
  const STATE_CLASS = 'is-introSeen';

  const readSeen = () => {
    try {
      return window.sessionStorage.getItem(STORAGE_KEY) === '1';
    } catch (error) {
      return false; // sessionStorage bloqueado: se muestra la intro como siempre
    }
  };

  const root = document.documentElement;
  if (root && readSeen()) {
    root.classList.add(STATE_CLASS);
  }
})();
