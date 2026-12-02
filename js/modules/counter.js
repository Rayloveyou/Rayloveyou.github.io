/**
 * counter.js
 * Counts [data-count] values up on first view. Uses an ease-out curve so the
 * number decelerates into its final value rather than stopping abruptly.
 */

import { $$, prefersReducedMotion } from "./dom-utils.js";

const DURATION = 1600;
const easeOut = (t) => 1 - Math.pow(1 - t, 3);

function animate(el) {
  const target   = parseFloat(el.dataset.count);
  const decimals = parseInt(el.dataset.decimals || "0", 10);
  const start    = performance.now();

  const step = (now) => {
    const t = Math.min((now - start) / DURATION, 1);
    el.textContent = (target * easeOut(t)).toFixed(decimals);
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

export function initCounters() {
  const targets = $$("[data-count]");

  const settle = (el) => {
    const decimals = parseInt(el.dataset.decimals || "0", 10);
    el.textContent = parseFloat(el.dataset.count).toFixed(decimals);
  };

  if (prefersReducedMotion() || !("IntersectionObserver" in window)) {
    targets.forEach(settle);
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        animate(entry.target);
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.4 }
  );

  targets.forEach((el) => {
    el.textContent = "0";
    observer.observe(el);
  });
}
