import { Link } from 'react-router-dom';
import {
  formatDistanceAu,
  formatHeightShort,
  formatMassShort,
  formatPayloadShort,
  formatSuccessRate,
  getReusabilityLabel,
  isLauncher,
} from '../data/db';
import type { Rocket } from '../types';

export function RocketCard({ rocket }: { rocket: Rocket }) {
  const launcher = isLauncher(rocket);
  const statusClass = `status-pill status-${rocket.status_id}`;

  return (
    <Link to={`/vehicles/${rocket.id}/`} className="vehicle-card">
      <div className="card-top">
        <span className="rank-badge">#{rocket.rank}</span>
        <span className={statusClass}>{rocket.status_name}</span>
      </div>
      <div className="card-body">
        <p className="card-agency">
          {rocket.agency_short} &middot; {rocket.country_name} &middot; {rocket.first_flight_year}
        </p>
        <h3 className="card-title">{rocket.name}</h3>
        <p className="card-subtitle">{rocket.subtitle}</p>
      </div>
      <dl className="card-metrics">
        <div>
          <dt>Height</dt>
          <dd>{formatHeightShort(rocket.height_m)}</dd>
        </div>
        <div>
          <dt>{launcher ? 'LEO Payload' : 'Mass'}</dt>
          <dd>{launcher ? formatPayloadShort(rocket.payload_leo_kg) : formatMassShort(rocket.mass_kg)}</dd>
        </div>
        <div>
          <dt>{launcher ? 'Reliability' : rocket.max_distance_au ? 'Max Reach' : 'Class'}</dt>
          <dd>
            {launcher
              ? formatSuccessRate(rocket.success_rate_pct, rocket.missions_count)
              : rocket.max_distance_au
                ? formatDistanceAu(rocket.max_distance_au).split(' (')[0]
                : getReusabilityLabel(rocket.reusability)}
          </dd>
        </div>
      </dl>
    </Link>
  );
}
