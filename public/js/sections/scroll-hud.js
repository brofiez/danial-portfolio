/**
 * Scroll choreography: square progress ring, HUD tone flip, docked emblem, and manifesto word scrub.
 */
import { byId } from '../core/dom.js';
import { clamp } from '../core/math.js';
import { revealVisibleNow } from '../core/observer.js';

export function initScrollHud({ gnb, manifestoWordNodes }) {
  const scrollRingFg = byId('scroll-ring-fg');
  const hudPct = byId('hud-pct');
  const hudSectionLabel = byId('hud-section-label');
  const dockedEmblem = byId('docked-emblem');
  const heroPip = byId('hero-pip');
  const manifestoSection = byId('manifesto');
  const manifestoBadgeDot = document.querySelector('#manifesto-badge span');
  const toneSections = Array.from(document.querySelectorAll('[data-tone]'));

  function findSectionAtY(targetY) {
    let closest = toneSections[0];
    let minDist = Infinity;
    for (const sec of toneSections) {
      const r = sec.getBoundingClientRect();
      if (r.top <= targetY && r.bottom >= targetY) return sec;
      const dist = Math.min(Math.abs(r.top - targetY), Math.abs(r.bottom - targetY));
      if (dist < minDist) {
        minDist = dist;
        closest = sec;
      }
    }
    return closest;
  }

  function handleScroll() {
    const sy = window.scrollY;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const pct = clamp(sy / maxScroll, 0, 1);

    // Pixel square progress border (perimeter = 4 * 32 = 128)
    if (scrollRingFg) scrollRingFg.style.strokeDashoffset = (128 * (1 - pct)).toFixed(2);
    if (hudPct) hudPct.textContent = `${Math.round(pct * 100)}%`;

    // Determine cream/bordo/green HUD tone robustly (even across pixel dividers)
    const atBottom = sy >= maxScroll - 24;
    const hudSec = atBottom ? toneSections[toneSections.length - 1] : findSectionAtY(window.innerHeight - 36);
    if (hudSec) {
      document.body.dataset.hudTone = hudSec.dataset.tone;
    }

    // Dock 3D emblem & collapse PIP past hero (hide once at Contact/Footer to avoid covering DANIAL®)
    const pastHero = sy > window.innerHeight * 0.55;
    const inContactOrFooter = Boolean(hudSec && (hudSec.id === 'contact' || hudSec.tagName === 'FOOTER'));
    if (dockedEmblem) dockedEmblem.classList.toggle('is-visible', pastHero && !inContactOrFooter);
    if (gnb) gnb.classList.toggle('is-scrolled', pastHero);
    if (heroPip) heroPip.classList.toggle('is-hidden', sy > window.innerHeight * 0.35);

    // Active section label near viewport center (or footer at bottom)
    const labelSec = atBottom ? toneSections[toneSections.length - 1] : findSectionAtY(window.innerHeight * 0.45);
    if (labelSec && hudSectionLabel) {
      hudSectionLabel.textContent = labelSec.dataset.hudName || 'PORTFOLIO';
    }

    revealVisibleNow();

    // Scroll-scrubbed Manifesto word reveal
    if (manifestoSection) {
      const mr = manifestoSection.getBoundingClientRect();
      const progress = clamp((window.innerHeight * 0.88 - mr.top) / (mr.height * 0.56), 0, 1);
      const total = manifestoWordNodes.length;
      manifestoWordNodes.forEach((w, i) => {
        const thresh = i / total;
        const op = progress >= thresh ? 1 : 0.38 + Math.max(0, (progress - thresh + 0.1) / 0.1) * 0.62;
        w.style.opacity = clamp(op, 0.38, 1).toFixed(2);
      });
      if (manifestoBadgeDot) {
        manifestoBadgeDot.style.transform = `scale(${(1 + progress * 1.8).toFixed(2)})`;
      }
    }
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  window.addEventListener('hashchange', () => setTimeout(handleScroll, 60));
  window.addEventListener('load', () => setTimeout(handleScroll, 80));

  handleScroll();
  return { dockedEmblem, handleScroll };
}
