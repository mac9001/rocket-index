import { Link, useParams } from 'react-router-dom';
import { FaqAccordion } from '../components/FaqAccordion';
import { ResponsiveTable } from '../components/ResponsiveTable';
import {
  dataset,
  formatHeightShort,
  formatMassShort,
  formatPayloadShort,
  LIST_DEFS,
  listsMap,
} from '../data/db';
import { buildListEditorial } from '../data/prose';

export function ListsPage() {
  const { id } = useParams();

  if (!id) {
    return (
      <div className="container page-flow">
        <header className="group-header">
          <p className="eyebrow">Curated Rankings &middot; 8 Collections</p>
          <h1>Top 10 Rocket &amp; Spacecraft Lists</h1>
          <p className="hero-lead">
            Explore eight data-driven Top 10 rankings computed directly from the normalized SQLite aerospace dataset:
            tallest stacks, heaviest LEO lift, peak thrust, furthest probes, most flown boosters, historic firsts,
            reusable next-gen systems, and orbital labs.
          </p>
        </header>

        <div className="taxonomy-grid">
          {LIST_DEFS.map((list) => {
            const top = list.filterSort(dataset.rockets)[0];
            return (
              <Link key={list.id} to={`/lists/${list.id}/`} className="taxonomy-tile">
                <span className="eyebrow">{list.eyebrow}</span>
                <h2>{list.title}</h2>
                <p className="muted">{list.description}</p>
                {top && (
                  <p className="mono tile-leader">
                    #1: {top.name} ({list.getMetric(top)})
                  </p>
                )}
              </Link>
            );
          })}
        </div>

        <article className="editorial-card">
          <p className="eyebrow">Ranking Methodology</p>
          <h2>How Our Top 10 Lists Are Computed</h2>
          <p>
            Every Top 10 collection on Rockets &amp; Spacecraft Index is derived deterministically from validated
            numerical columns compiled during our SQLite build rather than manual guesswork. Launch-vehicle rankings such
            as Tallest Rockets, Highest Payload to LEO, Highest Liftoff Thrust, and Most Flown Vehicles exclude
            stationary probes and orbital telescopes so comparisons stay apples-to-apples, while Furthest Deep-Space
            Probes isolates interplanetary and interstellar spacecraft measured in Astronomical Units.
          </p>
          <p>
            Browse each ranking to inspect global peer tables, agency breakdowns, and linked vehicle dossiers—or jump
            straight into our <Link to="/compare/">side-by-side comparer</Link> to evaluate any two record-holders
            against the School Bus, Statue of Liberty, Saturn V, and Starship height benchmarks.
          </p>
        </article>
      </div>
    );
  }

  const list = listsMap.get(id);
  if (!list) {
    return (
      <div className="container page-flow">
        <div className="not-found">
          <h1>List Not Found</h1>
          <p className="muted">We could not find a curated ranking matching “{id}”.</p>
          <Link to="/lists/" className="btn-primary">
            View All Top 10 Lists
          </Link>
        </div>
      </div>
    );
  }

  const items = list.filterSort(dataset.rockets);
  const { paragraphs, faqs } = buildListEditorial(list, items);

  return (
    <div className="container page-flow">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Rocket Index</Link>
        <span aria-hidden="true">/</span>
        <Link to="/lists/">Top 10 Lists</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{list.shortTitle}</span>
      </nav>

      <header className="group-header">
        <p className="eyebrow">{list.eyebrow}</p>
        <h1>{list.title}</h1>
        <p className="hero-lead">{list.description}</p>
      </header>

      <ResponsiveTable
        caption={`${list.title} — ranked top 10 aerospace systems`}
        headers={['Rank & Vehicle', list.metricLabel, 'Agency', 'Country', 'Height', 'Mass', 'LEO Payload', 'First Flight']}
        rows={items.map((r, idx) => ({
          key: r.id,
          header: (
            <span>
              <span className="mono indigo-text">#{idx + 1}</span>{' '}
              <Link to={`/vehicles/${r.id}/`}>{r.name}</Link>
            </span>
          ),
          numericIndices: [1, 4, 5, 6, 7],
          cells: [
            <span key="metric" className="mono cyan-text">{list.getMetric(r)}</span>,
            <Link key="ag" to={`/agencies/${r.agency_id}/`}>{r.agency_short}</Link>,
            <Link key="c" to={`/countries/${r.country_id}/`}>{r.country_name}</Link>,
            <span key="h" className="mono">{formatHeightShort(r.height_m)}</span>,
            <span key="m" className="mono">{formatMassShort(r.mass_kg)}</span>,
            <span key="l" className="mono">{formatPayloadShort(r.payload_leo_kg)}</span>,
            <span key="y" className="mono">{r.first_flight_year}</span>,
          ],
        }))}
      />

      <article className="editorial-card">
        <p className="eyebrow">Analysis &amp; Context</p>
        <h2>Engineering Takeaways from {list.shortTitle}</h2>
        {paragraphs.map((p, idx) => (
          <p key={idx}>{p}</p>
        ))}
      </article>

      <section className="section-block">
        <p className="eyebrow">Explore Other Rankings</p>
        <div className="pill-rail">
          {LIST_DEFS.filter((l) => l.id !== list.id).map((l) => (
            <Link key={l.id} to={`/lists/${l.id}/`} className="pill-tag link-pill">
              {l.shortTitle}
            </Link>
          ))}
        </div>
      </section>

      <FaqAccordion heading={`${list.shortTitle} — FAQ`} items={faqs} />
    </div>
  );
}
