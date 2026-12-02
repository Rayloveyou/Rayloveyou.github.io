/**
 * navigation.js
 * Four related behaviours that all key off scroll position, so they share one
 * listener: glass-on-scroll, scroll progress rail, scrollspy, back-to-top.
 * The mobile sheet is handled here too since it owns the same nav element.
 */

import { $, $$, rafThrottle } from "./dom-utils.js";

const STUCK_AFTER = 24; // px of scroll before the nav gains its glass surface

export function initNavigation() {
  const nav      = $("#nav");
  const progress = $("#nav-progress");
  const burger   = $("#nav-burger");
  const sheet    = $("#nav-sheet");
  const toTop    = $("#to-top");
  const links    = $$("[data-nav-link]");
  const sections = links
    .map((l) => document.getElementById(l.getAttribute("href").slice(1)))
    .filter(Boolean);

  /* --- Mobile sheet ----------------------------------------------------- */
  const closeSheet = () => {
    sheet?.classList.remove("is-open");
    burger?.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  };

  burger?.addEventListener("click", () => {
    const open = sheet.classList.toggle("is-open");
    burger.setAttribute("aria-expanded", String(open));
    // Lock the page behind the full-screen sheet.
    document.body.style.overflow = open ? "hidden" : "";
  });

  $$("[data-nav-close]").forEach((el) => el.addEventListener("click", closeSheet));
  document.addEventListener("keydown", (e) => e.key === "Escape" && closeSheet());

  /* --- Scroll-driven state ---------------------------------------------- */
  const onScroll = rafThrottle(() => {
    const y = window.scrollY;

    nav?.classList.toggle("is-stuck", y > STUCK_AFTER);
    toTop?.classList.toggle("is-visible", y > window.innerHeight * 0.8);

    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    progress?.style.setProperty("--progress", scrollable > 0 ? String(y / scrollable) : "0");

    // Scrollspy: the active section is the last one whose top has passed the
    // 35% viewport line — a stable rule that avoids flicker at boundaries.
    const line = y + window.innerHeight * 0.35;
    let activeId = sections[0]?.id;
    for (const section of sections) {
      if (section.offsetTop <= line) activeId = section.id;
    }
    links.forEach((l) =>
      l.setAttribute("aria-current", String(l.getAttribute("href") === `#${activeId}`))
    );
  });

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  onScroll();

  toTop?.addEventListener("click", () =>
    window.scrollTo({ top: 0, behavior: "smooth" })
  );
}
