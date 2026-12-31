/**
 * Procedural Web Audio engine (zero-asset tactile UI ticks + ambient pad).
 */
import { byId } from './dom.js';

let audioCtx = null;
let soundOn = false;
let droneNodes = null;

export function ensureAudio() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) audioCtx = new AC();
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
}

export function playTick(freq = 540) {
  if (!soundOn || !audioCtx) return;
  try {
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.45, now + 0.02);
    gain.gain.setValueAtTime(0.018, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.022);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.026);
  } catch (_) {}
}

export function toggleAmbientDrone(enable) {
  if (!audioCtx) return;
  if (enable) {
    const osc1 = audioCtx.createOscillator();
    const osc2 = audioCtx.createOscillator();
    const filter = audioCtx.createBiquadFilter();
    const gain = audioCtx.createGain();
    osc1.type = 'sine';
    osc2.type = 'triangle';
    osc1.frequency.value = 73.42;
    osc2.frequency.value = 110.0;
    filter.type = 'lowpass';
    filter.frequency.value = 240;
    gain.gain.setValueAtTime(0.0001, audioCtx.currentTime);
    gain.gain.linearRampToValueAtTime(0.016, audioCtx.currentTime + 1.0);
    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain).connect(audioCtx.destination);
    osc1.start();
    osc2.start();
    droneNodes = { osc1, osc2, gain };
  } else if (droneNodes) {
    const { osc1, osc2, gain } = droneNodes;
    gain.gain.linearRampToValueAtTime(0.0001, audioCtx.currentTime + 0.35);
    setTimeout(() => {
      try { osc1.stop(); osc2.stop(); } catch (_) {}
    }, 400);
    droneNodes = null;
  }
}

export function initAudioToggle(toggleId = 'sound-toggle', labelId = 'sound-label') {
  const soundToggle = byId(toggleId);
  const soundLabel = byId(labelId);
  if (!soundToggle || !soundLabel) return;

  soundToggle.addEventListener('click', () => {
    ensureAudio();
    soundOn = !soundOn;
    soundToggle.classList.toggle('is-on', soundOn);
    soundToggle.setAttribute('aria-pressed', String(soundOn));
    soundLabel.textContent = soundOn ? 'SOUND ON' : 'SOUND OFF';
    toggleAmbientDrone(soundOn);
    if (soundOn) playTick(720);
  });
}
