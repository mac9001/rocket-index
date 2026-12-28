import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  dataset,
  formatHeight,
  formatMass,
  formatPayload,
  formatSuccessRate,
  formatThrust,
  getReusabilityLabel,
  rocketsMap,
} from '../data/db';
import { HeightLineupChart } from './HeightLineupChart';
import { ResponsiveTable } from './ResponsiveTable';

export function RocketComparer() {
  const [aId, setAId] = useState<string>('saturn-v');
  const [bId, setBId] = useState<string>('starship');
  const selectAId = useId();
  const selectBId = useId();

  const a = rocketsMap.get(aId) ?? dataset.rockets[0];
  const b = rocketsMap.get(bId) ?? dataset.rockets[1];

  const rows = [
    { label: 'Category', av: a.category_name, bv: b.category_name },
    { label: 'Agency', av: a.agency_name, bv: b.agency_name },
    { label: 'Country / Bloc', av: a.country_name, bv: b.country_name },
    { label: 'First Flight', av: String(a.first_flight_year), bv: String(b.first_flight_year) },
    { label: 'Status', av: a.status_name, bv: b.status_name },
    { label: 'Reusability', av: getReusabilityLabel(a.reusability), bv: getReusabilityLabel(b.reusability) },
    { label: 'Height', av: formatHeight(a.height_m), bv: formatHeight(b.height_m) },
    { label: 'Diameter / Span', av: `${a.diameter_m} m`, bv: `${b.diameter_m} m` },
    { label: 'Launch / Wet Mass', av: formatMass(a.mass_kg), bv: formatMass(b.mass_kg) },
    { label: 'Liftoff Thrust', av: formatThrust(a.thrust_kn), bv: formatThrust(b.thrust_kn) },
    { label: 'Stages', av: a.stages ? String(a.stages) : '—', bv: b.stages ? String(b.stages) : '—' },
    { label: 'LEO Payload', av: formatPayload(a.payload_leo_kg), bv: formatPayload(b.payload_leo_kg) },
    { label: 'GTO Payload', av: formatPayload(a.payload_gto_kg), bv: formatPayload(b.payload_gto_kg) },
    { label: 'TLI (Moon) Payload', av: formatPayload(a.payload_tli_kg), bv: formatPayload(b.payload_tli_kg) },
    { label: 'Mars Payload', av: formatPayload(a.payload_mars_kg), bv: formatPayload(b.payload_mars_kg) },
    { label: 'Missions Flown', av: a.missions_count.toLocaleString('en-US'), bv: b.missions_count.toLocaleString('en-US') },
    { label: 'Success Rate', av: formatSuccessRate(a.success_rate_pct, a.missions_count), bv: formatSuccessRate(b.success_rate_pct, b.missions_count) },
    { label: 'Primary Launch Site', av: a.launch_site_name, bv: b.launch_site_name },
  ];

  const sortedOptions = [...dataset.rockets].sort((x, y) => x.name.localeCompare(y.name));

  return (
    <div className="comparer-stack">
      <section className="comparer-card">
        <div className="comparer-head">
          <div>
            <p className="eyebrow">Side-by-Side Specs</p>
            <h2>Compare Any Two Vehicles or Spacecraft</h2>
            <p className="muted">
              Choose two entries from our 100-vehicle aerospace database to inspect dimensions, propulsion, orbital
              payload capacity, reliability, and true-scale height side by side.
            </p>
          </div>
        </div>

        <div className="comparer-pickers">
          <label htmlFor={selectAId} className="picker-field">
            <span>Vehicle A (Indigo)</span>
            <select
              id={selectAId}
              className="select-input"
              value={a.id}
              onChange={(e) => setAId(e.target.value)}
            >
              {sortedOptions.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name} ({r.agency_short})
                </option>
              ))}
            </select>
          </label>
          <label htmlFor={selectBId} className="picker-field">
            <span>Vehicle B (Cyan)</span>
            <select
              id={selectBId}
              className="select-input"
              value={b.id}
              onChange={(e) => setBId(e.target.value)}
            >
              {sortedOptions.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name} ({r.agency_short})
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="comparer-summary-grid">
          <article className="cmp-entity cmp-a">
            <span className="rank-badge">#{a.rank}</span>
            <h3>
              <Link to={`/vehicles/${a.id}/`}>{a.name}</Link>
            </h3>
            <p className="muted">{a.subtitle}</p>
            <p className="mono cmp-big-val indigo-text">{formatHeight(a.height_m).split(' (')[0]}</p>
            <p className="muted">{a.summary}</p>
          </article>
          <article className="cmp-entity cmp-b">
            <span className="rank-badge rank-cyan">#{b.rank}</span>
            <h3>
              <Link to={`/vehicles/${b.id}/`}>{b.name}</Link>
            </h3>
            <p className="muted">{b.subtitle}</p>
            <p className="mono cmp-big-val cyan-text">{formatHeight(b.height_m).split(' (')[0]}</p>
            <p className="muted">{b.summary}</p>
          </article>
        </div>

        <ResponsiveTable
          caption={`Side-by-side specification comparison: ${a.name} vs. ${b.name}`}
          headers={['Specification', a.name, b.name]}
          rows={rows.map((row) => ({
            key: row.label,
            header: row.label,
            cells: [
              <span key="a" className="mono">{row.av}</span>,
              <span key="b" className="mono">{row.bv}</span>,
            ],
          }))}
        />
      </section>

      <HeightLineupChart
        vehicle={a}
        compareVehicle={b}
        heading={`Height Lineup: ${a.name} vs. ${b.name}`}
      />
    </div>
  );
}
