/**
 * Writing & release notes displayed in the asymmetric 3-column grid and reader modal.
 */
export const notes = [
  {
    id: 'cursor-choreography',
    date: 'DEC 2026',
    readTime: '4 MIN READ',
    tag: 'INTERACTION',
    accent: '#6C151E',
    title: 'Why Tactile Pixel Cursors Feel Like Magic',
    excerpt:
      'Pairing 1:1 precision dots with lerped pixel reticles and magnetic pulls that enhance navigation without ever slowing you down.',
    content: [
      'The best custom cursors disappear from your conscious attention within three seconds while quietly elevating every hover into a tactile moment.',
      'Pairing a crisp pixel-snapped reticle with high-contrast Cream, Bordo, and Deep Green tones ensures effortless clarity across alternating color bands.',
      'Keep the inner pixel locked directly to raw mouse coordinates for zero input lag, let the outer frame trail with a 0.14–0.18 lerp factor, and always respect coarse pointers and reduced-motion settings.',
    ],
  },
  {
    id: 'weekend-shipping',
    date: 'NOV 2026',
    readTime: '3 MIN READ',
    tag: 'BUILDING',
    accent: '#0F3D3A',
    title: 'The 48-Hour Rule for Finishing Side Projects',
    excerpt:
      'Cut 80% of settings, build one unforgettable interaction first, and ship before momentum fades.',
    content: [
      'Side projects rarely die from hard technical problems—they die from over-scoping. Before building auth, billing, or ten configuration screens, build the single interaction that makes someone smile.',
      'Keep your content in one clean data file, eliminate unnecessary dependencies, and publish a living v1 in a single weekend. Real feedback beats imaginary polish.',
    ],
  },
  {
    id: 'dark-light-rhythm',
    date: 'OCT 2026',
    readTime: '5 MIN READ',
    tag: 'DESIGN',
    accent: '#6C151E',
    title: 'Pacing Long Pages with Editorial Tone Shifts',
    excerpt:
      'How alternating warm cream canvases with deep bordo and forest-green interludes creates studio-grade visual cadence and effortless reading.',
    content: [
      'A monochrome page can eventually blur together into visual fatigue. Breaking a warm cream editorial flow with deep Bordo and forest-green interludes resets the reader’s eye and makes every section feel monumental.',
      'The finishing touch is HUD tone awareness: watching scroll intersections so fixed navigation chrome smoothly flips between Deep Green and Cream ink right at the dithered pixel boundary.',
    ],
  },
  {
    id: 'procedural-ui-audio',
    date: 'SEP 2026',
    readTime: '4 MIN READ',
    tag: 'ENGINEERING',
    accent: '#0F3D3A',
    title: 'Zero-Asset Tactile UI Sound with Web Audio API',
    excerpt:
      'Synthesizing subtle hover ticks and warm ambient pads mathematically in 30 lines of JavaScript.',
    content: [
      'Audio on the web gets a bad reputation only when it auto-plays loudly. When kept strictly opt-in via a minimal SOUND OFF toggle, whisper-quiet synthesized clicks make interactive interfaces feel like precision hardware.',
      'A 14-millisecond sine oscillator sweeping from 620Hz to 240Hz at 0.025 gain produces a crisp, tactile mechanical tick with zero network requests.',
    ],
  },
];
