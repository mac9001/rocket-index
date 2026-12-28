import { geoGraticule10, geoNaturalEarth1, geoPath } from 'd3-geo';
import { useId, useMemo, useState } from 'react';
import { feature, mesh } from 'topojson-client';
import type { GeometryCollection, Topology } from 'topojson-specification';
import countriesTopo from 'world-atlas/countries-110m.json';
import { formatCoords } from '../data/db';
import type { LaunchSite, Rocket } from '../types';

const W = 880;
const H = 430;

const topo = countriesTopo as unknown as Topology<{
  countries: GeometryCollection;
  land: GeometryCollection;
}>;
const worldLand = feature(topo, topo.objects.land);
const countryBorders = mesh(topo, topo.objects.countries, (a, b) => a !== b);
const graticule = geoGraticule10();

interface Props {
  sites: LaunchSite[];
  vehiclesBySite?: Map<string, Rocket[]>;
  focusSite?: LaunchSite;
  focusVehicle?: Rocket;
  height?: number;
  defaultZoom?: boolean;
  showLocalityStrip?: boolean;
}

export function LaunchSiteMap({
  sites,
  vehiclesBySite,
  focusSite,
  focusVehicle,
  height = 410,
  defaultZoom = Boolean(focusSite),
  showLocalityStrip = false,
}: Props) {
  const canZoomFocus = Boolean(focusSite);
  const canZoomSubset = !focusSite && sites.length > 0 && sites.length < 18;
  const canZoom = canZoomFocus || canZoomSubset;

  const [zoom, setZoom] = useState(defaultZoom && canZoom);
  const uid = useId().replace(/:/g, '');
  const frameClipId = `ri-frame-${uid}`;

  const { path, project, isZoomed } = useMemo(() => {
    const projection = geoNaturalEarth1();
    let zoomed = false;

    if (zoom && focusSite) {
      const spanLat = 20;
      const spanLon = 34;
      const s = Math.max(-75, focusSite.lat - spanLat);
      const n = Math.min(82, focusSite.lat + spanLat);
      const w = Math.max(-178, focusSite.lon - spanLon);
      const e = Math.min(178, focusSite.lon + spanLon);
      projection.fitExtent(
        [
          [26, 26],
          [W - 26, H - 26],
        ],
        {
          type: 'Feature',
          properties: {},
          geometry: {
            type: 'MultiPoint',
            coordinates: [
              [w, s],
              [e, n],
              [w, n],
              [e, s],
            ],
          },
        }
      );
      zoomed = true;
    } else if (zoom && sites.length > 0 && canZoomSubset) {
      const lats = sites.map((s) => s.lat);
      const lons = sites.map((s) => s.lon);
      const lonSpan = Math.max(...lons) - Math.min(...lons);
      const latSpan = Math.max(...lats) - Math.min(...lats);
      if (lonSpan < 190) {
        const latPad = Math.max(12, latSpan * 0.4);
        const lonPad = Math.max(16, lonSpan * 0.4);
        projection.fitExtent(
          [
            [28, 28],
            [W - 28, H - 28],
          ],
          {
            type: 'Feature',
            properties: {},
            geometry: {
              type: 'MultiPoint',
              coordinates: [
                [Math.max(-178, Math.min(...lons) - lonPad), Math.max(-75, Math.min(...lats) - latPad)],
                [Math.min(178, Math.max(...lons) + lonPad), Math.min(82, Math.max(...lats) + latPad)],
              ],
            },
          }
        );
        zoomed = true;
      } else {
        projection.fitExtent(
          [
            [8, 8],
            [W - 8, H - 8],
          ],
          { type: 'Sphere' }
        );
      }
    } else {
      projection.fitExtent(
        [
          [8, 8],
          [W - 8, H - 8],
        ],
        { type: 'Sphere' }
      );
    }

    return {
      path: geoPath(projection),
      project: (lon: number, lat: number) => projection([lon, lat]),
      isZoomed: zoomed,
    };
  }, [zoom, focusSite, sites, canZoomSubset]);

  const landPath = path(worldLand) ?? '';
  const bordersPath = path(countryBorders) ?? '';
  const spherePath = path({ type: 'Sphere' }) ?? '';
  const graticulePath = path(graticule) ?? '';
  const focusXY = focusSite ? project(focusSite.lon, focusSite.lat) : null;

  const osmUrl = focusSite
    ? `https://www.openstreetmap.org/?mlat=${focusSite.lat}&mlon=${focusSite.lon}#map=10/${focusSite.lat}/${focusSite.lon}`
    : '';

  return (
    <div className="world-map-wrap">
      {canZoom && (
        <div className="map-toolbar">
          <button type="button" className={!zoom ? 'on' : ''} onClick={() => setZoom(false)}>
            World view
          </button>
          <button type="button" className={zoom ? 'on' : ''} onClick={() => setZoom(true)}>
            Zoom to spaceport
          </button>
          <span className="map-toolbar-meta muted">
            {focusSite
              ? `Centered on ${focusSite.name}${focusVehicle ? ` (${focusVehicle.name})` : ''}`
              : `${sites.length} launch site${sites.length === 1 ? '' : 's'} plotted`}
          </span>
        </div>
      )}

      <div className="map-frame">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="world-map-svg"
          style={{ maxBlockSize: `${height}px` }}
          role="img"
          aria-label={
            focusSite
              ? `Natural Earth map highlighting ${focusSite.name} in ${focusSite.location_label}`
              : `Natural Earth world map showing ${sites.length} orbital launch sites and spaceports`
          }
        >
          <defs>
            <clipPath id={frameClipId}>
              <rect width={W} height={H} rx={10} />
            </clipPath>
          </defs>

          <g clipPath={`url(#${frameClipId})`}>
            <rect className="map-ocean" width={W} height={H} />
            <path className="map-sphere" d={spherePath} />
            <path className="map-graticule" d={graticulePath} />
            <path className="map-land" d={landPath} />
            <path className="map-borders" d={bordersPath} />

            <g>
              {sites
                .filter((s) => s.id !== focusSite?.id)
                .map((site) => {
                  const xy = project(site.lon, site.lat);
                  if (!xy) return null;
                  if (isZoomed && (xy[0] < -16 || xy[0] > W + 16 || xy[1] < -16 || xy[1] > H + 16)) {
                    return null;
                  }
                  const count = vehiclesBySite?.get(site.id)?.length ?? 0;
                  const r = count >= 10 ? 6.4 : count >= 4 ? 5.2 : 4.2;
                  return (
                    <circle
                      key={site.id}
                      className={count >= 5 ? 'map-pin-major' : 'map-pin-peer'}
                      cx={xy[0]}
                      cy={xy[1]}
                      r={r}
                    >
                      <title>{`${site.name} (${site.location_label})${count ? ` — ${count} vehicles` : ''}`}</title>
                    </circle>
                  );
                })}
            </g>

            {focusSite && focusXY && (
              <g transform={`translate(${focusXY[0]},${focusXY[1]})`}>
                <circle className="map-pin-halo" r={20} />
                <circle className="map-pin-ring" r={11.5} />
                <path className="map-pin-active" d="M0,-7 L5,5 L0,2 L-5,5 Z">
                  <title>{`${focusSite.name} — ${formatCoords(focusSite.lat, focusSite.lon)}`}</title>
                </path>
              </g>
            )}
          </g>
        </svg>
      </div>

      {showLocalityStrip && focusSite && (
        <ul className="map-locality-list">
          <li>
            <span className="map-dot" aria-hidden="true" />
            <strong>{focusSite.name}</strong>
            <span className="muted"> &middot; {focusSite.location_label}</span>
            <span className="map-site-tag">{formatCoords(focusSite.lat, focusSite.lon)}</span>
            <p className="muted map-locality-note">
              <span>{focusSite.description}</span>{' '}
              <a href={osmUrl} target="_blank" rel="noreferrer">
                OpenStreetMap &nearr;
              </a>
            </p>
          </li>
        </ul>
      )}
    </div>
  );
}
