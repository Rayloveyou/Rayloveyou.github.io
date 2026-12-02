/**
 * clipboard.js
 * Copy-to-clipboard for contact channels, with a transient toast.
 * Falls back to a hidden textarea + execCommand on browsers without the async
 * Clipboard API or on pages served over plain HTTP.
 */

import { $, $$ } from "./dom-utils.js";

let toastTimer;

function showToast(message) {
  const toast = $("#toast");
  if (!toast) return;
  $("#toast-text").textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2200);
}

async function copy(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  }
}

export function initClipboard() {
  $$("[data-copy]").forEach((el) => {
    el.addEventListener("click", async (event) => {
      event.preventDefault();
      const value = el.dataset.copy;
      const ok = await copy(value);
      showToast(ok ? `Copied ${value}` : "Copy failed — select it manually");
    });
  });
}
