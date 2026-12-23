import { useMemo } from 'react';
import { useI18n } from '../i18n/I18nContext.jsx';
import { projectDistricts } from './geo.js';
import { formatPct } from './risk.js';

/**
 * The 34 districts in their risk colour with the rivers between them. Clicking one selects it; the lists beside the map
 * offer the same districts as buttons, so nothing here depends on a mouse.
 * Props: geojson, rivers, rows [{ district_id, risk_level, probability, watch }], selectedId, onSelect(id), label,
 *        observedIds optional Set: districts where the satellite saw flooding, drawn with stripes
 */
export default function DistrictMap({ geojson, rivers, rows, selectedId, onSelect, label, observedIds }) {
  const { num, pick } = useI18n();
  const geo = useMemo(() => projectDistricts(geojson, rivers), [geojson, rivers]);
  const byId = Object.fromEntries(rows.map((r) => [r.district_id, r]));
  const selected = geo.districts.find((d) => d.id === selectedId);
  const pct = (id) => num(formatPct(byId[id].probability));

  let tag = null;
  if (selected) {
    const text = `${pick(selected.props, 'name')} ${pct(selected.id)}`;
    const width = Math.max(90, text.length * 9 + 24);
    const [cx, cy] = selected.centre;
    const x = Math.min(geo.width + 10 - width, Math.max(-12, cx - width / 2));
    tag = { text, width, x, y: cy < 70 ? cy + 34 : cy - 62 };
  }

  return (
    <div className="map">
      <svg role="img" aria-label={label} viewBox={`-14 -8 ${(geo.width + 27).toFixed(0)} ${geo.height + 16}`}>
        <defs>
          <pattern id="flooded" width="11" height="11" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="4.6" height="11" fill="#d5ebf0" />
            <rect x="1" width="2.6" height="11" fill="#14566b" />
          </pattern>
        </defs>
        {geo.districts.map((d) => (
          <path key={d.id} d={d.d} className={`map__district map__district--${byId[d.id].risk_level}`} onClick={() => onSelect(d.id)}>
            <title>{`${pick(d.props, 'name')}, ${pick(d.props, 'province')}: ${pct(d.id)}`}</title>
          </path>
        ))}
        {observedIds && geo.districts.filter((d) => observedIds.has(d.id)).map((d) => <path key={d.id} d={d.d} className="map__flood" />)}
        <path d={geo.rivers} className="map__river" />
        {geo.districts.filter((d) => byId[d.id].watch).map((d) => <path key={d.id} d={d.d} className="map__watch" />)}
        {selected && <path d={selected.d} className="map__selected" />}
        {tag && (
          <g className="map__tag">
            <rect x={tag.x} y={tag.y} width={tag.width} height="32" rx="10" />
            <text x={tag.x + tag.width / 2} y={tag.y + 21} textAnchor="middle">{tag.text}</text>
          </g>
        )}
      </svg>
    </div>
  );
}
