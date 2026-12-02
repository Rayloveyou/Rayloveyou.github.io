/**
 * main.js — entry point.
 *
 * Order matters: content renderers run first so that the behaviour modules
 * (reveal, spotlight, filter, accordions) find their nodes already in the DOM.
 */

import { renderProfile } from "./modules/render-profile.js";
import { renderSkills } from "./modules/render-skills.js";
import { renderExperience } from "./modules/render-experience.js";
import { renderProjects } from "./modules/render-projects.js";

import { initNavigation } from "./modules/navigation.js";
import { initThemeToggle } from "./modules/theme-toggle.js";
import { initScrollReveal } from "./modules/scroll-reveal.js";
import { initCounters } from "./modules/counter.js";
import { initRoleRotator } from "./modules/role-rotator.js";
import { initSpotlight } from "./modules/spotlight.js";
import { initProjectFilter } from "./modules/project-filter.js";
import { initProjectModal } from "./modules/project-modal.js";
import { initClipboard } from "./modules/clipboard.js";

function boot() {
  // 1. Content
  renderProfile();
  renderSkills();
  renderExperience();
  renderProjects();

  // 2. Behaviour that depends on rendered content
  initProjectFilter();
  initProjectModal();
  initScrollReveal();
  initSpotlight();

  // 3. Chrome-level behaviour
  initNavigation();
  initThemeToggle();
  initCounters();
  initRoleRotator();
  initClipboard();

  // Stamp the build year in the footer so it never goes stale.
  const year = document.getElementById("footer-year");
  if (year) year.textContent = String(new Date().getFullYear());
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
