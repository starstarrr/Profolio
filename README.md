# Profolio

Xingran Ma's portfolio. Astro static site with GSAP and Lenis; every project claim links to the
source lines that back it.

| Path | What |
| --- | --- |
| `src/data/site.ts` | All content: projects, claims, the cited source excerpts and skills |
| `src/pages/` | Home, one case study per project (`work/[slug]`), 404 |
| `src/components/` | Source figure, claim reader, header, footer |
| `src/motion/` | The source pane driver and the page transition |
| `src/engine/` | Scroll, reveals and page lifecycle (from the /awwwards skill) |
| `src/styles/` | Tokens, base and site styles |
| `DESIGN.md` | Concept and design system |
| `docs/audit-report.md` | The repository audit the content is based on |
| `render.yaml` | Render static site Blueprint |

## Run locally

```bash
npm ci
npm run dev        # http://localhost:4321
npm run build      # production output in dist/
```

## Deploy on Render

1. Push this repository to GitHub.
2. In the Render dashboard choose **New**, then **Blueprint**, and pick `starstarrr/Profolio`.
   Render reads `render.yaml` and creates the free static site `xingranma`.
3. Every push to `main` rebuilds and redeploys the site.

If Render gives the site an address other than `https://xingranma.onrender.com`, update `site`
in `astro.config.mjs`, `url` in `src/data/site.ts` and the sitemap line in `public/robots.txt`.

## Editing content

Each claim in `src/data/site.ts` names a source excerpt. When a cited file changes in its repo,
update the excerpt's `start`, `mark` and `code` so the line numbers stay true.
