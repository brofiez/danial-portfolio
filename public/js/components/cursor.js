/**
 * Kinetic pixel cursor, magnetic pull targets, and click ripple effect.
 */
import { byId } from '../core/dom.js';
import { playTick } from '../core/audio.js';

const curDot = byId('cur-dot');
const curRing = byId('cur-ring');
const curLabel = byId('cur-label');

export const pointerState = {
  x: window.innerWidth / 2,
  y: window.innerHeight / 2,
  vx: 0,
  vy: 0,
  active: false,
  movedCloud: false,
};

const ringPos = { x: pointerState.x, y: pointerState.y };
const moveListeners = [];

export function onPointerMove(listener) {
  moveListeners.push(listener);
}

export function resetCursor() {
  if (curRing) curRing.classList.remove('is-expanded', 'is-pressed');
  if (curDot) curDot.style.opacity = '';
  if (curLabel) curLabel.textContent = '';
}

export function bindInteractions(root = document) {
  root.querySelectorAll('[data-cursor]').forEach((el) => {
    if (el.dataset.curBound) return;
    el.dataset.curBound = '1';
    el.addEventListener('mouseenter', () => {
      if (curLabel) curLabel.textContent = el.dataset.cursor || '';
      if (curRing) curRing.classList.add('is-expanded');
      if (el.hasAttribute('data-tick')) playTick(580);
    });
    el.addEventListener('mouseleave', () => {
      if (curRing) curRing.classList.remove('is-expanded');
    });
  });

  root.querySelectorAll('.magnetic, .magnetic-strong').forEach((el) => {
    if (el.dataset.magBound) return;
    el.dataset.magBound = '1';
    const strength = el.classList.contains('magnetic-strong') ? 0.28 : 0.18;
    el.addEventListener('mousemove', (e) => {
      const r = el.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) * strength;
      const dy = (e.clientY - (r.top + r.height / 2)) * strength;
      el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
    });
    el.addEventListener('mouseleave', () => {
      el.style.transform = 'translate3d(0, 0, 0)';
    });
  });
}

export function initCursor() {
  window.addEventListener('mousemove', (e) => {
    pointerState.vx = e.clientX - pointerState.x;
    pointerState.vy = e.clientY - pointerState.y;
    pointerState.x = e.clientX;
    pointerState.y = e.clientY;
    if (!pointerState.active) {
      pointerState.active = true;
      ringPos.x = pointerState.x;
      ringPos.y = pointerState.y;
      document.body.classList.add('has-pointer');
    }
    pointerState.movedCloud = true;

    if (curDot) {
      curDot.style.transform = `translate3d(${pointerState.x}px, ${pointerState.y}px, 0)`;
    }

    for (const fn of moveListeners) {
      fn(pointerState);
    }
  });

  window.addEventListener('mousedown', (e) => {
    if (curRing) curRing.classList.add('is-pressed');
    const rip = document.createElement('span');
    rip.className = 'click-ripple';
    rip.style.left = `${e.clientX}px`;
    rip.style.top = `${e.clientY}px`;
    document.body.appendChild(rip);
    setTimeout(() => rip.remove(), 480);
  });

  window.addEventListener('mouseup', () => {
    if (curRing) curRing.classList.remove('is-pressed');
  });
}

export function stepCursorRing() {
  if (!curRing) return;
  ringPos.x += (pointerState.x - ringPos.x) * 0.16;
  ringPos.y += (pointerState.y - ringPos.y) * 0.16;
  curRing.style.transform = `translate3d(${Math.round(ringPos.x)}px, ${Math.round(ringPos.y)}px, 0)`;
}
