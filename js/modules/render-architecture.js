/**
 * render-architecture.js
 * Renders a project's `diagram.tiers` as a layered architecture view:
 * tiers stack top-to-bottom, nodes sit side by side inside a tier, and a
 * rail with a flowing marker connects one tier to the next.
 *
 * Deliberately HTML + CSS rather than SVG — it reflows on narrow screens,
 * inherits theme tokens, and lets each node carry a real brand mark.
 */

import { techIcon } from "./tech-icons.js";
import { escapeHtml } from "./dom-utils.js";

const node = (n) => `
  <span class="arch__node${n.icon ? "" : " arch__node--plain"}">
    ${n.icon ? techIcon(n.icon, { cls: "arch__node-icon" }) : ""}
    <span class="arch__node-label">${escapeHtml(n.label)}</span>
  </span>`;

const stage = (i) => `<span class="arch__stage">${String(i + 1).padStart(2, "0")}</span>`;

const tier = (t, i, flow) => `
  <div class="arch__tier">
    <span class="arch__tier-label">${flow ? stage(i) : ""}${escapeHtml(t.label)}</span>
    <div class="arch__nodes">${t.nodes.map(node).join("")}</div>
  </div>`;

/** Connector between two tiers. Decorative, so hidden from assistive tech. */
const rail = () => `<div class="arch__rail" aria-hidden="true"><span></span></div>`;

/**
 * @param {{tiers: Array}} diagram
 * @param {string} title  used for the accessible summary
 * @param {{layout?: "stack" | "flow"}} [opts]  "flow" draws tiers left to right
 */
export function renderArchitecture(diagram, title, { layout = "stack" } = {}) {
  if (!diagram?.tiers?.length) return "";

  // Text equivalent so the diagram is not lost to screen readers.
  const summary = diagram.tiers
    .map((t) => `${t.label}: ${t.nodes.map((n) => n.label).join(", ")}`)
    .join(" → ");

  const flow = layout === "flow";
  const body = diagram.tiers.map((t, i) => tier(t, i, flow)).join(rail());

  return `
    <figure class="arch${flow ? " arch--flow" : ""}" role="img" aria-label="${escapeHtml(title)} architecture — ${escapeHtml(summary)}">
      ${body}
    </figure>`;
}
