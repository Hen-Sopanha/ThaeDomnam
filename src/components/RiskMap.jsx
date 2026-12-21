import { useEffect, useMemo, useRef } from 'react';
import { MapContainer, TileLayer, GeoJSON, Pane, ZoomControl, useMap } from 'react-leaflet';
import L from 'leaflet';
import { useI18n } from '../i18n/I18nContext.jsx';
import { riskColors } from './risk.js';

const NO_DATA = '#c9d1d6';
export const FLOOD_COLOR = '#1f66b8'; // same as --accent: water blue, distinct from all three risk colours

// SVG pattern referenced as fill="url(#flood-hatch)" by Leaflet paths (same document, so ids resolve)
export function FloodHatchDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden>
      <defs>
        <pattern id="flood-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="8" height="8" fill="rgba(255,255,255,0.25)" />
          <line x1="0" y1="0" x2="0" y2="8" stroke={FLOOD_COLOR} strokeWidth="3.5" />
        </pattern>
      </defs>
    </svg>
  );
}

function FitBounds({ geojson }) {
  const map = useMap();
  useEffect(() => {
    const b = L.geoJSON(geojson).getBounds();
    if (b.isValid()) map.fitBounds(b, {
      // the gauge covers the left edge of the map
      paddingTopLeft: [(document.querySelector('.risk-map .gauge')?.offsetWidth ?? 0) + 16, 16],
      paddingBottomRight: [16, 24],
      animate: false,
    });
  }, [geojson, map]);
  return null;
}

// Leaflet 1.9 ends a zoom animation from a 250 ms timer that map.remove() does not cancel, so leaving
// the page mid-zoom throws "_leaflet_pos of undefined". Clearing the flag makes that timer a no-op.
function CancelZoomOnUnmount() {
  const map = useMap();
  useEffect(
    () => () => {
      map._animatingZoom = false;
    },
    [map]
  );
  return null;
}

// Names printed on the map itself, so the districts that matter need no hover or legend lookup.
// Earlier labels win: a name that would overlap one already shown is hidden until there is room (zoom in).
function MapLabels({ geojson, labels }) {
  const map = useMap();
  useEffect(() => {
    const group = L.layerGroup().addTo(map);
    for (const { id, text } of labels) {
      const f = geojson.features.find((x) => x.properties.district_id === id);
      if (!f) continue;
      const el = document.createElement('span');
      el.textContent = text;
      L.tooltip({ permanent: true, direction: 'center', className: 'map-label', interactive: false, opacity: 1 })
        .setLatLng(L.geoJSON(f).getBounds().getCenter())
        .setContent(el)
        .addTo(group);
    }
    const declutter = () => {
      const shown = [];
      group.eachLayer((l) => {
        const el = l.getElement();
        el.style.visibility = '';
        const a = el.getBoundingClientRect();
        const clash = shown.some((b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom);
        if (clash) el.style.visibility = 'hidden';
        else shown.push(a);
      });
    };
    declutter();
    map.on('zoomend resize', declutter);
    return () => {
      map.off('zoomend resize', declutter);
      group.remove();
    };
  }, [geojson, labels, map]);
  return null;
}

/**
 * Leaflet map of district polygons coloured by risk.
 * Props:
 *   geojson     FeatureCollection from getDistricts()
 *   riskById    { [district_id]: 'low' | 'medium' | 'high' }
 *   selectedId  highlighted district (thick outline)
 *   onSelect    (district_id) => void
 *   observedIds optional Set of district_ids with observed flooding: drawn as a hatched overlay
 *   watchIds    optional Set of district_ids on watch: dashed outline, explained in a key on the map
 *   labels      optional [{ id, text }]: names written directly on those districts
 *   children    extra overlays (legend etc.), rendered over the map
 */
export default function RiskMap({ geojson, riskById, selectedId, onSelect, observedIds, watchIds, labels, children }) {
  const { t, pick } = useI18n();
  const layerRef = useRef(null);
  const floodRef = useRef(null);

  // Keep latest props in refs: Leaflet binds handlers once per feature.
  const onSelectRef = useRef(onSelect);
  const pickRef = useRef(pick);
  const tRef = useRef(t);
  const watchRef = useRef(watchIds);
  onSelectRef.current = onSelect;
  pickRef.current = pick;
  tRef.current = t;
  watchRef.current = watchIds;

  const style = useMemo(() => {
    const colors = riskColors();
    return (feature) => {
      const id = feature.properties.district_id;
      const selected = id === selectedId;
      const watch = !selected && watchIds?.has(id);
      return {
        fillColor: colors[riskById[id]] ?? NO_DATA,
        fillOpacity: 0.85,
        color: selected || watch ? '#14233d' : '#ffffff',
        weight: selected ? 3 : watch ? 2.5 : 1.2,
        dashArray: watch ? '6 4' : null,
      };
    };
  }, [riskById, selectedId, watchIds]);

  const floodStyle = useMemo(
    () => (feature) =>
      observedIds?.has(feature.properties.district_id)
        ? { fillColor: 'url(#flood-hatch)', fillOpacity: 1, color: FLOOD_COLOR, weight: 2.5, opacity: 1 }
        : { fillOpacity: 0, opacity: 0 },
    [observedIds]
  );

  // Restyle in place when risk, selection or flooding changes (smooth, no re-mount)
  useEffect(() => {
    const layer = layerRef.current;
    if (!layer) return;
    layer.setStyle(style);
    // neighbours share borders: outlines that mean something go on top, the selected one last
    const top = (test) => layer.eachLayer((l) => test(l.feature.properties.district_id) && l.bringToFront());
    top((id) => watchIds?.has(id));
    top((id) => id === selectedId);
    if (floodRef.current) {
      floodRef.current.setStyle(floodStyle);
      floodRef.current.bringToFront(); // hatch always sits above the risk fill
    }
  }, [style, selectedId, watchIds, floodStyle]);

  const onEachFeature = (feature, layer) => {
    const p = feature.properties;
    const note = () => (watchRef.current?.has(p.district_id) ? `<br/>${tRef.current('watch.key')}` : '');
    layer.bindTooltip(
      () => `<strong>${pickRef.current(p, 'name')}</strong><br/>${pickRef.current(p, 'province')}${note()}`,
      { sticky: true, className: 'district-tooltip' }
    );
    layer.on({
      click: () => onSelectRef.current?.(p.district_id),
      mouseover: () => layer.setStyle({ fillOpacity: 1 }),
      mouseout: () => layer.setStyle({ fillOpacity: 0.85 }),
    });
  };

  return (
    <div className="risk-map">
      <MapContainer center={[11.9, 105.2]} zoom={9} zoomSnap={0.25} scrollWheelZoom zoomControl={false} className="risk-map__leaflet">
        <ZoomControl position="topright" />
        {/* Esri Light Gray Canvas (no API key needed). CARTO now requires a key. */}
        <TileLayer
          url="https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}"
          attribution="Tiles &copy; Esri &mdash; Esri, HERE, Garmin, &copy; OpenStreetMap contributors"
          maxNativeZoom={16}
          maxZoom={18}
        />
        <Pane name="labels" style={{ zIndex: 450, pointerEvents: 'none' }}>
          <TileLayer
            url="https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}"
            maxNativeZoom={16}
            maxZoom={18}
          />
        </Pane>
        <GeoJSON ref={layerRef} data={geojson} style={style} onEachFeature={onEachFeature} />
        {observedIds && <GeoJSON ref={floodRef} data={geojson} style={floodStyle} interactive={false} />}
        {labels && <MapLabels geojson={geojson} labels={labels} />}
        <FitBounds geojson={geojson} />
        <CancelZoomOnUnmount />
      </MapContainer>
      {observedIds && <FloodHatchDefs />}
      {watchIds && <div className="map-note"><i className="watch-swatch" aria-hidden />{t('watch.key')}</div>}
      {children}
    </div>
  );
}
