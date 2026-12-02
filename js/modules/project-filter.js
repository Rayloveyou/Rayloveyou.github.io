/**
 * project-filter.js
 * Category filtering for the project grid. Cards are hidden via a class
 * rather than removed, so the DOM (and any in-flight reveal observer state)
 * stays intact between filter changes.
 */

import { $, $$ } from "./dom-utils.js";

export function initProjectFilter() {
  const bar  = $("#project-filters");
  const grid = $("#projects-list");
  if (!bar || !grid) return;

  const cards = $$(".proj", grid);

  bar.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-filter]");
    if (!btn) return;

    const filter = btn.dataset.filter;

    $$("[data-filter]", bar).forEach((b) =>
      b.setAttribute("aria-pressed", String(b === btn))
    );

    cards.forEach((card) => {
      const match =
        filter === "all" || card.dataset.categories.split(" ").includes(filter);

      card.classList.toggle("is-hidden", !match);

      // Re-trigger the entry animation for cards that just became visible.
      if (match) {
        card.classList.remove("is-entering");
        void card.offsetWidth; // force reflow so the animation restarts
        card.classList.add("is-entering");
      }
    });
  });
}
