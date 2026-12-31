/**
 * Pixelated generative canvas artwork used by project cards, matrix thumbnails, and the hero PIP.
 */
import { BAYER4 } from '../core/palette.js';
import { drawPixelDot } from './pixel-primitives.js';

export function drawProjectVisual(ctx, w, h, type, palette, t, mx, my) {
  ctx.imageSmoothingEnabled = false;
  const [c1] = palette;

  // Deep palette background
  ctx.fillStyle = '#092624';
  ctx.fillRect(0, 0, w, h);

  // Subtle Bayer dither backdrop band
  ctx.fillStyle = c1;
  for (let y = 0; y < h; y += 4) {
    for (let x = (y % 8 === 0 ? 0 : 2); x < w; x += 4) {
      if (((x + y) / 4) % 2 === 0) ctx.fillRect(x, y, 2, 2);
    }
  }

  const cx = w * (0.5 + (mx - 0.5) * 0.28);
  const cy = h * (0.5 + (my - 0.5) * 0.28);

  if (type === 'aurora-mesh') {
    for (let i = 0; i < 6; i++) {
      const col = i % 2 === 0 ? '#6C151E' : '#F5DABF';
      for (let x = 0; x < w; x += 3) {
        const y =
          cy +
          Math.sin(x * 0.032 + t * 1.15 + i * 0.85) * (16 + i * 4.2) +
          Math.cos(x * 0.018 - t * 0.7) * 9;
        drawPixelDot(ctx, x, y, i % 2 === 0 ? 3 : 2, col);
      }
    }
    for (let y = 0; y < h; y += 3) {
      for (let x = 0; x < w; x += 3) {
        const d = Math.hypot(x - cx, y - cy);
        if (d < w * 0.24) {
          const k = 1 - d / (w * 0.24);
          const thresh = BAYER4[(y / 3) & 3][(x / 3) & 3] / 16;
          if (k * 0.75 > thresh) {
            ctx.fillStyle = d < w * 0.1 ? '#F5DABF' : '#6C151E';
            ctx.fillRect(x, y, 3, 3);
          }
        }
      }
    }
  } else if (type === 'orbital-grid') {
    ctx.fillStyle = 'rgba(245, 218, 191, 0.14)';
    for (let x = 0; x < w; x += 16) ctx.fillRect(x, 0, 1, h);
    for (let y = 0; y < h; y += 16) ctx.fillRect(0, y, w, 1);

    for (let r = 14; r <= Math.min(w, h) * 0.56; r += 12) {
      const col = r % 24 === 14 ? '#F5DABF' : '#6C151E';
      const steps = Math.max(24, Math.floor(r * 2.2));
      for (let s = 0; s < steps; s++) {
        const a = (s / steps) * Math.PI * 2 + t * (r % 24 === 14 ? 0.25 : -0.2);
        const rr = r + Math.sin(t * 1.4 + r) * 2;
        drawPixelDot(ctx, cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, 2, col);
      }
    }
  } else if (type === 'kinetic-wave') {
    const bars = 24;
    const bw = Math.floor(w / bars);
    for (let i = 0; i < bars; i++) {
      const bx = i * bw;
      const dist = Math.abs(bx + bw * 0.5 - cx) / w;
      const amp = Math.max(0.2, 1 - dist * 1.5);
      const rawH = (Math.sin(t * 2.0 + i * 0.45) * 0.42 + 0.58) * h * 0.62 * amp;
      const cells = Math.max(2, Math.floor(rawH / 4));
      for (let j = -cells; j <= cells; j++) {
        const py = Math.floor(h / 2) + j * 4;
        const ratio = Math.abs(j) / Math.max(1, cells);
        ctx.fillStyle = ratio > 0.68 ? '#F5DABF' : ratio > 0.32 ? '#6C151E' : '#0F3D3A';
        ctx.fillRect(bx + 1, py, Math.max(2, bw - 2), 3);
      }
    }
  } else {
    for (let i = 0; i < 7; i++) {
      const angle = t * 0.4 + i * 0.42;
      const rx = 24 + i * 10;
      const ry = 11 + i * 5.5;
      const cosA = Math.cos(angle);
      const sinA = Math.sin(angle);
      const col = i % 2 === 0 ? '#F5DABF' : '#6C151E';
      for (let s = 0; s < 56; s++) {
        const a = (s / 56) * Math.PI * 2;
        const ex = Math.cos(a) * rx;
        const ey = Math.sin(a) * ry;
        drawPixelDot(ctx, cx + ex * cosA - ey * sinA, cy + ex * sinA + ey * cosA, 2, col);
      }
    }
  }
}
