/**
 * Application entry point.
 * Connects content data, reusable components, graphics engines, and page sections.
 */
import { profile, projects, labExperiments, experience, notes } from '../data/index.js';
import { byId } from './core/dom.js';
import { initAudioToggle } from './core/audio.js';
import { observeReveals } from './core/observer.js';
import { initPreloader } from './components/preloader.js';
import { initNavigation } from './components/navigation.js';
import {
  bindInteractions,
  initCursor,
  onPointerMove,
  pointerState,
  stepCursorRing,
} from './components/cursor.js';
import { initModal } from './components/modal.js';
import { bindCopyEmailButtons } from './components/toast.js';
import { createPixelCloud } from './graphics/pixel-cloud.js';
import { renderPixelDividers } from './graphics/pixel-dividers.js';
import { createSculptureController, render3DPoly } from './graphics/poly-3d.js';
import { drawProjectVisual } from './graphics/project-visuals.js';
import { createAmbientDust } from './graphics/ambient-dust.js';
import { createPointerParallaxHandler, populateProfileContent } from './sections/profile-content.js';
import { initWorks } from './sections/works.js';
import { initLab } from './sections/lab.js';
import { initExperience } from './sections/experience.js';
import { initNotes } from './sections/notes.js';
import { initScrollHud } from './sections/scroll-hud.js';

// 1. Preloader & audio toggle
initPreloader(profile.wordmark);
initAudioToggle();

// 2. Populate editorial content & build kinetic wordmark/manifesto nodes
const { manifestoWordNodes, ftChars } = populateProfileContent(profile);

// 3. Global chrome (nav drawer, modal, email copy buttons, cursor + parallax)
const { gnb, setMenuOpen } = initNavigation();
initModal(() => setMenuOpen(false));
bindCopyEmailButtons(profile.email, ['drawer-copy-email', 'talk-orb', 'contact-copy-link']);
onPointerMove(createPointerParallaxHandler(ftChars));
initCursor();

// 4. Graphics engines (reusable pixel clouds, dividers, 3D prism, ambient dust)
const heroCloud = createPixelCloud('hero-pixel-canvas', {
  ditherScale: 3,
  blockPx: 7,
  clearX: 0.43,
  clearY: 0.39,
  edgeWeight: 1.22,
  topBoost: 0.3,
  seed: 0.4,
});
const contactCloud = createPixelCloud('contact-pixel-canvas', {
  ditherScale: 3,
  blockPx: 7,
  clearX: 0.46,
  clearY: 0.44,
  edgeWeight: 1.0,
  topBoost: 0.22,
  bottomBoost: 0,
  fadeBottom: true,
  seed: 2.3,
});
renderPixelDividers();

const heroCanvas = byId('hero-3d-canvas');
const heroCtx = heroCanvas ? heroCanvas.getContext('2d', { willReadFrequently: true }) : null;
const miniCanvas = byId('mini-emblem-canvas');
const miniCtx = miniCanvas ? miniCanvas.getContext('2d', { willReadFrequently: true }) : null;
const pipCanvas = byId('pip-canvas');
const pipCtx = pipCanvas ? pipCanvas.getContext('2d') : null;
const sculpture = createSculptureController('hero-centerpiece');
const ambientDust = createAmbientDust('ambient-canvas');

// 5. Interactive page sections
const works = initWorks(projects);
const lab = initLab(labExperiments);
initExperience(experience);
initNotes(notes);

// 6. Scroll reveals, interactions, and HUD choreography
observeReveals();
bindInteractions();
const { dockedEmblem } = initScrollHud({ gnb, manifestoWordNodes });

window.addEventListener('resize', () => {
  ambientDust.resize();
  lab.resize();
  if (heroCloud) heroCloud.resize();
  if (contactCloud) contactCloud.resize();
  renderPixelDividers();
});

// 7. Unified animation loop
const startTime = performance.now();
let lastCloudDraw = -1000;

function tick(now) {
  const t = (now - startTime) * 0.001;

  stepCursorRing();

  // Throttle Bayer-dithered pixel clouds to ~14fps (or faster while moving)
  if (now - lastCloudDraw > 72 || (pointerState.movedCloud && now - lastCloudDraw > 32)) {
    if (heroCloud) heroCloud.draw(t, pointerState.x, pointerState.y, pointerState.active);
    if (contactCloud) contactCloud.draw(t, pointerState.x, pointerState.y, pointerState.active);
    lastCloudDraw = now;
    pointerState.movedCloud = false;
  }

  // Pixelated 3D sculpture & Hero PIP reel
  const s = sculpture.step(pointerState.x, pointerState.y);
  if (window.scrollY < window.innerHeight * 1.2) {
    if (heroCtx) render3DPoly(heroCtx, heroCanvas.width, s.rx, s.ry);
    if (pipCtx) {
      drawProjectVisual(
        pipCtx,
        pipCanvas.width,
        pipCanvas.height,
        'aurora-mesh',
        ['#0F3D3A', '#6C151E', '#F5DABF'],
        t * 1.3,
        0.5 + Math.sin(t) * 0.2,
        0.5
      );
    }
  }
  if (miniCtx && dockedEmblem && dockedEmblem.classList.contains('is-visible')) {
    render3DPoly(miniCtx, miniCanvas.width, s.rx * 0.8, s.ry * 1.1);
  }

  ambientDust.draw(pointerState);
  works.drawVisible(t);
  lab.drawIfVisible(t);

  requestAnimationFrame(tick);
}

requestAnimationFrame(tick);
