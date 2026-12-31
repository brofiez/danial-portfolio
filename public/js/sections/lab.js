/**
 * Interactive Pixel Cursor Lab (Vector Field, Dithered Ribbon, Pixel Swarm).
 */
import { byId, setText } from '../core/dom.js';
import { playTick } from '../core/audio.js';
import { renderFilterBar } from '../components/filter-bar.js';
import { drawBresenham } from '../graphics/pixel-primitives.js';

const LAB_SCALE = 4;

export function initLab(labExperiments) {
  const labTabs = byId('lab-tabs');
  const labStage = byId('lab-stage');
  const labCanvas = byId('lab-canvas');
  if (!labStage || !labCanvas) return { resize() {}, drawIfVisible() {} };

  const labCtx = labCanvas.getContext('2d');
  const labPointer = { x: 0.5, y: 0.5, px: 120, py: 70, down: false, inside: false };
  let activeLabIdx = 0;
  let swarmPts = [];

  function resize() {
    const rect = labStage.getBoundingClientRect();
    labCanvas.width = Math.max(96, Math.floor(rect.width / LAB_SCALE));
    labCanvas.height = Math.max(72, Math.floor(rect.height / LAB_SCALE));
    swarmPts = Array.from({ length: 78 }, () => ({
      x: Math.random() * labCanvas.width,
      y: Math.random() * labCanvas.height,
      vx: (Math.random() - 0.5) * 0.65,
      vy: (Math.random() - 0.5) * 0.65,
      hue: Math.random() > 0.42 ? '#F5DABF' : '#B83D4A',
    }));
  }

  function renderTabs() {
    const active = labExperiments[activeLabIdx];
    setText('lab-active-tag', active.tag);
    setText('lab-active-title', active.title);
    setText('lab-active-desc', active.subtitle);
    setText('lab-counter', `${active.index} / 0${labExperiments.length}`);

    renderFilterBar(
      labTabs,
      labExperiments.map((exp, idx) => ({ value: idx, label: `${exp.index} ${exp.title}` })),
      activeLabIdx,
      (val) => {
        activeLabIdx = Number(val);
        renderTabs();
      },
      { cursorLabel: 'SWITCH' }
    );
  }

  function updateLabPointer(clientX, clientY) {
    const r = labStage.getBoundingClientRect();
    labPointer.x = (clientX - r.left) / r.width;
    labPointer.y = (clientY - r.top) / r.height;
    labPointer.px = labPointer.x * labCanvas.width;
    labPointer.py = labPointer.y * labCanvas.height;
    labPointer.inside = true;
  }

  labStage.addEventListener('mousemove', (e) => updateLabPointer(e.clientX, e.clientY));
  labStage.addEventListener('mouseleave', () => { labPointer.inside = false; labPointer.down = false; });
  labStage.addEventListener('mousedown', () => { labPointer.down = true; playTick(440); });
  window.addEventListener('mouseup', () => { labPointer.down = false; });

  labStage.addEventListener(
    'touchstart',
    (e) => {
      if (e.touches[0]) {
        updateLabPointer(e.touches[0].clientX, e.touches[0].clientY);
        labPointer.down = true;
        playTick(440);
      }
    },
    { passive: true }
  );
  labStage.addEventListener(
    'touchmove',
    (e) => {
      if (e.touches[0]) updateLabPointer(e.touches[0].clientX, e.touches[0].clientY);
    },
    { passive: true }
  );
  labStage.addEventListener('touchend', () => { labPointer.down = false; labPointer.inside = false; });

  function draw(t) {
    const w = labCanvas.width;
    const h = labCanvas.height;
    const mode = labExperiments[activeLabIdx].mode;
    const px = labPointer.inside ? labPointer.px : w * (0.5 + Math.cos(t * 0.8) * 0.25);
    const py = labPointer.inside ? labPointer.py : h * (0.5 + Math.sin(t * 0.6) * 0.22);

    labCtx.imageSmoothingEnabled = false;
    labCtx.fillStyle = mode === 'swarm' ? 'rgba(9, 38, 36, 0.34)' : '#092624';
    labCtx.fillRect(0, 0, w, h);

    if (mode === 'vectors') {
      const cols = 16;
      const rows = 8;
      const sx = w / (cols + 1);
      const sy = h / (rows + 1);
      for (let r = 1; r <= rows; r++) {
        for (let c = 1; c <= cols; c++) {
          const x = c * sx;
          const y = r * sy;
          const angle = Math.atan2(py - y, px - x);
          const dist = Math.hypot(px - x, py - y);
          const power = Math.max(0.25, 1 - dist / (w * 0.38));
          const len = 3 + power * 5;
          const x0 = x - Math.cos(angle) * len * 0.4;
          const y0 = y - Math.sin(angle) * len * 0.4;
          const x1 = x + Math.cos(angle) * len * 0.7;
          const y1 = y + Math.sin(angle) * len * 0.7;
          drawBresenham(labCtx, x0, y0, x1, y1, power > 0.66 ? '#F5DABF' : power > 0.42 ? '#A62F3B' : '#2D6A65');
          if (power > 0.72) {
            labCtx.fillStyle = '#FBF1E6';
            labCtx.fillRect(Math.round(x1), Math.round(y1), 1, 1);
          }
        }
      }
    } else if (mode === 'ribbon') {
      const ampMod = 0.45 + (1 - py / h) * 1.05;
      const freqMod = 0.02 + (px / w) * 0.045;
      for (let l = 0; l < 8; l++) {
        labCtx.fillStyle = l % 2 === 0 ? '#F5DABF' : '#962934';
        for (let x = 0; x < w; x += 2) {
          const y =
            h * 0.48 +
            Math.sin(x * freqMod + t * 1.8 + l * 0.48) * (13 * ampMod) +
            Math.cos(x * 0.024 - t * 1.1 + l * 0.3) * 7;
          labCtx.fillRect(x, Math.round(y), 2, l % 2 === 0 ? 1 : 2);
        }
      }
    } else {
      for (const p of swarmPts) {
        const dx = px - p.x;
        const dy = py - p.y;
        const d = Math.max(8, Math.hypot(dx, dy));
        const pull = labPointer.down ? 0.16 : 0.05;
        p.vx += (dx / d) * pull + (-dy / d) * 0.02;
        p.vy += (dy / d) * pull + (dx / d) * 0.02;
        p.vx *= 0.962;
        p.vy *= 0.962;
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 1 || p.x > w - 2) p.vx *= -1;
        if (p.y < 1 || p.y > h - 2) p.vy *= -1;
        labCtx.fillStyle = p.hue;
        const sz = labPointer.down ? 2 : 1;
        labCtx.fillRect(Math.round(p.x), Math.round(p.y), sz, sz);
      }
      // Pixel crosshair at gravity well
      const r = labPointer.down ? 8 : 5;
      labCtx.fillStyle = '#F5DABF';
      labCtx.fillRect(Math.round(px - r), Math.round(py), r * 2 + 1, 1);
      labCtx.fillRect(Math.round(px), Math.round(py - r), 1, r * 2 + 1);
    }
  }

  function drawIfVisible(t) {
    const lr = labStage.getBoundingClientRect();
    if (lr.bottom > -80 && lr.top < window.innerHeight + 80) {
      draw(t);
    }
  }

  resize();
  renderTabs();
  return { resize, drawIfVisible };
}
