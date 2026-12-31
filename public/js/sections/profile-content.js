/**
 * Populates static/editorial profile sections (Hero, About, KPIs, Toolkit, Manifesto, Contact, Footer)
 * and builds pointer parallax handlers for the hero headline and footer wordmark.
 */
import { byId, setHtml, setText } from '../core/dom.js';

export function populateProfileContent(profile) {
  const year = new Date().getFullYear();

  document.title = `${profile.name} — ${profile.role}`;
  setText('gnb-monogram', profile.monogram);
  setText('gnb-wordmark', `${profile.wordmark}®`);
  setText('drawer-status-text', profile.status);
  setText('drawer-copy-email', profile.email);
  setText('hud-copy', `© ${year} ${profile.wordmark}`);
  setHtml('hero-left', profile.heroLeftHtml);
  setHtml('hero-right', profile.heroRightHtml);
  setText('hero-lead', profile.heroLead);
  setText('about-label', profile.introLabel);
  setHtml('about-statement', profile.introStatementHtml);
  setText('manifesto-label', profile.manifestoLabel);
  setText('contact-orb-email', profile.email);
  setText('contact-copy-link', profile.email);
  setText('contact-location', `${profile.location} (${profile.timezone})`);
  setText('contact-availability', profile.status);
  setText('ft-copy', `© ${year} ${profile.name.toUpperCase()}`);

  const socialHtml = profile.socials
    .map((s) => `<a href="${s.url}" target="_blank" rel="noreferrer" data-cursor="OPEN" data-tick>${s.label} ↗</a>`)
    .join('');
  setHtml('drawer-socials', socialHtml);
  setHtml('contact-socials', socialHtml);
  setHtml('ft-links', socialHtml);

  // KPI strip
  setHtml(
    'kpi-strip',
    profile.stats
      .map(
        (s) => `
        <div class="kpi-card reveal">
          <div class="kpi-val">${s.value}<span class="kpi-suffix">${s.suffix}</span></div>
          <div class="kpi-label">${s.label}</div>
        </div>`
      )
      .join('')
  );

  // Toolkit pills
  setHtml(
    'toolkit-pills',
    profile.skills.map((sk) => `<span class="skill-pill" data-tick>${sk}</span>`).join('')
  );

  // Scroll-scrubbed Manifesto words (solid bold + cursive italic keywords)
  const cursiveSet = new Set((profile.manifestoCursiveWords || []).map((w) => w.toLowerCase()));
  const manifestoWordsEl = byId('manifesto-words');
  let manifestoWordNodes = [];
  if (manifestoWordsEl) {
    manifestoWordsEl.innerHTML = profile.manifestoText
      .split(' ')
      .map((w) => `<span class="m-word${cursiveSet.has(w.toLowerCase()) ? ' is-cursive' : ''}">${w}</span>`)
      .join('');
    manifestoWordNodes = Array.from(manifestoWordsEl.querySelectorAll('.m-word'));
  }

  // Kinetic Monumental Footer Wordmark (alternating solid bold + cursive italic letters)
  const ftWordmark = byId('ft-wordmark');
  let ftChars = [];
  if (ftWordmark) {
    ftWordmark.innerHTML =
      profile.wordmark
        .split('')
        .map((ch, idx) => `<span class="ft-char${idx % 2 === 1 ? ' is-cursive-char' : ''}">${ch}</span>`)
        .join('') + `<span class="ft-char is-reg">®</span>`;
    ftChars = Array.from(ftWordmark.querySelectorAll('.ft-char'));
  }

  return { manifestoWordNodes, ftChars };
}

export function createPointerParallaxHandler(ftChars) {
  const heroLeft = byId('hero-left');
  const heroRight = byId('hero-right');
  const heroRingArc = byId('hero-ring-arc');
  const heroCoords = byId('hero-coords');

  return (ptr) => {
    const nx = ptr.x / window.innerWidth - 0.5;
    const ny = ptr.y / window.innerHeight - 0.5;

    if (heroLeft) {
      heroLeft.style.transform = `translate3d(${(nx * -16).toFixed(1)}px, ${(ny * -8).toFixed(1)}px, 0)`;
    }
    if (heroRight) {
      heroRight.style.transform = `translate3d(${(nx * 16).toFixed(1)}px, ${(ny * 8).toFixed(1)}px, 0)`;
    }
    if (heroRingArc) {
      const deg = (Math.atan2(ny, nx) * 180) / Math.PI;
      heroRingArc.style.transform = `rotate(${deg.toFixed(1)}deg)`;
    }
    if (heroCoords) {
      heroCoords.textContent = `X ${(nx * 2).toFixed(2)} · Y ${(ny * 2).toFixed(2)}`;
    }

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
  };
}
