"""Shared paths and helpers for the real-data scripts."""
import json
import time
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
RAW = ROOT / 'raw' / 'real'  # downloads, not committed
DATA = ROOT / 'src' / 'data'
RAW.mkdir(parents=True, exist_ok=True)

DISTRICTS = json.loads((DATA / 'districts.geojson').read_text())['features']
IDS = [f['properties']['district_id'] for f in DISTRICTS]


def request(url, body=None, tries=6):
    """GET (or POST json) with retries; returns bytes."""
    data = json.dumps(body).encode() if body is not None else None
    headers = {'User-Agent': 'data-client', 'Content-Type': 'application/json'}
    for k in range(tries):
        try:
            return urllib.request.urlopen(urllib.request.Request(url, data, headers), timeout=120).read()
        except Exception as e:
            err = e
            time.sleep(65 if '429' in str(e) else 1 + 2 * k)  # 429 = per-minute limit
    raise err


def get_json(url, body=None):
    return json.loads(request(url, body))
