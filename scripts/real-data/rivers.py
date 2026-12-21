"""River lines for the province map on the Dashboard: the Mekong, Bassac and Tonle Sap near the 34 districts.

Source: Natural Earth 1:10m rivers and lake centrelines (public domain), naturalearthdata.com.
Download https://naciscdn.org/naturalearth/10m/physical/ne_10m_rivers_lake_centerlines.zip and unzip it into
raw/real/natural_earth/. Writes src/data/rivers.json: [{ name, line: [[lon, lat], ...] }], cut to the districts' extent
plus a margin, so the lines run to the edge of the map.
"""
import json
import struct

from common import DATA, DISTRICTS, RAW

BASE = RAW / 'natural_earth' / 'ne_10m_rivers_lake_centerlines'
MARGIN = 0.25  # degrees beyond the districts


def dbf_names():
    b = (BASE.with_suffix('.dbf')).read_bytes()
    n, hlen, rlen = struct.unpack('<IHH', b[4:12])
    fields, pos = [], 32
    while b[pos] != 0x0D:
        fields.append((b[pos:pos + 11].split(b'\0')[0].decode(), b[pos + 16])); pos += 32
    names = []
    for i in range(n):
        rec, o, row = b[hlen + i * rlen + 1: hlen + (i + 1) * rlen], 0, {}
        for name, flen in fields:
            row[name] = rec[o:o + flen].decode('utf-8', 'replace').strip(' \0'); o += flen
        names.append(row.get('name', ''))
    return names


def polylines():
    b = (BASE.with_suffix('.shp')).read_bytes(); pos = 100
    while pos < len(b):
        clen = struct.unpack('>I', b[pos + 4:pos + 8])[0]; rec = b[pos + 8: pos + 8 + clen * 2]; pos += 8 + clen * 2
        if struct.unpack('<i', rec[:4])[0] == 0:
            yield []; continue
        nparts, npts = struct.unpack('<ii', rec[36:44])
        starts = list(struct.unpack(f'<{nparts}i', rec[44:44 + 4 * nparts])) + [npts]
        at = 44 + 4 * nparts
        pts = [struct.unpack('<2d', rec[at + 16 * k: at + 16 * k + 16]) for k in range(npts)]
        yield [pts[starts[j]:starts[j + 1]] for j in range(nparts)]


def coords(g):
    if isinstance(g[0], (int, float)): yield g
    else:
        for x in g: yield from coords(x)


pts = [c for f in DISTRICTS for c in coords(f['geometry']['coordinates'])]
x0, x1 = min(p[0] for p in pts) - MARGIN, max(p[0] for p in pts) + MARGIN
y0, y1 = min(p[1] for p in pts) - MARGIN, max(p[1] for p in pts) + MARGIN
inside = lambda p: x0 <= p[0] <= x1 and y0 <= p[1] <= y1

out = []
for name, parts in zip(dbf_names(), polylines()):
    for line in parts:
        run = []
        for i, p in enumerate(line):
            # keep points inside the box, plus the first point outside on each side so lines reach the edge
            near = inside(p) or (i > 0 and inside(line[i - 1])) or (i + 1 < len(line) and inside(line[i + 1]))
            if near: run.append([round(p[0], 4), round(p[1], 4)])
            elif run:
                out.append({'name': name, 'line': run}); run = []
        if len(run) > 1: out.append({'name': name, 'line': run})

# Natural Earth names the Bassac "Mekong" too: it is the branch that leaves Phnom Penh to the south, west of the Mekong
for r in out:
    if r['name'] == 'Mekong' and min(r['line'], key=lambda p: abs(p[1] - 11.2))[0] < 105.15 and min(p[1] for p in r['line']) < 11.2:
        r['name'] = 'Bassac'

(DATA / 'rivers.json').write_text(json.dumps(out, separators=(',', ':')))
print(len(out), 'lines:', sorted({r['name'] for r in out}), sum(len(r['line']) for r in out), 'points')
