import rawData from './rockets.json';
import type {
  Agency,
  Category,
  Country,
  CrosslinkSite,
  Era,
  LaunchSite,
  ListDef,
  OrbitKey,
  Region,
  Reusability,
  Rocket,
  RocketsDataset,
  Status,
} from '../types';

export const dataset = rawData as RocketsDataset;

export const regionsMap = new Map<string, Region>(dataset.regions.map((r) => [r.id, r]));
export const categoriesMap = new Map<string, Category>(dataset.categories.map((c) => [c.id, c]));
export const erasMap = new Map<string, Era>(dataset.eras.map((e) => [e.id, e]));
export const statusesMap = new Map<string, Status>(dataset.statuses.map((s) => [s.id, s]));
export const agenciesMap = new Map<string, Agency>(dataset.agencies.map((a) => [a.id, a]));
export const countriesMap = new Map<string, Country>(dataset.countries.map((c) => [c.id, c]));
export const launchSitesMap = new Map<string, LaunchSite>(dataset.launchSites.map((s) => [s.id, s]));
export const rocketsMap = new Map<string, Rocket>(dataset.rockets.map((r) => [r.id, r]));

export const LEADER_SITE_URL = (
  import.meta.env.VITE_LEADER_SITE_URL ?? 'https://leaderindex.mainindex.fun'
).replace(/\/$/, '');

export const LANDMARK_SITE_URL = (
  import.meta.env.VITE_LANDMARK_SITE_URL ?? 'https://landmarkindex.mainindex.fun'
).replace(/\/$/, '');

export const MILITARY_SITE_URL = (
  import.meta.env.VITE_MILITARY_SITE_URL ?? 'https://militaryindex.mainindex.fun'
).replace(/\/$/, '');

export function getCrosslinkUrl(site: CrosslinkSite, slug: string): string {
  if (site === 'leader') return `${LEADER_SITE_URL}/leaders/${slug}/`;
  if (site === 'landmark') return `${LANDMARK_SITE_URL}/landmarks/${slug}/`;
  return `${MILITARY_SITE_URL}/platforms/${slug}/`;
}

export function getCrosslinkSiteLabel(site: CrosslinkSite): string {
  if (site === 'leader') return 'Leader Index';
  if (site === 'landmark') return 'Landmark Index';
  return 'Military Index';
}

export const HEIGHT_BENCHMARKS = [
  { id: 'school-bus', name: 'School Bus', heightM: 12.0, note: 'Standard full-size bus length/height benchmark' },
  { id: 'statue-liberty', name: 'Statue of Liberty', heightM: 93.0, note: 'Pedestal to torch tip in New York Harbor' },
  { id: 'saturn-v', name: 'Saturn V', heightM: 110.6, note: 'Apollo Moon launch vehicle (1967–1973)' },
  { id: 'starship', name: 'Starship', heightM: 121.3, note: 'SpaceX Super Heavy + Starship stack' },
] as const;

export const ORBIT_LABELS: Record<OrbitKey, { short: string; name: string; description: string }> = {
  leo: {
    short: 'LEO',
    name: 'Low Earth Orbit',
    description: '200–2,000 km altitude for space stations, Earth observation, crew capsules, and broadband constellations.',
  },
  gto: {
    short: 'GTO',
    name: 'Geostationary Transfer',
    description: 'High-eccentricity orbit peaking near 35,786 km used by communications, weather, and defense satellites.',
  },
  tli: {
    short: 'TLI',
    name: 'Trans-Lunar Injection',
    description: 'High-energy escape arc sending landers, cargo, or crew spacecraft directly toward the Moon.',
  },
  mars: {
    short: 'Mars',
    name: 'Trans-Mars Injection',
    description: 'Interplanetary trajectory placing rovers, orbiters, or landers onto a transfer ellipse to Mars.',
  },
};

export function getOrbitPayload(rocket: Rocket, orbit: OrbitKey): number | null {
  if (orbit === 'leo') return rocket.payload_leo_kg;
  if (orbit === 'gto') return rocket.payload_gto_kg;
  if (orbit === 'tli') return rocket.payload_tli_kg;
  return rocket.payload_mars_kg;
}

export function getReusabilityLabel(reusability: Reusability): string {
  if (reusability === 'full') return 'Fully Reusable';
  if (reusability === 'partial') return 'Partially Reusable';
  if (reusability === 'expendable') return 'Expendable';
  return 'Spacecraft / Probe';
}

export function formatHeight(m: number): string {
  const ft = m * 3.28084;
  return `${m.toLocaleString('en-US', { maximumFractionDigits: 2 })} m (${ft.toLocaleString('en-US', { maximumFractionDigits: 1 })} ft)`;
}

export function formatHeightShort(m: number): string {
  return `${m.toLocaleString('en-US', { maximumFractionDigits: 2 })} m`;
}

export function formatMass(kg: number): string {
  if (kg >= 1_000_000) {
    return `${(kg / 1_000).toLocaleString('en-US', { maximumFractionDigits: 0 })} t (${Math.round(kg).toLocaleString('en-US')} kg)`;
  }
  if (kg >= 1_000) {
    return `${(kg / 1_000).toLocaleString('en-US', { maximumFractionDigits: 1 })} t (${Math.round(kg).toLocaleString('en-US')} kg)`;
  }
  return `${kg.toLocaleString('en-US', { maximumFractionDigits: 1 })} kg`;
}

export function formatMassShort(kg: number): string {
  if (kg >= 1_000) {
    return `${(kg / 1_000).toLocaleString('en-US', { maximumFractionDigits: kg >= 100_000 ? 0 : 1 })} t`;
  }
  return `${kg.toLocaleString('en-US', { maximumFractionDigits: 1 })} kg`;
}

export function formatPayload(kg: number | null): string {
  if (kg === null || kg <= 0) return 'N/A';
  if (kg >= 10_000) return `${(kg / 1_000).toLocaleString('en-US', { maximumFractionDigits: 1 })} t (${kg.toLocaleString('en-US')} kg)`;
  return `${kg.toLocaleString('en-US')} kg`;
}

export function formatPayloadShort(kg: number | null): string {
  if (kg === null || kg <= 0) return '—';
  return `${kg.toLocaleString('en-US')} kg`;
}

export function formatThrust(kn: number | null): string {
  if (kn === null || kn <= 0) return 'N/A';
  const lbf = Math.round(kn * 224.809);
  return `${kn.toLocaleString('en-US', { maximumFractionDigits: 1 })} kN (${lbf.toLocaleString('en-US')} lbf)`;
}

export function formatThrustShort(kn: number | null): string {
  if (kn === null || kn <= 0) return '—';
  return `${kn.toLocaleString('en-US', { maximumFractionDigits: 0 })} kN`;
}

export function formatDistanceAu(au: number | null): string {
  if (au === null || au <= 0) return 'Earth Orbit';
  if (au < 0.01) return `${Math.round(au * 149_597_870.7).toLocaleString('en-US')} km`;
  const millionKm = au * 149.59787;
  if (au >= 10) {
    return `${au.toLocaleString('en-US', { maximumFractionDigits: 1 })} AU (${(millionKm / 1_000).toFixed(1)}B km)`;
  }
  return `${au.toLocaleString('en-US', { maximumFractionDigits: 2 })} AU (${Math.round(millionKm).toLocaleString('en-US')}M km)`;
}

export function formatSuccessRate(pct: number | null, missions: number): string {
  if (missions === 0 || pct === null) return 'Pre-flight';
  return `${pct.toFixed(1)}%`;
}

export function formatCoords(lat: number, lon: number): string {
  const ns = lat >= 0 ? 'N' : 'S';
  const ew = lon >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(3)}° ${ns}, ${Math.abs(lon).toFixed(3)}° ${ew}`;
}

export function isLauncher(rocket: Rocket): boolean {
  return rocket.payload_leo_kg !== null && rocket.payload_leo_kg > 0;
}

export function getCapableLaunchers(orbit: OrbitKey, payloadKg: number): Array<{
  rocket: Rocket;
  capacityKg: number;
  utilizationPct: number;
}> {
  return dataset.rockets
    .map((rocket) => {
      const cap = getOrbitPayload(rocket, orbit);
      if (cap === null || cap <= 0 || cap < payloadKg) return null;
      return {
        rocket,
        capacityKg: cap,
        utilizationPct: Math.min(100, Math.round((payloadKg / cap) * 1000) / 10),
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null)
    .sort((a, b) => a.capacityKg - b.capacityKg || b.rocket.missions_count - a.rocket.missions_count);
}

export function getRocketStandings(rocket: Rocket) {
  const byCategory = dataset.rockets
    .filter((r) => r.category_id === rocket.category_id)
    .sort((a, b) => b.mass_kg - a.mass_kg || a.rank - b.rank);
  const byRegion = dataset.rockets
    .filter((r) => r.region_id === rocket.region_id)
    .sort((a, b) => a.rank - b.rank);
  const byAgency = dataset.rockets
    .filter((r) => r.agency_id === rocket.agency_id)
    .sort((a, b) => a.rank - b.rank);

  return {
    heightRank: rocket.height_rank,
    massRank: rocket.mass_rank,
    heightPercentile: rocket.height_percentile,
    leoRank: rocket.leo_rank,
    thrustRank: rocket.thrust_rank,
    missionsRank: rocket.missions_rank,
    categoryRank: byCategory.findIndex((r) => r.id === rocket.id) + 1,
    categoryTotal: byCategory.length,
    regionRank: byRegion.findIndex((r) => r.id === rocket.id) + 1,
    regionTotal: byRegion.length,
    agencyTotal: byAgency.length,
  };
}

export function getGlobalMetrics() {
  const launchers = dataset.rockets.filter(isLauncher);
  const maxHeight = Math.max(...launchers.map((r) => r.height_m));
  const maxLeo = Math.max(...launchers.map((r) => r.payload_leo_kg ?? 0));
  const maxThrust = Math.max(...launchers.map((r) => r.thrust_kn ?? 0));
  const totalMissions = dataset.rockets.reduce((sum, r) => sum + r.missions_count, 0);
  const maxDistance = Math.max(...dataset.rockets.map((r) => r.max_distance_au ?? 0));
  return {
    launcherCount: launchers.length,
    maxHeight,
    maxLeo,
    maxThrust,
    totalMissions,
    maxDistance,
  };
}

export const HISTORIC_FIRSTS_IDS = new Set([
  'sputnik-1',
  'explorer-1',
  'luna-2',
  'vostok-1',
  'mercury',
  'apollo-11',
  'salyut-1',
  'viking-1',
  'voyager-1',
  'space-shuttle',
]);

export const LAUNCHER_CATS = new Set(['heavy-launchers', 'medium-launchers', 'small-launchers']);

export const LIST_DEFS: ListDef[] = [
  {
    id: 'tallest-rockets',
    title: 'Tallest Rockets & Launch Vehicles',
    shortTitle: 'Tallest Rockets',
    eyebrow: 'Top 10 Vertical Scale',
    description:
      'The ten tallest orbital launch stacks ever built or flown, measured in full launch configuration height from base skirt to nosecone or launch escape tower.',
    metricLabel: 'Height',
    getMetric: (r) => formatHeightShort(r.height_m),
    filterSort: (rockets) =>
      rockets
        .filter((r) => LAUNCHER_CATS.has(r.category_id))
        .sort((a, b) => b.height_m - a.height_m || a.rank - b.rank)
        .slice(0, 10),
  },
  {
    id: 'highest-payload-leo',
    title: 'Highest Payload to Low Earth Orbit',
    shortTitle: 'Highest LEO Payload',
    eyebrow: 'Top 10 Lift Capacity',
    description:
      'Orbital launch vehicles ranked by maximum rated payload delivery mass to Low Earth Orbit (LEO), spanning Apollo lunar rockets through modern reusable stacks.',
    metricLabel: 'LEO Capacity',
    getMetric: (r) => formatPayloadShort(r.payload_leo_kg),
    filterSort: (rockets) =>
      rockets
        .filter((r) => r.payload_leo_kg !== null && r.payload_leo_kg > 0)
        .sort((a, b) => (b.payload_leo_kg ?? 0) - (a.payload_leo_kg ?? 0) || a.rank - b.rank)
        .slice(0, 10),
  },
  {
    id: 'highest-thrust',
    title: 'Highest Liftoff Thrust',
    shortTitle: 'Highest Thrust',
    eyebrow: 'Top 10 Raw Propulsion',
    description:
      'Launch stacks delivering the highest combined sea-level thrust at ignition in kilonewtons, driven by massive booster clusters and staged-combustion turbopumps.',
    metricLabel: 'Thrust',
    getMetric: (r) => formatThrustShort(r.thrust_kn),
    filterSort: (rockets) =>
      rockets
        .filter((r) => r.thrust_kn !== null && r.thrust_kn > 0)
        .sort((a, b) => (b.thrust_kn ?? 0) - (a.thrust_kn ?? 0) || a.rank - b.rank)
        .slice(0, 10),
  },
  {
    id: 'furthest-probes',
    title: 'Furthest Deep-Space Probes',
    shortTitle: 'Furthest Probes',
    eyebrow: 'Top 10 Solar Distance',
    description:
      'Humanity’s most distant robotic emissaries ranked by peak or current heliocentric distance in Astronomical Units (1 AU ≈ 149.6 million km).',
    metricLabel: 'Distance',
    getMetric: (r) => (r.max_distance_au ? `${r.max_distance_au.toLocaleString('en-US', { maximumFractionDigits: 1 })} AU` : '—'),
    filterSort: (rockets) =>
      rockets
        .filter((r) => r.max_distance_au !== null && r.max_distance_au > 0 && r.category_id === 'deep-space-probes')
        .sort((a, b) => (b.max_distance_au ?? 0) - (a.max_distance_au ?? 0) || a.rank - b.rank)
        .slice(0, 10),
  },
  {
    id: 'most-flown',
    title: 'Most Flown Launch Vehicles',
    shortTitle: 'Most Flown',
    eyebrow: 'Top 10 Flight Heritage',
    description:
      'The most heavily launched orbital rockets in the index ranked by documented total flights—spanning Falcon 9’s rapid reuse surge through Soyuz, Ariane, and Delta legends.',
    metricLabel: 'Flights',
    getMetric: (r) => `${r.missions_count.toLocaleString('en-US')} flights`,
    filterSort: (rockets) =>
      rockets
        .filter((r) => LAUNCHER_CATS.has(r.category_id) && r.missions_count > 0)
        .sort((a, b) => b.missions_count - a.missions_count || (b.success_rate_pct ?? 0) - (a.success_rate_pct ?? 0))
        .slice(0, 10),
  },
  {
    id: 'historic-firsts',
    title: 'Most Historic Firsts in Spaceflight',
    shortTitle: 'Historic Firsts',
    eyebrow: 'Top 10 Breakthroughs',
    description:
      'Ten pioneering milestones ordered chronologically: first satellite, first US orbiter, first lunar impact, first human orbit, Moon landing, first station, Mars landing, and winged reusability.',
    metricLabel: 'First Flight',
    getMetric: (r) => String(r.first_flight_year),
    filterSort: (rockets) =>
      rockets
        .filter((r) => HISTORIC_FIRSTS_IDS.has(r.id))
        .sort((a, b) => a.first_flight_year - b.first_flight_year || a.rank - b.rank)
        .slice(0, 10),
  },
  {
    id: 'reusable-next-gen',
    title: 'Reusable & Next-Gen Systems',
    shortTitle: 'Reusable & Next-Gen',
    eyebrow: 'Top 10 Recovery Architectures',
    description:
      'Partially and fully reusable rockets and spacecraft plus systems in development ranked by launch mass and lift ambition, charting the shift away from expendable hardware.',
    metricLabel: 'Reuse / Mass',
    getMetric: (r) => `${getReusabilityLabel(r.reusability)} · ${formatMassShort(r.mass_kg)}`,
    filterSort: (rockets) =>
      rockets
        .filter((r) => r.reusability === 'full' || r.reusability === 'partial' || r.status_id === 'in-development')
        .sort((a, b) => (b.payload_leo_kg ?? 0) - (a.payload_leo_kg ?? 0) || b.mass_kg - a.mass_kg)
        .slice(0, 10),
  },
  {
    id: 'space-stations-labs',
    title: 'Space Stations & Orbital Labs',
    shortTitle: 'Stations & Labs',
    eyebrow: 'Top 10 Off-World Facilities',
    description:
      'Crewed modular habitats and flagship space observatories ranked by total deployed mass—from the 450-ton International Space Station to Hubble, Chandra, and JWST.',
    metricLabel: 'Mass',
    getMetric: (r) => formatMassShort(r.mass_kg),
    filterSort: (rockets) =>
      rockets
        .filter((r) => r.category_id === 'space-stations' || r.category_id === 'telescopes')
        .sort((a, b) => b.mass_kg - a.mass_kg || a.rank - b.rank)
        .slice(0, 10),
  },
];

export const listsMap = new Map<string, ListDef>(LIST_DEFS.map((l) => [l.id, l]));
