/**
 * icons.js
 * Inline SVG sprite source. Inlining (rather than an icon font or external
 * sprite) keeps every icon themeable via `currentColor` and costs zero extra
 * requests — which matters because the artifact/CSP rules forbid remote assets.
 *
 * All paths are drawn on a 24×24 grid with a 1.75 stroke for optical weight
 * consistency with the body type.
 */

const STROKE =
  'fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"';

const paths = {
  kubernetes: `<path ${STROKE} d="M12 2.6 20 7v10l-8 4.4L4 17V7z"/><circle cx="12" cy="12" r="2.6" ${STROKE}/><path ${STROKE} d="M12 2.6v6.8M12 14.6v6.8M4 7l5.8 3.4M14.2 13.6 20 17M20 7l-5.8 3.4M9.8 13.6 4 17"/>`,
  activity: `<path ${STROKE} d="M3 12h3.6l2.4-7 4 14 2.6-7H21"/>`,
  layers: `<path ${STROKE} d="m12 2.8 8.5 4.6L12 12 3.5 7.4z"/><path ${STROKE} d="m3.5 12.2 8.5 4.6 8.5-4.6M3.5 16.8l8.5 4.6 8.5-4.6"/>`,
  "git-branch": `<circle cx="6.5" cy="5" r="2.2" ${STROKE}/><circle cx="6.5" cy="19" r="2.2" ${STROKE}/><circle cx="17.5" cy="9" r="2.2" ${STROKE}/><path ${STROKE} d="M6.5 7.2v9.6M17.5 11.2c0 3.3-2.6 5.3-6 5.6"/>`,
  cloud: `<path ${STROKE} d="M7 18.5a4.3 4.3 0 0 1-.4-8.6 5.6 5.6 0 0 1 10.7-1.3A3.9 3.9 0 0 1 17.6 18.5z"/>`,
  terminal: `<rect x="2.8" y="4.2" width="18.4" height="15.6" rx="2.2" ${STROKE}/><path ${STROKE} d="m7 9.5 3 2.5-3 2.5M12.8 15h4"/>`,
  shield: `<path ${STROKE} d="M12 2.8 20 6v5.4c0 4.6-3.2 8.3-8 9.8-4.8-1.5-8-5.2-8-9.8V6z"/><path ${STROKE} d="m9 12 2.2 2.2L15.4 10"/>`,
  "trending-down": `<path ${STROKE} d="M3 7.5 10 14l3.5-3.5L21 17"/><path ${STROKE} d="M15.5 17H21v-5.5"/>`,
  cpu: `<rect x="6.5" y="6.5" width="11" height="11" rx="2" ${STROKE}/><rect x="10" y="10" width="4" height="4" rx="1" ${STROKE}/><path ${STROKE} d="M10 2.8v3.7M14 2.8v3.7M10 17.5v3.7M14 17.5v3.7M2.8 10h3.7M2.8 14h3.7M17.5 10h3.7M17.5 14h3.7"/>`,
  mail: `<rect x="2.8" y="5" width="18.4" height="14" rx="2.2" ${STROKE}/><path ${STROKE} d="m3.5 7 8.5 6 8.5-6"/>`,
  phone: `<path ${STROKE} d="M21 16.9v2.6a1.7 1.7 0 0 1-1.9 1.7 17.4 17.4 0 0 1-7.6-2.7 17 17 0 0 1-5.3-5.3A17.4 17.4 0 0 1 3.5 5.5 1.7 1.7 0 0 1 5.2 3.6h2.6a1.7 1.7 0 0 1 1.7 1.5c.1.9.3 1.7.6 2.5a1.7 1.7 0 0 1-.4 1.8l-1.1 1.1a14 14 0 0 0 5.3 5.3l1.1-1.1a1.7 1.7 0 0 1 1.8-.4c.8.3 1.6.5 2.5.6a1.7 1.7 0 0 1 1.5 1.7z"/>`,
  "map-pin": `<path ${STROKE} d="M20 10.4c0 5.6-8 11.4-8 11.4s-8-5.8-8-11.4a8 8 0 0 1 16 0z"/><circle cx="12" cy="10.2" r="2.8" ${STROKE}/>`,
  download: `<path ${STROKE} d="M21 15.5v3.2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-3.2M7.5 10.8 12 15.3l4.5-4.5M12 15V3.2"/>`,
  "arrow-up": `<path ${STROKE} d="M12 20V4.6M5.6 11 12 4.6 18.4 11"/>`,
  "arrow-up-right": `<path ${STROKE} d="M7.5 16.5 16.5 7.5M8.6 7.5h7.9v7.9"/>`,
  "external-link": `<path ${STROKE} d="M14.2 3.8H20v5.8M20 3.8 11 12.8"/><path ${STROKE} d="M18.2 14.2v5a2 2 0 0 1-2 2H4.8a2 2 0 0 1-2-2V7.8a2 2 0 0 1 2-2h5"/>`,
  github: `<path fill="currentColor" d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48l-.01-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.89 1.53 2.34 1.09 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.56-1.11-4.56-4.95 0-1.09.39-1.99 1.03-2.69-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.03a9.5 9.5 0 0 1 5 0c1.91-1.3 2.75-1.03 2.75-1.03.55 1.38.2 2.4.1 2.65.64.7 1.03 1.6 1.03 2.69 0 3.85-2.34 4.7-4.57 4.95.36.31.68.92.68 1.86l-.01 2.75c0 .26.18.58.69.48A10 10 0 0 0 12 2z"/>`,
  linkedin: `<path fill="currentColor" d="M20.45 3H3.55A.55.55 0 0 0 3 3.55v16.9c0 .3.25.55.55.55h16.9c.3 0 .55-.25.55-.55V3.55a.55.55 0 0 0-.55-.55M8.34 18.34H5.67V9.75h2.67zM7 8.58a1.55 1.55 0 1 1 0-3.1 1.55 1.55 0 0 1 0 3.1m11.34 9.76h-2.67v-4.18c0-1 0-2.28-1.39-2.28s-1.6 1.09-1.6 2.21v4.25h-2.66V9.75h2.56v1.17h.03a2.8 2.8 0 0 1 2.52-1.39c2.7 0 3.2 1.78 3.2 4.09z"/>`,
  copy: `<rect x="8.8" y="8.8" width="12.4" height="12.4" rx="2" ${STROKE}/><path ${STROKE} d="M5.2 15.2H4a1.8 1.8 0 0 1-1.8-1.8V4a1.8 1.8 0 0 1 1.8-1.8h9.4A1.8 1.8 0 0 1 15.2 4v1.2"/>`,
  check: `<path ${STROKE} d="m4.5 12.5 5 5 10-11"/>`,
  "chevron-down": `<path ${STROKE} d="m6 9.5 6 6 6-6"/>`,
  sun: `<circle cx="12" cy="12" r="4.2" ${STROKE}/><path ${STROKE} d="M12 2.2v2.4M12 19.4v2.4M4.3 4.3l1.7 1.7M18 18l1.7 1.7M2.2 12h2.4M19.4 12h2.4M4.3 19.7 6 18M18 6l1.7-1.7"/>`,
  moon: `<path ${STROKE} d="M20.5 14.6A8.8 8.8 0 0 1 9.4 3.5a8.8 8.8 0 1 0 11.1 11.1z"/>`,
  close: `<path ${STROKE} d="M6 6l12 12M18 6 6 18"/>`,
  expand: `<path ${STROKE} d="M9 4.5H4.5V9M15 4.5h4.5V9M9 19.5H4.5V15M15 19.5h4.5V15"/>`,
  award: `<circle cx="12" cy="9" r="5.5" ${STROKE}/><path ${STROKE} d="m8.6 13.6-1.3 7.6L12 18.8l4.7 2.4-1.3-7.6"/>`,
};

/**
 * Returns an SVG string for `name`, or an empty string when unknown.
 * @param {string} name  key from `paths`
 * @param {string} [cls] optional class attribute
 */
export function icon(name, cls = "") {
  const d = paths[name];
  if (!d) return "";
  const classAttr = cls ? ` class="${cls}"` : "";
  return `<svg${classAttr} viewBox="0 0 24 24" aria-hidden="true" focusable="false">${d}</svg>`;
}

export const iconNames = Object.keys(paths);
