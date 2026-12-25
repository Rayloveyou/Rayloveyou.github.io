/**
 * project-modal.js
 * Opens a project's full detail in a native <dialog>.
 *
 * <dialog> is used rather than a hand-rolled overlay because it gives focus
 * trapping, Escape-to-close, inertness of the page behind it and correct
 * screen-reader semantics without a single line of our own code.
 */

import { projects } from "../data/projects-data.js";
import { techIcon, techLabel, techVars } from "./tech-icons.js";
import { icon } from "./icons.js";
import { $, $$, escapeHtml } from "./dom-utils.js";

const metric = (m) => `
  <div class="proj__metric">
    <span class="proj__metric-v">${escapeHtml(m.v)}</span>
    <span class="proj__metric-l">${escapeHtml(m.l)}</span>
  </div>`;

const markRow = (keys) => `
  <ul class="mark-row">
    ${keys.map((k) => `<li class="mark-row__item" style="${techVars(k)}"
      title="${escapeHtml(techLabel(k))}">${techIcon(k, { cls: "mark-row__icon" })}</li>`).join("")}
  </ul>`;

export const projectDetail = (p) => `
  <header class="modal__head">
    <div>
      <span class="proj__kind">${escapeHtml(p.kind)}</span>
      <span class="proj__org">${escapeHtml(p.org)}</span>
      <h2 class="modal__title" id="modal-title">${escapeHtml(p.title)}</h2>
      <p class="modal__lede">${escapeHtml(p.desc)}</p>
    </div>
    <button class="btn-icon modal__close" type="button" data-modal-close aria-label="Close details">
      ${icon("close")}
    </button>
  </header>

  <div class="modal__body">
    <section class="modal__section modal__design">
      <h3 class="modal__label">System design</h3>
      <figure class="modal__diagram">
        <img src="assets/diagrams/${p.id}.png" alt="${escapeHtml(p.title)} — AWS architecture diagram" loading="lazy">
      </figure>
      <a class="modal__diagram-source" href="assets/diagrams/${p.id}.drawio" download>Download editable diagram (.drawio)</a>
    </section>

    ${p.metrics ? `
    <section class="modal__section">
      <h3 class="modal__label">Impact</h3>
      <div class="proj__metrics modal__metrics">${p.metrics.map(metric).join("")}</div>
    </section>` : ""}

    <div class="modal__split">
      <section class="modal__section">
        <h3 class="modal__label">Context</h3>
        <p class="modal__summary">${escapeHtml(p.summary || p.desc)}</p>
      </section>

      <section class="modal__section">
        <h3 class="modal__label">What I did</h3>
        <ul class="modal__list">
          ${(p.did || []).map((d) => `<li>${escapeHtml(d)}</li>`).join("")}
        </ul>
      </section>
    </div>

    <section class="modal__section">
      <h3 class="modal__label">Stack</h3>
      ${markRow(p.icons)}
    </section>
  </div>`;

export function initProjectModal() {
  const dialog = $("#proj-dialog");
  const content = $("#proj-dialog-content");
  if (!dialog || !content) return;

  // Remembered so focus returns to the card that opened the dialog.
  let opener = null;

  const open = (id, trigger) => {
    const project = projects.find((p) => p.id === id);
    if (!project) return;
    opener = trigger;
    content.innerHTML = projectDetail(project);
    dialog.showModal();
    // Lock the page behind the dialog; <dialog> does not do this itself.
    document.body.style.overflow = "hidden";
    dialog.scrollTop = 0;
  };

  const close = () => {
    if (dialog.open) dialog.close();
  };

  $$("[data-project]").forEach((card) => {
    card.addEventListener("click", () => open(card.dataset.project, card));
    // The card is a <article>, so Enter/Space need wiring by hand.
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        open(card.dataset.project, card);
      }
    });
  });

  dialog.addEventListener("click", (e) => {
    if (e.target.closest("[data-modal-close]")) { close(); return; }
    // Clicking the backdrop: the dialog element itself fills the viewport, so
    // a hit on it rather than on the panel means the backdrop was clicked.
    if (e.target === dialog) close();
  });

  dialog.addEventListener("close", () => {
    document.body.style.overflow = "";
    content.innerHTML = "";
    opener?.focus();
    opener = null;
  });
}
