"""Count the flooded pixels of one downloaded flood map (.tif) in one district, and divide.

Usage: python scripts/real-data/count_one_map.py <map.tif> "<district name>"
Uses every pixel (20 m). The app's own counts use every 4th pixel, so they can differ by about 1 point.
"""
import json
import sys
from pathlib import Path

import rasterio
from rasterio.features import geometry_mask
from rasterio.warp import transform_geom
from shapely.geometry import shape

ROOT = Path(__file__).resolve().parents[2]
tif, name = sys.argv[1], sys.argv[2]
borders = json.loads((ROOT / 'raw/khm_admin_boundaries.geojson/khm_admin2.geojson').read_text())['features']
found = [f for f in borders if f['properties']['adm2_name'].lower() == name.lower()]
if len(found) != 1:
    sys.exit(f'{len(found)} districts are called "{name}". Use the English name from data/clean.csv.')

with rasterio.open(tif) as s:
    values = s.read(1)
    border = transform_geom('EPSG:4326', s.crs, found[0]['geometry'])
    inside = geometry_mask([border], s.shape, s.transform, invert=True)
    whole = round(shape(border).area / abs(s.transform.a * s.transform.e))  # pixels in the whole district, also outside this map
pixels = values[inside]
flood, dry = (int((pixels == v).sum()) for v in (1, 0))
readable = flood + dry
unknown = max(0, whole - readable)  # value 255, or outside the edge of this map
print(f"District: {found[0]['properties']['adm2_name']}, {found[0]['properties']['adm1_name']}")
print(f'Flooded pixels (value 1):     {flood:>10,}')
print(f'Not flooded pixels (value 0): {dry:>10,}')
print(f'No data pixels (255 or off map):{unknown:>8,}')
print(f'The satellite saw {min(1, readable / whole):.0%} of the district')
if readable < 0.5 * whole:
    sys.exit('The satellite saw less than half of this district, so we do not use this map for it.')
share = flood / readable
print(f'Flooded share: {flood:,} / ({flood:,} + {dry:,}) = {share:.1%}')
print('Result:', 'FLOODED (10% or more)' if share >= 0.10 else 'not flooded (below 10%)')
