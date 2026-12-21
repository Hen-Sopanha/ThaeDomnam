"""Clean, typed CSV copies of the raw data, with a dictionary that explains every column. Writes to data/:

- clean.csv                    one row per district and day, 1 June - 31 December: satellite flooding, rain, river flow
- clean_flood_exposure.csv     one row per district and 10-day period: people and cropland under water (FAO)
- clean_families_affected.csv  one row per commune and year: families hit by storm, flood and drought
- data_dictionary.csv          one row per column of the three files above
- raw_checksums.sha256         fingerprint of every raw file used. Check: shasum -a 256 -c data/raw_checksums.sha256

Raw files are only read, never changed. The script stops if a raw value does not have the expected type or range,
if a key is repeated, or if a raw file changed while it ran. An empty cell always means "no value", never zero.
"""
import collections
import csv
import datetime as dt
import hashlib
import json

import openpyxl

from common import DISTRICTS as FEATURES, RAW as REAL, ROOT

OUT = ROOT / 'data'
MIN_COVERAGE = 0.5  # same rules as build.py: a pass counts when it saw at least half of the district,
FLOODED = 0.10      # and "flooded" is floodwater on at least 10% of it
FIRST_YEAR = 2015

used = {}  # raw file -> checksum when first read


def checksum(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def raw(path):
    used.setdefault(path, checksum(path))
    return path


def load(path):
    return json.loads(raw(path).read_text(encoding='utf-8'))


# ---------- districts ----------
raw(ROOT / 'raw/khm_admin_boundaries.geojson/khm_admin2.geojson')  # source of the names and codes in src/data/districts.geojson
DISTRICTS = {f['properties']['district_id']: f['properties'] for f in FEATURES}


def place(d):
    p = DISTRICTS[d]
    return {'district_id': d, 'district_en': p['name_en'], 'district_km': p['name_km'],
            'province_id': p['province_id'], 'province_en': p['province_en'], 'province_km': p['province_km']}


# ---------- clean.csv ----------
def daily():
    rain = load(REAL / 'rain.json')
    river = load(REAL / 'river.json')

    seen = {}  # (district, date): [valid pixels, flooded pixels, all pixels]
    grid = load(REAL / 'flood_grid.json')
    scenes = [json.loads(line) for line in raw(REAL / 'flood_scenes.jsonl').open(encoding='utf-8')]
    for s in {s['id']: s for s in scenes}.values():
        utc = dt.datetime.fromisoformat(s['dt'].replace('Z', '+00:00'))
        date = (utc + dt.timedelta(hours=7)).date()  # Cambodian time
        for d, total, valid, flood in zip(grid['ids'], grid['total'], s['valid'], s['flood'], strict=True):
            if valid:
                v = seen.setdefault((d, date), [0, 0, total])
                v[0] += valid
                v[1] += flood

    last = min(dt.date.fromisoformat(max(rain[d])) for d in DISTRICTS)
    for d in sorted(DISTRICTS):
        for y in range(FIRST_YEAR, last.year + 1):
            date = dt.date(y, 6, 1)
            while date <= min(dt.date(y, 12, 31), last):
                iso = date.isoformat()
                valid, flood, total = seen.get((d, date), (0, 0, 1))
                usable = valid / total >= MIN_COVERAGE
                yield {
                    **place(d), 'date': date,
                    'rain_mm': float(rain[d][iso]), 'mekong_flow_m3s': float(river[iso]),
                    'satellite_coverage_pct': round(min(valid / total, 1.0) * 100, 1),
                    'flooded_area_pct': round(flood / valid * 100, 2) if usable else None,
                    'is_flooded': flood / valid >= FLOODED if usable else None,
                }
                date += dt.timedelta(1)


# ---------- clean_flood_exposure.csv ----------
FAO = {  # clean name: raw name
    'flooded_area_unusual_km2': 'flooded_area_sqkm_exceptional', 'flooded_area_seasonal_km2': 'flooded_area_sqkm_seasonal',
    'flooded_area_total_km2': 'flooded_area_sqkm_total', 'flooded_area_total_pct': 'flooded_area_perc_total',
    'flooded_cropland_unusual_km2': 'flooded_cropland_sqkm_exceptional', 'flooded_cropland_seasonal_km2': 'flooded_cropland_sqkm_seasonal',
    'flooded_cropland_total_km2': 'flooded_cropland_sqkm_total', 'flooded_cropland_total_pct': 'flooded_cropland_perc_total',
    'people_unusual_flooding': 'flooded_pop_n_exceptional', 'people_seasonal_flooding': 'flooded_pop_n_seasonal',
    'people_total_flooding': 'flooded_pop_n_total', 'people_total_flooding_pct': 'flooded_pop_perc_total',
    'cloud_cover_pct': 'cloud_area_perc',
}


def flood_exposure():
    with raw(REAL / 'fao_eve_khm_adm2.csv').open(encoding='utf-8-sig', newline='') as f:
        rows = [r for r in csv.DictReader(f) if r['admin2_pcode'] in DISTRICTS]
    for r in sorted(rows, key=lambda r: (r['admin2_pcode'], r['dekad_start'])):
        yield {**place(r['admin2_pcode']), 'period_start': dt.date.fromisoformat(r['dekad_start']),
               'period_end': dt.date.fromisoformat(r['dekad_end']), **{k: float(r[v]) for k, v in FAO.items()}}


# ---------- clean_families_affected.csv ----------
def families_affected():
    rows, names = [], collections.defaultdict(dict)  # commune: {'en' or 'km': name}; later years replace earlier ones
    for y in range(2014, 2020):
        book = openpyxl.load_workbook(raw(REAL / f'odc_families_{y}.xlsx'), read_only=True, data_only=True)
        header = False
        for code, _, _, name, storm, flood, drought in book['Commune'].iter_rows(values_only=True, max_row=1700, max_col=7):
            if code == 'CommGis':
                header = (name, storm, flood, drought) == ('Commune', 'Storm', 'Flood', 'Drought')
            if not isinstance(code, (int, float)):
                continue
            assert header, f'{y}: the columns are not in the expected order'
            commune = f'KH{int(code):06d}'
            if commune[:6] not in DISTRICTS:
                continue
            khmer = any('\u1780' <= c <= '\u17ff' for c in name)
            names[commune]['km' if khmer else 'en'] = ' '.join(name.split())
            rows.append((commune, y, float(storm), float(flood), float(drought)))
        book.close()
    for commune, y, storm, flood, drought in sorted(rows):
        yield {'commune_id': commune, 'commune_en': names[commune].get('en'), 'commune_km': names[commune].get('km'),
               **place(commune[:6]), 'year': y, 'storm_families_per_1000': round(storm, 2),
               'flood_families_per_1000': round(flood, 2), 'drought_families_per_1000': round(drought, 2)}


# ---------- data dictionary ----------
TYPES = {'text': str, 'date': dt.date, 'integer': int, 'decimal': float, 'true/false': bool}
HDX = 'HDX COD-AB Cambodia boundaries (2018)'
GFM = 'Copernicus Global Flood Monitoring, Sentinel-1 radar'
EVE = 'FAO EVE flood exposure, via HDX'
ODC = 'Open Development Cambodia (NCSD, Ministry of Environment; Commune Database)'
PIXELS = 'flood_scenes.jsonl: valid, flood; flood_grid.json: total'

# column: (type, unit, (lowest, highest) allowed, explanation, meaning of an empty cell, source, raw field)
PLACE = {
    'district_id': ('text', '', None, 'Official district code. Use it to join the three clean files.', '', HDX, 'adm2_pcode'),
    'district_en': ('text', '', None, 'District name in English letters.', '', HDX, 'adm2_name'),
    'district_km': ('text', '', None, 'District name in Khmer. Draft, waiting for review by a native speaker.', '',
                    'Added by the project team', ''),
    'province_id': ('text', '', None, 'Official province code.', '', HDX, 'adm1_pcode'),
    'province_en': ('text', '', None, 'Province name in English letters.', '', HDX, 'adm1_name'),
    'province_km': ('text', '', None, 'Province name in Khmer. Draft, waiting for review by a native speaker.', '', 'Added by the project team', ''),
}
fao_column = lambda name, unit, high, text: ('decimal', unit, (0, high), text, '', EVE, FAO[name])
per_1000 = lambda hazard, field: ('decimal', 'families per 1,000 families', (0, 1000),
                                  f'Families affected by {hazard} that year, for every 1,000 families in the commune.', '', ODC,
                                  f'Commune sheet: {field}')

FILES = {
    'clean.csv': (daily, ('district_id', 'date'), {
        **PLACE,
        'date': ('date', 'YYYY-MM-DD', None, 'Day in Cambodian time. Only 1 June to 31 December of each year is covered.', '',
                 'All daily sources', 'flood_scenes.jsonl: dt (UTC, moved to UTC+7); dates in rain.json and river.json'),
        'rain_mm': ('decimal', 'mm per day', (0, 1000), 'Rain that day at one point inside the district. Weather model estimate, not a rain gauge.', '',
                    'Open-Meteo Historical Weather API', 'precipitation_sum'),
        'mekong_flow_m3s': ('decimal', 'cubic metres per second', (0, 200000),
                            'Mekong flow at Kratie that day. The same value for every district. River model estimate, not a gauge reading.', '',
                            'GloFAS (Copernicus), via the Open-Meteo Flood API', 'river_discharge'),
        'satellite_coverage_pct': ('decimal', '% of district', (0, 100),
                                   'How much of the district the satellite could read that day. 0 means no satellite pass. Overlapping images are added together and limited to 100.',
                                   '', GFM, PIXELS),
        'flooded_area_pct': ('decimal', '% of area seen', (0, 100),
                             'Share of the area seen that was under floodwater. Water that is normal for the season is not counted.',
                             'The satellite saw less than 50% of the district that day. This does NOT mean no flood.', GFM, PIXELS),
        'is_flooded': ('true/false', '', None, 'true when floodwater covers at least 10% of the area seen, checked before flooded_area_pct is rounded. The same rule as the app.',
                       'The satellite saw less than 50% of the district that day. This does NOT mean no flood.', GFM, 'Calculated from flood and valid'),
    }),
    'clean_flood_exposure.csv': (flood_exposure, ('district_id', 'period_start'), {
        **PLACE,
        'period_start': ('date', 'YYYY-MM-DD', None, 'First day of the period. Each month has three periods of 8 to 11 days.', '', EVE, 'dekad_start'),
        'period_end': ('date', 'YYYY-MM-DD', None, 'Last day of the period.', '', EVE, 'dekad_end'),
        **{f'flooded_{what}_{kind}_km2': fao_column(f'flooded_{what}_{kind}_km2', 'square kilometres', 20000, f'{label} under {water}.')
           for what, label in (('area', 'Land'), ('cropland', 'Cropland'))
           for kind, water in (('unusual', 'unusual floodwater (FAO calls it exceptional)'), ('seasonal', 'water that is normal for the season'),
                               ('total', 'any floodwater: unusual plus seasonal'))},
        'flooded_area_total_pct': fao_column('flooded_area_total_pct', '% of district', 100, 'Share of the district under any floodwater.'),
        'flooded_cropland_total_pct': fao_column('flooded_cropland_total_pct', '% of cropland', 100, "Share of the district's cropland under any floodwater."),
        'people_unusual_flooding': fao_column('people_unusual_flooding', 'people', 1e7, 'Estimated people in places with unusual floodwater. Can have decimals because it is a model estimate.'),
        'people_seasonal_flooding': fao_column('people_seasonal_flooding', 'people', 1e7, 'Estimated people in places with water that is normal for the season. Can have decimals because it is a model estimate.'),
        'people_total_flooding': fao_column('people_total_flooding', 'people', 1e7, 'Estimated people in places with any floodwater. Can have decimals because it is a model estimate.'),
        'people_total_flooding_pct': fao_column('people_total_flooding_pct', '% of people', 100, "Share of the district's people in places with any floodwater."),
        'cloud_cover_pct': fao_column('cloud_cover_pct', '% of district', 100, 'Share of the district hidden by cloud. Flooding may be missed when this is high.'),
    }),
    'clean_families_affected.csv': (families_affected, ('commune_id', 'year'), {
        'commune_id': ('text', '', None, 'Official commune code: KH and 6 digits. The first 4 digits are the district.', '', ODC, 'Commune sheet: CommGis'),
        'commune_en': ('text', '', None, 'Commune name in English letters, from the latest year that has one.', 'No raw file has an English name.', ODC, 'Commune sheet: Commune'),
        'commune_km': ('text', '', None, 'Commune name in Khmer, from the 2015 and 2016 files.', 'The commune code is not in the 2015 and 2016 files.', ODC, 'Commune sheet: Commune'),
        **PLACE,
        'year': ('integer', '', (2014, 2019), 'Year of the Commune Database.', '', ODC, 'One raw file per year'),
        'storm_families_per_1000': per_1000('storms', 'Storm'),
        'flood_families_per_1000': per_1000('floods', 'Flood'),
        'drought_families_per_1000': per_1000('drought', 'Drought'),
    }),
}


# ---------- check and write ----------
def text(v):
    return '' if v is None else str(v).lower() if isinstance(v, bool) else str(v)


def write(path, header, rows):
    """UTF-8 with a byte order mark: without it Excel shows Khmer as broken characters"""
    with path.open('w', encoding='utf-8-sig', newline='') as f:
        w = csv.writer(f, lineterminator='\n')
        w.writerow(header)
        w.writerows(rows)


def main():
    OUT.mkdir(exist_ok=True)
    dictionary = []
    for name, (build, key, columns) in FILES.items():
        rows = list(build())
        assert rows and all(r.keys() == columns.keys() for r in rows), f'{name}: every column must be in the dictionary'
        assert len({tuple(r[k] for k in key) for r in rows}) == len(rows), f'{name}: repeated {key}'
        for c, (kind, unit, limits, explanation, empty, source, field) in columns.items():
            values = [r[c] for r in rows if r[c] is not None]
            assert all(type(v) is TYPES[kind] for v in values), f'{name} {c}: not all {kind}'
            assert empty or len(values) == len(rows), f'{name} {c}: empty cells without an explanation'
            assert kind != 'text' or all(v and v == v.strip() for v in values), f'{name} {c}: blank or untrimmed text'
            assert not limits or all(limits[0] <= v <= limits[1] for v in values), f'{name} {c}: outside {limits}'
            in_order = kind != 'text' and kind != 'true/false'
            dictionary.append([name, c, kind, unit, explanation, 'yes' if c in key else 'no', len(rows) - len(values),
                               empty if len(values) < len(rows) else 'Never empty', text(min(values)) if in_order else '', text(max(values)) if in_order else '',
                               text(values[0]), source, field or 'Not in the raw data'])
        write(OUT / name, columns, ([text(v) for v in (r[c] for c in columns)] for r in rows))
        print(f'{name}: {len(rows):,} rows, {len(columns)} columns')
    write(OUT / 'data_dictionary.csv',
          ['file', 'column', 'type', 'unit', 'description', 'part_of_key', 'empty_cells', 'empty_means', 'lowest', 'highest', 'example',
           'source', 'raw_field'], dictionary)
    print(f'data_dictionary.csv: {len(dictionary)} columns explained')

    assert all(checksum(p) == before for p, before in used.items()), 'a raw file changed while this script ran'
    (OUT / 'raw_checksums.sha256').write_text(''.join(f'{v}  {p.relative_to(ROOT)}\n' for p, v in sorted(used.items())))
    print(f'raw files: {len(used)} read, none changed')


if __name__ == '__main__':
    main()
