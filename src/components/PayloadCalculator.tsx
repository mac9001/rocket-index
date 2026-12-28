import { useId, useMemo, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { formatPayloadShort, getCapableLaunchers, ORBIT_LABELS } from '../data/db';
import type { OrbitKey } from '../types';

const ORBITS: OrbitKey[] = ['leo', 'gto', 'tli', 'mars'];

const MAX_BY_ORBIT: Record<OrbitKey, number> = {
  leo: 150000,
  gto: 30000,
  tli: 100000,
  mars: 100000,
};

const STEP_BY_ORBIT: Record<OrbitKey, number> = {
  leo: 500,
  gto: 250,
  tli: 500,
  mars: 500,
};

const DEFAULT_BY_ORBIT: Record<OrbitKey, number> = {
  leo: 12000,
  gto: 5000,
  tli: 4000,
  mars: 3000,
};

export function PayloadCalculator() {
  const [orbit, setOrbit] = useState<OrbitKey>('leo');
  const [payloadKg, setPayloadKg] = useState<number>(12000);
  const sliderId = useId();
  const numberId = useId();

  const maxKg = MAX_BY_ORBIT[orbit];
  const stepKg = STEP_BY_ORBIT[orbit];
  const clampedPayload = Math.min(maxKg, Math.max(0, payloadKg));

  const capable = useMemo(
    () => getCapableLaunchers(orbit, clampedPayload),
    [orbit, clampedPayload]
  );

  const switchOrbit = (next: OrbitKey) => {
    setOrbit(next);
    setPayloadKg(Math.min(MAX_BY_ORBIT[next], DEFAULT_BY_ORBIT[next]));
  };

  const sliderStyle = {
    '--attr-min': 0,
    '--attr-max': maxKg,
    '--control-value': clampedPayload,
  } as CSSProperties;

  return (
    <section className="comparer-card" aria-labelledby="payload-calc-heading">
      <div className="comparer-head">
        <div>
          <p className="eyebrow">Mission Planning Tool</p>
          <h2 id="payload-calc-heading">Interactive Payload &amp; Orbit Calculator</h2>
          <p className="muted">
            Select a destination orbit and payload mass to filter capable orbital launch vehicles and inspect
            capacity utilization against each rocket’s maximum rated performance.
          </p>
        </div>

        <div className="mode-switcher" role="group" aria-label="Target orbit">
          {ORBITS.map((key) => (
            <button
              key={key}
              type="button"
              className={`tab-btn${orbit === key ? ' active' : ''}`}
              onClick={() => switchOrbit(key)}
            >
              {ORBIT_LABELS[key].short}
            </button>
          ))}
        </div>
      </div>

      <p className="muted calc-orbit-note">
        <strong>{ORBIT_LABELS[orbit].name}:</strong> {ORBIT_LABELS[orbit].description}
      </p>

      <div className="calc-controls">
        <div className="calc-slider-group">
          <label htmlFor={sliderId} className="calc-label-line">
            <span>Target Payload Mass</span>
            <span className="mono indigo-text">
              {clampedPayload.toLocaleString('en-US')} kg ({(clampedPayload / 1000).toFixed(1)} t)
            </span>
          </label>
          <input
            id={sliderId}
            type="range"
            min={0}
            max={maxKg}
            step={stepKg}
            value={clampedPayload}
            aria-valuetext={`${clampedPayload.toLocaleString('en-US')} kilograms to ${ORBIT_LABELS[orbit].name}`}
            style={sliderStyle}
            onInput={(e) => {
              const val = Number((e.target as HTMLInputElement).value);
              e.currentTarget.style.setProperty('--control-value', String(val));
              setPayloadKg(val);
            }}
            onChange={(e) => setPayloadKg(Number(e.target.value))}
            className="range-slider"
          />
          <div className="range-ticks muted mono" aria-hidden="true">
            <span>0 kg</span>
            <span>{Math.round(maxKg * 0.5).toLocaleString('en-US')} kg</span>
            <span>{maxKg.toLocaleString('en-US')} kg</span>
          </div>
        </div>

        <label htmlFor={numberId} className="picker-field calc-number-box">
          <span>Exact Mass (kg)</span>
          <input
            id={numberId}
            type="number"
            min={0}
            max={maxKg}
            step={100}
            value={clampedPayload}
            onChange={(e) => setPayloadKg(Math.max(0, Math.min(maxKg, Number(e.target.value) || 0)))}
            className="select-input mono"
          />
        </label>
      </div>

      <p className="results-meta">
        <strong>{capable.length}</strong> capable launch vehicle{capable.length === 1 ? '' : 's'} can deliver{' '}
        <span className="mono">{clampedPayload.toLocaleString('en-US')} kg</span> to {ORBIT_LABELS[orbit].short}.
      </p>

      {capable.length === 0 ? (
        <div className="calc-empty">
          <p className="muted">
            No single launch vehicle in the index meets {clampedPayload.toLocaleString('en-US')} kg to{' '}
            {ORBIT_LABELS[orbit].short}. Lower the payload mass or switch orbit regime.
          </p>
        </div>
      ) : (
        <ul className="calc-results">
          {capable.slice(0, 12).map(({ rocket, capacityKg, utilizationPct }) => {
            const barId = `util-${rocket.id}`;
            return (
              <li key={rocket.id} className="calc-row">
                <div className="calc-row-head">
                  <div>
                    <Link to={`/vehicles/${rocket.id}/`} className="calc-rocket-link">
                      {rocket.name}
                    </Link>
                    <span className="muted calc-rocket-meta">
                      {' '}
                      &middot; {rocket.agency_short} &middot; {rocket.status_name}
                    </span>
                  </div>
                  <div className="mono calc-row-nums">
                    <span className={utilizationPct >= 85 ? 'cyan-text' : 'indigo-text'}>
                      {utilizationPct.toFixed(1)}% used
                    </span>
                    <span className="muted"> / {formatPayloadShort(capacityKg)} max</span>
                  </div>
                </div>
                <progress
                  id={barId}
                  max={100}
                  value={utilizationPct}
                  aria-label={`${rocket.name} capacity utilization ${utilizationPct.toFixed(1)}%`}
                  className={utilizationPct >= 85 ? 'util-progress util-high' : 'util-progress'}
                >
                  {utilizationPct.toFixed(1)}%
                </progress>
              </li>
            );
          })}
        </ul>
      )}
      {capable.length > 12 && (
        <p className="muted calc-footnote">
          Showing the 12 tightest-fitting launchers out of {capable.length} capable systems. Increase payload mass to
          narrow further.
        </p>
      )}
    </section>
  );
}
