/**
 * render-skills.js
 * The stack wall, the service list and the ticker — all brand-mark driven.
 * Labels are present in the DOM for search and assistive tech but only
 * surface visually on hover, so the wall reads as logos rather than a list.
 */

import { stackGroups, services, techTicker } from "../data/skills-data.js";
import { techIcon, techLabel, techVars } from "./tech-icons.js";
import { $, renderInto, escapeHtml } from "./dom-utils.js";

const stackItem = (key) => `
  <li class="stack__item" tabindex="0" style="${techVars(key)}">
    ${techIcon(key, { cls: "stack__mark" })}
    <span class="stack__name">${escapeHtml(techLabel(key))}</span>
  </li>`;

const stackGroup = (g, i) => `
  <section class="stack__group" data-reveal style="--reveal-delay:${i * 70}ms">
    <h3 class="stack__title">${escapeHtml(g.title)}</h3>
    <ul class="stack__items">${g.icons.map(stackItem).join("")}</ul>
  </section>`;

const serviceCard = (s, i) => `
  <article class="service" data-reveal style="--reveal-delay:${i * 60}ms">
    <span class="service__mark">${techIcon(s.icon, { cls: "service__icon" })}</span>
    <h3 class="service__title">${escapeHtml(s.title)}</h3>
    <p class="service__body">${escapeHtml(s.body)}</p>
  </article>`;

export function renderSkills() {
  renderInto($("#stack-wall"), stackGroups, stackGroup);
  renderInto($("#services-grid"), services, serviceCard);

  // Two identical groups so the -50% translate loops seamlessly.
  const track = $("#marquee-track");
  if (track) {
    const group = `<div class="marquee__group">${techTicker
      .map((k) => `<span class="marquee__item">${techIcon(k, { cls: "marquee__mark" })}</span>`)
      .join("")}</div>`;
    track.innerHTML = group + group;
    track.setAttribute("aria-hidden", "true");
  }
}
