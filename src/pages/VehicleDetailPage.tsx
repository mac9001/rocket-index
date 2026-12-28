import { Link, useParams } from 'react-router-dom';
import { FaqAccordion } from '../components/FaqAccordion';
import { HeightLineupChart } from '../components/HeightLineupChart';
import { LaunchSiteMap } from '../components/LaunchSiteMap';
import { ResponsiveTable } from '../components/ResponsiveTable';
import {
  agenciesMap,
  categoriesMap,
  dataset,
  erasMap,
  formatCoords,
  formatDistanceAu,
  formatHeight,
  formatHeightShort,
  formatMass,
  formatMassShort,
  formatPayload,
  formatPayloadShort,
  formatSuccessRate,
  formatThrust,
  formatThrustShort,
  getCrosslinkSiteLabel,
  getCrosslinkUrl,
  getReusabilityLabel,
  getRocketStandings,
  isLauncher,
  launchSitesMap,
  regionsMap,
  rocketsMap,
  statusesMap,
} from '../data/db';
import { buildRocketEditorial, buildRocketFaqs } from '../data/prose';

export function VehicleDetailPage() {
  const { id } = useParams();
  const rocket = id ? rocketsMap.get(id) : undefined;

  if (!rocket) {
    return (
      <div className="container page-flow">
        <div className="not-found">
          <h1>Vehicle Not Found</h1>
          <p className="muted">We could not locate a rocket or spacecraft matching “{id}” in the index.</p>
          <Link to="/vehicles/" className="btn-primary">
            Return to All Vehicles
          </Link>
        </div>
      </div>
    );
  }

  const region = regionsMap.get(rocket.region_id);
  const category = categoriesMap.get(rocket.category_id);
  const agency = agenciesMap.get(rocket.agency_id);
  const era = erasMap.get(rocket.era_id);
  const status = statusesMap.get(rocket.status_id);
  const site = launchSitesMap.get(rocket.launch_site_id);
  const standings = getRocketStandings(rocket);
  const editorial = buildRocketEditorial(rocket);
  const faqs = buildRocketFaqs(rocket);
  const launcher = isLauncher(rocket);

  const peerVehicles = dataset.rockets
    .filter((r) => r.category_id === rocket.category_id && r.id !== rocket.id)
    .sort((a, b) => Math.abs(a.height_m - rocket.height_m) - Math.abs(b.height_m - rocket.height_m))
    .slice(0, 6);

  return (
    <div className="container page-flow">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Rocket Index</Link>
        <span aria-hidden="true">/</span>
        <Link to={`/categories/${rocket.category_id}/`}>{category?.name ?? rocket.category_name}</Link>
        <span aria-hidden="true">/</span>
        <Link to={`/agencies/${rocket.agency_id}/`}>{agency?.short_name ?? rocket.agency_short}</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{rocket.name}</span>
      </nav>

      <section className="detail-hero">
        <div className="detail-badge-panel">
          <span className="detail-rank">#{rocket.rank}</span>
          <svg viewBox="0 0 64 64" width="72" height="72" aria-hidden="true">
            <circle cx="32" cy="32" r="26" fill="#0b0e17" stroke="#6366f1" strokeWidth="1.8" />
            <circle cx="32" cy="32" r="20" stroke="#38bdf8" strokeOpacity="0.28" strokeWidth="1" strokeDasharray="3 4" />
            <path d="M32 11C37 17.5 39 24.5 39 34H25C25 24.5 27 17.5 32 11Z" fill="#eef2ff" />
            <path d="M32 11C34.2 14.5 35.8 18 36.7 22H27.3C28.2 18 29.8 14.5 32 11Z" fill="#6366f1" />
            <circle cx="32" cy="27" r="2.8" fill="#0b0e17" stroke="#38bdf8" strokeWidth="1.4" />
            <path d="M25 30L18.5 39H25V30Z" fill="#818cf8" />
            <path d="M39 30L45.5 39H39V30Z" fill="#818cf8" />
            <path d="M28.5 38L32 51L35.5 38H28.5Z" fill="#38bdf8" />
          </svg>
          <span className={`status-pill status-${rocket.status_id}`}>{rocket.status_name}</span>
          <span className="pill-tag reuse-pill">{getReusabilityLabel(rocket.reusability)}</span>
        </div>

        <div className="detail-main">
          <p className="eyebrow">
            {rocket.agency_name} &middot; {rocket.country_name}
          </p>
          <h1>{rocket.name}</h1>
          <div className="detail-pills">
            <Link to={`/categories/${rocket.category_id}/`} className="pill-tag link-pill">
              {category?.name ?? rocket.category_name}
            </Link>
            <Link to={`/eras/${rocket.era_id}/`} className="pill-tag link-pill">
              {era?.name ?? rocket.era_name}
            </Link>
            <Link to={`/statuses/${rocket.status_id}/`} className="pill-tag link-pill">
              {status?.name ?? rocket.status_name}
            </Link>
            <Link to={`/regions/${rocket.region_id}/`} className="pill-tag link-pill">
              {region?.name ?? rocket.region_name}
            </Link>
            <Link to={`/countries/${rocket.country_id}/`} className="pill-tag link-pill">
              {rocket.country_name}
            </Link>
          </div>
          <p className="detail-lead">{rocket.summary}</p>
          <dl className="spec-grid">
            <div>
              <dt>Height / Length</dt>
              <dd className="mono">{formatHeight(rocket.height_m)}</dd>
            </div>
            <div>
              <dt>Diameter / Span</dt>
              <dd className="mono">{rocket.diameter_m} m</dd>
            </div>
            <div>
              <dt>Launch / Wet Mass</dt>
              <dd className="mono">{formatMass(rocket.mass_kg)}</dd>
            </div>
            <div>
              <dt>First Flight</dt>
              <dd className="mono">{rocket.first_flight_year}</dd>
            </div>
            <div>
              <dt>Missions &amp; Rate</dt>
              <dd className="mono">
                {rocket.missions_count} ({formatSuccessRate(rocket.success_rate_pct, rocket.missions_count)})
              </dd>
            </div>
            <div>
              <dt>{launcher ? 'Liftoff Thrust' : 'Peak Reach'}</dt>
              <dd className="mono">
                {launcher ? formatThrust(rocket.thrust_kn) : formatDistanceAu(rocket.max_distance_au)}
              </dd>
            </div>
            <div>
              <dt>Primary Site</dt>
              <dd>
                {rocket.launch_site_name} ({formatCoords(rocket.launch_site_lat, rocket.launch_site_lon)})
              </dd>
            </div>
            <div>
              <dt>Reference</dt>
              <dd>
                <a href={`https://en.wikipedia.org/wiki/${rocket.wikipedia_slug}`} target="_blank" rel="noreferrer">
                  Wikipedia &nearr;
                </a>
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {launcher && (
        <section className="panel-card" aria-label="Orbital payload capacity breakdown">
          <p className="eyebrow">Orbital Performance Envelope</p>
          <h2>Maximum Rated Payload Capacity</h2>
          <dl className="payload-grid">
            <div>
              <dt>LEO (Low Earth Orbit)</dt>
              <dd className="mono indigo-text">{formatPayload(rocket.payload_leo_kg)}</dd>
            </div>
            <div>
              <dt>GTO (Geostationary Transfer)</dt>
              <dd className="mono">{formatPayload(rocket.payload_gto_kg)}</dd>
            </div>
            <div>
              <dt>TLI (Trans-Lunar Injection)</dt>
              <dd className="mono">{formatPayload(rocket.payload_tli_kg)}</dd>
            </div>
            <div>
              <dt>Mars Transfer</dt>
              <dd className="mono cyan-text">{formatPayload(rocket.payload_mars_kg)}</dd>
            </div>
          </dl>
        </section>
      )}

      <section className="standings-grid" aria-label="Global aerospace rankings">
        <Link to="/lists/tallest-rockets/" className="standing-tile">
          <span>Height Rank</span>
          <strong>#{standings.heightRank}</strong>
          <small>{standings.heightPercentile}th percentile</small>
        </Link>
        <Link to="/lists/highest-payload-leo/" className="standing-tile">
          <span>Mass Rank</span>
          <strong>#{standings.massRank}</strong>
          <small>{formatMassShort(rocket.mass_kg)}</small>
        </Link>
        {standings.leoRank !== null && (
          <Link to="/lists/highest-payload-leo/" className="standing-tile">
            <span>LEO Lift Rank</span>
            <strong>#{standings.leoRank}</strong>
            <small>{formatPayloadShort(rocket.payload_leo_kg)}</small>
          </Link>
        )}
        {standings.thrustRank !== null && (
          <Link to="/lists/highest-thrust/" className="standing-tile">
            <span>Thrust Rank</span>
            <strong>#{standings.thrustRank}</strong>
            <small>{formatThrustShort(rocket.thrust_kn)}</small>
          </Link>
        )}
        <Link to="/lists/most-flown/" className="standing-tile">
          <span>Missions Rank</span>
          <strong>#{standings.missionsRank}</strong>
          <small>{rocket.missions_count} tracked</small>
        </Link>
        <Link to={`/categories/${rocket.category_id}/`} className="standing-tile">
          <span>Category Rank</span>
          <strong>
            #{standings.categoryRank}/{standings.categoryTotal}
          </strong>
          <small>{category?.short_name}</small>
        </Link>
      </section>

      <HeightLineupChart vehicle={rocket} heading={`True-Scale Height Lineup: ${rocket.name}`} />

      {site && (
        <section className="section-block">
          <div className="section-head">
            <div>
              <p className="eyebrow">Launch Corridor &amp; Origin</p>
              <h2>{site.name} &amp; Global Spaceports</h2>
            </div>
            <Link to="/compare/">Compare with another vehicle &rarr;</Link>
          </div>
          <LaunchSiteMap sites={dataset.launchSites} focusSite={site} focusVehicle={rocket} defaultZoom showLocalityStrip />
        </section>
      )}

      <article className="editorial-card">
        <p className="eyebrow">Engineering &amp; Mission Dossier</p>
        <h2>Propulsion, Architecture &amp; Historical Record</h2>
        <p>{rocket.technical_note}</p>
        <p>{rocket.historical_note}</p>
        <p>{editorial.propulsionOverview}</p>
        <h3>{editorial.labels.category} Design Principles</h3>
        <p>{editorial.categoryGuide.overview}</p>
        <p>{editorial.categoryGuide.engineering}</p>
        <p>{editorial.categoryGuide.legacy}</p>
        <h3>Agency &amp; Spaceport Context</h3>
        <p>{editorial.agencyContext}</p>
        <h3>{editorial.labels.era} Context</h3>
        <p>{editorial.eraGuide}</p>
        <h3>Operational Status: {editorial.labels.status}</h3>
        <p>{editorial.statusGuide}</p>
        <h3>Regional Ecosystem: {editorial.labels.region}</h3>
        <p>{editorial.regionGuide.overview}</p>
        <p>{editorial.regionGuide.geography}</p>
      </article>

      {peerVehicles.length > 0 && (
        <section className="section-block">
          <div className="section-head">
            <div>
              <p className="eyebrow">Comparable Systems</p>
              <h2>Other {category?.name ?? rocket.category_name}</h2>
            </div>
            <Link to={`/categories/${rocket.category_id}/`}>View all in category &rarr;</Link>
          </div>
          <ResponsiveTable
            caption={`Closest size peers in ${category?.name ?? rocket.category_name}`}
            headers={['Vehicle', 'Agency', 'Height', 'Mass', 'LEO Payload', 'Thrust', 'First Flight']}
            rows={peerVehicles.map((p) => ({
              key: p.id,
              header: <Link to={`/vehicles/${p.id}/`}>{p.name}</Link>,
              numericIndices: [2, 3, 4, 5, 6],
              cells: [
                <Link key="ag" to={`/agencies/${p.agency_id}/`}>{p.agency_short}</Link>,
                <span key="h" className="mono">{formatHeightShort(p.height_m)}</span>,
                <span key="m" className="mono">{formatMassShort(p.mass_kg)}</span>,
                <span key="l" className="mono">{formatPayloadShort(p.payload_leo_kg)}</span>,
                <span key="t" className="mono">{formatThrustShort(p.thrust_kn)}</span>,
                <span key="y" className="mono">{p.first_flight_year}</span>,
              ],
            }))}
          />
        </section>
      )}

      {rocket.crosslinks.length > 0 && (
        <section className="section-block">
          <p className="eyebrow">Network Connections</p>
          <h2>Related Entries Across mainindex.fun</h2>
          <div className="cross-grid">
            {rocket.crosslinks.map((x) => (
              <a
                key={`${x.target_site}-${x.target_slug}`}
                href={getCrosslinkUrl(x.target_site, x.target_slug)}
                target="_blank"
                rel="noreferrer"
                className="cross-card"
              >
                <span className="pill-tag">{getCrosslinkSiteLabel(x.target_site)}</span>
                <h3>{x.target_name} &nearr;</h3>
                <p className="muted">{x.relation_note}</p>
              </a>
            ))}
          </div>
        </section>
      )}

      <FaqAccordion heading={`${rocket.name} — Frequently Asked Questions`} items={faqs} />
    </div>
  );
}
