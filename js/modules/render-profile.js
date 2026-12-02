/**
 * render-profile.js
 * Hero copy, hiring facts, the metric board and certification badges.
 * Everything reads from profile-data.js so the page and CV cannot drift.
 */

import { profile, certifications } from "../data/profile-data.js";
import { icon } from "./icons.js";
import { $, renderInto, escapeHtml } from "./dom-utils.js";

const heroStat = (s) => `
  <div class="stat-inline__item">
    <span class="stat-inline__value">${escapeHtml(s.value)}<span>${escapeHtml(s.suffix)}</span></span>
    <span class="stat-inline__label">${escapeHtml(s.label)}</span>
  </div>`;

const metricTile = (m, i) => `
  <article class="stat" data-reveal style="--reveal-delay:${i * 80}ms">
    <div class="stat__value">
      ${m.prefix ? `<span class="stat__unit">${escapeHtml(m.prefix)}</span>` : ""}
      <span data-count="${m.value}" data-decimals="${m.decimals || 0}">${m.value}</span>
      <span class="stat__unit">${escapeHtml(m.suffix)}</span>
    </div>
    <div class="stat__label">${escapeHtml(m.label)}</div>
    <div class="stat__note">${escapeHtml(m.note)}</div>
  </article>`;

const fact = (f, i) => `
  <li class="fact" data-reveal style="--reveal-delay:${i * 50}ms">
    <span class="fact__icon">${icon(f.icon)}</span>
    <span>
      <span class="fact__label">${escapeHtml(f.label)}</span>
      <span class="fact__value">${escapeHtml(f.value)}</span>
    </span>
  </li>`;

/** Official Credly artwork — the badge is the recognisable element, not the text. */
const certCard = (c, i) => `
  <article class="cert" data-reveal style="--reveal-delay:${i * 80}ms">
    <img class="cert__badge" src="${c.badge}" width="220" height="220" loading="lazy"
         alt="${escapeHtml(c.name)} badge">
    <h3 class="cert__name">${escapeHtml(c.name)}</h3>
    <p class="cert__issuer">${escapeHtml(c.issuer)}</p>
  </article>`;

/** Compact badge row shown inside the hero. */
const heroBadge = (c) => `
  <img class="hero__badge-img" src="${c.badge}" width="220" height="220"
       alt="${escapeHtml(c.name)}" title="${escapeHtml(c.name)}" fetchpriority="high">`;

export function renderProfile() {
  const tagline = $("#hero-tagline");
  if (tagline) tagline.textContent = profile.tagline;

  const availability = $("#hero-availability");
  if (availability) availability.textContent = profile.availability;

  renderInto($("#hero-stats"), profile.heroStats, heroStat);
  renderInto($("#hero-badges"), certifications, heroBadge);
  renderInto($("#metrics-grid"), profile.metrics, metricTile);
  renderInto($("#facts-grid"), profile.hiringFacts, fact);
  renderInto($("#certs-grid"), certifications, certCard);

  document.querySelectorAll("[data-cv-link]").forEach((el) =>
    el.setAttribute("href", profile.cvPath)
  );
  document.querySelectorAll("[data-email-link]").forEach((el) =>
    el.setAttribute("href", `mailto:${profile.contact.email}`)
  );
  document.querySelectorAll("[data-email-text]").forEach((el) => {
    el.textContent = profile.contact.email;
    if (el.dataset.copy !== undefined) el.dataset.copy = profile.contact.email;
  });
}
