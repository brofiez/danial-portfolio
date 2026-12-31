/**
 * Numbered experience accordion timeline.
 */
import { byId } from '../core/dom.js';

export function initExperience(experience) {
  const expAccordion = byId('experience-accordion');
  if (!expAccordion) return;

  expAccordion.innerHTML = experience
    .map(
      (item, idx) => `
      <div class="acc-item ${idx === 0 ? 'is-open' : ''} reveal">
        <button type="button" class="acc-trigger" data-cursor="EXPAND" data-tick aria-expanded="${idx === 0}">
          <span class="acc-index">${item.index}</span>
          <span class="acc-role">${item.roleHtml || item.role}</span>
          <span class="acc-company">${item.company} · ${item.period}</span>
          <span class="acc-plus" aria-hidden="true">+</span>
        </button>
        <div class="acc-panel">
          <div class="acc-panel-inner">
            <div>
              <p class="acc-summary">${item.summary}</p>
              <ul class="acc-highlights">${item.highlights.map((h) => `<li>${h}</li>`).join('')}</ul>
            </div>
            <div class="acc-meta-col">
              <div>
                <span class="micro-label">PERIOD &amp; LOCATION</span>
                <div class="acc-period-val">${item.period} · ${item.location}</div>
              </div>
              <div class="acc-tags">${item.stack.map((s) => `<span class="tag">${s}</span>`).join('')}</div>
            </div>
          </div>
        </div>
      </div>`
    )
    .join('');

  expAccordion.querySelectorAll('.acc-trigger').forEach((btn) => {
    btn.addEventListener('click', () => {
      const parent = btn.closest('.acc-item');
      const wasOpen = parent.classList.contains('is-open');
      expAccordion.querySelectorAll('.acc-item').forEach((el) => {
        el.classList.remove('is-open');
        el.querySelector('.acc-trigger').setAttribute('aria-expanded', 'false');
      });
      if (!wasOpen) {
        parent.classList.add('is-open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });
}
