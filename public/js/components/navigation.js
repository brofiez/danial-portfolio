/**
 * Floating pill navigation bar, expandable drawer, and smooth-scroll shortcut buttons.
 */
import { byId } from '../core/dom.js';

export function initNavigation() {
  const gnb = byId('gnb');
  const menuToggle = byId('menu-toggle');
  const menuToggleText = byId('menu-toggle-text');
  const gnbDrawer = byId('gnb-drawer');

  function setMenuOpen(open) {
    if (!gnb || !menuToggle || !gnbDrawer || !menuToggleText) return;
    gnb.classList.toggle('is-open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    gnbDrawer.setAttribute('aria-hidden', String(!open));
    menuToggleText.textContent = open ? 'CLOSE' : 'MENU';
  }

  if (menuToggle && gnb) {
    menuToggle.addEventListener('click', () => setMenuOpen(!gnb.classList.contains('is-open')));
  }

  document.querySelectorAll('[data-close-menu]').forEach((el) => {
    el.addEventListener('click', () => setMenuOpen(false));
  });

  const reelBtn = byId('gnb-reel-btn');
  if (reelBtn) {
    reelBtn.addEventListener('click', () => {
      const lab = byId('lab');
      if (lab) lab.scrollIntoView({ behavior: 'smooth' });
    });
  }

  const scrollTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });
  const backToTop = byId('back-to-top');
  const hudRingBtn = byId('hud-ring-btn');
  if (backToTop) backToTop.addEventListener('click', scrollTop);
  if (hudRingBtn) hudRingBtn.addEventListener('click', scrollTop);

  return { gnb, setMenuOpen };
}
