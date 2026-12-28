export type Reusability = 'expendable' | 'partial' | 'full' | 'n/a';
export type OrbitKey = 'leo' | 'gto' | 'tli' | 'mars';
export type CrosslinkSite = 'leader' | 'landmark' | 'military';

export interface Region {
  id: string;
  name: string;
  sort_order: number;
  description: string;
}

export interface Category {
  id: string;
  name: string;
  short_name: string;
  sort_order: number;
  description: string;
}

export interface Era {
  id: string;
  name: string;
  year_range: string;
  sort_order: number;
  description: string;
}

export interface Status {
  id: string;
  name: string;
  sort_order: number;
  description: string;
}

export interface Agency {
  id: string;
  name: string;
  short_name: string;
  country_id: string;
  founded_year: number;
  description: string;
}

export interface Country {
  id: string;
  name: string;
  iso2: string;
  region_id: string;
}

export interface LaunchSite {
  id: string;
  name: string;
  short_name: string;
  country_id: string;
  region_id: string;
  lat: number;
  lon: number;
  location_label: string;
  description: string;
}

export interface Crosslink {
  target_site: CrosslinkSite;
  target_slug: string;
  target_name: string;
  relation_note: string;
}

export interface Rocket {
  rank: number;
  id: string;
  name: string;
  subtitle: string;
  country_id: string;
  country_name: string;
  country_iso2: string;
  region_id: string;
  region_name: string;
  agency_id: string;
  agency_name: string;
  agency_short: string;
  category_id: string;
  category_name: string;
  era_id: string;
  era_name: string;
  status_id: string;
  status_name: string;
  launch_site_id: string;
  launch_site_name: string;
  launch_site_lat: number;
  launch_site_lon: number;
  launch_site_location: string;
  height_m: number;
  diameter_m: number;
  mass_kg: number;
  payload_leo_kg: number | null;
  payload_gto_kg: number | null;
  payload_tli_kg: number | null;
  payload_mars_kg: number | null;
  thrust_kn: number | null;
  stages: number | null;
  first_flight_year: number;
  missions_count: number;
  success_rate_pct: number | null;
  reusability: Reusability;
  max_distance_au: number | null;
  wikipedia_slug: string;
  summary: string;
  technical_note: string;
  historical_note: string;
  height_rank: number;
  mass_rank: number;
  height_percentile: number;
  leo_rank: number | null;
  thrust_rank: number | null;
  missions_rank: number;
  crosslinks: Crosslink[];
}

export interface RocketsDataset {
  generatedAt: string;
  counts: {
    rockets: number;
    regions: number;
    categories: number;
    eras: number;
    statuses: number;
    agencies: number;
    countries: number;
    launchSites: number;
    launchVehicles: number;
    reusable: number;
    active: number;
    crosslinks: number;
  };
  regions: Region[];
  categories: Category[];
  eras: Era[];
  statuses: Status[];
  agencies: Agency[];
  countries: Country[];
  launchSites: LaunchSite[];
  rockets: Rocket[];
}

export interface ListDef {
  id: string;
  title: string;
  shortTitle: string;
  eyebrow: string;
  description: string;
  metricLabel: string;
  getMetric: (r: Rocket) => string;
  filterSort: (rockets: Rocket[]) => Rocket[];
}
