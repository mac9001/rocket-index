import { Link } from 'react-router-dom';
import { dataset } from '../data/db';

const CONTACT_EMAIL = import.meta.env.VITE_CONTACT_EMAIL ?? 'maciej.ciupa@dinoindex.fun';

export function AboutPage() {
  return (
    <div className="container page-flow">
      <article className="legal-card">
        <p className="eyebrow">Reference Charter &amp; Methodology</p>
        <h1>About Rockets &amp; Spacecraft Index</h1>
        <p>
          Rockets &amp; Spacecraft Index is an open-data aerospace engineering atlas profiling{' '}
          <strong>{dataset.counts.rockets} orbital launch vehicles, crewed spacecraft, space stations, space
          telescopes, planetary rovers, and deep-space probes</strong> across{' '}
          <strong>{dataset.counts.countries} nations and blocs</strong>, {dataset.counts.agencies} agencies, and{' '}
          {dataset.counts.launchSites} global launch sites. Operated as part of the{' '}
          <a href="https://mainindex.fun">mainindex.fun</a> network, it treats spaceflight hardware as a measurable
          engineering record rather than promotional marketing.
        </p>

        <h2>Normalized SQLite Architecture</h2>
        <p>
          Every entry begins in relational CSV tables under <code>db/seed/</code> and compiles through Node’s native{' '}
          <code>node:sqlite</code> module into a foreign-key-enforced SQLite database alongside the static JSON bundle
          consumed during SSR prerendering. Lookup tables separate regions, vehicle categories, eras, operational
          statuses, agencies, countries, and launch site coordinates, ensuring zero orphaned foreign keys and
          deterministic ranking calculations for height percentiles, mass, LEO lift capacity, thrust, and flight counts.
        </p>

        <h2>Interactive Engineering Tools</h2>
        <p>
          Three core client-side tools translate raw technical specifications into intuitive intuition. The{' '}
          <strong>True-Scale Height Lineup</strong> draws linear vector silhouettes alongside a standard School Bus
          (12 m), the Statue of Liberty (93 m), NASA’s Saturn V (110.6 m), and SpaceX’s Starship (121.3 m). The{' '}
          <strong>Interactive Payload &amp; Orbit Calculator</strong> lets readers select LEO, GTO, TLI, or Mars and
          sweep payload mass in kilograms to reveal capable launch vehicles and capacity utilization percentages. The{' '}
          <strong>Launch Site Atlas</strong> renders Natural Earth 110m vector boundaries via <code>d3-geo</code> and{' '}
          <code>topojson-client</code>, linking directly to OpenStreetMap for geographic inspection.
        </p>

        <h2>Sources, Corrections &amp; Network Links</h2>
        <p>
          Specifications, flight totals, mission histories, and pad coordinates are synthesized from public agency
          user guides (NASA, ESA, JAXA, ISRO, CNSA, SpaceX, ULA, Arianespace, Rocket Lab), press kits, peer-reviewed
          flight summaries, and Wikipedia entries. Note that rocket payload figures vary significantly between
          expendable and reusable flight modes as well as launch azimuths; this index records peak reference ratings and
          explains configuration caveats inside individual vehicle dossiers.
        </p>
        <p>
          Cross-links connect overlapping programs with Leader Index, Landmark Index, and Military Index across the{' '}
          <a href="https://mainindex.fun">mainindex.fun</a> family. Found an updated mission count or technical error?
          Please reach out via our <Link to="/contact/">Contact page</Link>.
        </p>
      </article>
    </div>
  );
}

export function ContactPage() {
  return (
    <div className="container page-flow">
      <article className="legal-card">
        <p className="eyebrow">Corrections &amp; Nominations</p>
        <h1>Contact Rockets &amp; Spacecraft Index</h1>
        <p>
          We welcome flight-count updates, payload-rating corrections, updated operational statuses (such as vehicle
          retirements or maiden orbital successes), broken cross-link reports, and nominations for underrepresented
          global launch vehicles, landers, and observatories.
        </p>
        <h2>How to Reach Us</h2>
        <ul>
          <li>
            Email: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          </li>
          <li>
            GitHub Issues:{' '}
            <a href="https://github.com/mac9001/rocket-index/issues" target="_blank" rel="noreferrer">
              mac9001/rocket-index
            </a>
          </li>
        </ul>
        <h2>What Helps Speed Up Updates</h2>
        <p>
          Because every vehicle page compiles automatically from our normalized CSV tables in <code>db/seed/</code>,
          including the exact vehicle URL slug, the field to update (for example height, LEO/GTO/TLI/Mars payload,
          liftoff thrust, mission count, success rate, status, or deep-space distance in AU), and a primary public
          reference such as an agency payload user guide, mission press kit, or verified launch registry enables rapid
          verification and rebuilds.
        </p>
        <h2>Editorial Scope</h2>
        <p>
          Rockets &amp; Spacecraft Index prioritizes orbital launch vehicles, human-rated spacecraft, modular space
          stations, flagship space telescopes, planetary rovers and landers, and notable deep-space probes with verifiable
          flight records or active launch-pad integration. Purely speculative paper concepts without funded hardware
          development fall outside the current catalog scope.
        </p>
        <h2>Response &amp; Privacy</h2>
        <p>
          Corrections are reviewed in scheduled repository batches across the{' '}
          <a href="https://mainindex.fun">mainindex.fun</a> network. Email addresses sent with feedback are used solely
          to verify and respond to your submission and are never sold or added to marketing lists. Read our{' '}
          <Link to="/privacy/">Privacy Policy</Link> and <Link to="/terms/">Terms of Use</Link>, or return to the{' '}
          <Link to="/vehicles/">complete directory</Link>.
        </p>
        <h2>Dataset Snapshots &amp; Technical Reporting</h2>
        <p>
          When reporting a technical issue on the interactive Height Lineup, Payload Calculator, Natural Earth launch
          site map, or side-by-side comparer, please include your browser version, viewport width, and the exact route
          path (for example <code>/vehicles/saturn-v/</code> or <code>/lists/highest-payload-leo/</code>). Including
          a primary citation link helps maintainers update the underlying CSV seed tables accurately across all
          downstream JSON, SQLite, JSON-LD, and prerendered HTML outputs.
        </p>
        <p>
          Educators, aerospace students, journalists, and museum curators seeking clarification on column definitions,
          mass-fraction conventions, or launch-site coordinates are equally welcome to write with questions about how
          values are normalized across expendable, partially reusable, and fully reusable flight configurations.
        </p>
      </article>
    </div>
  );
}

export function PrivacyPage() {
  return (
    <div className="container page-flow">
      <article className="legal-card">
        <p className="eyebrow">Site Policies</p>
        <h1>Privacy Policy</h1>
        <p>
          <em>Last updated: December 2026.</em>
        </p>
        <p>
          Rockets &amp; Spacecraft Index is a static informational reference website operated as part of the{' '}
          <a href="https://mainindex.fun">mainindex.fun</a> network. We do not provide user accounts, comment sections,
          checkout forms, or visitor-tracking profiles inside the application.
        </p>
        <h2>Hosting &amp; Infrastructure Logs</h2>
        <p>
          Our prerendered HTML, stylesheets, JavaScript bundles, and vector map data are delivered via Cloudflare
          Workers static assets. Standard transient network metadata—such as IP addresses, requested paths, browser
          user agents, and timestamps—may be processed by Cloudflare solely for reliable routing, caching, DDoS
          mitigation, and operational security.
        </p>
        <h2>Analytics &amp; Advertising</h2>
        <p>
          When enabled via build-time environment variables on the production domain, this site may load Google Tag
          Manager, Google Analytics 4, and Google AdSense. Those third-party services may set cookies or read browser
          identifiers to measure aggregate site traffic and serve relevant ads in accordance with Google’s privacy
          terms. Readers may manage or block cookies directly through browser preferences or Google account ad controls.
        </p>
        <h2>External Reference Links</h2>
        <p>
          Vehicle dossiers include outbound links to Wikipedia, OpenStreetMap, and companion mainindex.fun sites
          (Leader Index, Landmark Index, and Military Index). Following an external link moves you to that domain’s own
          privacy policy and terms of service.
        </p>
        <h2>Children’s Privacy &amp; Data Requests</h2>
        <p>
          Because we operate no registration forms or personal databases, we do not knowingly collect personal
          information from children. Visitors located in jurisdictions with privacy rights—including the EEA, United
          Kingdom, and California—may manage third-party cookies via browser settings or request deletion of any
          voluntary email correspondence sent to us through our <Link to="/contact/">Contact page</Link>.
        </p>
        <h2>Local Browser Storage &amp; Policy Revisions</h2>
        <p>
          Interactive calculators, directory search filters, sorting controls, and vehicle comparison pickers run
          entirely in client-side memory inside your browser without transmitting search queries or payload parameters
          back to a private database server. No personal advertising profiles are stored on origin servers, and no
          first-party tracking cookies are issued by the static application bundle.
        </p>
        <p>
          We may update this Privacy Policy whenever hosting infrastructure, analytics integrations, or statutory
          requirements change. Revisions take effect upon publication with the updated month noted at the top of this
          document. For further clarity, visit our <Link to="/about/">About page</Link> or review our{' '}
          <Link to="/terms/">Terms of Use</Link>.
        </p>
      </article>
    </div>
  );
}

export function TermsPage() {
  return (
    <div className="container page-flow">
      <article className="legal-card">
        <p className="eyebrow">Site Policies</p>
        <h1>Terms of Use</h1>
        <p>
          <em>Last updated: December 2026.</em>
        </p>
        <p>
          Welcome to Rockets &amp; Spacecraft Index. By browsing or referencing this website, you agree to use its
          contents solely for lawful educational, journalistic, historical, and informational purposes.
        </p>
        <h2>Informational Purpose &amp; Technical Figures</h2>
        <p>
          Dimensions, masses, orbital payload capacities, thrust figures, flight counts, success rates, and heliocentric
          distances are compiled from publicly available aerospace literature for comparative study. Because operational
          launch vehicles evolve continuously across blocks, fairings, strap-on counts, and reuse modes, published
          metrics should be treated as reference approximations rather than mission-planning certifications or official
          agency Payload User Guide guarantees.
        </p>
        <h2>Intellectual Property &amp; Open Data</h2>
        <p>
          The website source code is published under the MIT License (Copyright © 2026 Maciej / mac9001). Compiled
          factual specifications synthesize public spaceflight records, and Natural Earth 110m map geometries reside in
          the public domain. You may link freely to any vehicle dossier or ranking list, quote short factual excerpts
          with attribution, or build educational tools referencing the repository structure. Automated scraping that
          degrades hosting availability or misrepresents this reference index as an official space agency registry is
          prohibited.
        </p>
        <h2>Policy Updates &amp; Disclaimer</h2>
        <p>
          We may revise these terms, dataset columns, and ranking logic periodically as active vehicles launch, retire,
          or achieve new milestones. The website is provided “as is” without warranties of any kind, express or implied.
          Send questions or correction notices via our <Link to="/contact/">Contact page</Link>, or review our{' '}
          <Link to="/privacy/">Privacy Policy</Link> and <Link to="/about/">About page</Link>.
        </p>
        <h2>External Links &amp; Limitation of Liability</h2>
        <p>
          Links pointing to agency archives, Wikipedia articles, OpenStreetMap tiles, and companion indexes within the{' '}
          <a href="https://mainindex.fun">mainindex.fun</a> network are provided solely for reader convenience and
          further verification. Rockets &amp; Spacecraft Index does not control third-party availability or editorial
          updates on external domains and accepts no liability for decisions or reliance placed upon historical
          approximations or linked external resources.
        </p>
        <p>
          By continuing to access this atlas, you agree that any dispute arising from use of the static educational
          content shall be addressed informally first via the published contact address so corrections or attribution
          questions can be resolved swiftly and transparently.
        </p>
      </article>
    </div>
  );
}
