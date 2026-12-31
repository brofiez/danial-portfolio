/**
 * Reusable Bayer-dithered pixel cloud background engine (Hero & Contact sections).
 */
import { byId } from '../core/dom.js';
import { PAL } from '../core/palette.js';
import { fillBayerBlock } from './pixel-primitives.js';

export function createPixelCloud(canvasId, options) {
  const canvas = byId(canvasId);
  if (!canvas) return null;
  const ctx = canvas.getContext('2d', { alpha: false });
  const ditherScale = options.ditherScale || 3; // CSS px per dither dot
  const blockPx = options.blockPx || 7;         // Logical dots per macro block (~21px blocks)
  let w = 1;
  let h = 1;
  let imgData = null;

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    w = Math.max(80, Math.ceil(rect.width / ditherScale));
    h = Math.max(60, Math.ceil(rect.height / ditherScale));
    canvas.width = w;
    canvas.height = h;
    imgData = ctx.createImageData(w, h);
  }

  function draw(time, ptrX, ptrY, ptrActive) {
    if (!imgData) return;
    const rect = canvas.parentElement.getBoundingClientRect();
    if (rect.bottom < -120 || rect.top > window.innerHeight + 120) return;

    const dataBuf = imgData.data;
    const cols = Math.ceil(w / blockPx);
    const rows = Math.ceil(h / blockPx);

    // Map pointer into section-local macro-block space
    const localU = ptrActive ? (ptrX - rect.left) / Math.max(1, rect.width) : -10;
    const localV = ptrActive ? (ptrY - rect.top) / Math.max(1, rect.height) : -10;
    const pBx = localU * cols;
    const pBy = localV * rows;

    const rx = options.clearX || 0.42;
    const ry = options.clearY || 0.37;
    const edgeWeight = options.edgeWeight || 1.18;
    const topBoost = options.topBoost || 0.24;
    const bottomBoost = options.bottomBoost !== undefined ? options.bottomBoost : topBoost;

    for (let by = 0; by < rows; by++) {
      const v = (by + 0.5) / rows;
      const dy = (v - 0.5) / ry;

      for (let bx = 0; bx < cols; bx++) {
        const u = (bx + 0.5) / cols;
        const dx = (u - 0.5) / rx;

        // Elliptical distance from open Cream center
        const radial = Math.sqrt(dx * dx + dy * dy);

        // Layered organic pixel-cloud wave
        const n1 = Math.sin(bx * 0.21 + time * 0.35 + options.seed) * Math.cos(by * 0.23 - time * 0.22);
        const n2 = Math.sin((bx * 0.37 - by * 0.29) + time * 0.42) * 0.55;
        const n3 = Math.cos((bx * 0.13 + by * 0.19) - time * 0.18 + options.seed) * 0.65;
        const cloud = (n1 + n2 + n3) * 0.24;

        // Extra canopy along top/bottom perimeter
        const perimeterBoost =
          (v < 0.2 ? (0.2 - v) * topBoost * 4.5 : 0) +
          (v > 0.84 ? (v - 0.84) * bottomBoost * 3.8 : 0);

        // Subtle interactive cursor ripple near edges
        let cursorRipple = 0;
        let cursorBordoBias = 0;
        if (ptrActive && localU >= 0 && localU <= 1 && localV >= 0 && localV <= 1) {
          const cd = Math.hypot(bx - pBx, by - pBy);
          if (cd < 5.5) {
            const k = 1 - cd / 5.5;
            cursorRipple = k * 0.42;
            cursorBordoBias = k * 1.15;
          }
        }

        let rawCov = (radial - 0.84 + cloud + perimeterBoost) * edgeWeight + cursorRipple * (radial > 0.52 ? 1 : 0.35);
        if (options.fadeBottom && v > 0.86) {
          rawCov *= Math.max(0, (1 - v) / 0.14);
        }

        // Quantize into 5 stepped Bayer-dither levels for crisp macro-pixel clusters
        let density = 0;
        if (rawCov >= 0.86) density = 1.0;
        else if (rawCov >= 0.62) density = 0.78;
        else if (rawCov >= 0.38) density = 0.50;
        else if (rawCov >= 0.16) density = 0.24;

        // Choose Green (#0F3D3A) vs Bordo (#6C151E) cluster harmony
        const colorWave =
          Math.sin(u * 4.4 + v * 2.3 + time * 0.12 + options.seed) +
          Math.cos(u * 2.7 - v * 4.6) * 0.72 +
          cursorBordoBias;
        const useBordo = colorWave > 0.36;
        const isSeam = Math.abs(colorWave - 0.36) < 0.24;
        const ink = useBordo ? PAL.bordo : PAL.green;
        const altInk = useBordo ? PAL.green : PAL.bordo;

        fillBayerBlock(
          dataBuf,
          w,
          h,
          bx,
          by,
          blockPx,
          density,
          ink,
          PAL.cream,
          altInk,
          isSeam && density > 0.5,
          true
        );
      }
    }

    ctx.putImageData(imgData, 0, 0);
  }

  resize();
  return { resize, draw };
}
