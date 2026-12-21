"""People, farmland and past flood impact per district. Writes files to raw/real/.

- FAO EVE flood exposure (via HDX): people and cropland under water per district, every 10 days since August 2025
- Open Development Cambodia: families affected by floods per 1,000 families, by commune, 2014-2019
"""
from common import RAW, get_json, request

hdx = get_json('https://data.humdata.org/api/3/action/package_show?id=fao-eve-flood-exposure')['result']
url = next(r['url'] for r in hdx['resources'] if 'khm' in r['name'].lower() and 'adm2' in r['name'].lower())
(RAW / 'fao_eve_khm_adm2.csv').write_bytes(request(url))

odc = get_json('https://data.opendevelopmentcambodia.net/api/3/action/package_show'
               '?id=families-affected-by-climate-hazards-2014-2019')['result']
for r in odc['resources']:
    if (r.get('format') or '').upper() == 'XLSX':
        year = r['url'].rsplit('_', 1)[1][:4]
        (RAW / f'odc_families_{year}.xlsx').write_bytes(request(r['url']))
        print('ODC', year)
