"""Largest flood seen in each district in each flood season, for the flood history on the Partners page.

Reads raw/real/ (run fetch_satellite.py and fetch_exposure.py first). Writes src/data/flood_history.json and prints two
checks that are quoted in the README: how many floods a 12-day pass cycle misses, and how well flooded area matches the
number of families recorded as affected.

- Season: 1 July - 31 October. Later water may be let into rice fields on purpose.
- 2015 is left out: some districts had only 5 usable satellite passes that season, so floods would look rarer than they were.
- A pass counts when it saw at least half of the district (same rule as build.py).
"""
import collections
import datetime as dt
import json
import statistics

import numpy as np
import openpyxl

from common import DATA, IDS, RAW

START, END = (7, 1), (10, 31)
FIRST_YEAR = 2016
N = len(IDS)

grid = json.loads((RAW / 'flood_grid.json').read_text())
assert grid['ids'] == IDS, 'flood_grid.json is for other districts: run fetch_satellite.py again'
total = np.array(grid['total'], float)
passes = collections.defaultdict(lambda: np.zeros((2, N)))
for r in {r['id']: r for r in map(json.loads, (RAW / 'flood_scenes.jsonl').open())}.values():
    local = (dt.datetime.fromisoformat(r['dt'].replace('Z', '+00:00')) + dt.timedelta(hours=7)).date()
    passes[local] += [r['valid'], r['flood']]
last = max(passes)
YEARS = [y for y in range(FIRST_YEAR, last.year + 1) if dt.date(y, *END) <= last]  # finished seasons only


def season(y, j):
    """[(date, flooded share)] for every usable pass over district j"""
    return [(d, passes[d][1][j] / passes[d][0][j]) for d in sorted(passes)
            if dt.date(y, *START) <= d <= dt.date(y, *END) and passes[d][0][j] / total[j] >= 0.5]


SEEN = {(y, j): season(y, j) for y in YEARS for j in range(N)}
peak = {k: max(s, key=lambda p: p[1]) for k, s in SEEN.items()}


def check_missed(level):
    """Share of floods that disappear when seasons with a pass every 6 days are thinned to one every 12 days"""
    reached = missed = 0
    for k, s in SEEN.items():
        if len(s) < 16 or peak[k][1] < level:
            continue
        for first in (0, 1):
            kept = []
            for p in s[first:]:
                if not kept or (p[0] - kept[-1][0]).days >= 11:
                    kept.append(p)
            reached += 1
            missed += max(v for _, v in kept) < level
    return missed / reached


def check_families():
    """Rank correlation between the peak and families affected per 1,000, over district-years up to 2019"""
    a, b = [], []
    for y in range(FIRST_YEAR, 2020):
        rows = collections.defaultdict(list)
        sheet = openpyxl.load_workbook(RAW / f'odc_families_{y}.xlsx', read_only=True, data_only=True)['Commune']
        for r in sheet.iter_rows(values_only=True, max_row=1700):
            if isinstance(r[0], (int, float)) and isinstance(r[5], (int, float)):
                rows['KH' + str(int(r[0])).zfill(6)[:4]].append(r[5])
        for j, d in enumerate(IDS):
            if rows[d]:
                a.append(peak[y, j][1])
                b.append(statistics.mean(rows[d]))

    def rank(v):  # ties share their average rank: many districts have 0 families
        _, inverse, count = np.unique(v, return_inverse=True, return_counts=True)
        return (np.cumsum(count) - (count - 1) / 2)[inverse]

    return np.corrcoef(rank(a), rank(b))[0, 1], len(a)


if __name__ == '__main__':
    out = {'season': ['07-01', '10-31'], 'years': YEARS, 'districts': [
        {'district_id': d, 'peaks': [{'share': round(float(peak[y, j][1]), 3), 'date': peak[y, j][0].isoformat(),
                                      'passes': len(SEEN[y, j])} for y in YEARS]} for j, d in enumerate(IDS)]}
    (DATA / 'flood_history.json').write_text(json.dumps(out, separators=(',', ':')) + '\n')
    for level in (0.1, 0.2, 0.3):
        print(f'{level:.0%}: {check_missed(level):.0%} of floods missed with a pass every 12 days')
    print('rank correlation with families affected: %.2f (%d district-years)' % check_families())
    print('fewest passes per year:', {y: min(len(SEEN[y, j]) for j in range(N)) for y in YEARS})
