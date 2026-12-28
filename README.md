# Rockets & Spacecraft Index

An archival reference atlas and engineering database covering **100 orbital launch vehicles, human spacecraft, space stations, space telescopes, planetary rovers, and deep-space probes** — built as part of the [mainindex.fun](https://mainindex.fun) network.

## Highlights
- **Normalized SQLite Pipeline**: Relational CSV seed tables (`db/seed/*.csv`) compiled via Node `node:sqlite` into `db/rockets.sqlite` with foreign-key and `CHECK` constraints plus `src/data/rockets.json`.
- **Interactive Engineering Tools**:
  - `HeightLineupChart`: True-scale SVG height comparison alongside a School Bus (12 m), Statue of Liberty (93 m), Saturn V (110.6 m), and Starship (121.3 m).
  - `PayloadCalculator`: Interactive orbit selector (`LEO`, `GTO`, `TLI`, `Mars`) and payload mass slider filtering capable launchers with utilization bars.
  - `LaunchSiteMap`: Natural Earth 110m `d3-geo` + `topojson-client` + `world-atlas` global launch site map with regional zoom.
  - `RocketComparer`: Side-by-side comparison for any two vehicles across dimensions, thrust, payloads, reliability, and true-scale height lineup.
- **Full SSR Prerendering**: Static HTML routes for every vehicle, curated Top 10 list, taxonomy hub, and policy page with JSON-LD `@graph` (`TechArticle`, `FAQPage`, `BreadcrumbList`), OG/Twitter metadata, `sitemap.xml`, `robots.txt`, and `404.html`.

## Commands
```bash
npm run db         # Build db/rockets.sqlite and src/data/rockets.json
npm run dev        # Start Vite dev server
npm run typecheck  # TypeScript check
npm run lint       # Oxlint check
npm run test       # Run Vitest suite
npm run build      # Typecheck, bundle, and SSR prerender all routes
```

## License
MIT © 2026 Maciej / mac9001
