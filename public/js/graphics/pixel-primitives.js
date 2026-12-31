/**
 * Shared low-level pixel rendering primitives reused across canvas engines.
 */
import { BAYER4 } from '../core/palette.js';

export function drawPixelDot(ctx, x, y, size, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.floor(x / size) * size, Math.floor(y / size) * size, size, size);
}

export function drawBresenham(ctx, x0, y0, x1, y1, color) {
  x0 = Math.round(x0);
  y0 = Math.round(y0);
  x1 = Math.round(x1);
  y1 = Math.round(y1);
  const dx = Math.abs(x1 - x0);
  const dy = Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let err = dx - dy;
  ctx.fillStyle = color;
  while (true) {
    ctx.fillRect(x0, y0, 1, 1);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * err;
    if (e2 > -dy) { err -= dy; x0 += sx; }
    if (e2 < dx) { err += dx; y0 += sy; }
  }
}

/**
 * Fill one macro-block of an ImageData buffer using 4x4 Bayer ordered dithering.
 * Optionally weaves an alternating checkerboard accent color into the block.
 */
export function fillBayerBlock(
  buf,
  w,
  h,
  bx,
  by,
  blockPx,
  density,
  primaryRgb,
  bgRgb,
  altRgb,
  weaveAlt,
  weaveOnlyOnPrimary = false
) {
  const startX = bx * blockPx;
  const startY = by * blockPx;
  const endX = Math.min(w, startX + blockPx);
  const endY = Math.min(h, startY + blockPx);

  for (let py = startY; py < endY; py++) {
    const rowOff = py * w * 4;
    const bRow = BAYER4[py & 3];
    for (let px = startX; px < endX; px++) {
      const idx = rowOff + px * 4;
      const thresh = (bRow[px & 3] + 0.5) / 16;
      const isPrimary = density >= thresh;
      let rgb = isPrimary ? primaryRgb : bgRgb;
      if (weaveAlt && ((px + py) & 1) === 0 && (!weaveOnlyOnPrimary || isPrimary)) {
        rgb = altRgb;
      }
      buf[idx] = rgb[0];
      buf[idx + 1] = rgb[1];
      buf[idx + 2] = rgb[2];
      buf[idx + 3] = 255;
    }
  }
}
