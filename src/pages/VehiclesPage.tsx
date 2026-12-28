import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ResponsiveTable } from '../components/ResponsiveTable';
import { RocketCard } from '../components/RocketCard';
import {
  dataset,
  formatHeightShort,
  formatMassShort,
  formatPayloadShort,
  formatSuccessRate,
  formatThrustShort,
} from '../data/db';

type SortKey = 'rank' | 'height' | 'mass' | 'leo' | 'thrust' | 'missions' | 'year';

export function VehiclesPage() {
  const [query, setQuery] = useState('');
  const [categoryId, setCategoryId] = useState('all');
  const [regionId, setRegionId] = useState('all');
  const [eraId, setEraId] = useState('all');
  const [statusId, setStatusId] = useState('all');
  const [reuseFilter, setReuseFilter] = useState('all');
  const [sortBy, setSortBy] = useState<SortKey>('rank');
  const [view, setView] = useState<'grid' | 'table'>('grid');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return dataset.rockets
      .filter((r) => {
        if (categoryId !== 'all' && r.category_id !== categoryId) return false;
        if (regionId !== 'all' && r.region_id !== regionId) return false;
        if (eraId !== 'all' && r.era_id !== eraId) return false;
        if (statusId !== 'all' && r.status_id !== statusId) return false;
        if (reuseFilter !== 'all' && r.reusability !== reuseFilter) return false;
        if (!q) return true;
        return (
          r.name.toLowerCase().includes(q) ||
          r.subtitle.toLowerCase().includes(q) ||
          r.agency_name.toLowerCase().includes(q) ||
          r.country_name.toLowerCase().includes(q) ||
          r.launch_site_name.toLowerCase().includes(q) ||
          r.summary.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (sortBy === 'height') return b.height_m - a.height_m || a.rank - b.rank;
        if (sortBy === 'mass') return b.mass_kg - a.mass_kg || a.rank - b.rank;
        if (sortBy === 'leo') return (b.payload_leo_kg ?? -1) - (a.payload_leo_kg ?? -1) || a.rank - b.rank;
        if (sortBy === 'thrust') return (b.thrust_kn ?? -1) - (a.thrust_kn ?? -1) || a.rank - b.rank;
        if (sortBy === 'missions') return b.missions_count - a.missions_count || a.rank - b.rank;
        if (sortBy === 'year') return a.first_flight_year - b.first_flight_year || a.rank - b.rank;
        return a.rank - b.rank;
      });
  }, [query, categoryId, regionId, eraId, statusId, reuseFilter, sortBy]);

  return (
    <div className="container page-flow">
      <header className="group-header">
        <p className="eyebrow">Complete Directory &middot; {dataset.counts.rockets} Entries</p>
        <h1>All Rockets &amp; Spacecraft</h1>
        <p className="hero-lead">
          Search, filter, and sort every launch vehicle, crew capsule, space station, telescope, rover, and deep-space
          probe across agencies, eras, reusability classes, and payload benchmarks.
        </p>
      </header>

      <section className="filter-panel" aria-label="Directory filters">
        <div className="search-toolbar">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search vehicle, agency, country, or launch site…"
            aria-label="Search rockets and spacecraft"
            className="search-input"
          />
          <div className="mode-switcher" role="group" aria-label="Display mode">
            <button type="button" className={`tab-btn${view === 'grid' ? ' active' : ''}`} onClick={() => setView('grid')}>
              Cards
            </button>
            <button type="button" className={`tab-btn${view === 'table' ? ' active' : ''}`} onClick={() => setView('table')}>
              Table
            </button>
          </div>
        </div>

        <div className="filter-row">
          <select aria-label="Filter by category" className="select-input" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
            <option value="all">All Categories</option>
            {dataset.categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <select aria-label="Filter by region" className="select-input" value={regionId} onChange={(e) => setRegionId(e.target.value)}>
            <option value="all">All Regions</option>
            {dataset.regions.map((r) => (
              <option key={r.id} value={r.id}>{r.name}</option>
            ))}
          </select>
          <select aria-label="Filter by era" className="select-input" value={eraId} onChange={(e) => setEraId(e.target.value)}>
            <option value="all">All Eras</option>
            {dataset.eras.map((e) => (
              <option key={e.id} value={e.id}>{e.name}</option>
            ))}
          </select>
          <select aria-label="Filter by status" className="select-input" value={statusId} onChange={(e) => setStatusId(e.target.value)}>
            <option value="all">All Statuses</option>
            {dataset.statuses.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
          <select aria-label="Filter by reusability" className="select-input" value={reuseFilter} onChange={(e) => setReuseFilter(e.target.value)}>
            <option value="all">Any Reusability</option>
            <option value="full">Fully Reusable</option>
            <option value="partial">Partially Reusable</option>
            <option value="expendable">Expendable</option>
            <option value="n/a">Spacecraft / Probe</option>
          </select>
          <select aria-label="Sort results" className="select-input" value={sortBy} onChange={(e) => setSortBy(e.target.value as SortKey)}>
            <option value="rank">Sort: Curated Rank</option>
            <option value="height">Sort: Tallest First</option>
            <option value="mass">Sort: Heaviest First</option>
            <option value="leo">Sort: Highest LEO Payload</option>
            <option value="thrust">Sort: Highest Thrust</option>
            <option value="missions">Sort: Most Missions</option>
            <option value="year">Sort: Earliest Flight</option>
          </select>
        </div>

        <p className="results-meta">
          Showing <strong>{filtered.length}</strong> of {dataset.counts.rockets} aerospace systems.
        </p>
      </section>

      {view === 'grid' ? (
        <div className="vehicle-grid">
          {filtered.map((r) => (
            <RocketCard key={r.id} rocket={r} />
          ))}
        </div>
      ) : (
        <ResponsiveTable
          caption="Filterable directory of rockets, spacecraft, space stations, telescopes, probes, and rovers"
          headers={['Vehicle', 'Category', 'Agency', 'Height', 'Mass', 'LEO Payload', 'Thrust', 'Status']}
          rows={filtered.map((r) => ({
            key: r.id,
            header: <Link to={`/vehicles/${r.id}/`}>{r.name}</Link>,
            numericIndices: [3, 4, 5, 6],
            cells: [
              r.category_name,
              <Link key="ag" to={`/agencies/${r.agency_id}/`}>{r.agency_short}</Link>,
              <span key="h" className="mono">{formatHeightShort(r.height_m)}</span>,
              <span key="m" className="mono">{formatMassShort(r.mass_kg)}</span>,
              <span key="l" className="mono">{formatPayloadShort(r.payload_leo_kg)}</span>,
              <span key="t" className="mono">{formatThrustShort(r.thrust_kn)}</span>,
              <span key="s">{r.status_name} ({formatSuccessRate(r.success_rate_pct, r.missions_count)})</span>,
            ],
          }))}
        />
      )}

      <article className="editorial-card">
        <p className="eyebrow">Directory Guide</p>
        <h2>How to Read Aerospace Measurements &amp; Classifications</h2>
        <p>
          Every entry in this catalog tracks physical stack or deployed spacecraft height in meters, characteristic
          diameter or primary solar-array span, total launch or dry/wet mass in kilograms and metric tons, and primary
          flight heritage across agencies worldwide. For launch vehicles, published LEO, GTO, TLI, and Mars capacities
          reflect peak operational ratings; for robotic probes and orbital observatories, mass and heliocentric reach
          replace booster payload metrics.
        </p>
        <p>
          Narrow results by operational status to isolate active launch fleets versus historic Apollo and Soviet icons,
          or switch to table mode on desktop and tablet screens to scan quantitative engineering specs side by side.
        </p>
      </article>
    </div>
  );
}
