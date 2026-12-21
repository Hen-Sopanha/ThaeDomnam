"""Commune names for the portfolio check, so a lender's file can name a commune instead of a district.

Reads data/clean_families_affected.csv (Open Development Cambodia commune codes and names, made by clean.py)
and writes src/data/communes.json: [{"id": "KH030101", "en": "Batheay", "km": "បាធាយ", "district_id": "KH0301"}].
Run: python3 scripts/real-data/communes.py
"""
import csv
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[2]
SRC = ROOT / 'data' / 'clean_families_affected.csv'
OUT = ROOT / 'src' / 'data' / 'communes.json'

communes = {}
for r in csv.DictReader(SRC.open(encoding='utf-8-sig')):
    c = communes.setdefault(r['commune_id'], {'id': r['commune_id'], 'en': '', 'km': '', 'district_id': r['district_id']})
    # one row per year: keep any name a year has (the Khmer name is missing in some years)
    c['en'] = c['en'] or r['commune_en']
    c['km'] = c['km'] or r['commune_km']

rows = sorted(communes.values(), key=lambda c: c['id'])
OUT.write_text(json.dumps(rows, ensure_ascii=False, separators=(',', ':')) + '\n')
print(f'{OUT.name}: {len(rows)} communes in {len({c["district_id"] for c in rows})} districts')
