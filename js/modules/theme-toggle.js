/**
 * theme-toggle.js
 * Dark is the designed default; light is an explicit opt-in that persists.
 * The initial paint is handled by an inline script in <head> to avoid a flash
 * of the wrong theme — this module only owns the toggle afterwards.
 */

import { $ } from "./dom-utils.js";

const KEY = "nxd-theme";

export function initThemeToggle() {
  const btn = $("#theme-toggle");
  if (!btn) return;

  const sync = (theme) => {
    document.documentElement.setAttribute("data-theme", theme);
    btn.setAttribute("aria-label", `Switch to ${theme === "dark" ? "light" : "dark"} theme`);
  };

  sync(document.documentElement.getAttribute("data-theme") || "dark");

  btn.addEventListener("click", () => {
    const next =
      document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    sync(next);
    try {
      localStorage.setItem(KEY, next);
    } catch {
      /* Private browsing or blocked storage — the theme still applies for this
         session, it simply will not be remembered. */
    }
  });
}
