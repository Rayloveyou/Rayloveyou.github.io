/**
 * scroll-reveal.js
 * Reveals [data-reveal] elements once, when they cross into view.
 * Unobserves on reveal so the animation never replays on scroll-back.
 */

import { $$, prefersReducedMotion } from "./dom-utils.js";

export function initScrollReveal() {
  const targets = $$("[data-reveal]");

  // Reduced motion (or no IO support): show everything immediately.
  if (prefersReducedMotion() || !("IntersectionObserver" in window)) {
    targets.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { rootMargin: "0px 0px -12% 0px", threshold: 0.08 }
  );

  targets.forEach((el) => observer.observe(el));
}
