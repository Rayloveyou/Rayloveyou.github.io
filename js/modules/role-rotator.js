/**
 * role-rotator.js
 * Types and deletes the hero's job titles. Timings are deliberately uneven
 * (faster delete than type, long hold at full word) because a constant rate
 * reads as mechanical rather than typed.
 */

import { $, prefersReducedMotion } from "./dom-utils.js";
import { profile } from "../data/profile-data.js";

const TYPE_MS   = 70;
const DELETE_MS = 35;
const HOLD_MS   = 1900;

export function initRoleRotator() {
  const el = $("#role-rotor");
  if (!el) return;

  const words = profile.roles;

  // With reduced motion, show the primary title and stop.
  if (prefersReducedMotion()) {
    el.textContent = words[0];
    return;
  }

  let wordIndex = 0;
  let charIndex = 0;
  let deleting  = false;

  const tick = () => {
    const word = words[wordIndex];
    charIndex += deleting ? -1 : 1;
    el.textContent = word.slice(0, charIndex);

    let delay = deleting ? DELETE_MS : TYPE_MS;

    if (!deleting && charIndex === word.length) {
      deleting = true;
      delay = HOLD_MS;
    } else if (deleting && charIndex === 0) {
      deleting = false;
      wordIndex = (wordIndex + 1) % words.length;
      delay = 380;
    }

    setTimeout(tick, delay);
  };

  tick();
}
