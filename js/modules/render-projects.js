/**
 * render-projects.js
 * Featured engagements render as wide rows: numbers and architecture first,
 * prose reduced to a single line. Repositories follow as a compact grid.
 */

import { projects, projectFilters, repos } from "../data/projects-data.js";
import { renderArchitecture } from "./render-architecture.js";
import { techIcon, techLabel, techVars } from "./tech-icons.js";
import { icon } from "./icons.js";
import { $, renderInto, escapeHtml } from "./dom-utils.js";

const metric = (m) => `
  <div class="proj__metric">
    <span class="proj__metric-v">${escapeHtml(m.v)}</span>
    <span class="proj__metric-l">${escapeHtml(m.l)}</span>
  </div>`;

const markRow = (keys, mod = "") => `
  <ul class="mark-row${mod}">
    ${keys.map((k) => `<li class="mark-row__item" style="${techVars(k)}"
      title="${escapeHtml(techLabel(k))}">${techIcon(k, { cls: "mark-row__icon" })}</li>`).join("")}
  </ul>`;

const projectRow = (p, i) => `
  <article class="proj" data-categories="${p.categories.join(" ")}"
           data-project="${p.id}" role="button" tabindex="0"
           aria-label="${escapeHtml(p.title)} — open details"
           data-reveal style="--reveal-delay:${Math.min(i, 4) * 70}ms">
    <div class="proj__body">
      <header class="proj__head">
        <span class="proj__kind">${escapeHtml(p.kind)}</span>
        <span class="proj__org">${escapeHtml(p.org)}</span>
      </header>
      <h3 class="proj__title">${escapeHtml(p.title)}</h3>
      <p class="proj__desc">${escapeHtml(p.desc)}</p>
      ${p.metrics ? `<div class="proj__metrics">${p.metrics.map(metric).join("")}</div>` : ""}
      ${markRow(p.icons)}
      <span class="proj__more">${icon("expand")} View details</span>
    </div>
    <div class="proj__arch">${renderArchitecture(p.diagram, p.title)}</div>
  </article>`;

const filterButton = (f, i) => {
  const count = f.id === "all"
    ? projects.length
    : projects.filter((p) => p.categories.includes(f.id)).length;
  return `<button class="filter-btn" type="button" data-filter="${f.id}"
            aria-pressed="${i === 0}">${escapeHtml(f.label)}<span class="filter-btn__count">${count}</span></button>`;
};

const repoCard = (r, i) => `
  <a class="repo card--spotlight" href="${r.url}" target="_blank" rel="noopener noreferrer"
     data-reveal style="--reveal-delay:${i * 50}ms">
    <span class="repo__gh">${icon("github")}</span>
    <h3 class="repo__title">${escapeHtml(r.title)}</h3>
    <p class="repo__desc">${escapeHtml(r.desc)}</p>
    ${markRow(r.icons)}
    <span class="repo__go">${icon("arrow-up-right")}</span>
  </a>`;

export function renderProjects() {
  renderInto($("#project-filters"), projectFilters, filterButton);
  renderInto($("#projects-list"), projects, projectRow);
  renderInto($("#repos-grid"), repos, repoCard);
}
