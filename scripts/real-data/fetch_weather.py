"""River flow and rainfall from Open-Meteo. Writes raw/real/river.json and raw/real/rain.json.

River flow: GloFAS (Copernicus) for the Mekong at Kratie, upstream of all the districts.
Rainfall: daily totals from Open-Meteo's weather reanalysis at a point inside each district.
"""
import datetime as dt
import json
import time

from shapely.geometry import shape

from common import DISTRICTS, IDS, RAW, get_json

KRATIE = (12.525, 105.925)  # GloFAS grid cell on the main river
today = dt.date.today()

r = get_json('https://flood-api.open-meteo.com/v1/flood'
             f'?latitude={KRATIE[0]}&longitude={KRATIE[1]}&start_date=2015-06-01&end_date={today}&daily=river_discharge')
(RAW / 'river.json').write_text(json.dumps(dict(zip(r['daily']['time'], r['daily']['river_discharge']))))

points = [shape(f['geometry']).buffer(0).representative_point() for f in DISTRICTS]
lat, lon = ','.join(f'{p.y:.3f}' for p in points), ','.join(f'{p.x:.3f}' for p in points)
rain = {d: {} for d in IDS}
for y in range(2015, today.year + 1):
    end = min(dt.date(y, 12, 31), today - dt.timedelta(1))
    rows = get_json(f'https://archive-api.open-meteo.com/v1/archive?latitude={lat}&longitude={lon}'
                    f'&start_date={y}-06-01&end_date={end}&daily=precipitation_sum&timezone=Asia%2FBangkok')
    for d, x in zip(IDS, rows):
        rain[d].update(zip(x['daily']['time'], x['daily']['precipitation_sum']))
    print(y)
    time.sleep(5)
(RAW / 'rain.json').write_text(json.dumps(rain))
