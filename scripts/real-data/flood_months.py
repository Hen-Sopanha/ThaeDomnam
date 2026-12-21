"""Average flooded area in each month, for the peak and low month on the Dashboard.

Reads raw/real/ (run fetch_satellite.py first). Writes src/data/flood_months.json.

- Months: July - December, the only ones fetch_satellite.py downloads. The low month is the lowest of these six, not of the year.
- 2015 is left out (too few satellite passes, see flood_history.py), and so is a year that has not finished.
- A pass counts when it saw at least half of the district (same rule as build.py).
- Passes are averaged per district and month first, so a month or district with more passes does not weigh more.
"""
import collections
import datetime as dt
import json
from statistics import mean

from common import DATA, IDS, RAW

MONTHS = range(7, 13)
FIRST_YEAR = 2016

grid = json.loads((RAW / 'flood_grid.json').read_text())
assert grid['ids'] == IDS, 'flood_grid.json is for other districts: run fetch_satellite.py again'
passes = collections.defaultdict(lambda: [[0, 0] for _ in IDS])
for r in {r['id']: r for r in map(json.loads, (RAW / 'flood_scenes.jsonl').open())}.values():
    local = (dt.datetime.fromisoformat(r['dt'].replace('Z', '+00:00')) + dt.timedelta(hours=7)).date()
    for seen, valid, flood in zip(passes[local], r['valid'], r['flood']):
        seen[0] += valid
        seen[1] += flood
last = max(passes)
YEARS = range(FIRST_YEAR, last.year + (last >= dt.date(last.year, 12, 31)))  # finished years only

shares = collections.defaultdict(list)  # (year, month, district) -> flooded share at each usable pass
for day, districts in passes.items():
    for j, (valid, flood) in enumerate(districts):
        if valid / grid['total'][j] >= 0.5:
            shares[day.year, day.month, j].append(flood / valid)

out = {'from': YEARS[0], 'to': YEARS[-1], 'months': [
    {'month': m, 'share': round(mean(mean(shares[y, m, j]) for y in YEARS for j in range(len(IDS)) if shares[y, m, j]), 4)}
    for m in MONTHS]}
(DATA / 'flood_months.json').write_text(json.dumps(out, indent=1) + '\n')
print(out)
