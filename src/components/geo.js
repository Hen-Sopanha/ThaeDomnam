// Turns the district GeoJSON into SVG paths, once per data set.

const HEIGHT = 600; // height of the districts' extent, in SVG units

const rings = (g) => (g.type === 'Polygon' ? g.coordinates : g.coordinates.flat());

/** Middle of the largest ring, for the name tag */
function centre(points) {
  let area = 0, x = 0, y = 0;
  points.forEach(([ax, ay], i) => {
    const [bx, by] = points[(i + 1) % points.length];
    const cross = ax * by - bx * ay;
    area += cross;
    x += (ax + bx) * cross;
    y += (ay + by) * cross;
  });
  return [x / (3 * area), y / (3 * area)];
}

/** { width, height, districts: [{ id, d, centre: [x, y], props }], rivers: 'M…' } */
export function projectDistricts(geojson, rivers) {
  const points = geojson.features.flatMap((f) => rings(f.geometry).flat());
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const squeeze = Math.cos((((y0 + y1) / 2) * Math.PI) / 180); // a degree of longitude is shorter than one of latitude
  const scale = HEIGHT / (y1 - y0);
  const project = ([x, y]) => [(x - x0) * squeeze * scale, (y1 - y) * scale];
  const line = (coords) => coords.map((p, i) => `${i ? 'L' : 'M'}${project(p).map((v) => v.toFixed(1)).join(' ')}`).join('');

  return {
    width: (x1 - x0) * squeeze * scale,
    height: HEIGHT,
    districts: geojson.features.map((f) => {
      const all = rings(f.geometry);
      const largest = all.reduce((a, b) => (b.length > a.length ? b : a));
      return { id: f.properties.district_id, props: f.properties, d: all.map((r) => `${line(r)}Z`).join(''), centre: centre(largest.map(project)) };
    }),
    rivers: rivers.map((r) => line(r.line)).join(''),
  };
}
