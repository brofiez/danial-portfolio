/**
 * Bayer-dithered 3D icosahedron sculpture renderer (reused for Hero & Docked Emblem).
 */
import { byId } from '../core/dom.js';
import { playTick } from '../core/audio.js';
import { BAYER4, POLY_RAMP } from '../core/palette.js';

const PHI = (1 + Math.sqrt(5)) / 2;

const RAW_VERTS = [
  [-1,  PHI, 0], [ 1,  PHI, 0], [-1, -PHI, 0], [ 1, -PHI, 0],
  [ 0, -1,  PHI], [ 0,  1,  PHI], [ 0, -1, -PHI], [ 0,  1, -PHI],
  [ PHI, 0, -1], [ PHI, 0,  1], [-PHI, 0, -1], [-PHI, 0,  1],
];

const FACES = [
  [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
  [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
  [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
  [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1],
];

export function render3DPoly(ctx, size, rx, ry) {
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, size, size);
  const scale = size * 0.25;
  const cx = size / 2;
  const cy = size / 2;
  const cosX = Math.cos(rx);
  const sinX = Math.sin(rx);
  const cosY = Math.cos(ry);
  const sinY = Math.sin(ry);

  const projected = RAW_VERTS.map(([x, y, z]) => {
    const x1 = x * cosY - z * sinY;
    const z1 = x * sinY + z * cosY;
    const y2 = y * cosX - z1 * sinX;
    const z2 = y * sinX + z1 * cosX;
    const persp = 4.6 / (4.6 - z2);
    return { x: cx + x1 * scale * persp, y: cy + y2 * scale * persp, z: z2, vx: x1, vy: y2, vz: z2 };
  });

  const sortedFaces = FACES
    .map((f, idx) => {
      const a = projected[f[0]];
      const b = projected[f[1]];
      const c = projected[f[2]];
      const ux = b.vx - a.vx, uy = b.vy - a.vy, uz = b.vz - a.vz;
      const wx = c.vx - a.vx, wy = c.vy - a.vy, wz = c.vz - a.vz;
      const nx = uy * wz - uz * wy;
      const ny = uz * wx - ux * wz;
      const nz = ux * wy - uy * wx;
      const len = Math.hypot(nx, ny, nz) || 1;
      return { a, b, c, idx, z: (a.z + b.z + c.z) / 3, nx: nx / len, ny: ny / len, nz: nz / len };
    })
    .filter((f) => f.nz > -0.12)
    .sort((p, q) => p.z - q.z);

  // Encode luminance in grayscale, then quantize through the Bayer palette ramp
  for (const f of sortedFaces) {
    const light1 = Math.max(0, f.nx * -0.45 + f.ny * -0.55 + f.nz * 0.72);
    const light2 = Math.max(0, f.nx * 0.65 + f.ny * 0.35 + f.nz * 0.5);
    const lum = Math.min(255, Math.floor((light1 * 0.72 + light2 * 0.36 + (f.idx % 3 === 0 ? 0.08 : 0)) * 255));
    ctx.beginPath();
    ctx.moveTo(f.a.x, f.a.y);
    ctx.lineTo(f.b.x, f.b.y);
    ctx.lineTo(f.c.x, f.c.y);
    ctx.closePath();
    ctx.fillStyle = `rgb(${lum},${lum},${lum})`;
    ctx.fill();
    ctx.strokeStyle = 'rgb(255,255,255)';
    ctx.lineWidth = 0.7;
    ctx.stroke();
  }

  const frame = ctx.getImageData(0, 0, size, size);
  const d = frame.data;
  const maxStep = POLY_RAMP.length - 1;
  for (let y = 0; y < size; y++) {
    const bRow = BAYER4[y & 3];
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;
      if (d[i + 3] < 120) {
        d[i + 3] = 0;
        continue;
      }
      const t = d[i] / 255;
      const scaled = t * maxStep;
      const base = Math.min(maxStep - 1, Math.floor(scaled));
      const frac = scaled - base;
      const thresh = (bRow[x & 3] + 0.5) / 16;
      const rgb = POLY_RAMP[frac > thresh ? base + 1 : base];
      d[i] = rgb[0];
      d[i + 1] = rgb[1];
      d[i + 2] = rgb[2];
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(frame, 0, 0);
}

export function createSculptureController(triggerId = 'hero-centerpiece') {
  const state = { rx: 0.4, ry: 0.3, vrx: 0, vry: 0.008 };
  const trigger = byId(triggerId);

  if (trigger) {
    trigger.addEventListener('click', () => {
      state.vry += 0.16;
      state.vrx += (Math.random() - 0.5) * 0.09;
      playTick(520);
    });
  }

  function step(ptrX, ptrY) {
    const targetRx = (ptrY / window.innerHeight - 0.5) * 1.1;
    const targetRy = (ptrX / window.innerWidth - 0.5) * 1.4;
    state.vry *= 0.96;
    state.vrx *= 0.96;
    state.rx += (targetRx - state.rx) * 0.04 + state.vrx;
    state.ry += 0.006 + (targetRy - state.ry) * 0.02 + state.vry;
    return state;
  }

  return { state, step };
}
