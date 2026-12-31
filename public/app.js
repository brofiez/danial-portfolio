(() => {
  const data = window.PORTFOLIO_DATA;
  if (!data) return;
  const { profile, projects, labExperiments, experience, notes } = data;

  // =========================================================================
  // PALETTE CONSTANTS (Strictly Bordo #6C151E, Green #0F3D3A, Cream #F5DABF)
  // =========================================================================
  const PAL = {
    cream: [245, 218, 191],      // #F5DABF
    creamBright: [251, 241, 230], // #FBF1E6
    green: [15, 61, 58],         // #0F3D3A
    greenDeep: [9, 38, 36],      // #092624
    bordo: [108, 21, 30],        // #6C151E
    bordoDeep: [74, 13, 20],     // #4A0D14
    bordoLit: [154, 42, 54],     // Warm Bordo highlight for dark canvases
  };

  // Classic 4x4 Bayer Ordered Dithering Matrix (0..15 / 16)
  const BAYER4 = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5],
  ];

  function hexToRgb(hex) {
    const clean = hex.replace('#', '');
    const n = parseInt(clean, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  // =========================================================================
  // 0. PRELOADER CURTAIN
  // =========================================================================
  const preloader = document.getElementById('preloader');
  const preloaderFill = document.getElementById('preloader-fill');
  document.getElementById('preloader-mark').textContent = `${profile.wordmark}®`;
  requestAnimationFrame(() => {
    preloaderFill.style.width = '100%';
    setTimeout(() => preloader.classList.add('is-done'), 460);
  });

  // =========================================================================
  // 1. PROCEDURAL WEB AUDIO ENGINE (Zero-asset tactile UI ticks + ambient pad)
  // =========================================================================
  let audioCtx = null;
  let soundOn = false;
  let droneNodes = null;
  const soundToggle = document.getElementById('sound-toggle');
  const soundLabel = document.getElementById('sound-label');

  function ensureAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  }

  function playTick(freq = 540) {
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

  function toggleAmbientDrone(enable) {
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

  soundToggle.addEventListener('click', () => {
    ensureAudio();
    soundOn = !soundOn;
    soundToggle.classList.toggle('is-on', soundOn);
    soundToggle.setAttribute('aria-pressed', String(soundOn));
    soundLabel.textContent = soundOn ? 'SOUND ON' : 'SOUND OFF';
    toggleAmbientDrone(soundOn);
    if (soundOn) playTick(720);
  });

  // =========================================================================
  // 2. POPULATE CONTENT & MIXED CURSIVE/SOLID DOM
  // =========================================================================
  document.title = `${profile.name} — ${profile.role}`;
  document.getElementById('gnb-monogram').textContent = profile.monogram;
  document.getElementById('gnb-wordmark').textContent = `${profile.wordmark}®`;
  document.getElementById('drawer-status-text').textContent = profile.status;
  document.getElementById('drawer-copy-email').textContent = profile.email;
  document.getElementById('hud-copy').textContent = `© ${new Date().getFullYear()} ${profile.wordmark}`;
  document.getElementById('hero-left').innerHTML = profile.heroLeftHtml;
  document.getElementById('hero-right').innerHTML = profile.heroRightHtml;
  document.getElementById('hero-lead').textContent = profile.heroLead;
  document.getElementById('about-label').textContent = profile.introLabel;
  document.getElementById('about-statement').innerHTML = profile.introStatementHtml;
  document.getElementById('manifesto-label').textContent = profile.manifestoLabel;
  document.getElementById('contact-orb-email').textContent = profile.email;
  document.getElementById('contact-copy-link').textContent = profile.email;
  document.getElementById('contact-location').textContent = `${profile.location} (${profile.timezone})`;
  document.getElementById('contact-availability').textContent = profile.status;
  document.getElementById('ft-copy').textContent = `© ${new Date().getFullYear()} ${profile.name.toUpperCase()}`;

  const socialHtml = profile.socials
    .map((s) => `<a href="${s.url}" target="_blank" rel="noreferrer" data-cursor="OPEN" data-tick>${s.label} ↗</a>`)
    .join('');
  document.getElementById('drawer-socials').innerHTML = socialHtml;
  document.getElementById('contact-socials').innerHTML = socialHtml;
  document.getElementById('ft-links').innerHTML = socialHtml;

  // KPI strip
  document.getElementById('kpi-strip').innerHTML = profile.stats
    .map(
      (s) => `
      <div class="kpi-card reveal">
        <div class="kpi-val">${s.value}<span class="kpi-suffix">${s.suffix}</span></div>
        <div class="kpi-label">${s.label}</div>
      </div>`
    )
    .join('');

  // Toolkit pills
  document.getElementById('toolkit-pills').innerHTML = profile.skills
    .map((sk) => `<span class="skill-pill" data-tick>${sk}</span>`)
    .join('');

  // Scroll-scrubbed Manifesto words (mixture of solid bold + cursive italic keywords)
  const cursiveSet = new Set((profile.manifestoCursiveWords || []).map((w) => w.toLowerCase()));
  const manifestoWordsEl = document.getElementById('manifesto-words');
  manifestoWordsEl.innerHTML = profile.manifestoText
    .split(' ')
    .map((w) => {
      const isCur = cursiveSet.has(w.toLowerCase());
      return `<span class="m-word${isCur ? ' is-cursive' : ''}">${w}</span>`;
    })
    .join('');
  const manifestoWordNodes = Array.from(manifestoWordsEl.querySelectorAll('.m-word'));

  // Kinetic Monumental Footer Wordmark (alternating solid bold + cursive italic letters!)
  const ftWordmark = document.getElementById('ft-wordmark');
  ftWordmark.innerHTML =
    profile.wordmark
      .split('')
      .map((ch, idx) => `<span class="ft-char${idx % 2 === 1 ? ' is-cursive-char' : ''}">${ch}</span>`)
      .join('') + `<span class="ft-char is-reg">®</span>`;
  const ftChars = Array.from(ftWordmark.querySelectorAll('.ft-char'));

  // =========================================================================
  // 3. FLOATING PILL MENU TOGGLE
  // =========================================================================
  const gnb = document.getElementById('gnb');
  const menuToggle = document.getElementById('menu-toggle');
  const menuToggleText = document.getElementById('menu-toggle-text');
  const gnbDrawer = document.getElementById('gnb-drawer');

  function setMenuOpen(open) {
    gnb.classList.toggle('is-open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    gnbDrawer.setAttribute('aria-hidden', String(!open));
    menuToggleText.textContent = open ? 'CLOSE' : 'MENU';
  }

  menuToggle.addEventListener('click', () => setMenuOpen(!gnb.classList.contains('is-open')));
  document.querySelectorAll('[data-close-menu]').forEach((el) => {
    el.addEventListener('click', () => setMenuOpen(false));
  });
  document.getElementById('gnb-reel-btn').addEventListener('click', () => {
    document.getElementById('lab').scrollIntoView({ behavior: 'smooth' });
  });
  document.getElementById('back-to-top').addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  document.getElementById('hud-ring-btn').addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // =========================================================================
  // 4. BAYER-DITHERED PIXEL CLOUD BACKGROUND ENGINE (Hero & Contact)
  // =========================================================================
  function createPixelCloud(canvasId, options) {
    const canvas = document.getElementById(canvasId);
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

          // Extra canopy along top/bottom perimeter just like reference image
          const bottomBoost = options.bottomBoost !== undefined ? options.bottomBoost : topBoost;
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
              let rgb = PAL.cream;
              if (density > 0 && density >= thresh) {
                // Woven Green/Bordo pixel seam where color regions meet
                if (isSeam && ((px + py) & 1) === 0 && density > 0.5) {
                  rgb = altInk;
                } else {
                  rgb = ink;
                }
              }
              dataBuf[idx] = rgb[0];
              dataBuf[idx + 1] = rgb[1];
              dataBuf[idx + 2] = rgb[2];
              dataBuf[idx + 3] = 255;
            }
          }
        }
      }

      ctx.putImageData(imgData, 0, 0);
    }

    resize();
    return { resize, draw };
  }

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

  // =========================================================================
  // 5. PIXEL-DITHERED SECTION TRANSITION DIVIDERS
  // =========================================================================
  const dividerCanvases = Array.from(document.querySelectorAll('.pixel-divider'));

  function renderPixelDividers() {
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
          let d = 0;
          if (progress >= 0.78) d = 1.0;
          else if (progress >= 0.56) d = 0.75;
          else if (progress >= 0.36) d = 0.5;
          else if (progress >= 0.18) d = 0.25;

          const accentHit =
            d > 0.2 && d < 0.8 && Math.sin(bx * 0.85 + by * 1.7 + dIdx * 3.1) > 0.72;

          const sx = bx * blockPx;
          const sy = by * blockPx;
          const ex = Math.min(w, sx + blockPx);
          const ey = Math.min(h, sy + blockPx);

          for (let py = sy; py < ey; py++) {
            const bRow = BAYER4[py & 3];
            const rowOff = py * w * 4;
            for (let px = sx; px < ex; px++) {
              const idx = rowOff + px * 4;
              const thresh = (bRow[px & 3] + 0.5) / 16;
              let rgb = d >= thresh ? botRgb : topRgb;
              if (accentHit && ((px + py) & 1) === 0) {
                rgb = accRgb;
              }
              buf[idx] = rgb[0];
              buf[idx + 1] = rgb[1];
              buf[idx + 2] = rgb[2];
              buf[idx + 3] = 255;
            }
          }
        }
      }
      ctx.putImageData(img, 0, 0);
    });
  }
  renderPixelDividers();

  // =========================================================================
  // 6. PIXELATED GENERATIVE VISUALS FOR PROJECT CARDS (Strict Bordo/Green/Cream)
  // =========================================================================
  const projectCanvases = [];

  function drawPixelDot(ctx, x, y, size, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.floor(x / size) * size, Math.floor(y / size) * size, size, size);
  }

  function drawProjectVisual(ctx, w, h, type, palette, t, mx, my) {
    ctx.imageSmoothingEnabled = false;
    const [c1, c2, c3] = palette;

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
      // Pixelated glowing waves in Bordo & Cream on Deep Green
      for (let i = 0; i < 6; i++) {
        const col = i % 2 === 0 ? '#6C151E' : '#F5DABF';
        const step = 3;
        for (let x = 0; x < w; x += step) {
          const y =
            cy +
            Math.sin(x * 0.032 + t * 1.15 + i * 0.85) * (16 + i * 4.2) +
            Math.cos(x * 0.018 - t * 0.7) * 9;
          drawPixelDot(ctx, x, y, i % 2 === 0 ? 3 : 2, col);
        }
      }
      // Dithered focal halo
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
      // Stepped pixel grid + pixel concentric rings
      ctx.fillStyle = 'rgba(245, 218, 191, 0.14)';
      for (let x = 0; x < w; x += 16) ctx.fillRect(x, 0, 1, h);
      for (let y = 0; y < h; y += 16) ctx.fillRect(0, y, w, 1);

      for (let r = 14; r <= Math.min(w, h) * 0.56; r += 12) {
        const col = r % 24 === 14 ? '#F5DABF' : '#6C151E';
        const steps = Math.max(24, Math.floor(r * 2.2));
        for (let s = 0; s < steps; s++) {
          const a = (s / steps) * Math.PI * 2 + t * (r % 24 === 14 ? 0.25 : -0.2);
          const rr = r + Math.sin(t * 1.4 + r) * 2;
          const px = cx + Math.cos(a) * rr;
          const py = cy + Math.sin(a) * rr;
          drawPixelDot(ctx, px, py, 2, col);
        }
      }
    } else if (type === 'kinetic-wave') {
      // Chunky pixel equalizer columns in Bordo, Cream & Green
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
      // Pixelated tilted orbital rings in Cream & Bordo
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
          const px = cx + ex * cosA - ey * sinA;
          const py = cy + ex * sinA + ey * cosA;
          drawPixelDot(ctx, px, py, 2, col);
        }
      }
    }
  }

  // =========================================================================
  // 7. SIDE PROJECTS (Matrix + Editorial Stack + Filter)
  // =========================================================================
  const categories = ['All', ...new Set(projects.map((p) => p.category))];
  let activeCategory = 'All';
  const projectFilters = document.getElementById('project-filters');
  const worksMatrix = document.getElementById('works-matrix');
  const worksStack = document.getElementById('works-stack');

  function renderProjectFilters() {
    projectFilters.innerHTML = categories
      .map(
        (cat) => `
        <button type="button" class="filter-btn magnetic ${cat === activeCategory ? 'is-active' : ''}" data-cat="${cat}" data-cursor="FILTER" data-tick>
          ${cat}
        </button>`
      )
      .join('');
    projectFilters.querySelectorAll('.filter-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        resetCursor();
        activeCategory = btn.dataset.cat;
        renderProjectFilters();
        renderWorks();
      });
    });
    bindInteractions(projectFilters);
  }

  function renderWorks() {
    projectCanvases.length = 0;
    const list = activeCategory === 'All' ? projects : projects.filter((p) => p.category === activeCategory);

    // Overview matrix
    worksMatrix.innerHTML = list
      .map(
        (p) => `
        <a href="#work-${p.id}" class="matrix-tile" data-cursor="JUMP" data-tick>
          <div class="matrix-visual">
            <canvas class="matrix-mini-canvas" data-vtype="${p.visualType}" data-p0="${p.palette[0]}" data-p1="${p.palette[1]}" data-p2="${p.palette[2]}" width="112" height="52"></canvas>
          </div>
          <div class="matrix-meta">
            <span>${p.index} · ${p.title}</span>
            <span class="matrix-year">${p.year}</span>
          </div>
        </a>`
      )
      .join('');

    worksMatrix.querySelectorAll('.matrix-mini-canvas').forEach((c) => {
      const ctx = c.getContext('2d');
      drawProjectVisual(ctx, c.width, c.height, c.dataset.vtype, [c.dataset.p0, c.dataset.p1, c.dataset.p2], 1.2, 0.5, 0.5);
    });

    // Centered Editorial Showcase Stack (low-res pixel canvas upscaled via CSS!)
    worksStack.innerHTML = list
      .map(
        (p) => `
        <article class="work-feature reveal" id="work-${p.id}">
          <div class="work-media" data-project-id="${p.id}" data-cursor="VIEW" data-tick tabindex="0">
            <canvas class="work-canvas" width="224" height="132"></canvas>
            <div class="work-media-overlay">
              <div class="work-media-top">
                <span>${p.index} / ${String(list.length).padStart(2, '0')} · ${p.category.toUpperCase()}</span>
                <span>${p.year}</span>
              </div>
              <div>
                <h3 class="work-media-title">${p.titleHtml || p.title}</h3>
                <p class="work-media-tag">${p.tagline}</p>
              </div>
            </div>
          </div>
          <div class="work-caption">
            <div class="work-cap-client">${p.title}</div>
            <div class="work-cap-scope">${p.scope}</div>
            <div class="work-cap-award">${p.award}</div>
          </div>
        </article>`
      )
      .join('');

    worksStack.querySelectorAll('.work-media').forEach((mediaEl) => {
      const proj = projects.find((x) => x.id === mediaEl.dataset.projectId);
      const canvas = mediaEl.querySelector('.work-canvas');
      const state = {
        canvas,
        ctx: canvas.getContext('2d'),
        proj,
        mx: 0.5,
        my: 0.5,
        tx: 0.5,
        ty: 0.5,
      };
      projectCanvases.push(state);

      mediaEl.addEventListener('mousemove', (e) => {
        const rect = mediaEl.getBoundingClientRect();
        state.tx = (e.clientX - rect.left) / rect.width;
        state.ty = (e.clientY - rect.top) / rect.height;
        const rx = (state.ty - 0.5) * -4.5;
        const ry = (state.tx - 0.5) * 4.5;
        mediaEl.style.transform = `perspective(1100px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
      });
      mediaEl.addEventListener('mouseleave', () => {
        state.tx = 0.5;
        state.ty = 0.5;
        mediaEl.style.transform = 'perspective(1100px) rotateX(0deg) rotateY(0deg)';
      });

      const openCaseStudy = () => {
        openModal(`
          <span class="micro-label">${proj.index} · ${proj.category} · ${proj.year}</span>
          <h3 class="modal-title" id="modal-title">${proj.titleHtml || proj.title}</h3>
          <div class="modal-body">
            <p>${proj.description}</p>
            <span class="micro-label" style="margin-top:8px;">HIGHLIGHTS</span>
            <ul class="modal-list">${proj.highlights.map((h) => `<li>${h}</li>`).join('')}</ul>
            <div class="acc-tags">${proj.tech.map((t) => `<span class="tag">${t}</span>`).join('')}</div>
            <div class="modal-actions">
              <a class="btn-pill btn-pill-light magnetic" href="${proj.liveUrl}" target="_blank" rel="noreferrer" data-cursor="OPEN" data-tick>Live Project ↗</a>
              <a class="btn-pill btn-pill-outline magnetic" href="${proj.repoUrl}" target="_blank" rel="noreferrer" data-cursor="CODE" data-tick>Source Code ↗</a>
            </div>
          </div>`);
      };
      mediaEl.addEventListener('click', openCaseStudy);
      mediaEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openCaseStudy(); }
      });
    });

    observeReveals(worksStack);
    bindInteractions(worksMatrix);
    bindInteractions(worksStack);
  }

  // =========================================================================
  // 8. INTERACTIVE PIXEL CURSOR LAB (Pixel-snapped 4x canvas)
  // =========================================================================
  let activeLabIdx = 0;
  const labTabs = document.getElementById('lab-tabs');
  const labStage = document.getElementById('lab-stage');
  const labCanvas = document.getElementById('lab-canvas');
  const labCtx = labCanvas.getContext('2d');
  const labPointer = { x: 0.5, y: 0.5, px: 120, py: 70, down: false, inside: false };
  let swarmPts = [];
  const LAB_SCALE = 4;

  function resizeLab() {
    const rect = labStage.getBoundingClientRect();
    labCanvas.width = Math.max(96, Math.floor(rect.width / LAB_SCALE));
    labCanvas.height = Math.max(72, Math.floor(rect.height / LAB_SCALE));
    swarmPts = Array.from({ length: 78 }, () => ({
      x: Math.random() * labCanvas.width,
      y: Math.random() * labCanvas.height,
      vx: (Math.random() - 0.5) * 0.65,
      vy: (Math.random() - 0.5) * 0.65,
      hue: Math.random() > 0.42 ? '#F5DABF' : '#B83D4A',
    }));
  }

  function renderLabTabs() {
    const active = labExperiments[activeLabIdx];
    document.getElementById('lab-active-tag').textContent = active.tag;
    document.getElementById('lab-active-title').textContent = active.title;
    document.getElementById('lab-active-desc').textContent = active.subtitle;
    document.getElementById('lab-counter').textContent = `${active.index} / 0${labExperiments.length}`;

    labTabs.innerHTML = labExperiments
      .map(
        (exp, idx) => `
        <button type="button" class="filter-btn magnetic ${idx === activeLabIdx ? 'is-active' : ''}" data-lab="${idx}" data-cursor="SWITCH" data-tick>
          ${exp.index} ${exp.title}
        </button>`
      )
      .join('');
    labTabs.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        resetCursor();
        activeLabIdx = Number(btn.dataset.lab);
        renderLabTabs();
      });
    });
    bindInteractions(labTabs);
  }

  function updateLabPointer(clientX, clientY) {
    const r = labStage.getBoundingClientRect();
    labPointer.x = (clientX - r.left) / r.width;
    labPointer.y = (clientY - r.top) / r.height;
    labPointer.px = labPointer.x * labCanvas.width;
    labPointer.py = labPointer.y * labCanvas.height;
    labPointer.inside = true;
  }

  labStage.addEventListener('mousemove', (e) => updateLabPointer(e.clientX, e.clientY));
  labStage.addEventListener('mouseleave', () => { labPointer.inside = false; labPointer.down = false; });
  labStage.addEventListener('mousedown', () => { labPointer.down = true; playTick(440); });
  window.addEventListener('mouseup', () => { labPointer.down = false; });

  labStage.addEventListener('touchstart', (e) => {
    if (e.touches[0]) {
      updateLabPointer(e.touches[0].clientX, e.touches[0].clientY);
      labPointer.down = true;
      playTick(440);
    }
  }, { passive: true });
  labStage.addEventListener('touchmove', (e) => {
    if (e.touches[0]) updateLabPointer(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: true });
  labStage.addEventListener('touchend', () => { labPointer.down = false; labPointer.inside = false; });

  function drawBresenham(ctx, x0, y0, x1, y1, color) {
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

  function drawLab(t) {
    const w = labCanvas.width;
    const h = labCanvas.height;
    const mode = labExperiments[activeLabIdx].mode;
    const px = labPointer.inside ? labPointer.px : w * (0.5 + Math.cos(t * 0.8) * 0.25);
    const py = labPointer.inside ? labPointer.py : h * (0.5 + Math.sin(t * 0.6) * 0.22);

    labCtx.imageSmoothingEnabled = false;
    labCtx.fillStyle = mode === 'swarm' ? 'rgba(9, 38, 36, 0.34)' : '#092624';
    labCtx.fillRect(0, 0, w, h);

    if (mode === 'vectors') {
      const cols = 16;
      const rows = 8;
      const sx = w / (cols + 1);
      const sy = h / (rows + 1);
      for (let r = 1; r <= rows; r++) {
        for (let c = 1; c <= cols; c++) {
          const x = c * sx;
          const y = r * sy;
          const angle = Math.atan2(py - y, px - x);
          const dist = Math.hypot(px - x, py - y);
          const power = Math.max(0.25, 1 - dist / (w * 0.38));
          const len = 3 + power * 5;
          const x0 = x - Math.cos(angle) * len * 0.4;
          const y0 = y - Math.sin(angle) * len * 0.4;
          const x1 = x + Math.cos(angle) * len * 0.7;
          const y1 = y + Math.sin(angle) * len * 0.7;
          drawBresenham(labCtx, x0, y0, x1, y1, power > 0.66 ? '#F5DABF' : power > 0.42 ? '#A62F3B' : '#2D6A65');
          if (power > 0.72) {
            labCtx.fillStyle = '#FBF1E6';
            labCtx.fillRect(Math.round(x1), Math.round(y1), 1, 1);
          }
        }
      }
    } else if (mode === 'ribbon') {
      const ampMod = 0.45 + (1 - py / h) * 1.05;
      const freqMod = 0.02 + (px / w) * 0.045;
      for (let l = 0; l < 8; l++) {
        labCtx.fillStyle = l % 2 === 0 ? '#F5DABF' : '#962934';
        for (let x = 0; x < w; x += 2) {
          const y =
            h * 0.48 +
            Math.sin(x * freqMod + t * 1.8 + l * 0.48) * (13 * ampMod) +
            Math.cos(x * 0.024 - t * 1.1 + l * 0.3) * 7;
          labCtx.fillRect(x, Math.round(y), 2, l % 2 === 0 ? 1 : 2);
        }
      }
    } else {
      for (const p of swarmPts) {
        const dx = px - p.x;
        const dy = py - p.y;
        const d = Math.max(8, Math.hypot(dx, dy));
        const pull = labPointer.down ? 0.16 : 0.05;
        p.vx += (dx / d) * pull + (-dy / d) * 0.02;
        p.vy += (dy / d) * pull + (dx / d) * 0.02;
        p.vx *= 0.962;
        p.vy *= 0.962;
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 1 || p.x > w - 2) p.vx *= -1;
        if (p.y < 1 || p.y > h - 2) p.vy *= -1;
        labCtx.fillStyle = p.hue;
        const sz = labPointer.down ? 2 : 1;
        labCtx.fillRect(Math.round(p.x), Math.round(p.y), sz, sz);
      }
      // Pixel crosshair at gravity well
      const r = labPointer.down ? 8 : 5;
      labCtx.fillStyle = '#F5DABF';
      labCtx.fillRect(Math.round(px - r), Math.round(py), r * 2 + 1, 1);
      labCtx.fillRect(Math.round(px), Math.round(py - r), 1, r * 2 + 1);
    }
  }

  // =========================================================================
  // 9. EXPERIENCE NUMBERED ACCORDION
  // =========================================================================
  const expAccordion = document.getElementById('experience-accordion');
  expAccordion.innerHTML = experience
    .map(
      (item, idx) => `
      <div class="acc-item ${idx === 0 ? 'is-open' : ''} reveal">
        <button type="button" class="acc-trigger" data-cursor="EXPAND" data-tick aria-expanded="${idx === 0}">
          <span class="acc-index">${item.index}</span>
          <span class="acc-role">${item.roleHtml || item.role}</span>
          <span class="acc-company">${item.company} · ${item.period}</span>
          <span class="acc-plus" aria-hidden="true">+</span>
        </button>
        <div class="acc-panel">
          <div class="acc-panel-inner">
            <div>
              <p class="acc-summary">${item.summary}</p>
              <ul class="acc-highlights">${item.highlights.map((h) => `<li>${h}</li>`).join('')}</ul>
            </div>
            <div class="acc-meta-col">
              <div>
                <span class="micro-label">PERIOD &amp; LOCATION</span>
                <div class="acc-period-val">${item.period} · ${item.location}</div>
              </div>
              <div class="acc-tags">${item.stack.map((s) => `<span class="tag">${s}</span>`).join('')}</div>
            </div>
          </div>
        </div>
      </div>`
    )
    .join('');

  expAccordion.querySelectorAll('.acc-trigger').forEach((btn) => {
    btn.addEventListener('click', () => {
      const parent = btn.closest('.acc-item');
      const wasOpen = parent.classList.contains('is-open');
      expAccordion.querySelectorAll('.acc-item').forEach((el) => {
        el.classList.remove('is-open');
        el.querySelector('.acc-trigger').setAttribute('aria-expanded', 'false');
      });
      if (!wasOpen) {
        parent.classList.add('is-open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  // =========================================================================
  // 10. NOTES / RELEASE (3-column asymmetric layout + Tag filter)
  // =========================================================================
  const noteTags = ['ALL', ...new Set(notes.map((n) => n.tag))];
  let activeNoteTag = 'ALL';
  const notesFilterEl = document.getElementById('notes-filter-tags');
  const notesLeft = document.getElementById('notes-col-left');
  const notesRight = document.getElementById('notes-col-right');

  function renderNotes() {
    notesFilterEl.innerHTML = noteTags
      .map(
        (tag) => `
        <button type="button" class="filter-btn magnetic ${tag === activeNoteTag ? 'is-active' : ''}" data-ntag="${tag}" data-cursor="FILTER" data-tick>
          ${tag}
        </button>`
      )
      .join('');
    notesFilterEl.querySelectorAll('button').forEach((b) => {
      b.addEventListener('click', () => {
        resetCursor();
        activeNoteTag = b.dataset.ntag;
        renderNotes();
      });
    });

    const filtered = activeNoteTag === 'ALL' ? notes : notes.filter((n) => n.tag === activeNoteTag);
    const makeCard = (n) => `
      <article class="note-card reveal" data-note-id="${n.id}" data-cursor="READ" data-tick tabindex="0">
        <div class="note-card-top">
          <span><i class="note-card-dot" style="background:${n.accent};"></i>${n.tag}</span>
          <span>${n.date} · ${n.readTime}</span>
        </div>
        <h3 class="note-card-title">${n.title}</h3>
        <p class="note-card-excerpt">${n.excerpt}</p>
        <span class="note-card-read">READ NOTE ↗</span>
      </article>`;

    notesLeft.innerHTML = filtered.filter((_, i) => i % 2 === 0).map(makeCard).join('');
    notesRight.innerHTML = filtered.filter((_, i) => i % 2 === 1).map(makeCard).join('');

    document.querySelectorAll('.note-card').forEach((card) => {
      const openArticle = () => {
        const note = notes.find((x) => x.id === card.dataset.noteId);
        if (!note) return;
        openModal(`
          <span class="micro-label">${note.tag} · ${note.date} · ${note.readTime}</span>
          <h3 class="modal-title" id="modal-title">${note.title}</h3>
          <div class="modal-body">${note.content.map((p) => `<p>${p}</p>`).join('')}</div>`);
      };
      card.addEventListener('click', openArticle);
      card.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openArticle(); } });
    });

    observeReveals(notesLeft);
    observeReveals(notesRight);
    bindInteractions(notesFilterEl);
    bindInteractions(notesLeft);
    bindInteractions(notesRight);
  }

  // =========================================================================
  // 11. MODAL & EMAIL COPY TOAST
  // =========================================================================
  const modalBackdrop = document.getElementById('modal-backdrop');
  const modalMount = document.getElementById('modal-body-mount');
  function openModal(html) {
    modalMount.innerHTML = html;
    modalBackdrop.classList.add('is-open');
    modalBackdrop.setAttribute('aria-hidden', 'false');
    playTick(640);
    bindInteractions(modalMount);
  }
  function closeModal() {
    modalBackdrop.classList.remove('is-open');
    modalBackdrop.setAttribute('aria-hidden', 'true');
  }
  document.getElementById('modal-close').addEventListener('click', closeModal);
  modalBackdrop.addEventListener('click', (e) => { if (e.target === modalBackdrop) closeModal(); });
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeModal(); setMenuOpen(false); } });

  const toastEl = document.getElementById('toast');
  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2200);
  }

  function copyEmail() {
    playTick(760);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(profile.email).then(() => showToast(`COPIED ${profile.email.toUpperCase()}`)).catch(() => showToast(profile.email));
    } else {
      showToast(profile.email);
    }
  }
  document.getElementById('drawer-copy-email').addEventListener('click', copyEmail);
  document.getElementById('talk-orb').addEventListener('click', copyEmail);
  document.getElementById('contact-copy-link').addEventListener('click', copyEmail);

  // =========================================================================
  // 12. BAYER-DITHERED 3D PIXEL SCULPTURE ENGINE (Hero + Docked Emblem)
  // =========================================================================
  const heroCanvas = document.getElementById('hero-3d-canvas');
  const heroCtx = heroCanvas.getContext('2d', { willReadFrequently: true });
  const miniCanvas = document.getElementById('mini-emblem-canvas');
  const miniCtx = miniCanvas.getContext('2d', { willReadFrequently: true });

  const PHI = (1 + Math.sqrt(5)) / 2;
  const rawVerts = [
    [-1,  PHI, 0], [ 1,  PHI, 0], [-1, -PHI, 0], [ 1, -PHI, 0],
    [ 0, -1,  PHI], [ 0,  1,  PHI], [ 0, -1, -PHI], [ 0,  1, -PHI],
    [ PHI, 0, -1], [ PHI, 0,  1], [-PHI, 0, -1], [-PHI, 0,  1],
  ];
  const faces = [
    [0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],
    [1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],
    [3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],
    [4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1],
  ];

  const sculpture = { rx: 0.4, ry: 0.3, vrx: 0, vry: 0.008 };
  document.getElementById('hero-centerpiece').addEventListener('click', () => {
    sculpture.vry += 0.16;
    sculpture.vrx += (Math.random() - 0.5) * 0.09;
    playTick(520);
  });

  // 4-stop strictly palette-locked Bayer ramp: Deep Green -> Green -> Bordo -> Cream
  const POLY_RAMP = [PAL.greenDeep, PAL.green, PAL.bordo, PAL.cream];

  function render3DPoly(ctx, size, rx, ry) {
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, size, size);
    const scale = size * 0.25;
    const cx = size / 2;
    const cy = size / 2;
    const cosX = Math.cos(rx), sinX = Math.sin(rx);
    const cosY = Math.cos(ry), sinY = Math.sin(ry);

    const projected = rawVerts.map(([x, y, z]) => {
      const x1 = x * cosY - z * sinY;
      const z1 = x * sinY + z * cosY;
      const y2 = y * cosX - z1 * sinX;
      const z2 = y * sinX + z1 * cosX;
      const persp = 4.6 / (4.6 - z2);
      return { x: cx + x1 * scale * persp, y: cy + y2 * scale * persp, z: z2, vx: x1, vy: y2, vz: z2 };
    });

    const sortedFaces = faces
      .map((f, idx) => {
        const a = projected[f[0]], b = projected[f[1]], c = projected[f[2]];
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

    // Draw luminance encoded in grayscale, then apply crisp Bayer palette quantization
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

  // PIP Mini Reel Canvas
  const pipCanvas = document.getElementById('pip-canvas');
  const pipCtx = pipCanvas.getContext('2d');

  // =========================================================================
  // 13. KINETIC PIXEL CURSOR, MAGNETIC PULL, WORDMARK WAVE & PIXEL DUST
  // =========================================================================
  const curDot = document.getElementById('cur-dot');
  const curRing = document.getElementById('cur-ring');
  const curLabel = document.getElementById('cur-label');
  const heroLeft = document.getElementById('hero-left');
  const heroRight = document.getElementById('hero-right');
  const heroRingArc = document.getElementById('hero-ring-arc');
  const heroCoords = document.getElementById('hero-coords');

  const ptr = { x: window.innerWidth / 2, y: window.innerHeight / 2, vx: 0, vy: 0, active: false };
  const ringP = { x: ptr.x, y: ptr.y };
  let pointerMovedCloud = false;

  function resetCursor() {
    if (curRing) curRing.classList.remove('is-expanded', 'is-pressed');
    if (curDot) curDot.style.opacity = '';
    if (curLabel) curLabel.textContent = '';
  }

  window.addEventListener('mousemove', (e) => {
    ptr.vx = e.clientX - ptr.x;
    ptr.vy = e.clientY - ptr.y;
    ptr.x = e.clientX;
    ptr.y = e.clientY;
    if (!ptr.active) {
      ptr.active = true;
      ringP.x = ptr.x;
      ringP.y = ptr.y;
      document.body.classList.add('has-pointer');
    }
    pointerMovedCloud = true;

    curDot.style.transform = `translate3d(${ptr.x}px, ${ptr.y}px, 0)`;

    const nx = ptr.x / window.innerWidth - 0.5;
    const ny = ptr.y / window.innerHeight - 0.5;

    heroLeft.style.transform = `translate3d(${(nx * -16).toFixed(1)}px, ${(ny * -8).toFixed(1)}px, 0)`;
    heroRight.style.transform = `translate3d(${(nx * 16).toFixed(1)}px, ${(ny * 8).toFixed(1)}px, 0)`;
    const deg = (Math.atan2(ny, nx) * 180) / Math.PI;
    heroRingArc.style.transform = `rotate(${deg.toFixed(1)}deg)`;
    heroCoords.textContent = `X ${(nx * 2).toFixed(2)} · Y ${(ny * 2).toFixed(2)}`;

    // Kinetic footer wordmark proximity wave
    for (const ch of ftChars) {
      const r = ch.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) {
        const d = Math.hypot(ptr.x - (r.left + r.width / 2), ptr.y - (r.top + r.height / 2));
        if (d < 220) {
          const k = 1 - d / 220;
          ch.style.transform = `translateY(${(-k * 24).toFixed(1)}px) scaleY(${(1 + k * 0.12).toFixed(3)})`;
        } else {
          ch.style.transform = 'translateY(0) scaleY(1)';
        }
      }
    }
  });

  window.addEventListener('mousedown', (e) => {
    curRing.classList.add('is-pressed');
    const rip = document.createElement('span');
    rip.className = 'click-ripple';
    rip.style.left = `${e.clientX}px`;
    rip.style.top = `${e.clientY}px`;
    document.body.appendChild(rip);
    setTimeout(() => rip.remove(), 480);
  });
  window.addEventListener('mouseup', () => curRing.classList.remove('is-pressed'));

  function bindInteractions(root = document) {
    root.querySelectorAll('[data-cursor]').forEach((el) => {
      if (el.dataset.curBound) return;
      el.dataset.curBound = '1';
      el.addEventListener('mouseenter', () => {
        curLabel.textContent = el.dataset.cursor || '';
        curRing.classList.add('is-expanded');
        if (el.hasAttribute('data-tick')) playTick(580);
      });
      el.addEventListener('mouseleave', () => {
        curRing.classList.remove('is-expanded');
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

  // Global Snapped Pixel Motes Canvas (subtle floating pixel squares)
  const ambCanvas = document.getElementById('ambient-canvas');
  const ambCtx = ambCanvas.getContext('2d');
  let aw = 0, ah = 0, dust = [];

  function resizeAmbient() {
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
  resizeAmbient();

  window.addEventListener('resize', () => {
    resizeAmbient();
    resizeLab();
    if (heroCloud) heroCloud.resize();
    if (contactCloud) contactCloud.resize();
    renderPixelDividers();
  });

  // =========================================================================
  // 14. SCROLL CHOREOGRAPHY (Square Ring, HUD Tone Flip, Manifesto Scrub)
  // =========================================================================
  const scrollRingFg = document.getElementById('scroll-ring-fg');
  const hudPct = document.getElementById('hud-pct');
  const hudSectionLabel = document.getElementById('hud-section-label');
  const dockedEmblem = document.getElementById('docked-emblem');
  const heroPip = document.getElementById('hero-pip');
  const manifestoSection = document.getElementById('manifesto');
  const manifestoBadgeDot = document.querySelector('#manifesto-badge span');
  const toneSections = Array.from(document.querySelectorAll('[data-tone]'));

  function revealVisibleNow() {
    document.querySelectorAll('.reveal:not(.is-visible)').forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.98 && r.bottom > -40) {
        el.classList.add('is-visible');
      }
    });
  }

  function findSectionAtY(targetY) {
    let closest = toneSections[0];
    let minDist = Infinity;
    for (const sec of toneSections) {
      const r = sec.getBoundingClientRect();
      if (r.top <= targetY && r.bottom >= targetY) return sec;
      const dist = Math.min(Math.abs(r.top - targetY), Math.abs(r.bottom - targetY));
      if (dist < minDist) {
        minDist = dist;
        closest = sec;
      }
    }
    return closest;
  }

  function handleScroll() {
    const sy = window.scrollY;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const pct = Math.min(1, Math.max(0, sy / maxScroll));

    // Pixel square progress border (perimeter = 4 * 32 = 128)
    scrollRingFg.style.strokeDashoffset = (128 * (1 - pct)).toFixed(2);
    hudPct.textContent = `${Math.round(pct * 100)}%`;

    // Determine cream/bordo/green HUD tone robustly (even when crossing pixel dividers)
    const atBottom = sy >= maxScroll - 24;
    const hudSec = atBottom ? toneSections[toneSections.length - 1] : findSectionAtY(window.innerHeight - 36);
    if (hudSec) {
      document.body.dataset.hudTone = hudSec.dataset.tone;
    }

    // Dock 3D emblem & collapse PIP past hero (hide once at Contact/Footer to avoid covering DANIAL®)
    const pastHero = sy > window.innerHeight * 0.55;
    const inContactOrFooter = Boolean(hudSec && (hudSec.id === 'contact' || hudSec.tagName === 'FOOTER'));
    dockedEmblem.classList.toggle('is-visible', pastHero && !inContactOrFooter);
    gnb.classList.toggle('is-scrolled', pastHero);
    heroPip.classList.toggle('is-hidden', sy > window.innerHeight * 0.35);

    // Active section label near viewport center (or footer at bottom)
    const labelSec = atBottom ? toneSections[toneSections.length - 1] : findSectionAtY(window.innerHeight * 0.45);
    if (labelSec) {
      hudSectionLabel.textContent = labelSec.dataset.hudName || 'PORTFOLIO';
    }

    revealVisibleNow();

    // Scroll-scrubbed Manifesto word reveal (bright floor + snappy full reveal)
    const mr = manifestoSection.getBoundingClientRect();
    const progress = Math.min(1, Math.max(0, (window.innerHeight * 0.88 - mr.top) / (mr.height * 0.56)));
    const total = manifestoWordNodes.length;
    manifestoWordNodes.forEach((w, i) => {
      const thresh = i / total;
      const op = progress >= thresh ? 1 : 0.38 + Math.max(0, (progress - thresh + 0.1) / 0.1) * 0.62;
      w.style.opacity = Math.min(1, Math.max(0.38, op)).toFixed(2);
    });
    if (manifestoBadgeDot) {
      manifestoBadgeDot.style.transform = `scale(${(1 + progress * 1.8).toFixed(2)})`;
    }
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  window.addEventListener('hashchange', () => setTimeout(handleScroll, 60));
  window.addEventListener('load', () => setTimeout(handleScroll, 80));

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.02 }
  );

  function observeReveals(root = document) {
    root.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));
  }

  // =========================================================================
  // 15. UNIFIED ANIMATION LOOP (Crisp Pixelated Renders)
  // =========================================================================
  const startTime = performance.now();
  let lastCloudDraw = -1000;

  function tick(now) {
    const t = (now - startTime) * 0.001;

    // Lerped pixel reticle cursor
    ringP.x += (ptr.x - ringP.x) * 0.16;
    ringP.y += (ptr.y - ringP.y) * 0.16;
    curRing.style.transform = `translate3d(${Math.round(ringP.x)}px, ${Math.round(ringP.y)}px, 0)`;

    // Update Hero & Contact Bayer-dithered pixel clouds at ~14fps (or immediately on move)
    if (now - lastCloudDraw > 72 || (pointerMovedCloud && now - lastCloudDraw > 32)) {
      if (heroCloud) heroCloud.draw(t, ptr.x, ptr.y, ptr.active);
      if (contactCloud) contactCloud.draw(t, ptr.x, ptr.y, ptr.active);
      lastCloudDraw = now;
      pointerMovedCloud = false;
    }

    // Pixelated 3D Sculpture
    const targetRx = (ptr.y / window.innerHeight - 0.5) * 1.1;
    const targetRy = (ptr.x / window.innerWidth - 0.5) * 1.4;
    sculpture.vry *= 0.96;
    sculpture.vrx *= 0.96;
    sculpture.rx += (targetRx - sculpture.rx) * 0.04 + sculpture.vrx;
    sculpture.ry += 0.006 + (targetRy - sculpture.ry) * 0.02 + sculpture.vry;

    if (window.scrollY < window.innerHeight * 1.2) {
      render3DPoly(heroCtx, heroCanvas.width, sculpture.rx, sculpture.ry);
      drawProjectVisual(pipCtx, pipCanvas.width, pipCanvas.height, 'aurora-mesh', ['#0F3D3A', '#6C151E', '#F5DABF'], t * 1.3, 0.5 + Math.sin(t) * 0.2, 0.5);
    }
    if (dockedEmblem.classList.contains('is-visible')) {
      render3DPoly(miniCtx, miniCanvas.width, sculpture.rx * 0.8, sculpture.ry * 1.1);
    }

    // Ambient Snapped Pixel Motes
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

    // Animate visible Featured Work pixel canvases
    for (const item of projectCanvases) {
      const r = item.canvas.getBoundingClientRect();
      if (r.bottom > -80 && r.top < window.innerHeight + 80) {
        item.mx += (item.tx - item.mx) * 0.08;
        item.my += (item.ty - item.my) * 0.08;
        drawProjectVisual(item.ctx, item.canvas.width, item.canvas.height, item.proj.visualType, item.proj.palette, t, item.mx, item.my);
      }
    }

    // Animate Interactive Pixel Lab when in view
    const lr = labStage.getBoundingClientRect();
    if (lr.bottom > -80 && lr.top < window.innerHeight + 80) {
      drawLab(t);
    }

    requestAnimationFrame(tick);
  }

  // Initial mount
  renderProjectFilters();
  renderWorks();
  resizeLab();
  renderLabTabs();
  renderNotes();
  observeReveals();
  bindInteractions();
  handleScroll();
  requestAnimationFrame(tick);
})();
