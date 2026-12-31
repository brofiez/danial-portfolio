/**
 * Selected Side Projects section: filter bar, thumbnail matrix, editorial stack, and case-study modals.
 */
import { byId, bindCardActivation } from '../core/dom.js';
import { observeReveals } from '../core/observer.js';
import { bindInteractions } from '../components/cursor.js';
import { renderFilterBar } from '../components/filter-bar.js';
import { openModal } from '../components/modal.js';
import { drawProjectVisual } from '../graphics/project-visuals.js';

export function initWorks(projects) {
  const categories = ['All', ...new Set(projects.map((p) => p.category))];
  let activeCategory = 'All';

  const projectFilters = byId('project-filters');
  const worksMatrix = byId('works-matrix');
  const worksStack = byId('works-stack');
  const projectCanvases = [];

  function renderFilters() {
    renderFilterBar(
      projectFilters,
      categories.map((cat) => ({ value: cat, label: cat })),
      activeCategory,
      (cat) => {
        activeCategory = cat;
        renderFilters();
        renderWorks();
      },
      { cursorLabel: 'FILTER' }
    );
  }

  function renderWorks() {
    projectCanvases.length = 0;
    if (!worksMatrix || !worksStack) return;

    const list = activeCategory === 'All' ? projects : projects.filter((p) => p.category === activeCategory);

    // Overview matrix
    worksMatrix.innerHTML = list
      .map(
        (p) => `
        <a href="#work-${p.id}" class="matrix-tile" data-cursor="JUMP" data-tick>
          <div class="matrix-visual">
            <canvas class="matrix-mini-canvas" data-vtype="${p.visualType}" data-p0="${p.palette[0]}" data-p1="${p.palette[1]}" data-p2="${p.palette[2]}" width="112" height="52"></canvas>
          </div>
          <div class="matrix-meta">
            <span>${p.index} · ${p.title}</span>
            <span class="matrix-year">${p.year}</span>
          </div>
        </a>`
      )
      .join('');

    worksMatrix.querySelectorAll('.matrix-mini-canvas').forEach((c) => {
      const ctx = c.getContext('2d');
      drawProjectVisual(ctx, c.width, c.height, c.dataset.vtype, [c.dataset.p0, c.dataset.p1, c.dataset.p2], 1.2, 0.5, 0.5);
    });

    // Centered Editorial Showcase Stack (low-res pixel canvas upscaled via CSS)
    worksStack.innerHTML = list
      .map(
        (p) => `
        <article class="work-feature reveal" id="work-${p.id}">
          <div class="work-media" data-project-id="${p.id}" data-cursor="VIEW" data-tick tabindex="0">
            <canvas class="work-canvas" width="224" height="132"></canvas>
            <div class="work-media-overlay">
              <div class="work-media-top">
                <span>${p.index} / ${String(list.length).padStart(2, '0')} · ${p.category.toUpperCase()}</span>
                <span>${p.year}</span>
              </div>
              <div>
                <h3 class="work-media-title">${p.titleHtml || p.title}</h3>
                <p class="work-media-tag">${p.tagline}</p>
              </div>
            </div>
          </div>
          <div class="work-caption">
            <div class="work-cap-client">${p.title}</div>
            <div class="work-cap-scope">${p.scope}</div>
            <div class="work-cap-award">${p.award}</div>
          </div>
        </article>`
      )
      .join('');

    worksStack.querySelectorAll('.work-media').forEach((mediaEl) => {
      const proj = projects.find((x) => x.id === mediaEl.dataset.projectId);
      const canvas = mediaEl.querySelector('.work-canvas');
      const state = {
        canvas,
        ctx: canvas.getContext('2d'),
        proj,
        mx: 0.5,
        my: 0.5,
        tx: 0.5,
        ty: 0.5,
      };
      projectCanvases.push(state);

      mediaEl.addEventListener('mousemove', (e) => {
        const rect = mediaEl.getBoundingClientRect();
        state.tx = (e.clientX - rect.left) / rect.width;
        state.ty = (e.clientY - rect.top) / rect.height;
        const rx = (state.ty - 0.5) * -4.5;
        const ry = (state.tx - 0.5) * 4.5;
        mediaEl.style.transform = `perspective(1100px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
      });

      mediaEl.addEventListener('mouseleave', () => {
        state.tx = 0.5;
        state.ty = 0.5;
        mediaEl.style.transform = 'perspective(1100px) rotateX(0deg) rotateY(0deg)';
      });

      bindCardActivation(mediaEl, () => {
        openModal(`
          <span class="micro-label">${proj.index} · ${proj.category} · ${proj.year}</span>
          <h3 class="modal-title" id="modal-title">${proj.titleHtml || proj.title}</h3>
          <div class="modal-body">
            <p>${proj.description}</p>
            <span class="micro-label" style="margin-top:8px;">HIGHLIGHTS</span>
            <ul class="modal-list">${proj.highlights.map((h) => `<li>${h}</li>`).join('')}</ul>
            <div class="acc-tags">${proj.tech.map((t) => `<span class="tag">${t}</span>`).join('')}</div>
            <div class="modal-actions">
              <a class="btn-pill btn-pill-light magnetic" href="${proj.liveUrl}" target="_blank" rel="noreferrer" data-cursor="OPEN" data-tick>Live Project ↗</a>
              <a class="btn-pill btn-pill-outline magnetic" href="${proj.repoUrl}" target="_blank" rel="noreferrer" data-cursor="CODE" data-tick>Source Code ↗</a>
            </div>
          </div>`);
      });
    });

    observeReveals(worksStack);
    bindInteractions(worksMatrix);
    bindInteractions(worksStack);
  }

  function drawVisible(t) {
    for (const item of projectCanvases) {
      const r = item.canvas.getBoundingClientRect();
      if (r.bottom > -80 && r.top < window.innerHeight + 80) {
        item.mx += (item.tx - item.mx) * 0.08;
        item.my += (item.ty - item.my) * 0.08;
        drawProjectVisual(
          item.ctx,
          item.canvas.width,
          item.canvas.height,
          item.proj.visualType,
          item.proj.palette,
          t,
          item.mx,
          item.my
        );
      }
    }
  }

  renderFilters();
  renderWorks();
  return { drawVisible };
}
