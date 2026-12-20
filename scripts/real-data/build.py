"""Train the flood-risk model, test it on seasons it has never seen, and write the app's data files.

Reads raw/real/ (see the fetch_*.py scripts). Writes src/data/risk_forecast.json, replay.json, exposure.json
and model_test.json.

Rules that keep the test honest
- "Flooded" = Sentinel-1 saw floodwater on at least 10% of the district (water that is not normally there).
- The forecast for a day uses only data dated that day or earlier. No weather forecast is used.
- Training: July-December 2015-2024. 2025 and 2026 are only used for testing and display.
"""
import collections
import csv
import datetime as dt
import json
import statistics
import warnings

import numpy as np
import openpyxl
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import brier_score_loss, roc_auc_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

from common import DATA, IDS, RAW

warnings.filterwarnings('ignore', category=FutureWarning)  # scikit-learn 1.10 renames C

FLOODED = 0.10  # share of the district under floodwater
MEDIUM, HIGH = 0.35, 0.65  # same thresholds as the app's risk scale
MAX_AGE = 12  # days a satellite pass stays valid (Sentinel-1 repeat cycle)
WEEK, LEADS = 7, range(1, 11)
TRAIN = range(2015, 2025)
REPLAY = (8, 1), (10, 31)  # the part of each test season shown in the replay
N = len(IDS)
day = dt.timedelta

# ---------- observations ----------
total = np.array(json.loads((RAW / 'flood_grid.json').read_text())['total'], float)
passes = collections.defaultdict(lambda: np.zeros((2, N)))
for r in {r['id']: r for r in map(json.loads, (RAW / 'flood_scenes.jsonl').open())}.values():
    local = (dt.datetime.fromisoformat(r['dt'].replace('Z', '+00:00')) + day(hours=7)).date()
    passes[local] += [r['valid'], r['flood']]
river = json.loads((RAW / 'river.json').read_text())
rain = json.loads((RAW / 'rain.json').read_text())
LAST = min(max(passes), max(dt.date.fromisoformat(d) for d in rain[IDS[0]]))


def season(y):
    a, b = dt.date(y, 7, 1), min(dt.date(y, 12, 31), LAST)
    dates = [a + day(i) for i in range((b - a).days + 1)]
    obs = np.full((len(dates), N), np.nan)  # flooded share on days with a satellite pass over most of the district
    for i, d in enumerate(dates):
        if d in passes:
            valid, flood = passes[d]
            ok = valid / total >= 0.5
            obs[i, ok] = flood[ok] / valid[ok]
    return dates, obs


SEASONS = {y: season(y) for y in range(TRAIN[0], LAST.year + 1)}
half_month = lambda d: (d - dt.date(d.year, 7, 1)).days // 15


def usual_flooding(leave_out):
    """How often each district is flooded at this time of year, from training years other than `leave_out`."""
    hit, seen = np.zeros((13, N)), np.zeros((13, N))
    for y in TRAIN:
        if y != leave_out:
            for d, o in zip(*SEASONS[y]):
                m = ~np.isnan(o)
                hit[half_month(d), m] += o[m] >= FLOODED
                seen[half_month(d), m] += 1
    smooth = lambda a: np.array([sum(w * a[min(12, max(0, b + j))] for j, w in ((-1, .5), (0, 1), (1, .5))) for b in range(13)])
    hit, seen = smooth(hit), smooth(seen)
    return (hit + 2 * hit.sum() / seen.sum()) / (seen + 2)


flow = lambda d: river[d.isoformat()]


def rain_sum(district, d, n):
    return sum(rain[district].get((d - day(k)).isoformat()) or 0 for k in range(n))


def features(y):
    """x: model inputs [day, district, feature]; seen: latest flooded share still valid that day; raw: values for 'Why'"""
    dates, obs = SEASONS[y]
    usual = usual_flooding(y)
    x, seen = np.zeros((len(dates), N, 12)), np.full((len(dates), N), np.nan)
    raw = {}
    last, prev, when = np.zeros(N), np.zeros(N), np.full(N, -99)
    for i, d in enumerate(dates):
        m = ~np.isnan(obs[i])
        prev[m], last[m], when[m] = last[m], obs[i, m], i
        age = i - when
        fresh = age <= MAX_AGE
        seen[i, fresh] = last[fresh]
        q, q3, q7 = flow(d), flow(d - day(3)), flow(d - day(7))
        angle = 2 * np.pi * (d - dt.date(y, 7, 1)).days / 365
        for j, district in enumerate(IDS):
            r3, r7, r30 = (rain_sum(district, d, n) for n in (3, 7, 30))
            u = usual[half_month(d), j]
            x[i, j] = [np.sqrt(last[j]) * fresh[j], (np.sqrt(last[j]) - np.sqrt(prev[j])) * fresh[j], min(age[j], 15),
                       np.log(q), np.log(q / q3), np.log(q / q7), np.sqrt(r3), np.sqrt(r7), np.sqrt(r30),
                       np.log(u / (1 - u)), np.sin(angle), np.cos(angle)]
            raw[i, j] = {'flow': q, 'flow_change': q / q7 - 1, 'r3': r3, 'r7': r7, 'r30': r30, 'usual': u,
                         'fresh': bool(fresh[j]), 'last': last[j] if fresh[j] else 0, 'prev': prev[j] if fresh[j] else 0}
    return dates, obs, seen, x, raw


ALL = {y: features(y) for y in SEASONS}


# ---------- model ----------
def flooded_within_week(obs):
    """1 if any pass in the next 7 days shows flooding, 0 if none does, nan if there is no pass"""
    t = np.full(obs.shape, np.nan)
    for i in range(len(obs) - 1):
        w = obs[i + 1:i + 1 + WEEK]
        m = ~np.isnan(w).all(0)
        t[i, m] = np.where(np.isnan(w), -1, w).max(0)[m] >= FLOODED
    return t


def flooded_on_day(obs, k):
    t = np.full(obs.shape, np.nan)
    t[:-k] = np.where(np.isnan(obs[k:]), np.nan, obs[k:] >= FLOODED)
    return t


def samples(years, target):
    xs, ts = [], []
    for y in years:
        _, obs, seen, x, _ = ALL[y]
        t = target(obs)
        m = ~np.isnan(t) & ~np.isnan(seen)
        xs.append(x[m])
        ts.append(t[m])
    return np.concatenate(xs), np.concatenate(ts)


def fit(target):
    return make_pipeline(StandardScaler(), LogisticRegression(C=0.3, max_iter=2000)).fit(*samples(TRAIN, target))


week_model = fit(flooded_within_week)
day_models = [fit(lambda obs, k=k: flooded_on_day(obs, k)) for k in LEADS]


def predict(y):
    _, _, _, x, _ = ALL[y]
    flat = x.reshape(-1, x.shape[-1])
    week = week_model.predict_proba(flat)[:, 1]
    daily = np.array([m.predict_proba(flat)[:, 1] for m in day_models])
    daily[:WEEK] = np.minimum(daily[:WEEK], week)  # one day cannot be likelier than the week that contains it
    week, daily = week.clip(0, 0.99), daily.clip(0, 0.99)  # never claim certainty
    return week.reshape(x.shape[:2]), daily.reshape(len(LEADS), *x.shape[:2])


PRED = {y: predict(y) for y in (2025, 2026) if y in ALL}
level = lambda p: 'high' if round(p, 2) >= HIGH else 'medium' if round(p, 2) >= MEDIUM else 'low'


# ---------- test on unseen seasons ----------
def lead_times(y, first=None, end=None):
    """For each new flood (district not flooded for 7+ days before): days from the first High warning, None if missed"""
    dates, _, seen, _, _ = ALL[y]
    out = []
    for j in range(N):
        wet = np.nan_to_num(seen[:, j]) >= FLOODED
        for i in range(WEEK, len(dates)):
            if wet[i] and not wet[i - WEEK:i].any() and (not first or first <= dates[i] <= end):
                warned = [i - b for b in range(max(0, i - 10), i) if level(PRED[y][0][b, j]) == 'high']
                noticed = any(level(PRED[y][0][b, j]) != 'low' for b in range(max(0, i - 10), i))
                out.append({'district_id': IDS[j], 'date': dates[i].isoformat(),
                            'lead_days': max(warned) if warned else None, 'medium_or_high_before': noticed})
    return out


def score(onsets):
    leads = [o['lead_days'] for o in onsets if o['lead_days']]
    return {'new_floods': len(onsets), 'warned_high': len(leads), 'median_lead_days': statistics.median(leads) if leads else None,
            'warned_medium_or_high': sum(o['medium_or_high_before'] for o in onsets)}


def test(y):
    x, t = samples([y], flooded_within_week)
    p = week_model.predict_proba(x)[:, 1]
    high, medium, already = p >= HIGH, p >= MEDIUM, x[:, 0] ** 2 >= FLOODED
    r = lambda v: round(float(v), 3)
    return {
        'season': y, 'district_days': len(t), 'flooded_share': r(t.mean()), 'auc': r(roc_auc_score(t, p)),
        'brier': r(brier_score_loss(t, p)), 'brier_if_nothing_changes': r(brier_score_loss(t, already)),
        'auc_not_yet_flooded': r(roc_auc_score(t[~already], p[~already])),
        'high_correct': r(t[high].mean()), 'floods_caught_high': r(high[t == 1].mean()),
        'floods_caught_medium_or_high': r(medium[t == 1].mean()),
        **score(lead_times(y)),
    }


report = {'trained_on': f'{TRAIN[0]}-{TRAIN[-1]}', 'flooded_means': 'at least 10% of the district under floodwater (Sentinel-1)',
          'high_means': 'at least 65% chance of flooding within 7 days', 'tests': [test(y) for y in PRED]}

# ---------- why, and what to do ----------
norms = collections.defaultdict(list)
for y in TRAIN:
    for (i, j), v in ALL[y][4].items():
        for k in ('flow', 'r3', 'r30'):
            norms[k, half_month(ALL[y][0][i])].append(v[k])
unusual = {k: np.percentile(v, 80) for k, v in norms.items()}


def drivers(y, i, j, lvl):
    """Up to three facts behind the forecast, each with its measured value. Flood-risk facts first for Medium and High."""
    v, b = ALL[y][4][i, j], half_month(ALL[y][0][i])
    pct = lambda f: f'{round(f * 100)}%'
    up, down = [], []
    if v['last'] >= FLOODED:
        up.append(('flooded_now', pct(v['last'])))
    elif v['last'] >= 0.04 and v['last'] - v['prev'] >= 0.01:
        up.append(('satellite_water_expanding', f"{pct(v['prev'])} → {pct(v['last'])}"))
    if v['flow_change'] >= 0.1:
        up.append(('upstream_discharge_rising', f"+{pct(v['flow_change'])}"))
    if v['flow'] >= unusual['flow', b]:
        up.append(('river_flow_high', f"{v['flow']:,.0f} m³/s"))
    if v['r3'] >= max(30, unusual['r3', b]):
        up.append(('rain_3day_high', f"{v['r3']:.0f} mm"))
    if v['usual'] >= 0.3:
        up.append(('low_lying_floodplain', pct(v['usual'])))
    if v['r30'] >= max(150, unusual['r30', b]):
        up.append(('rain_30day_high', f"{v['r30']:.0f} mm"))
    if v['fresh'] and v['last'] < 0.04:
        down.append(('no_flooding_seen', pct(v['last'])))
    if v['flow_change'] <= -0.1:
        down.append(('river_levels_falling', f"−{pct(-v['flow_change'])}"))
    if v['r7'] < 20:
        down.append(('little_rain', f"{v['r7']:.0f} mm"))
    if v['usual'] < 0.05:
        down.append(('rarely_floods', pct(v['usual'])))
    ordered = down + up if lvl == 'low' else up + down
    assert ordered, f'no reason found for {IDS[j]}'  # the app always shows at least one
    return [{'id': k, 'value': x} for k, x in ordered[:3]]


def action(lvl, month, flooded_now):
    """Fixed rules that pick from actions.json"""
    if lvl == 'low':
        return 'monitor'
    if month in (7, 8):
        return 'move_inputs' if lvl == 'high' else 'delay_transplant'
    if lvl == 'high':
        return 'contact_lender' if flooded_now else 'harvest_early'
    return 'move_inputs'


def issue(d):
    y = d.year
    i = ALL[y][0].index(d)
    week, daily = PRED[y]
    rows = []
    for j, district in enumerate(IDS):
        lvl = level(week[i, j])
        seen = float(np.nan_to_num(ALL[y][2][i, j]))
        rows.append({
            'district_id': district, 'risk_level': lvl, 'probability': round(float(week[i, j]), 2),
            'flooded_share': round(seen, 3), 'drivers': drivers(y, i, j, lvl), 'action_id': action(lvl, d.month, seen >= FLOODED),
            'forecast': [{'date': (d + day(k)).isoformat(), 'risk_level': level(daily[k - 1, i, j]),
                          'probability': round(float(daily[k - 1, i, j]), 2)} for k in LEADS],
        })
    return {'generated_at': d.isoformat(), 'districts': rows}


def peak_day(y):
    """The day of the season with most districts at High risk (first one if several)"""
    n_high = (np.round(PRED[y][0], 2) >= HIGH).sum(1)
    return ALL[y][0][int(n_high.argmax())]


# ---------- exposure ----------
def exposure(issue_dates):
    num = lambda r, k: float(r[k] or 0)

    def current(rows, d):
        """FAO's latest 10-day period that had started by the issue date: people in exceptional (not seasonal) flooding"""
        r = max((r for r in rows if r['dekad_start'] <= d), key=lambda r: r['dekad_start'])
        return {'issue': d, 'start': r['dekad_start'], 'end': r['dekad_end'], 'people': round(num(r, 'flooded_pop_n_exceptional'))}

    eve = collections.defaultdict(list)
    for r in csv.DictReader((RAW / 'fao_eve_khm_adm2.csv').open(encoding='utf-8-sig')):
        if r['admin2_pcode'] in IDS:
            eve[r['admin2_pcode']].append(r)

    def whole(rows, count, percent):
        """FAO gives 'n affected' and '% affected'; the district total is n / %. Median over all periods with >= 3%."""
        return statistics.median(num(r, count) / num(r, percent) * 100 for r in rows if num(r, percent) >= 3)

    families = collections.defaultdict(list)  # flood-affected families per 1,000, one value per year
    for y in range(2014, 2020):
        by_district = collections.defaultdict(list)
        sheet = openpyxl.load_workbook(RAW / f'odc_families_{y}.xlsx', read_only=True, data_only=True)['Commune']
        for r in sheet.iter_rows(values_only=True, max_row=1700):
            if isinstance(r[0], (int, float)) and isinstance(r[5], (int, float)):
                by_district['KH' + str(int(r[0])).zfill(6)[:4]].append(r[5])
        for d, v in by_district.items():
            families[d].append((statistics.mean(v), y))
    out = []
    for d in IDS:
        rows = eve[d]
        worst, year = max(families[d])
        out.append({
            'district_id': d,
            'people': round(whole(rows, 'flooded_pop_n_total', 'flooded_pop_perc_total'), -2),
            'cropland_ha': round(whole(rows, 'flooded_cropland_sqkm_total', 'flooded_cropland_perc_total') * 100, -1),
            'families_affected_per_1000': {'mean_2014_2019': round(statistics.mean(v for v, _ in families[d]), 1),
                                           'worst': round(worst, 1), 'worst_year': year if worst else None},
            'under_water': [current(rows, d) for d in issue_dates],
        })
    return out


# ---------- write ----------
def write(name, value, compact=False):
    text = json.dumps(value, ensure_ascii=False, **({'separators': (',', ':')} if compact else {'indent': 1}))
    (DATA / name).write_text(text + '\n')
    print(f'{name}: {len(text) // 1024} kB')


def replay(y):
    dates, _, seen, _, _ = ALL[y]
    a, b = dt.date(y, *REPLAY[0]), dt.date(y, *REPLAY[1])
    days = [i for i, d in enumerate(dates) if a <= d <= b]
    return {'year': y, 'start': a.isoformat(), 'score': score(lead_times(y, a, b)), 'districts': [
        {'district_id': IDS[j], 'probability': [round(float(PRED[y][0][i, j]), 2) for i in days],
         'flooded': [int(np.nan_to_num(seen[i, j]) >= FLOODED) for i in days]} for j in range(N)]}


if __name__ == '__main__':
    issues = [issue(LAST), issue(peak_day(LAST.year))]
    write('risk_forecast.json', {'issues': issues}, compact=True)
    write('replay.json', {'seasons': [replay(y) for y in sorted(PRED, reverse=True)]}, compact=True)
    write('exposure.json', exposure([i['generated_at'] for i in issues]), compact=True)
    write('model_test.json', report)
    print(json.dumps(report, indent=1))
    for y in PRED:
        print(y, 'replay window', score(lead_times(y, dt.date(y, *REPLAY[0]), dt.date(y, *REPLAY[1]))))
    for s in issues:
        print(s['generated_at'], dict(collections.Counter(d['risk_level'] for d in s['districts'])))
