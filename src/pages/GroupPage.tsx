import { Link, useParams } from 'react-router-dom';
import { FaqAccordion } from '../components/FaqAccordion';
import { LaunchSiteMap } from '../components/LaunchSiteMap';
import { ResponsiveTable } from '../components/ResponsiveTable';
import { RocketCard } from '../components/RocketCard';
import {
  agenciesMap,
  categoriesMap,
  countriesMap,
  dataset,
  erasMap,
  formatHeightShort,
  formatMassShort,
  formatPayloadShort,
  formatThrustShort,
  regionsMap,
  statusesMap,
} from '../data/db';
import { buildGroupEditorial, buildGroupFaqs, buildGroupStats } from '../data/prose';

type GroupKind = 'region' | 'category' | 'era' | 'status' | 'agency' | 'country';

const KIND_LABELS: Record<GroupKind, string> = {
  region: 'Spaceflight Region',
  category: 'Vehicle Category',
  era: 'Spaceflight Era',
  status: 'Mission Status',
  agency: 'Space Agency / Operator',
  country: 'Country / Space Bloc',
};

export function GroupPage({ kind }: { kind: GroupKind }) {
  const { id } = useParams();
  if (!id) return null;

  let name = '';
  let description = '';
  let items = dataset.rockets;

  if (kind === 'region') {
    const r = regionsMap.get(id);
    if (!r) return <MissingGroup label="region" id={id} />;
    name = r.name;
    description = r.description;
    items = dataset.rockets.filter((v) => v.region_id === id);
  } else if (kind === 'category') {
    const c = categoriesMap.get(id);
    if (!c) return <MissingGroup label="category" id={id} />;
    name = c.name;
    description = c.description;
    items = dataset.rockets.filter((v) => v.category_id === id);
  } else if (kind === 'era') {
    const e = erasMap.get(id);
    if (!e) return <MissingGroup label="era" id={id} />;
    name = `${e.name} (${e.year_range})`;
    description = e.description;
    items = dataset.rockets.filter((v) => v.era_id === id);
  } else if (kind === 'status') {
    const s = statusesMap.get(id);
    if (!s) return <MissingGroup label="status" id={id} />;
    name = s.name;
    description = s.description;
    items = dataset.rockets.filter((v) => v.status_id === id);
  } else if (kind === 'agency') {
    const a = agenciesMap.get(id);
    if (!a) return <MissingGroup label="agency" id={id} />;
    name = a.name;
    description = a.description;
    items = dataset.rockets.filter((v) => v.agency_id === id);
  } else {
    const co = countriesMap.get(id);
    if (!co) return <MissingGroup label="country" id={id} />;
    name = co.name;
    description = `Cataloged launch vehicles, crew spacecraft, space stations, observatories, and planetary missions attributed to ${co.name}.`;
    items = dataset.rockets.filter((v) => v.country_id === id);
  }

  const stats = buildGroupStats(items);
  const paragraphs = buildGroupEditorial(kind, id, name, items);
  const faqs = buildGroupFaqs(kind, name, items);
  const siteIds = new Set(items.map((x) => x.launch_site_id));
  const groupSites = dataset.launchSites.filter((s) => siteIds.has(s.id));

  return (
    <div className="container page-flow">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Rocket Index</Link>
        <span aria-hidden="true">/</span>
        <Link to="/vehicles/">Vehicles</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{name}</span>
      </nav>

      <header className="group-header">
        <p className="eyebrow">{KIND_LABELS[kind]} &middot; {stats.count} Entries</p>
        <h1>{name}</h1>
        <p className="hero-lead">{description}</p>
        <dl className="hero-stats group-stats">
          <div>
            <dt>Profiled Entries</dt>
            <dd>{stats.count}</dd>
          </div>
          <div>
            <dt>Active / Extended</dt>
            <dd>{stats.activeCount}</dd>
          </div>
          <div>
            <dt>Reusable Systems</dt>
            <dd>{stats.reusableCount}</dd>
          </div>
          <div>
            <dt>Tracked Missions</dt>
            <dd>{stats.totalMissions.toLocaleString('en-US')}</dd>
          </div>
        </dl>
      </header>

      {groupSites.length > 0 && (
        <section className="section-block">
          <h2>Associated Launch Sites &amp; Spaceports</h2>
          <LaunchSiteMap sites={groupSites} height={360} defaultZoom={groupSites.length < 6} />
        </section>
      )}

      <section className="section-block">
        <h2>{name} — Complete Table</h2>
        <ResponsiveTable
          caption={`${name} rockets and spacecraft specifications`}
          headers={['Vehicle', 'Category', 'Agency', 'Height', 'Mass', 'LEO Payload', 'Thrust', 'First Flight']}
          rows={items.map((r) => ({
            key: r.id,
            header: <Link to={`/vehicles/${r.id}/`}>{r.name}</Link>,
            numericIndices: [3, 4, 5, 6, 7],
            cells: [
              r.category_name,
              <Link key="ag" to={`/agencies/${r.agency_id}/`}>{r.agency_short}</Link>,
              <span key="h" className="mono">{formatHeightShort(r.height_m)}</span>,
              <span key="m" className="mono">{formatMassShort(r.mass_kg)}</span>,
              <span key="l" className="mono">{formatPayloadShort(r.payload_leo_kg)}</span>,
              <span key="t" className="mono">{formatThrustShort(r.thrust_kn)}</span>,
              <span key="y" className="mono">{r.first_flight_year}</span>,
            ],
          }))}
        />
      </section>

      <section className="section-block">
        <h2>Vehicle Dossiers</h2>
        <div className="vehicle-grid">
          {items.map((r) => (
            <RocketCard key={r.id} rocket={r} />
          ))}
        </div>
      </section>

      <article className="editorial-card">
        <p className="eyebrow">Technical &amp; Historical Context</p>
        <h2>Inside {name}</h2>
        {paragraphs.map((p, idx) => (
          <p key={idx}>{p}</p>
        ))}
      </article>

      <FaqAccordion heading={`${name} — Frequently Asked Questions`} items={faqs} />
    </div>
  );
}

function MissingGroup({ label, id }: { label: string; id: string }) {
  return (
    <div className="container page-flow">
      <div className="not-found">
        <h1>Collection Not Found</h1>
        <p className="muted">We could not find a {label} matching “{id}”.</p>
        <Link to="/vehicles/" className="btn-primary">
          Browse All Vehicles
        </Link>
      </div>
    </div>
  );
}
