# Danial Hafiez — Portfolio (`d-space.cloud.run`)

Interactive personal portfolio featuring mixed cursive (`Cormorant Garamond`) and solid (`Space Grotesk` / `Plus Jakarta Sans`) typography, pixel micro-labels (`Silkscreen`), a Cream (`#F5DABF`) / Deep Green (`#0F3D3A`) / Bordo (`#6C151E`) palette, and live 4×4 Bayer-dithered pixelated visuals.

- **Live site:** https://d-space.cloud.run

## Structure

- `public/index.html` — page markup, Google Fonts, modular CSS links, and ES module entry point
- `public/data/` — editable content modules (`profile.js`, `projects.js`, `lab.js`, `experience.js`, `notes.js`, barrel `index.js`)
- `public/js/main.js` — entry point that wires modules together and runs the animation loop
- `public/js/core/` — shared utilities (`palette.js`, `math.js`, `dom.js`, `audio.js`, `observer.js`)
- `public/js/graphics/` — reusable canvas engines (`pixel-primitives.js`, `pixel-cloud.js`, `pixel-dividers.js`, `poly-3d.js`, `project-visuals.js`, `ambient-dust.js`)
- `public/js/components/` — reusable UI widgets (`preloader.js`, `navigation.js`, `cursor.js`, `modal.js`, `toast.js`, `filter-bar.js`)
- `public/js/sections/` — page section controllers (`profile-content.js`, `works.js`, `lab.js`, `experience.js`, `notes.js`, `scroll-hud.js`)
- `public/css/` — modular stylesheets loaded in cascade order (`tokens.css`, `chrome.css`, `ui.css`, `sections/`, `overlays.css`, `responsive.css`)
- `server.js` — zero-dependency Node.js static file server

## Run Locally

Requires Node.js 20+:

```bash
npm start
```

Open `http://localhost:8080` in your browser.

## Redeploy to Cloud Run (`d-space.cloud.run`)

Requires Google Cloud CLI (`gcloud` 595.0.0+):

```bash
CLOUDSDK_CORE_INTERACTIVE_UX_STYLE=OFF gcloud alpha run deploy danial-portfolio \
  --project="decoded-connection-5nm9t" \
  --source . --no-build --base-image=nodejs24 --run-upload \
  --region=us-east1 --allow-unauthenticated \
  --labels=managed-by=antigravity --max=1 --no-cpu-boost --quiet
```
