import { Link } from 'react-router-dom';
import { FaqAccordion } from '../components/FaqAccordion';
import { HeightLineupChart } from '../components/HeightLineupChart';
import { LaunchSiteMap } from '../components/LaunchSiteMap';
import { PayloadCalculator } from '../components/PayloadCalculator';
import { RocketCard } from '../components/RocketCard';
import { dataset, getGlobalMetrics, LIST_DEFS, rocketsMap } from '../data/db';
import { HOME_FAQS } from '../data/prose';
import type { Rocket } from '../types';

export function HomePage() {
  const featured = dataset.rockets.slice(0, 9);
  const metrics = getGlobalMetrics();
  const saturnV = rocketsMap.get('saturn-v') ?? dataset.rockets[0];
  const starship = rocketsMap.get('starship') ?? dataset.rockets[1];

  const vehiclesBySite = new Map<string, Rocket[]>();
  for (const r of dataset.rockets) {
    const arr = vehiclesBySite.get(r.launch_site_id) ?? [];
    arr.push(r);
    vehiclesBySite.set(r.launch_site_id, arr);
  }

  const topLeo = LIST_DEFS[1].filterSort(dataset.rockets).slice(0, 5);
  const topProbes = LIST_DEFS[3].filterSort(dataset.rockets).slice(0, 5);

  return (
    <div className="container page-flow">
      <section className="hero-card">
        <p className="eyebrow">Global Aerospace Archive &middot; 100 Vehicles &amp; Spacecraft</p>
        <h1>Rockets &amp; Spacecraft Index</h1>
        <p className="hero-lead">
          Explore 100 orbital launch vehicles, human spacecraft, modular space stations, telescopes, planetary rovers,
          and deep-space probes spanning {dataset.counts.countries} nations and blocs, {dataset.counts.agencies}{' '}
          agencies, and {dataset.counts.launchSites} launch sites worldwide. Compare heights at true scale, filter
          rockets by target orbit payload, and inspect global launch corridors on Natural Earth maps.
        </p>
        <div className="hero-actions">
          <Link to="/vehicles/" className="btn-primary">
            Browse All 100 Vehicles
          </Link>
          <Link to="/lists/" className="btn-secondary">
            Explore Top 10 Lists
          </Link>
          <Link to="/compare/" className="btn-secondary">
            Compare Two Systems
          </Link>
        </div>
        <dl className="hero-stats">
          <div>
            <dt>Vehicles</dt>
            <dd>{dataset.counts.rockets}</dd>
          </div>
          <div>
            <dt>Launch Sites</dt>
            <dd>{dataset.counts.launchSites}</dd>
          </div>
          <div>
            <dt>Agencies</dt>
            <dd>{dataset.counts.agencies}</dd>
          </div>
          <div>
            <dt>Peak Height</dt>
            <dd>{metrics.maxHeight} m</dd>
          </div>
          <div>
            <dt>Peak Reach</dt>
            <dd>{metrics.maxDistance} AU</dd>
          </div>
          <div>
            <dt>Tracked Missions</dt>
            <dd>{metrics.totalMissions.toLocaleString('en-US')}</dd>
          </div>
        </dl>
      </section>

      <HeightLineupChart
        vehicle={saturnV}
        compareVehicle={starship}
        heading="Flagship Scale Showcase: Saturn V vs. Starship"
      />

      <PayloadCalculator />

      <section className="section-block">
        <div className="section-head">
          <div>
            <p className="eyebrow">Global Spaceports</p>
            <h2>Launch Site &amp; Spaceport Atlas</h2>
          </div>
          <p className="muted">
            Hover over any marker to inspect vehicle volume across {dataset.counts.launchSites} launch complexes.
          </p>
        </div>
        <LaunchSiteMap sites={dataset.launchSites} vehiclesBySite={vehiclesBySite} height={430} defaultZoom={false} />
      </section>

      <section className="section-block">
        <div className="section-head">
          <div>
            <p className="eyebrow">Featured Heavy Lifters</p>
            <h2>Defining Launch Stacks of Every Era</h2>
          </div>
          <Link to="/vehicles/">View full directory &rarr;</Link>
        </div>
        <div className="vehicle-grid">
          {featured.map((r) => (
            <RocketCard key={r.id} rocket={r} />
          ))}
        </div>
      </section>

      <section className="split-lists">
        <div className="panel-card">
          <p className="eyebrow">Brute Lift Capacity</p>
          <h2>Highest Payload to LEO</h2>
          <ol className="rank-list">
            {topLeo.map((r) => (
              <li key={r.id}>
                <Link to={`/vehicles/${r.id}/`}>{r.name}</Link>
                <span className="mono indigo-text">{(r.payload_leo_kg ?? 0).toLocaleString('en-US')} kg</span>
              </li>
            ))}
          </ol>
          <p className="panel-link">
            <Link to="/lists/highest-payload-leo/">Open full Top 10 LEO Payload list &rarr;</Link>
          </p>
        </div>
        <div className="panel-card">
          <p className="eyebrow">Interstellar Frontier</p>
          <h2>Furthest Deep-Space Probes</h2>
          <ol className="rank-list">
            {topProbes.map((r) => (
              <li key={r.id}>
                <Link to={`/vehicles/${r.id}/`}>{r.name}</Link>
                <span className="mono cyan-text">{r.max_distance_au} AU</span>
              </li>
            ))}
          </ol>
          <p className="panel-link">
            <Link to="/lists/furthest-probes/">Open full Furthest Probes list &rarr;</Link>
          </p>
        </div>
      </section>

      <section className="section-block">
        <div className="section-head">
          <div>
            <p className="eyebrow">Curated Rankings</p>
            <h2>Eight Top 10 Aerospace Lists</h2>
          </div>
          <Link to="/lists/">See all lists &rarr;</Link>
        </div>
        <div className="taxonomy-grid">
          {LIST_DEFS.map((list) => (
            <Link key={list.id} to={`/lists/${list.id}/`} className="taxonomy-tile">
              <span className="eyebrow">{list.eyebrow}</span>
              <h3>{list.shortTitle}</h3>
              <p className="muted">{list.description}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="section-block">
        <p className="eyebrow">Browse By Mission Class</p>
        <h2>Eight Vehicle &amp; Spacecraft Categories</h2>
        <div className="taxonomy-grid">
          {dataset.categories.map((cat) => {
            const count = dataset.rockets.filter((r) => r.category_id === cat.id).length;
            return (
              <Link key={cat.id} to={`/categories/${cat.id}/`} className="taxonomy-tile">
                <span className="mono muted">{count} entries</span>
                <h3>{cat.name}</h3>
                <p className="muted">{cat.description}</p>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="section-block">
        <p className="eyebrow">Browse By Geography</p>
        <h2>Eight Spaceflight Regions</h2>
        <div className="taxonomy-grid">
          {dataset.regions.map((reg) => {
            const count = dataset.rockets.filter((r) => r.region_id === reg.id).length;
            return (
              <Link key={reg.id} to={`/regions/${reg.id}/`} className="taxonomy-tile">
                <span className="mono muted">{count} entries</span>
                <h3>{reg.name}</h3>
                <p className="muted">{reg.description}</p>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="split-lists">
        <div className="panel-card">
          <p className="eyebrow">Timeline</p>
          <h2>Browse By Spaceflight Era</h2>
          <div className="pill-rail rail-spaced">
            {dataset.eras.map((e) => {
              const count = dataset.rockets.filter((r) => r.era_id === e.id).length;
              return (
                <Link key={e.id} to={`/eras/${e.id}/`} className="pill-tag link-pill">
                  {e.name} ({count})
                </Link>
              );
            })}
          </div>
        </div>
        <div className="panel-card">
          <p className="eyebrow">Operations</p>
          <h2>Browse By Mission Status</h2>
          <div className="pill-rail rail-spaced">
            {dataset.statuses.map((st) => {
              const count = dataset.rockets.filter((r) => r.status_id === st.id).length;
              return (
                <Link key={st.id} to={`/statuses/${st.id}/`} className="pill-tag link-pill">
                  {st.name} ({count})
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <article className="editorial-card">
        <p className="eyebrow">Engineering Reference</p>
        <h2>Seven Decades of Reaching Orbit &amp; Leaving Earth</h2>
        <p>
          From the aluminum sphere of Sputnik 1 riding an adapted R-7 ballistic missile in 1957 to stainless-steel
          super-heavy rockets caught by mechanical launch towers, orbital spaceflight has always wrestled with the
          tyranny of the rocket equation. Tiny improvements in engine specific impulse, dry structural mass fraction,
          or cryogenic propellant density translate directly into orders-of-magnitude gains in payload delivered to
          Low Earth Orbit, Geostationary Transfer Orbit, the Moon, and Mars.
        </p>
        <p>
          Rockets &amp; Spacecraft Index unifies launchers, human capsules, space stations, observatories, rovers, and
          interstellar probes inside one normalized SQLite schema covering {dataset.counts.rockets} real vehicles across{' '}
          {dataset.counts.agencies} agencies and {dataset.counts.countries} nations and blocs. Use the Payload
          Calculator to evaluate orbital margins, inspect true-scale height comparisons against familiar anchors, and
          explore cross-links connecting engineering breakthroughs to historic leaders and landmarks across the
          mainindex.fun network.
        </p>
      </article>

      <FaqAccordion items={HOME_FAQS} />
    </div>
  );
}
