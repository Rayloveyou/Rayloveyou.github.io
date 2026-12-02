/**
 * spotlight.js
 * Writes the pointer position into --mx/--my on .card--spotlight elements so
 * the CSS radial highlight tracks the cursor. One delegated listener on the
 * document keeps this O(1) regardless of card count.
 */

import { rafThrottle, prefersReducedMotion } from "./dom-utils.js";

export function initSpotlight() {
  if (prefersReducedMotion()) return;
  // Pointer highlights are meaningless on touch — skip the work entirely.
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

  const onMove = rafThrottle((event) => {
    const card = event.target.closest?.(".card--spotlight");
    if (!card) return;
    const rect = card.getBoundingClientRect();
    card.style.setProperty("--mx", `${event.clientX - rect.left}px`);
    card.style.setProperty("--my", `${event.clientY - rect.top}px`);
  });

  document.addEventListener("pointermove", onMove, { passive: true });
}
