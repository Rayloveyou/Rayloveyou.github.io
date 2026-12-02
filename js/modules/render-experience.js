/**
 * render-experience.js
 * Companies as cards — no dates. Outcomes are one line each, metric first,
 * and the stack shows as brand marks instead of a wall of tag text.
 */

import { experience } from "../data/experience-data.js";
import { techIcon, techLabel, techVars } from "./tech-icons.js";
import { $, renderInto, escapeHtml } from "./dom-utils.js";

const outcome = (text) => `<li class="exp__outcome">${escapeHtml(text)}</li>`;

const markRow = (keys, mod = "") => `
  <ul class="mark-row${mod}">
    ${keys.map((k) => `<li class="mark-row__item" style="${techVars(k)}"
      title="${escapeHtml(techLabel(k))}">${techIcon(k, { cls: "mark-row__icon" })}</li>`).join("")}
  </ul>`;

const companyCard = (e, i) => `
  <article class="exp card--spotlight" data-reveal style="--reveal-delay:${i * 90}ms">
    <header class="exp__head">
      <h3 class="exp__company">${escapeHtml(e.company)}</h3>
      <p class="exp__role">${escapeHtml(e.role)}</p>
    </header>
    <p class="exp__focus">${escapeHtml(e.focus)}</p>
    <ul class="exp__outcomes">${e.outcomes.map(outcome).join("")}</ul>
    ${markRow(e.icons)}
  </article>`;

export function renderExperience() {
  renderInto($("#experience-grid"), experience, companyCard);
}
