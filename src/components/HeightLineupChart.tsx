import { formatHeightShort, HEIGHT_BENCHMARKS } from '../data/db';
import type { Rocket } from '../types';

interface Props {
  vehicle: Rocket;
  compareVehicle?: Rocket;
  heading?: string;
}

interface LineupItem {
  key: string;
  label: string;
  sublabel: string;
  heightM: number;
  kind: 'primary' | 'secondary' | 'bus' | 'liberty' | 'saturn' | 'starship';
}

function Silhouette({
  kind,
  cx,
  baseY,
  pxH,
}: {
  kind: LineupItem['kind'];
  cx: number;
  baseY: number;
  pxH: number;
}) {
  const h = Math.max(4, pxH);
  const topY = baseY - h;

  if (kind === 'bus') {
    const w = Math.max(18, Math.min(34, h * 0.45));
    return (
      <g className="sil-benchmark">
        <rect x={cx - w / 2} y={topY} width={w} height={h} rx={2.5} />
        <line x1={cx - w * 0.35} y1={topY + h * 0.28} x2={cx + w * 0.35} y2={topY + h * 0.28} stroke="#0b0e17" strokeWidth="1.4" />
      </g>
    );
  }

  if (kind === 'liberty') {
    const pedW = Math.max(14, h * 0.16);
    const pedH = h * 0.47;
    const bodyW = Math.max(8, h * 0.09);
    return (
      <g className="sil-benchmark">
        <rect x={cx - pedW / 2} y={baseY - pedH} width={pedW} height={pedH} rx={1.5} />
        <path
          d={`M${cx - bodyW / 2},${baseY - pedH} L${cx - bodyW * 0.35},${topY + h * 0.14} L${cx + bodyW * 0.45},${topY + h * 0.05} L${cx + bodyW * 0.35},${topY + h * 0.22} L${cx + bodyW / 2},${baseY - pedH} Z`}
        />
        <circle cx={cx + bodyW * 0.48} cy={topY + h * 0.03} r={Math.max(1.8, h * 0.015)} />
      </g>
    );
  }

  const w = Math.max(10, Math.min(30, h * 0.13));
  const finW = w * 0.55;
  const fillClass =
    kind === 'primary'
      ? 'sil-primary'
      : kind === 'secondary'
        ? 'sil-secondary'
        : 'sil-benchmark';

  return (
    <g className={fillClass}>
      <path
        d={`M${cx},${topY} C${cx + w * 0.5},${topY + h * 0.12} ${cx + w / 2},${topY + h * 0.24} ${cx + w / 2},${topY + h * 0.28} L${cx + w / 2},${baseY} L${cx - w / 2},${baseY} L${cx - w / 2},${topY + h * 0.28} C${cx - w / 2},${topY + h * 0.24} ${cx - w * 0.5},${topY + h * 0.12} ${cx},${topY} Z`}
      />
      {h > 22 && (
        <>
          <path d={`M${cx - w / 2},${baseY - h * 0.14} L${cx - w / 2 - finW},${baseY} L${cx - w / 2},${baseY} Z`} />
          <path d={`M${cx + w / 2},${baseY - h * 0.14} L${cx + w / 2 + finW},${baseY} L${cx + w / 2},${baseY} Z`} />
        </>
      )}
      {(kind === 'primary' || kind === 'secondary') && h > 40 && (
        <line
          x1={cx - w * 0.45}
          y1={topY + h * 0.42}
          x2={cx + w * 0.45}
          y2={topY + h * 0.42}
          stroke="#0b0e17"
          strokeOpacity="0.45"
          strokeWidth="1.5"
        />
      )}
    </g>
  );
}

export function HeightLineupChart({
  vehicle,
  compareVehicle,
  heading = 'True-Scale Height Lineup',
}: Props) {
  const items: LineupItem[] = [
    {
      key: 'bus',
      label: HEIGHT_BENCHMARKS[0].name,
      sublabel: '12 m',
      heightM: HEIGHT_BENCHMARKS[0].heightM,
      kind: 'bus',
    },
    {
      key: `v-${vehicle.id}`,
      label: vehicle.name.length > 18 ? `${vehicle.name.slice(0, 17)}…` : vehicle.name,
      sublabel: formatHeightShort(vehicle.height_m),
      heightM: vehicle.height_m,
      kind: 'primary',
    },
  ];

  if (compareVehicle) {
    items.push({
      key: `c-${compareVehicle.id}`,
      label: compareVehicle.name.length > 18 ? `${compareVehicle.name.slice(0, 17)}…` : compareVehicle.name,
      sublabel: formatHeightShort(compareVehicle.height_m),
      heightM: compareVehicle.height_m,
      kind: 'secondary',
    });
  }

  items.push(
    {
      key: 'liberty',
      label: 'Statue of Liberty',
      sublabel: '93 m',
      heightM: HEIGHT_BENCHMARKS[1].heightM,
      kind: 'liberty',
    },
    {
      key: 'saturn-v',
      label: 'Saturn V',
      sublabel: '110.6 m',
      heightM: HEIGHT_BENCHMARKS[2].heightM,
      kind: 'saturn',
    },
    {
      key: 'starship',
      label: 'Starship',
      sublabel: '121.3 m',
      heightM: HEIGHT_BENCHMARKS[3].heightM,
      kind: 'starship',
    }
  );

  const maxH = Math.max(...items.map((x) => x.heightM), 121.3);
  const scaleTop = Math.ceil(maxH / 20) * 20;
  const W = 820;
  const H = 310;
  const topPad = 36;
  const bottomPad = 56;
  const leftPad = 62;
  const rightPad = 24;
  const plotH = H - topPad - bottomPad;
  const baseY = topPad + plotH;
  const slotW = (W - leftPad - rightPad) / items.length;
  const ticks = [0, 0.25, 0.5, 0.75, 1];

  return (
    <section className="comparer-card" aria-label={heading}>
      <div className="comparer-head">
        <div>
          <p className="eyebrow">Proportional Scale Reference</p>
          <h2>{heading}</h2>
          <p className="muted">
            Linear vertical comparison in meters against a School Bus (12 m), Statue of Liberty (93 m), Saturn V
            (110.6 m), and SpaceX Starship (121.3 m).
            {vehicle.height_m < 4 ? ' Very compact spacecraft and rovers appear near baseline scale.' : ''}
          </p>
        </div>
      </div>

      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="lineup-svg"
        role="img"
        aria-label={`True-scale height comparison showing ${vehicle.name} at ${vehicle.height_m} meters${compareVehicle ? ` and ${compareVehicle.name} at ${compareVehicle.height_m} meters` : ''} beside School Bus, Statue of Liberty, Saturn V, and Starship`}
      >
        {ticks.map((t) => {
          const val = Math.round(scaleTop * t);
          const y = baseY - t * plotH;
          return (
            <g key={t}>
              <line
                x1={leftPad}
                y1={y}
                x2={W - rightPad}
                y2={y}
                stroke={t === 0 ? 'var(--border-strong)' : 'var(--border-subtle)'}
                strokeWidth={t === 0 ? 1.5 : 1}
                strokeDasharray={t === 0 ? undefined : '4 5'}
              />
              <text x={leftPad - 10} y={y + 4} textAnchor="end" className="cmp-axis">
                {val} m
              </text>
            </g>
          );
        })}

        {items.map((item, idx) => {
          const cx = leftPad + slotW * idx + slotW / 2;
          const pxH = (item.heightM / scaleTop) * plotH;
          const labelY = Math.max(topPad - 10, baseY - Math.max(4, pxH) - 10);
          return (
            <g key={item.key}>
              <title>{`${item.label}: ${item.heightM} m`}</title>
              <Silhouette kind={item.kind} cx={cx} baseY={baseY} pxH={pxH} />
              <text
                x={cx}
                y={labelY}
                textAnchor="middle"
                className={item.kind === 'primary' || item.kind === 'secondary' ? 'cmp-val' : 'cmp-axis'}
              >
                {item.sublabel}
              </text>
              <text
                x={cx}
                y={baseY + 22}
                textAnchor="middle"
                className={item.kind === 'primary' ? 'lineup-label-primary' : item.kind === 'secondary' ? 'lineup-label-secondary' : 'cmp-label'}
              >
                {item.label}
              </text>
            </g>
          );
        })}
      </svg>
    </section>
  );
}
