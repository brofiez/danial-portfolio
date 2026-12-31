/**
 * Global ambient cursor-reactive pixel motes canvas.
 */
import { byId } from '../core/dom.js';

export function createAmbientDust(canvasId = 'ambient-canvas') {
  const ambCanvas = byId(canvasId);
  if (!ambCanvas) return { resize() {}, draw() {} };
  const ambCtx = ambCanvas.getContext('2d');
  let aw = 0;
  let ah = 0;
  let dust = [];

  function resize() {
    aw = ambCanvas.width = window.innerWidth;
    ah = ambCanvas.height = window.innerHeight;
    const count = Math.min(54, Math.floor((aw * ah) / 26000));
    dust = Array.from({ length: count }, (_, idx) => ({
      x: Math.random() * aw,
      y: Math.random() * ah,
      vx: (Math.random() - 0.5) * 0.2,
      vy: 0.12 + Math.random() * 0.32,
      size: idx % 3 === 0 ? 4 : 3,
      bordo: idx % 3 === 0,
      alpha: 0.22 + Math.random() * 0.34,
    }));
  }

  function draw(ptr) {
    const tone = document.body.dataset.hudTone || 'cream';
    const isDarkBand = tone === 'bordo' || tone === 'green';
    ambCtx.clearRect(0, 0, aw, ah);

    for (const p of dust) {
      const dx = p.x - ptr.x;
      const dy = p.y - ptr.y;
      const dist = Math.hypot(dx, dy);
      if (ptr.active && dist < 120 && dist > 1) {
        const f = ((120 - dist) / 120) * 0.35;
        p.vx += (dx / dist) * f;
        p.vy += (dy / dist) * f;
      }
      p.vx *= 0.965;
      p.vy = p.vy * 0.965 + 0.012;
      p.x += p.vx;
      p.y += p.vy;
      if (p.y > ah + 6) { p.y = -6; p.x = Math.random() * aw; }
      if (p.x < -6) p.x = aw + 6;
      if (p.x > aw + 6) p.x = -6;

      if (isDarkBand) {
        ambCtx.fillStyle = `rgba(245, 218, 191, ${p.alpha})`;
      } else {
        ambCtx.fillStyle = p.bordo
          ? `rgba(108, 21, 30, ${p.alpha * 0.72})`
          : `rgba(15, 61, 58, ${p.alpha * 0.62})`;
      }
      ambCtx.fillRect(Math.round(p.x / 3) * 3, Math.round(p.y / 3) * 3, p.size, p.size);
    }
  }

  resize();
  return { resize, draw };
}
