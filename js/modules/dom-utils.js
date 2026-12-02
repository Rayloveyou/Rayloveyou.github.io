/**
 * dom-utils.js
 * Thin helpers shared by every other module. Deliberately tiny — this is not
 * a framework, just the three things that would otherwise be repeated.
 */

export const $  = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

/** Escapes text destined for an innerHTML template literal. */
export function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Renders an array through a template fn and writes it into `target` once. */
export function renderInto(target, items, template) {
  if (!target) return;
  target.innerHTML = items.map(template).join("");
}

/** True when the visitor has asked the OS to minimise motion. */
export const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Leading-edge throttle on requestAnimationFrame — for scroll/pointer work. */
export function rafThrottle(fn) {
  let queued = false;
  return (...args) => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      fn(...args);
    });
  };
}
