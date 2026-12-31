/**
 * Reusable floating toast notifications and clipboard-copy triggers.
 */
import { byId } from '../core/dom.js';
import { playTick } from '../core/audio.js';

const toastEl = byId('toast');
let toastTimer = null;

export function showToast(msg) {
  if (!toastEl) return;
  toastEl.textContent = msg;
  toastEl.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2200);
}

export function copyWithToast(value, successMsg = `COPIED ${value.toUpperCase()}`) {
  playTick(760);
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard
      .writeText(value)
      .then(() => showToast(successMsg))
      .catch(() => showToast(value));
  } else {
    showToast(value);
  }
}

export function bindCopyEmailButtons(email, buttonIds) {
  const handler = () => copyWithToast(email);
  buttonIds.forEach((id) => {
    const el = byId(id);
    if (el) el.addEventListener('click', handler);
  });
}
