// Builds db/rockets.sqlite (foreign keys + CHECK constraints enforced) and src/data/rockets.json from db/seed/*.csv.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));

function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let q = false;
  const s = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (q) {
      if (ch === '"' && s[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        q = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      q = true;
    } else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && s[i + 1] === '\n') i++;
      row.push(cell);
      cell = '';
      if (row.some((v) => v !== '')) rows.push(row);
      row = [];
    } else {
      cell += ch;
    }
  }
  if (cell !== '' || row.length) {
    row.push(cell);
    if (row.some((v) => v !== '')) rows.push(row);
  }
  const head = rows.shift() ?? [];
  return rows.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ''])));
}

const seed = (name) => parseCsv(readFileSync(`${root}db/seed/${name}.csv`, 'utf8'));
const dbPath = `${root}db/rockets.sqlite`;
if (existsSync(dbPath)) rmSync(dbPath);

const db = new DatabaseSync(dbPath);
db.exec(`
PRAGMA foreign_keys = ON;
CREATE TABLE regions (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  sort_order INTEGER NOT NULL,
  description TEXT NOT NULL
);
CREATE TABLE categories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  short_name TEXT NOT NULL,
  sort_order INTEGER NOT NULL,
  description TEXT NOT NULL
);
CREATE TABLE eras (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  year_range TEXT NOT NULL,
  sort_order INTEGER NOT NULL,
  description TEXT NOT NULL
);
CREATE TABLE statuses (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  sort_order INTEGER NOT NULL,
  description TEXT NOT NULL
);
CREATE TABLE countries (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  iso2 TEXT NOT NULL UNIQUE,
  region_id TEXT NOT NULL REFERENCES regions(id)
);
CREATE TABLE agencies (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  short_name TEXT NOT NULL,
  country_id TEXT NOT NULL REFERENCES countries(id),
  founded_year INTEGER NOT NULL,
  description TEXT NOT NULL
);
CREATE TABLE launch_sites (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  short_name TEXT NOT NULL,
  country_id TEXT NOT NULL REFERENCES countries(id),
  region_id TEXT NOT NULL REFERENCES regions(id),
  lat REAL NOT NULL CHECK (lat BETWEEN -90 AND 90),
  lon REAL NOT NULL CHECK (lon BETWEEN -180 AND 180),
  location_label TEXT NOT NULL,
  description TEXT NOT NULL
);
CREATE TABLE rockets (
  rank INTEGER PRIMARY KEY,
  id TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  subtitle TEXT NOT NULL,
  country_id TEXT NOT NULL REFERENCES countries(id),
  agency_id TEXT NOT NULL REFERENCES agencies(id),
  category_id TEXT NOT NULL REFERENCES categories(id),
  era_id TEXT NOT NULL REFERENCES eras(id),
  status_id TEXT NOT NULL REFERENCES statuses(id),
  launch_site_id TEXT NOT NULL REFERENCES launch_sites(id),
  height_m REAL NOT NULL CHECK (height_m > 0),
  diameter_m REAL NOT NULL CHECK (diameter_m > 0),
  mass_kg REAL NOT NULL CHECK (mass_kg > 0),
  payload_leo_kg REAL CHECK (payload_leo_kg IS NULL OR payload_leo_kg >= 0),
  payload_gto_kg REAL CHECK (payload_gto_kg IS NULL OR payload_gto_kg >= 0),
  payload_tli_kg REAL CHECK (payload_tli_kg IS NULL OR payload_tli_kg >= 0),
  payload_mars_kg REAL CHECK (payload_mars_kg IS NULL OR payload_mars_kg >= 0),
  thrust_kn REAL CHECK (thrust_kn IS NULL OR thrust_kn >= 0),
  stages INTEGER CHECK (stages IS NULL OR stages >= 1),
  first_flight_year INTEGER NOT NULL CHECK (first_flight_year BETWEEN 1957 AND 2035),
  missions_count INTEGER NOT NULL CHECK (missions_count >= 0),
  success_rate_pct REAL CHECK (success_rate_pct IS NULL OR (success_rate_pct >= 0 AND success_rate_pct <= 100)),
  reusability TEXT NOT NULL CHECK (reusability IN ('expendable', 'partial', 'full', 'n/a')),
  max_distance_au REAL CHECK (max_distance_au IS NULL OR max_distance_au >= 0),
  wikipedia_slug TEXT NOT NULL,
  summary TEXT NOT NULL,
  technical_note TEXT NOT NULL,
  historical_note TEXT NOT NULL
);
CREATE TABLE rocket_crosslinks (
  rocket_id TEXT NOT NULL REFERENCES rockets(id),
  target_site TEXT NOT NULL CHECK (target_site IN ('leader', 'landmark', 'military')),
  target_slug TEXT NOT NULL,
  target_name TEXT NOT NULL,
  relation_note TEXT NOT NULL,
  PRIMARY KEY (rocket_id, target_site, target_slug)
);
`);

const tables = [
  'regions',
  'categories',
  'eras',
  'statuses',
  'countries',
  'agencies',
  'launch_sites',
  'rockets',
  'rocket_crosslinks',
];

db.exec('BEGIN');
for (const table of tables) {
  const rows = seed(table);
  if (!rows.length) continue;
  const cols = Object.keys(rows[0]);
  const stmt = db.prepare(`INSERT INTO ${table} (${cols.join(',')}) VALUES (${cols.map(() => '?').join(',')})`);
  rows.forEach((row, i) => {
    try {
      stmt.run(...cols.map((c) => (row[c] === '' ? null : row[c])));
    } catch (err) {
      throw new Error(`db/seed/${table}.csv row ${i + 2}: ${err.message}\n${JSON.stringify(row)}`);
    }
  });
}
db.exec('COMMIT');

const all = (sql) => db.prepare(sql).all();
const regions = all('SELECT * FROM regions ORDER BY sort_order');
const categories = all('SELECT * FROM categories ORDER BY sort_order');
const eras = all('SELECT * FROM eras ORDER BY sort_order');
const statuses = all('SELECT * FROM statuses ORDER BY sort_order');
const countries = all('SELECT * FROM countries ORDER BY name');
const agencies = all('SELECT * FROM agencies ORDER BY name');
const launchSites = all('SELECT * FROM launch_sites ORDER BY name');
const rocketRows = all('SELECT * FROM rockets ORDER BY rank');
const crossRows = all('SELECT * FROM rocket_crosslinks ORDER BY rocket_id, target_site, target_name');

const regionById = new Map(regions.map((r) => [r.id, r]));
const categoryById = new Map(categories.map((c) => [c.id, c]));
const eraById = new Map(eras.map((e) => [e.id, e]));
const statusById = new Map(statuses.map((s) => [s.id, s]));
const countryById = new Map(countries.map((c) => [c.id, c]));
const agencyById = new Map(agencies.map((a) => [a.id, a]));
const siteById = new Map(launchSites.map((s) => [s.id, s]));

const byHeight = [...rocketRows].sort((a, b) => b.height_m - a.height_m || a.rank - b.rank);
const heightRank = new Map(byHeight.map((r, i) => [r.id, i + 1]));

const byMass = [...rocketRows].sort((a, b) => b.mass_kg - a.mass_kg || a.rank - b.rank);
const massRank = new Map(byMass.map((r, i) => [r.id, i + 1]));

const byLeo = rocketRows
  .filter((r) => r.payload_leo_kg !== null && r.payload_leo_kg > 0)
  .sort((a, b) => b.payload_leo_kg - a.payload_leo_kg || a.rank - b.rank);
const leoRank = new Map(byLeo.map((r, i) => [r.id, i + 1]));

const byThrust = rocketRows
  .filter((r) => r.thrust_kn !== null && r.thrust_kn > 0)
  .sort((a, b) => b.thrust_kn - a.thrust_kn || a.rank - b.rank);
const thrustRank = new Map(byThrust.map((r, i) => [r.id, i + 1]));

const byMissions = [...rocketRows].sort((a, b) => b.missions_count - a.missions_count || a.rank - b.rank);
const missionsRank = new Map(byMissions.map((r, i) => [r.id, i + 1]));

const totalCount = rocketRows.length;
const rockets = rocketRows.map((r) => {
  const country = countryById.get(r.country_id);
  const regionId = country?.region_id ?? 'north-america';
  const region = regionById.get(regionId);
  const agency = agencyById.get(r.agency_id);
  const category = categoryById.get(r.category_id);
  const era = eraById.get(r.era_id);
  const status = statusById.get(r.status_id);
  const site = siteById.get(r.launch_site_id);
  const crosslinks = crossRows
    .filter((x) => x.rocket_id === r.id)
    .map((x) => ({
      target_site: x.target_site,
      target_slug: x.target_slug,
      target_name: x.target_name,
      relation_note: x.relation_note,
    }));

  const hr = heightRank.get(r.id);
  const heightPercentile = Math.round(((totalCount - hr) / Math.max(1, totalCount - 1)) * 100);

  return {
    ...r,
    country_name: country?.name ?? r.country_id,
    country_iso2: country?.iso2 ?? r.country_id.toUpperCase(),
    region_id: regionId,
    region_name: region?.name ?? regionId,
    agency_name: agency?.name ?? r.agency_id,
    agency_short: agency?.short_name ?? r.agency_id,
    category_name: category?.name ?? r.category_id,
    era_name: era?.name ?? r.era_id,
    status_name: status?.name ?? r.status_id,
    launch_site_name: site?.name ?? r.launch_site_id,
    launch_site_lat: site?.lat ?? 0,
    launch_site_lon: site?.lon ?? 0,
    launch_site_location: site?.location_label ?? '',
    height_rank: hr,
    mass_rank: massRank.get(r.id),
    height_percentile: heightPercentile,
    leo_rank: leoRank.get(r.id) ?? null,
    thrust_rank: thrustRank.get(r.id) ?? null,
    missions_rank: missionsRank.get(r.id),
    crosslinks,
  };
});

// Verify zero unused lookups
for (const [label, rows, field, used] of [
  ['countries', countries, 'id', new Set(rockets.map((r) => r.country_id))],
  ['agencies', agencies, 'id', new Set(rockets.map((r) => r.agency_id))],
  ['launch_sites', launchSites, 'id', new Set(rockets.map((r) => r.launch_site_id))],
  ['categories', categories, 'id', new Set(rockets.map((r) => r.category_id))],
  ['eras', eras, 'id', new Set(rockets.map((r) => r.era_id))],
  ['statuses', statuses, 'id', new Set(rockets.map((r) => r.status_id))],
]) {
  const unused = rows.filter((x) => !used.has(x[field])).map((x) => x[field]);
  if (unused.length > 0) {
    throw new Error(`Unused rows in ${label}.csv: ${unused.join(', ')}`);
  }
}

const dataset = {
  generatedAt: new Date().toISOString(),
  counts: {
    rockets: rockets.length,
    regions: regions.length,
    categories: categories.length,
    eras: eras.length,
    statuses: statuses.length,
    agencies: agencies.length,
    countries: countries.length,
    launchSites: launchSites.length,
    launchVehicles: rockets.filter((r) => r.payload_leo_kg !== null && r.payload_leo_kg > 0).length,
    reusable: rockets.filter((r) => r.reusability === 'partial' || r.reusability === 'full').length,
    active: rockets.filter((r) => r.status_id === 'active' || r.status_id === 'extended-mission').length,
    crosslinks: crossRows.length,
  },
  regions,
  categories,
  eras,
  statuses,
  agencies,
  countries,
  launchSites,
  rockets,
};

mkdirSync(`${root}src/data`, { recursive: true });
writeFileSync(`${root}src/data/rockets.json`, JSON.stringify(dataset, null, 2), 'utf8');
db.close();
console.log(
  `Built db/rockets.sqlite and src/data/rockets.json: ${rockets.length} vehicles, ${countries.length} countries, ${agencies.length} agencies, ${launchSites.length} launch sites, ${crossRows.length} crosslinks.`
);
