/**
 * Reusable drawer modal for case studies and reading notes.
 */
import { byId } from '../core/dom.js';
import { playTick } from '../core/audio.js';
import { bindInteractions } from './cursor.js';

const modalBackdrop = byId('modal-backdrop');
const modalMount = byId('modal-body-mount');

export function openModal(html) {
  if (!modalBackdrop || !modalMount) return;
  modalMount.innerHTML = html;
  modalBackdrop.classList.add('is-open');
  modalBackdrop.setAttribute('aria-hidden', 'false');
  playTick(640);
  bindInteractions(modalMount);
}

export function closeModal() {
  if (!modalBackdrop) return;
  modalBackdrop.classList.remove('is-open');
  modalBackdrop.setAttribute('aria-hidden', 'true');
}

export function initModal(onEscape) {
  const closeBtn = byId('modal-close');
  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  if (modalBackdrop) {
    modalBackdrop.addEventListener('click', (e) => {
      if (e.target === modalBackdrop) closeModal();
    });
  }
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal();
      if (onEscape) onEscape();
    }
  });
}
