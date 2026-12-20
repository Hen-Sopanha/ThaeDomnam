"""Observed flooding per district from Copernicus Global Flood Monitoring (Sentinel-1 radar), July-December 2015 onwards.

Writes raw/real/flood_scenes.jsonl: one line per satellite scene with the number of valid and flooded pixels in each
district. Scenes already in the file are skipped, so re-run it to resume or to add new dates. First run: about 20 minutes.

GFM marks water that is NOT there normally at that time of year, so permanent rivers and the usual seasonal lakes
do not count as flooding.
"""
import datetime as dt
import json
import os
import threading
from concurrent.futures import ThreadPoolExecutor

os.environ.setdefault('GDAL_DISABLE_READDIR_ON_OPEN', 'EMPTY_DIR')
os.environ.setdefault('GDAL_HTTP_TIMEOUT', '45')
os.environ.setdefault('GDAL_HTTP_MAX_RETRY', '3')

import numpy as np
import rasterio
from rasterio.enums import Resampling
from rasterio.features import rasterize
from rasterio.warp import transform_geom
from rasterio.windows import Window
from shapely.geometry import shape
from shapely.ops import unary_union

from common import IDS, RAW, ROOT, get_json

STAC = 'https://stac.eodc.eu/api/v1/search'
OUT = RAW / 'flood_scenes.jsonl'
PIXEL = 20  # metres
STEP = 4  # read every 4th pixel (80 m)
N = len(IDS)

# Full-detail boundaries (the app's own file is simplified for drawing)
polygons = {}
for f in json.loads((ROOT / 'raw/khm_admin_boundaries.geojson/khm_admin2.geojson').read_text())['features']:
    for v in f['properties'].values():
        if v in IDS:
            polygons[v] = f['geometry']
assert len(polygons) == N
area = unary_union([shape(g).buffer(0) for g in polygons.values()])


def list_scenes(month):
    y, m = month
    end = f'{y}-{m + 1:02d}-01' if m < 12 else f'{y + 1}-01-01'
    body = {'collections': ['GFM'], 'bbox': list(area.bounds), 'limit': 50,
            'datetime': f'{y}-{m:02d}-01T00:00:00Z/{end}T00:00:00Z'}
    found = []
    while True:
        page = get_json(STAC, body)
        found += page['features']
        nxt = [l for l in page.get('links', []) if l['rel'] == 'next']
        if not nxt or not page['features']:
            return found
        body = {**body, **nxt[0]['body']}


def make_grid(url):
    """Window over our districts in this tile, and a raster saying which district each pixel is in."""
    with rasterio.open(url) as s:
        geoms = [(transform_geom('EPSG:4326', s.crs, polygons[d]), i + 1) for i, d in enumerate(IDS)]
        b = np.array([shape(g).bounds for g, _ in geoms])
        left, bottom, right, top = s.bounds
        x0, y0 = max(left, b[:, 0].min()), max(bottom, b[:, 1].min())
        x1, y1 = min(right, b[:, 2].max()), min(top, b[:, 3].max())
        block = PIXEL * STEP
        c0, r0 = int((x0 - left) // block * STEP), int((top - y1) // block * STEP)
        c1 = min(s.width, int((x1 - left) // block * STEP) + STEP)
        r1 = min(s.height, int((top - y0) // block * STEP) + STEP)
        if c1 <= c0 or r1 <= r0:
            return None
        shp = ((r1 - r0) // STEP, (c1 - c0) // STEP)
        tr = rasterio.Affine(block, 0, left + c0 * PIXEL, 0, -block, top - r0 * PIXEL)
        return Window(c0, r0, c1 - c0, r1 - r0), shp, rasterize(geoms, out_shape=shp, transform=tr, fill=0, dtype='uint8')


def main():
    today = dt.date.today()
    months = [(y, m) for y in range(2015, today.year + 1) for m in range(7, 13) if (y, m) <= (today.year, today.month)]
    with ThreadPoolExecutor(6) as ex:
        scenes = {f['id']: f for fs in ex.map(list_scenes, months) for f in fs}
    scenes = [f for f in scenes.values() if shape(f['geometry']).intersects(area)]
    tile = lambda f: f['id'][-11:]
    grids = {}
    for f in scenes:
        if tile(f) not in grids:
            grids[tile(f)] = make_grid(f['assets']['ensemble_flood_extent']['href'])
    total = sum(np.bincount(g[2].ravel(), minlength=N + 1) for g in grids.values() if g)[1:]
    (RAW / 'flood_grid.json').write_text(json.dumps({'ids': IDS, 'total': total.tolist()}))

    done = {json.loads(l)['id'] for l in OUT.open()} if OUT.exists() else set()
    todo = [f for f in scenes if grids[tile(f)] and f['id'] not in done]
    print(f'{len(scenes)} scenes, {len(todo)} to read')
    lock, failed = threading.Lock(), []

    def read(f):
        window, shp, label = grids[tile(f)]
        try:
            with rasterio.open(f['assets']['ensemble_flood_extent']['href']) as s:
                a = s.read(1, window=window, out_shape=shp, resampling=Resampling.nearest)
        except Exception as e:
            failed.append(f['id'])
            return print('failed', f['id'], e)
        count = lambda mask: np.bincount(label[mask & (label > 0)], minlength=N + 1)[1:].tolist()
        row = {'id': f['id'], 'dt': f['properties']['datetime'], 'valid': count(a != 255), 'flood': count(a == 1)}
        with lock, OUT.open('a') as out:
            out.write(json.dumps(row) + '\n')

    with ThreadPoolExecutor(16) as ex:
        list(ex.map(read, todo))
    print(f'done, {len(failed)} failed' + (' (run again to retry)' if failed else ''))


if __name__ == '__main__':
    main()
