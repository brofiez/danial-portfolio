/**
 * Preloader curtain animation shown briefly on initial page load.
 */
import { byId, setText } from '../core/dom.js';

export function initPreloader(wordmark) {
  const preloader = byId('preloader');
  const preloaderFill = byId('preloader-fill');
  if (!preloader || !preloaderFill) return;

  setText('preloader-mark', `${wordmark}®`);
  requestAnimationFrame(() => {
    preloaderFill.style.width = '100%';
    setTimeout(() => preloader.classList.add('is-done'), 460);
  });
}
