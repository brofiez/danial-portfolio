/**
 * PORTFOLIO CONTENT CONFIGURATION
 * Edit your personal details, side projects, interactive lab demos,
 * experience timeline, and writing notes right here.
 */
window.PORTFOLIO_DATA = {
  profile: {
    name: 'Danial Hafiez',
    wordmark: 'DANIAL',
    monogram: 'D',
    handle: 'danial.dev',
    role: 'Creative Engineer & Indie Builder',
    location: 'Kuala Lumpur, MY',
    timezone: 'GMT+8',
    status: 'Available for select projects',
    email: 'hello@danial.dev',
    heroLeftHtml: '<em class="t-cursive">Code</em> that <em class="t-cursive">moves</em> people',
    heroRightHtml: 'the way <em class="t-cursive">design</em> does.',
    heroLead:
      'I’m Danial Hafiez — building tactile web applications, developer tools, and side projects from first pixel sketch to production.',
    introLabel: '01 / ABOUT DANIAL',
    introStatementHtml:
      'I build <em class="t-cursive">tactile</em> web applications, <em class="t-cursive">developer tools,</em> and side projects where <em class="t-cursive">engineering precision</em> meets <em class="t-cursive">kinetic motion.</em>',
    manifestoLabel: '03 / DESIGN & MOTION PHILOSOPHY',
    manifestoText:
      'Every pixel should respond with intent. From micro-interactions that reward curiosity to clean systems that scale effortlessly, great software feels alive the moment your cursor touches the screen.',
    manifestoCursiveWords: ['pixel', 'intent.', 'micro-interactions', 'curiosity', 'effortlessly,', 'alive', 'cursor'],
    stats: [
      { value: '14', suffix: '+', label: 'Side Projects Shipped' },
      { value: '05', suffix: '+', label: 'Years Engineering' },
      { value: '60', suffix: 'fps', label: 'Motion Obsession' },
      { value: '01', suffix: '', label: 'Solo Studio Mindset' },
    ],
    skills: [
      'TypeScript',
      'React / Next.js',
      'Node.js',
      'WebGL & Canvas',
      'Motion Physics',
      'Design Systems',
      'UI Architecture',
      'PostgreSQL',
      'CLI & DevTools',
    ],
    socials: [
      { label: 'GitHub', url: 'https://github.com', handle: '@danialhafiez' },
      { label: 'LinkedIn', url: 'https://linkedin.com', handle: '/in/danialhafiez' },
      { label: 'X / Twitter', url: 'https://x.com', handle: '@danial_dev' },
    ],
  },

  projects: [
    {
      id: 'pulse-canvas',
      index: '01',
      title: 'Pulse Canvas',
      titleHtml: '<em class="t-cursive">Pulse</em> Canvas',
      client: 'Side Project · 2026',
      scope: 'Creative Coding & WebGL Playground',
      award: '60fps Physics · Zero Dependencies',
      year: '2026',
      category: 'Experiments',
      visualType: 'aurora-mesh',
      palette: ['#0F3D3A', '#6C151E', '#F5DABF'],
      tagline: 'Real-time generative shader & spring-physics sketchbook right in the browser.',
      description:
        'An interactive creative-coding studio built for exploring fluid cursor physics, procedural meshes, and audio-reactive light studies with shareable URL presets.',
      highlights: [
        'Custom 60fps spring & curl-noise particle engine',
        'Instant parameter URL sharing and SVG/WebM capture',
        'Built-in tactile Web Audio synthesis for motion-linked sound',
      ],
      tech: ['TypeScript', 'Canvas 2D / WebGL', 'Web Audio API'],
      liveUrl: '#',
      repoUrl: '#',
    },
    {
      id: 'shipdeck',
      index: '02',
      title: 'ShipDeck',
      titleHtml: 'Ship<em class="t-cursive">Deck</em>',
      client: 'Indie SaaS · 2026',
      scope: 'Product Design & Full-Stack App',
      award: 'Sub-40ms Edge Loads · Cmd+K First',
      year: '2026',
      category: 'Web Apps',
      visualType: 'orbital-grid',
      palette: ['#0F3D3A', '#F5DABF', '#6C151E'],
      tagline: 'Minimalist changelog, roadmap & release studio built for indie makers.',
      description:
        'Turns raw git tags and commit history into an editorial public changelog page with keyboard-first drafting, RSS syndication, and embedded release widgets.',
      highlights: [
        'Instant command-palette publishing workflow',
        'Automated Markdown, JSON Feed, and RSS generation',
        'Ultra-lightweight editorial theme with zero layout shift',
      ],
      tech: ['Node.js', 'React', 'PostgreSQL'],
      liveUrl: '#',
      repoUrl: '#',
    },
    {
      id: 'monotype-cli',
      index: '03',
      title: 'Monotype CLI',
      titleHtml: '<em class="t-cursive">Monotype</em> CLI',
      client: 'Open Source · 2025',
      scope: 'Developer Tooling & Terminal UX',
      award: '1.2k+ Weekly Runs · Cross-Platform',
      year: '2025',
      category: 'Tools',
      visualType: 'kinetic-wave',
      palette: ['#6C151E', '#F5DABF', '#0F3D3A'],
      tagline: 'Zero-config terminal scaffolding and interactive command runner.',
      description:
        'A blazing-fast developer CLI that eliminates boilerplate by combining fuzzy-searchable project blueprints, live env checks, and composable workspace scripts.',
      highlights: [
        'Sub-25ms cold startup with interactive TUI search',
        'Declarative YAML/JSON blueprints with smart diffs',
        'Zero external runtime lock-in across macOS, Linux, and Windows',
      ],
      tech: ['TypeScript', 'Node.js', 'TUI'],
      liveUrl: '#',
      repoUrl: '#',
    },
    {
      id: 'focus-fm',
      index: '04',
      title: 'Focus.fm',
      titleHtml: 'Focus<em class="t-cursive">.fm</em>',
      client: 'Side Project · 2025',
      scope: 'Audio Engineering & Minimal UI',
      award: '100% Procedural Audio · Offline Ready',
      year: '2025',
      category: 'Web Apps',
      visualType: 'prism-rings',
      palette: ['#0F3D3A', '#6C151E', '#F5DABF'],
      tagline: 'Procedural ambient soundscapes and deep-work timer with reactive visuals.',
      description:
        'A calm, distraction-free companion for coding sessions. Synthesizes soft rain, warm tape hum, and binaural chords directly in Web Audio with breathing rings.',
      highlights: [
        'Zero MP3 assets—every texture is synthesized mathematically in real time',
        'Cursor-reactive ambient visual halo that slows down as focus deepens',
        'Keyboard-driven session presets and local streak summary',
      ],
      tech: ['JavaScript', 'Web Audio API', 'Canvas'],
      liveUrl: '#',
      repoUrl: '#',
    },
  ],

  labExperiments: [
    {
      id: 'magnetic-field',
      index: '01',
      title: 'Vector Field',
      subtitle: 'Move cursor across canvas to bend 140 pixel-stepped needles in real time.',
      tag: 'POINTER PHYSICS',
      mode: 'vectors',
    },
    {
      id: 'harmonic-mesh',
      index: '02',
      title: 'Dithered Ribbon',
      subtitle: 'Cursor altitude and speed modulate multi-layered pixel sine interference.',
      tag: 'GENERATIVE WAVE',
      mode: 'ribbon',
    },
    {
      id: 'gravity-swarm',
      index: '03',
      title: 'Pixel Swarm',
      subtitle: 'Hold click to create a gravity well; release to slingshot pixel particles.',
      tag: 'SPRING DYNAMICS',
      mode: 'swarm',
    },
  ],

  experience: [
    {
      index: '01',
      period: '2025 — PRESENT',
      role: 'Creative Frontend Engineer',
      roleHtml: 'Creative <em class="t-cursive">Frontend</em> Engineer',
      company: 'Independent & Select Studios',
      location: 'Kuala Lumpur / Remote',
      summary:
        'Partnering with founders and design-led teams to architect interactive product launches, bespoke motion websites, and resilient frontend systems.',
      highlights: [
        'Engineered 6+ high-craft web launches with bespoke WebGL/Canvas interactions',
        'Architected modular design systems maintaining 98+ Lighthouse performance',
        'Mentored product teams on fluid animation performance and accessibility',
      ],
      stack: ['TypeScript', 'Next.js', 'WebGL', 'Motion'],
    },
    {
      index: '02',
      period: '2023 — 2025',
      role: 'Full-Stack Software Engineer',
      roleHtml: 'Full-Stack <em class="t-cursive">Software</em> Engineer',
      company: 'Product Engineering Team',
      location: 'Kuala Lumpur',
      summary:
        'Led core web application architecture, real-time collaborative workspaces, and internal CLI tooling across customer-facing dashboards.',
      highlights: [
        'Reduced initial JS payload by 42% via route splitting and asset optimization',
        'Unified 4 separate web apps under a single cohesive token design system',
        'Built real-time state sync and keyboard-first workflows used daily by thousands',
      ],
      stack: ['React', 'Node.js', 'PostgreSQL', 'Design Systems'],
    },
    {
      index: '03',
      period: '2021 — 2023',
      role: 'Frontend & Interaction Developer',
      roleHtml: 'Frontend &amp; <em class="t-cursive">Interaction</em> Developer',
      company: 'Digital Creative Agency',
      location: 'Kuala Lumpur',
      summary:
        'Crafted interactive brand storytelling experiences, corporate sites, and custom micro-interactions for regional and global brands.',
      highlights: [
        'Delivered 15+ custom interactive sites with smooth scroll choreography',
        'Created internal animation primitives and automated preview pipelines',
      ],
      stack: ['JavaScript', 'CSS Architecture', 'Canvas', 'GSAP'],
    },
  ],

  notes: [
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
  ],
};
