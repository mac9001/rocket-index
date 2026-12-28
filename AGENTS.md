# AGENTS.md: Rockets & Spacecraft Index

Rules for any agent (Claude, Gemini, other). Shared project knowledge, pipelines, and tool gotchas live in **https://github.com/mac9001/agent-code** (start with its `AGENTS.md`, then `docs/sites/`). This file holds only what is specific to this repo.

## Working rules
- One open PR per repo: add to it instead of opening new ones, push rarely (every push triggers a build). Tell Maciej when the batch is ready; do not merge unless he says so.
- No secrets in git. Ask before spending credits, posting socially, or changing domains/DNS.
- Future AI imagery/media: no baked-in words (English names only); dark backgrounds matching `#0b0e17` / `#131828`; check AI output by eye.

## This repo
Normalized orbital launch vehicle and spacecraft reference atlas, Vite + React + TS + `d3-geo` / `topojson-client` / `world-atlas`, deployed on Cloudflare Workers static assets (`wrangler.jsonc`, `previews: {}`). Default `SITE_URL`: `https://rocketindex.mainindex.fun`. Hub id: `rockets`. Package & Worker name: `rocket-index`.

## Commands
`npm run db`, `dev`, `typecheck`, `lint`, `test`, `build`. Per-route OG, canonical links, and JSON-LD (`TechArticle` + `FAQPage` + `BreadcrumbList`) are generated in `scripts/prerender.mjs`.

## Database Schema
- `db/seed/*.csv` → compiled by `scripts/build-db.mjs` (`node:sqlite`, foreign keys + `CHECK` constraints enforced) → `db/rockets.sqlite` + `src/data/rockets.json`.
- Lookup tables: `regions.csv` (7), `categories.csv` (8), `eras.csv` (6), `statuses.csv` (5), `agencies.csv`, `countries.csv`, `launch_sites.csv` (with lat/lon).
- Main table: `rockets.csv` (exactly 100 unique vehicles, ranks `1..100`) with dimensions, mass, LEO/GTO/TLI/Mars payload capacity, liftoff thrust, stages, first flight year, mission count, success rate, reusability, deep-space distance (AU), Wikipedia slug, and editorial notes.
- Cross-links: `rocket_crosslinks.csv` connecting vehicles to Leader Index, Landmark Index, and Military Index.

## Env & Media
- Build-time env: `SITE_URL`, `GTM_ID`, `GA_ID`, `ADSENSE_CLIENT`, `VITE_CONTACT_EMAIL`, `VITE_MEDIA_URL`, `VITE_LEADER_SITE_URL`, `VITE_LANDMARK_SITE_URL`, `VITE_MILITARY_SITE_URL`.
- Target R2 bucket: `rocket-index-media`. Proposed CDN: `https://rocket.mainindex.fun`. `src/lib/media.ts` returns `null` whenever `VITE_MEDIA_URL` is unset so zero broken `<img>` or `<video>` tags render.
- About, Contact, Privacy, and Terms pages exist for AdSense.
