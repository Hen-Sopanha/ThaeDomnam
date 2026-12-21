import { useMemo } from 'react';
import { useI18n } from '../i18n/I18nContext.jsx';

// The three provinces on the opening plate: districts in their risk colour, the provinces outlined,
// and the Mekong, Bassac and Tonle Sap (Natural Earth) that make this the floodplain.

const MAP_W = 300; // width of the districts' extent, in SVG units
const GUTTER = 180; // room beside the map for the province names
const PAD = 12;

// where each province's name sits, in degrees: [lon, lat, text-anchor]
const LABELS = {
  KH03: [105.83, 11.97, 'start'], // Kampong Cham, east of it, below where the Mekong comes in
  KH08: [104.66, 11.12, 'end'], // Kandal, beside its west side
  KH14: [105.83, 11.45, 'start'], // Prey Veng, beside its east side
};
const PHNOM_PENH = [104.91, 11.57]; // named in the left margin, with a line to the city
const MEKONG_LABEL = [105.86, 12.15]; // just below the river, where it turns west into Kampong Cham

function rings(geom) {
  return geom.type === 'Polygon' ? geom.coordinates : geom.coordinates.flat();
}

/** Segments used by only one district of a province: that province's outline */
function outlines(features) {
  const count = new Map();
  for (const f of features) {
    for (const ring of rings(f.geometry)) {
      for (let i = 1; i < ring.length; i++) {
        const a = ring[i - 1].join(), b = ring[i].join();
        if (a === b) continue;
        const k = `${f.properties.province_id}|${a < b ? `${a}|${b}` : `${b}|${a}`}`;
        count.set(k, (count.get(k) ?? 0) + 1);
      }
    }
  }
  return [...count].filter(([, n]) => n === 1).map(([k]) => k.split('|').slice(1).map((p) => p.split(',').map(Number)));
}

/**
 * Props: districts (GeoJSON), forecast (getForecast()), rivers (getRivers())
 */
export default function ProvinceMap({ districts, forecast, rivers }) {
  const { t, pick } = useI18n();

  const geo = useMemo(() => {
    const pts = districts.features.flatMap((f) => rings(f.geometry).flat());
    const x0 = Math.min(...pts.map((p) => p[0])), x1 = Math.max(...pts.map((p) => p[0]));
    const y0 = Math.min(...pts.map((p) => p[1])), y1 = Math.max(...pts.map((p) => p[1]));
    const k = Math.cos((((y0 + y1) / 2) * Math.PI) / 180);
    const s = MAP_W / ((x1 - x0) * k);
    const P = ([x, y]) => [GUTTER + (x - x0) * k * s, PAD + (y1 - y) * s];
    const d = (line) => line.map((p, i) => `${i ? 'L' : 'M'}${P(p).map((v) => v.toFixed(1)).join(' ')}`).join('');
    return {
      P,
      width: MAP_W + 2 * GUTTER,
      height: (y1 - y0) * s + 2 * PAD,
      districts: districts.features.map((f) => ({ id: f.properties.district_id, d: rings(f.geometry).map((r) => `${d(r)}Z`).join('') })),
      outline: outlines(districts.features).map(d).join(''),
      rivers: rivers.map((r) => d(r.line)).join(''),
    };
  }, [districts, rivers]);

  const level = Object.fromEntries(forecast.districts.map((d) => [d.district_id, d.risk_level]));
  const provinces = Object.keys(LABELS).map((id) => {
    const list = districts.features.filter((f) => f.properties.province_id === id);
    return { id, props: list[0].properties, total: list.length, high: list.filter((f) => level[f.properties.district_id] === 'high').length };
  });
  const count = (p) => t('provinceMap.count', { high: p.high, total: p.total });
  const label = provinces.map((p) => `${pick(p.props, 'province')}: ${count(p)}`).join('; ');

  return (
    <svg className="province-map" viewBox={`0 0 ${geo.width} ${geo.height.toFixed(0)}`} role="img" aria-label={`${t('provinceMap.label')} ${label}`}>
      <g className="province-map__districts">
        {geo.districts.map((d) => <path key={d.id} d={d.d} className={`risk-fill--${level[d.id]}`} fillRule="evenodd" />)}
      </g>
      <path className="province-map__outline" d={geo.outline} />
      <path className="province-map__river" d={geo.rivers} />

      <g className="province-map__place">
        <line x1={GUTTER - 6} x2={geo.P(PHNOM_PENH)[0]} y1={geo.P(PHNOM_PENH)[1]} y2={geo.P(PHNOM_PENH)[1]} />
        <circle cx={geo.P(PHNOM_PENH)[0]} cy={geo.P(PHNOM_PENH)[1]} r="3.5" />
        <text x={GUTTER - 12} y={geo.P(PHNOM_PENH)[1] + 6} textAnchor="end">{t('provinceMap.phnomPenh')}</text>
      </g>
      <text className="province-map__river-name" {...xy(geo.P(MEKONG_LABEL))}>{t('provinceMap.mekong')}</text>

      {provinces.map((p) => {
        const [lon, lat, anchor] = LABELS[p.id];
        const [x, y] = geo.P([lon, lat]);
        const dx = anchor === 'end' ? -10 : 10;
        return (
          <text key={p.id} className="province-map__name" x={x + dx} y={y} textAnchor={anchor}>
            <tspan className="province-map__km" x={x + dx} lang="km">{p.props.province_km}</tspan>
            <tspan className="province-map__en" x={x + dx} dy="27" lang="en">{p.props.province_en}</tspan>
            <tspan className="province-map__count" x={x + dx} dy="23">{count(p)}</tspan>
          </text>
        );
      })}
    </svg>
  );
}

const xy = ([x, y]) => ({ x, y });
