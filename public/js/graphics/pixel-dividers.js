/**
 * Renders Bayer-dithered pixel transition bands between differently toned sections.
 */
import { hexToRgb } from '../core/math.js';
import { fillBayerBlock } from './pixel-primitives.js';

export function renderPixelDividers() {
  const dividerCanvases = Array.from(document.querySelectorAll('.pixel-divider'));
  const scale = 3;
  const blockPx = 6;

  dividerCanvases.forEach((c, dIdx) => {
    const rect = c.getBoundingClientRect();
    const w = Math.max(80, Math.ceil((rect.width || window.innerWidth) / scale));
    const h = Math.max(20, Math.ceil((rect.height || 76) / scale));
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d', { alpha: false });
    const img = ctx.createImageData(w, h);
    const buf = img.data;

    const topRgb = hexToRgb(c.dataset.top || '#F5DABF');
    const botRgb = hexToRgb(c.dataset.bottom || '#0F3D3A');
    const accRgb = hexToRgb(c.dataset.accent || '#6C151E');

    const cols = Math.ceil(w / blockPx);
    const rows = Math.ceil(h / blockPx);

    for (let by = 0; by < rows; by++) {
      const v = (by + 0.5) / rows;
      for (let bx = 0; bx < cols; bx++) {
        const wave =
          Math.sin(bx * 0.28 + dIdx * 1.9) * 0.22 +
          Math.cos(bx * 0.61 - dIdx * 0.7) * 0.14;
        const progress = v + wave;
        let density = 0;
        if (progress >= 0.78) density = 1.0;
        else if (progress >= 0.56) density = 0.75;
        else if (progress >= 0.36) density = 0.5;
        else if (progress >= 0.18) density = 0.25;

        const accentHit =
          density > 0.2 && density < 0.8 && Math.sin(bx * 0.85 + by * 1.7 + dIdx * 3.1) > 0.72;

        fillBayerBlock(buf, w, h, bx, by, blockPx, density, botRgb, topRgb, accRgb, accentHit, false);
      }
    }
    ctx.putImageData(img, 0, 0);
  });
}
