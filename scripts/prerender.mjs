import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');
const SSR_OUT = path.join(ROOT, 'dist-ssr');
const SITE_URL = (process.env.SITE_URL || 'https://rocketindex.mainindex.fun').replace(/\/$/, '');
const GTM_ID = process.env.GTM_ID || '';
const GA_ID = process.env.GA_ID || '';
const ADSENSE_CLIENT = process.env.ADSENSE_CLIENT || '';

function headExtra() {
  const out = [];
  if (GTM_ID) {
    out.push(
      `<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM_ID}');</script>`
    );
  }
  if (GA_ID) {
    out.push(`<script async src="https://www.googletagmanager.com/gtag/js?id=${GA_ID}"></script>`);
    out.push(
      `<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}');</script>`
    );
  }
  if (ADSENSE_CLIENT) {
    out.push(
      `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}" crossorigin="anonymous"></script>`
    );
  }
  return out.join('\n    ');
}

const BODY_EXTRA = GTM_ID
  ? `<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${GTM_ID}" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>`
  : '';

const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'rockets.json'), 'utf8'));

await build({
  build: {
    ssr: 'src/entry-server.tsx',
    outDir: 'dist-ssr',
    emptyOutDir: true,
  },
  logLevel: 'silent',
});

const entryUrl = pathToFileURL(path.join(SSR_OUT, 'entry-server.js')).href;
const { render } = await import(entryUrl);
const template = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');

function escapeHtml(s) {
  return String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function fmtHeight(m) {
  return `${m.toLocaleString('en-US', { maximumFractionDigits: 2 })} m (${(m * 3.28084).toLocaleString('en-US', { maximumFractionDigits: 1 })} ft)`;
}

function fmtMass(kg) {
  if (kg >= 1_000) return `${(kg / 1_000).toLocaleString('en-US', { maximumFractionDigits: 1 })} t`;
  return `${kg.toLocaleString('en-US', { maximumFractionDigits: 1 })} kg`;
}

function fmtPayload(kg) {
  if (kg === null || kg <= 0) return 'N/A';
  return `${kg.toLocaleString('en-US')} kg`;
}

function fmtThrust(kn) {
  if (kn === null || kn <= 0) return 'N/A';
  return `${kn.toLocaleString('en-US', { maximumFractionDigits: 1 })} kN`;
}

function fmtSuccess(pct, missions) {
  if (missions === 0 || pct === null) return 'Pre-flight';
  return `${pct.toFixed(1)}%`;
}

function writeRoute(routePath, title, description, extra = {}) {
  const appHtml = render(routePath);
  const canonical = `${SITE_URL}${routePath}`;
  let html = template.replace('<!--app-html-->', appHtml);
  const meta = [
    `<meta property="og:title" content="${escapeHtml(title)}" />`,
    `<meta property="og:description" content="${escapeHtml(description)}" />`,
    `<meta property="og:url" content="${escapeHtml(canonical)}" />`,
    `<meta name="twitter:title" content="${escapeHtml(title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`,
  ];
  if (extra.jsonLd) {
    meta.push(
      `<script type="application/ld+json">${JSON.stringify(extra.jsonLd).replaceAll('<', '\\u003c')}</script>`
    );
  }
  html = html.replace('<!--head-extra-->', [...meta, headExtra()].filter(Boolean).join('\n    '));
  html = html.replace('<!--body-extra-->', BODY_EXTRA);
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/,
    `<meta name="description" content="${escapeHtml(description)}" />\n    <link rel="canonical" href="${escapeHtml(canonical)}" />`
  );
  const rel = routePath === '/' ? 'index.html' : path.join(routePath.slice(1), 'index.html');
  const outPath = path.join(DIST, rel);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, html, 'utf8');
}

const LIST_ROUTES = [
  ['tallest-rockets', 'Tallest Rockets & Launch Vehicles — Top 10'],
  ['highest-payload-leo', 'Highest Payload to Low Earth Orbit — Top 10'],
  ['highest-thrust', 'Highest Liftoff Thrust — Top 10 Rockets'],
  ['furthest-probes', 'Furthest Deep-Space Probes — Top 10 by Distance (AU)'],
  ['most-flown', 'Most Flown Launch Vehicles — Top 10'],
  ['historic-firsts', 'Most Historic Firsts in Spaceflight — Top 10'],
  ['reusable-next-gen', 'Reusable & Next-Gen Systems — Top 10'],
  ['space-stations-labs', 'Space Stations & Orbital Labs — Top 10'],
];

const routes = [
  {
    path: '/',
    title: 'Rockets & Spacecraft Index — Orbital Launchers, Probes & Space Stations',
    description: `Explore ${data.counts.rockets} orbital launch vehicles, human spacecraft, space stations, telescopes, rovers, and deep-space probes across ${data.counts.countries} nations and ${data.counts.launchSites} launch sites.`,
  },
  {
    path: '/vehicles/',
    title: 'All Rockets & Spacecraft — Complete Directory | Rocket Index',
    description: `Filter and sort all ${data.counts.rockets} launch vehicles, crew capsules, stations, telescopes, probes, and rovers by category, agency, region, era, status, reusability, height, and payload.`,
  },
  {
    path: '/compare/',
    title: 'Compare Rockets & Spacecraft — Side-by-Side Specs | Rocket Index',
    description: 'Compare any two orbital rockets or spacecraft side by side with true-scale height silhouettes, payload capacity tables, thrust, and mission reliability.',
  },
  {
    path: '/lists/',
    title: 'Top 10 Rocket & Spacecraft Lists | Rocket Index',
    description: 'Eight curated aerospace Top 10 rankings: tallest rockets, highest LEO payload, peak liftoff thrust, furthest probes, most flown boosters, historic firsts, reusability, and orbital labs.',
  },
  {
    path: '/about/',
    title: 'About Rockets & Spacecraft Index — Methodology & Sources',
    description: 'How Rockets & Spacecraft Index compiles its normalized SQLite aerospace database, true-scale height comparisons, and payload calculator.',
  },
  {
    path: '/contact/',
    title: 'Contact Rockets & Spacecraft Index',
    description: 'Submit mission-count updates, technical specification corrections, or vehicle nominations for Rockets & Spacecraft Index.',
  },
  {
    path: '/privacy/',
    title: 'Privacy Policy — Rockets & Spacecraft Index',
    description: 'Privacy Policy for Rockets & Spacecraft Index.',
  },
  {
    path: '/terms/',
    title: 'Terms of Use — Rockets & Spacecraft Index',
    description: 'Terms of Use for Rockets & Spacecraft Index.',
  },
];

for (const [id, title] of LIST_ROUTES) {
  routes.push({
    path: `/lists/${id}/`,
    title: `${title} | Rocket Index`,
    description: `Explore the ${title} ranking computed from Rockets & Spacecraft Index’s normalized SQLite dataset of ${data.counts.rockets} aerospace systems.`,
  });
}

for (const r of data.regions) {
  routes.push({
    path: `/regions/${r.id}/`,
    title: `${r.name} Rockets & Spacecraft | Rocket Index`,
    description: r.description,
  });
}

for (const c of data.categories) {
  routes.push({
    path: `/categories/${c.id}/`,
    title: `${c.name} — Aerospace Directory | Rocket Index`,
    description: c.description,
  });
}

for (const e of data.eras) {
  routes.push({
    path: `/eras/${e.id}/`,
    title: `${e.name} (${e.year_range}) Spacecraft | Rocket Index`,
    description: e.description,
  });
}

for (const s of data.statuses) {
  routes.push({
    path: `/statuses/${s.id}/`,
    title: `${s.name} Rockets & Spacecraft | Rocket Index`,
    description: s.description,
  });
}

for (const a of data.agencies) {
  routes.push({
    path: `/agencies/${a.id}/`,
    title: `${a.name} Launch Vehicles & Spacecraft | Rocket Index`,
    description: a.description,
  });
}

for (const co of data.countries) {
  routes.push({
    path: `/countries/${co.id}/`,
    title: `${co.name} Rockets & Spacecraft | Rocket Index`,
    description: `Profiled launch vehicles, crew capsules, space stations, observatories, and deep-space probes attributed to ${co.name}.`,
  });
}

for (const r of data.rockets) {
  const isLauncher = r.payload_leo_kg !== null && r.payload_leo_kg > 0;
  const faqEntities = [
    {
      '@type': 'Question',
      name: `How tall is ${r.name} and how much does it weigh?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: `${r.name} measures ${fmtHeight(r.height_m)} (ranking #${r.height_rank} of ${data.counts.rockets}, ${r.height_percentile}th percentile) with a wet/deployed mass of ${fmtMass(r.mass_kg)}.`,
      },
    },
    {
      '@type': 'Question',
      name: `Who developed ${r.name} and where does it launch from?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: `${r.name} was developed by ${r.agency_name} (${r.country_name}) and is associated with ${r.launch_site_name} in ${r.launch_site_location}.`,
      },
    },
    {
      '@type': 'Question',
      name: `When did ${r.name} first fly and how reliable is its record?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: r.missions_count === 0
          ? `${r.name} is slated for debut operations around ${r.first_flight_year}.`
          : `${r.name} first flew in ${r.first_flight_year} with ${r.missions_count} tracked missions (${fmtSuccess(r.success_rate_pct, r.missions_count)} success rate).`,
      },
    },
    {
      '@type': 'Question',
      name: isLauncher ? `What is ${r.name}’s payload capacity?` : `What is ${r.name}’s mission category?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: isLauncher
          ? `Max payload: ${fmtPayload(r.payload_leo_kg)} LEO, ${fmtPayload(r.payload_gto_kg)} GTO, ${fmtPayload(r.payload_tli_kg)} TLI, ${fmtPayload(r.payload_mars_kg)} Mars. Liftoff thrust: ${fmtThrust(r.thrust_kn)}.`
          : `${r.name} is classified under ${r.category_name}. ${r.technical_note}`,
      },
    },
    {
      '@type': 'Question',
      name: `Is ${r.name} reusable?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: r.reusability === 'full'
          ? `Yes, ${r.name} is engineered for full reusability.`
          : r.reusability === 'partial'
            ? `Partially reusable: major components are recovered and reused.`
            : r.reusability === 'expendable'
              ? `No, ${r.name} is an expendable single-use launch system.`
              : `Not applicable in booster terms; ${r.name} is a dedicated spacecraft, observatory, station, or probe.`,
      },
    },
  ];

  const breadcrumbItems = [
    { '@type': 'ListItem', position: 1, name: 'Rocket Index', item: `${SITE_URL}/` },
    { '@type': 'ListItem', position: 2, name: r.category_name, item: `${SITE_URL}/categories/${r.category_id}/` },
    { '@type': 'ListItem', position: 3, name: r.agency_short, item: `${SITE_URL}/agencies/${r.agency_id}/` },
    { '@type': 'ListItem', position: 4, name: r.name, item: `${SITE_URL}/vehicles/${r.id}/` },
  ];

  routes.push({
    path: `/vehicles/${r.id}/`,
    title: `${r.name} — Specs, Height, Payload & History | Rocket Index`,
    description: `${r.name} (${r.agency_short}, ${r.first_flight_year}): ${fmtHeight(r.height_m)}, ${fmtMass(r.mass_kg)}${isLauncher ? `, ${fmtPayload(r.payload_leo_kg)} LEO` : ''}. ${r.summary}`.slice(0, 160),
    extra: {
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'TechArticle',
            headline: `${r.name} — ${r.subtitle}`,
            description: r.summary,
            url: `${SITE_URL}/vehicles/${r.id}/`,
            author: { '@type': 'Organization', name: 'Rockets & Spacecraft Index' },
            about: {
              '@type': 'Thing',
              name: r.name,
              description: r.summary,
              sameAs: r.wikipedia_slug ? `https://en.wikipedia.org/wiki/${r.wikipedia_slug}` : undefined,
            },
          },
          {
            '@type': 'FAQPage',
            mainEntity: faqEntities,
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: breadcrumbItems,
          },
        ],
      },
    },
  });
}

for (const r of routes) {
  writeRoute(r.path, r.title, r.description, r.extra);
}

fs.copyFileSync(path.join(DIST, 'index.html'), path.join(DIST, '404.html'));
fs.writeFileSync(path.join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}/sitemap.xml\n`, 'utf8');
const sitemapUrls = routes
  .map((r) => `  <url><loc>${escapeHtml(`${SITE_URL}${r.path}`)}</loc></url>`)
  .join('\n');
fs.writeFileSync(
  path.join(DIST, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls}\n</urlset>\n`,
  'utf8'
);

fs.rmSync(SSR_OUT, { recursive: true, force: true });
console.log(`Prerendered ${routes.length} routes + sitemap.xml + robots.txt + 404.html.`);
