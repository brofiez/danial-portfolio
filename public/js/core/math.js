/**
 * Reusable math and color conversion helpers.
 */
export function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}
