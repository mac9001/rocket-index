import { describe, expect, it } from 'vitest';
import {
  agenciesMap,
  categoriesMap,
  countriesMap,
  dataset,
  erasMap,
  formatCoords,
  formatHeight,
  formatMass,
  formatPayload,
  getCapableLaunchers,
  launchSitesMap,
  LIST_DEFS,
  regionsMap,
  rocketsMap,
  statusesMap,
} from './db';

const REQUIRED_VEHICLES = [
  'saturn-v',
  'falcon-9',
  'falcon-heavy',
  'starship',
  'sls-block-1',
  'ariane-5',
  'ariane-6',
  'soyuz-2',
  'proton-m',
  'long-march-5',
  'atlas-v',
  'delta-iv-heavy',
  'vulcan-centaur',
  'electron',
  'neutron',
  'new-glenn',
  'vega-c',
  'h3',
  'pslv',
  'lvm3',
  'energia',
  'n1',
  'space-shuttle',
  'apollo-csm-lm',
  'crew-dragon',
  'vostok-1',
  'mercury',
  'gemini',
  'soyuz-ms',
  'shenzhou',
  'orion',
  'voyager-1',
  'voyager-2',
  'pioneer-10',
  'new-horizons',
  'cassini-huygens',
  'juno',
  'galileo',
  'james-webb',
  'hubble',
  'iss',
  'tiangong',
  'mir',
  'skylab',
  'curiosity',
  'perseverance',
  'ingenuity',
  'viking-1',
  'opportunity',
  'chandrayaan-3',
  'rosetta',
  'hayabusa2',
  'parker-solar-probe',
  'europa-clipper',
  'dragonfly',
  'bepicolombo',
  'apollo-11',
  'luna-2',
  'sputnik-1',
];

describe('Rockets & Spacecraft Index normalized dataset', () => {
  it('contains exactly 100 unique vehicles ranked 1..100', () => {
    expect(dataset.rockets).toHaveLength(100);
    expect(dataset.counts.rockets).toBe(100);
    const ids = new Set(dataset.rockets.map((r) => r.id));
    expect(ids.size).toBe(100);
    const ranks = dataset.rockets.map((r) => r.rank).sort((a, b) => a - b);
    expect(ranks).toEqual(Array.from({ length: 100 }, (_, i) => i + 1));
  });

  it('includes all required flagship rockets, spacecraft, stations, probes, and rovers', () => {
    for (const id of REQUIRED_VEHICLES) {
      expect(rocketsMap.has(id), `Missing required vehicle: ${id}`).toBe(true);
    }
  });

  it('maintains valid foreign keys and zero unused lookups', () => {
    for (const r of dataset.rockets) {
      expect(countriesMap.has(r.country_id), `${r.id} country`).toBe(true);
      expect(regionsMap.has(r.region_id), `${r.id} region`).toBe(true);
      expect(agenciesMap.has(r.agency_id), `${r.id} agency`).toBe(true);
      expect(categoriesMap.has(r.category_id), `${r.id} category`).toBe(true);
      expect(erasMap.has(r.era_id), `${r.id} era`).toBe(true);
      expect(statusesMap.has(r.status_id), `${r.id} status`).toBe(true);
      expect(launchSitesMap.has(r.launch_site_id), `${r.id} launch_site`).toBe(true);

      expect(r.height_m).toBeGreaterThan(0);
      expect(r.diameter_m).toBeGreaterThan(0);
      expect(r.mass_kg).toBeGreaterThan(0);
      expect(r.missions_count).toBeGreaterThanOrEqual(0);
      expect(r.first_flight_year).toBeGreaterThanOrEqual(1957);
      expect(r.wikipedia_slug.length).toBeGreaterThan(0);
      if (r.success_rate_pct !== null) {
        expect(r.success_rate_pct).toBeGreaterThanOrEqual(0);
        expect(r.success_rate_pct).toBeLessThanOrEqual(100);
      }
    }

    expect(new Set(dataset.rockets.map((r) => r.country_id)).size).toBe(dataset.countries.length);
    expect(new Set(dataset.rockets.map((r) => r.agency_id)).size).toBe(dataset.agencies.length);
    expect(new Set(dataset.rockets.map((r) => r.launch_site_id)).size).toBe(dataset.launchSites.length);
  });

  it('produces 8 Top 10 lists with 10 unique entries each', () => {
    expect(LIST_DEFS).toHaveLength(8);
    for (const def of LIST_DEFS) {
      const items = def.filterSort(dataset.rockets);
      expect(items, `List ${def.id} length`).toHaveLength(10);
      expect(new Set(items.map((x) => x.id)).size, `List ${def.id} unique`).toBe(10);
    }
  });

  it('filters capable launch vehicles in PayloadCalculator helper', () => {
    const leo100t = getCapableLaunchers('leo', 100_000);
    expect(leo100t.map((x) => x.rocket.id)).toContain('saturn-v');
    expect(leo100t.map((x) => x.rocket.id)).toContain('starship');
    expect(leo100t.every((x) => x.capacityKg >= 100_000)).toBe(true);
    expect(leo100t.every((x) => x.utilizationPct > 0 && x.utilizationPct <= 100)).toBe(true);

    const mars20t = getCapableLaunchers('mars', 20_000);
    expect(mars20t.some((x) => x.rocket.id === 'saturn-v')).toBe(true);
  });

  it('validates crosslinks and formatting helpers', () => {
    expect(dataset.counts.crosslinks).toBeGreaterThan(30);
    for (const r of dataset.rockets) {
      for (const x of r.crosslinks) {
        expect(['leader', 'landmark', 'military']).toContain(x.target_site);
      }
    }
    expect(formatHeight(110.6)).toContain('110.6 m');
    expect(formatMass(2_970_000)).toContain('2,970 t');
    expect(formatPayload(140_000)).toContain('140 t');
    expect(formatPayload(null)).toBe('N/A');
    expect(formatCoords(28.6083, -80.6041)).toBe('28.608° N, 80.604° W');
  });
});
