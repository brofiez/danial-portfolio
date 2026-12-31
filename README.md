# Danial Hafiez — Portfolio (`d-space.cloud.run`)

Interactive personal portfolio featuring mixed cursive (`Cormorant Garamond`) and solid (`Space Grotesk` / `Plus Jakarta Sans`) typography, pixel micro-labels (`Silkscreen`), a Cream (`#F5DABF`) / Deep Green (`#0F3D3A`) / Bordo (`#6C151E`) palette, and live 4×4 Bayer-dithered pixelated visuals.

- **Live site:** https://d-space.cloud.run

## Structure

- `public/data.js` — profile details, stats, side projects, experience timeline, and notes
- `public/styles.css` — palette tokens (`--cream`, `--green`, `--bordo`), mixed typography, and responsive layouts
- `public/index.html` — page markup and Google Fonts
- `public/app.js` — Bayer-dithered pixel cloud engine, pixelated 3D prism, project canvases, and Interactive Pixel Lab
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
