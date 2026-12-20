# ThaeDomnam: Flood Early Warning (demo website)

Hackathon prototype for **Open Data X AI Venture Hackathon 1.0**. ThaeDomnam forecasts flood risk per
district and turns it into free Khmer alerts for rice farmers and risk data for lenders and insurers.

> The app shows **real open data** and a small model trained on it. It is still a prototype: the forecast is a saved
> file, not a live feed, and must not be used for real warnings. See [Limits](#limits).

## Run it

Requires Node.js 18+ (tested with Node 24).

```bash
npm install
npm run dev
```

Open http://localhost:5173/open-data-hackathon/ (the app uses hash routing and the
`/open-data-hackathon/` base path for GitHub Pages, so pages look like `…/#/replay`).
Add `?lang=km` **before the `#`** to open the app in Khmer, e.g.
http://localhost:5173/open-data-hackathon/?lang=km#/replay. The **EN | ខ្មែរ** toggle in the navbar also switches language.

The layout works on desktop (designed for 1440×900 recording), tablet (≤ 1024px: lists stack under the map)
and phone (≤ 640px: menu button, sideways-scrolling table).

Internet is needed while running: fonts come from Google Fonts and the map background from Esri.

## Pages

| Route | Page | What it shows |
| --- | --- | --- |
| `#/` | Dashboard | District risk map (Prey Veng, Kandal, Kampong Cham) beside every district ranked by risk, with its 10-day forecast, reasons and farmer action |
| `#/replay` | Flood Replay | 1 Aug – 31 Oct of 2026 and 2025: predicted risk vs. satellite-observed flooding, with play button and a district-by-day timeline |
| `#/alert` | Farmer Alert | Phone mock-up with the Khmer chat alert for the selected district |
| `#/partners` | Partners | **Portfolio check**: a lender or insurer loads its client list and gets the amount in districts at risk plus a list of steps to export. **Flood history**: how often each district flooded in 2016–2026, for insurers. Below them: people and cropland in districts at risk, people in unusual flooding now, past flood impact, CSV export |

## Data

All components read data only through [`src/data/api.js`](src/data/api.js):
`getDistricts()`, `getForecasts()`, `getReplay()`, `getActions()`, `getDrivers()`, `getExposure()`, `getFloodHistory()`, `getSamplePortfolio()`.
To use a live API, replace the bodies of those functions and keep the same return shapes
(documented in the file).

| File | Content |
| --- | --- |
| `src/data/districts.geojson` | 34 district boundaries, ids are official codes (e.g. `KH1407`) |
| `src/data/risk_forecast.json` | Two forecasts: the latest date with data, and the day of the 2026 season with most districts at High |
| `src/data/replay.json` | Daily predicted risk + observed flooding, 1 Aug – 31 Oct, 2026 and 2025 |
| `src/data/exposure.json` | People, cropland, people in unusual flooding and past flood impact per district |
| `src/data/flood_history.json` | Largest flood seen in each district each season, 2016–2026, with its date and number of satellite passes |
| `src/data/model_test.json` | Full test results of the model (not shown in the app) |
| `src/data/drivers.json` | Explanation of each risk driver (EN + KM) with its data source |
| `src/data/actions.json` | Fixed list of farmer actions (EN + KM), written by us |
| `src/data/sample_portfolio.csv` | **Invented** client list for the portfolio check, labelled as such in the app and its export |

### Where the data comes from

| Data | Source | Licence (check before wider use) |
| --- | --- | --- |
| Observed flooding, 2015–2026 | Copernicus Global Flood Monitoring (Sentinel-1 radar, 7,515 scenes) | Copernicus, free with attribution |
| Mekong flow at Kratie | GloFAS (Copernicus) through Open-Meteo | CC BY 4.0 |
| Daily rainfall per district | Open-Meteo weather reanalysis | CC BY 4.0 |
| People and cropland exposed | FAO EVE flood exposure, on HDX | CC BY |
| Families affected by floods, 2014–2019 | Open Development Cambodia | CC BY-SA |
| District boundaries | HDX COD-AB (2018) | see HDX |

There is no open data on loans or insurance per district, so money only appears when a partner loads its own list.

### Portfolio check

The CSV needs the columns `district` and `amount_usd`; `clients` and `province` are optional (without `clients`, each row is one
client). Districts match by code, English name or Khmer name. Other columns, such as client names, are ignored.
The file is read in the browser, never uploaded, and gone after a refresh. Rows that cannot be used are listed, not dropped silently.

Districts are ordered by: floodwater already on 10% or more of the district, then risk level, then amount. The suggested step comes
from a fixed list per situation, for lenders and for insurers (`partners.portfolio.steps` in `src/i18n/`). We wrote these steps;
no lender or insurer has reviewed them yet. The logic is in `src/components/portfolio.js`.

### Flood history

For each district and year: the largest share of the district that Sentinel-1 saw under unusual floodwater between 1 July and
31 October. The reader picks a level (10, 20 or 30% of the district) and sees in how many of the 11 years it was reached. That is the
raw frequency an insurer starts from when pricing a cover that pays at that level; the page does not calculate a premium.

- **2015 is left out.** Some districts had only 5 usable passes, so floods would look rarer than they were.
- **Coverage is uneven.** 2017–2021 and 2026 have a pass about every 6 days, the other years about every 12. Thinning the well-covered
  years to 12 days loses 8% of the floods at the 10% level and 17% at the 30% level.
- **Flooded area is a weak guide to losses.** Over 136 district-years (2016–2019) its rank correlation with families affected per 1,000
  (Open Development Cambodia) is only 0.21. Real pricing needs claims or crop-loss data as well.
- Eleven years is short: a flood that comes once in 20 years may not be in it.

### The model

Logistic regression, trained on July–December 2015–2024. It estimates the chance that floodwater covers at least 10% of a
district within 7 days. Inputs: the latest satellite flood share, Mekong flow and its change, recent rain, how often the
district floods at that time of year, and the season. A forecast only uses data from that day or earlier.

Risk levels: Low < 35% ≤ Medium < 65% ≤ High.

Results on seasons it was never trained on (full list in `model_test.json`):

| | 2025 (Jul–Dec) | 2026 (Jul–Dec) |
| --- | --- | --- |
| When it says High, flooding is seen within 7 days | 87% | 85% |
| New floods with a High warning beforehand | 5 of 35 | 13 of 21 |
| New floods with a Medium or High warning beforehand | 19 of 35 | 18 of 21 |
| Typical lead time when High came first | 7 days | 6 days |
| Brier score (lower is better; "nothing changes" baseline) | 0.081 (0.112) | 0.032 (0.052) |

"New flood" = a district that had not been flooded for 7 days.

### Limits

- The model is good at saying that flooding will continue and weaker at catching the start of it. In early October 2025
  about a dozen districts flooded together with no High warning.
- The satellite passes every 6–12 days, so a flood may begin before it is first seen. A pass counts for up to 12 days.
- Radar cannot tell harmful flooding from water let into rice fields, so some November–December "floods" may be farming.
- No weather forecast is used yet.

### Rebuilding the data

```bash
# District boundaries from the HDX COD-AB file (Cambodia ADM2, 2018)
node scripts/build-districts.mjs raw/khm_admin_boundaries.geojson/khm_admin2.geojson src/data/districts.geojson
```

The rest needs Python 3.11+. Downloads go to `raw/real/` (not committed). The satellite step takes about 20 minutes the first
time and only fetches new scenes after that.

```bash
python3 -m venv .venv && .venv/bin/pip install -r scripts/real-data/requirements.txt
.venv/bin/python scripts/real-data/fetch_satellite.py
.venv/bin/python scripts/real-data/fetch_weather.py
.venv/bin/python scripts/real-data/fetch_exposure.py
.venv/bin/python scripts/real-data/build.py
.venv/bin/python scripts/real-data/flood_history.py
```

Boundary source: HDX "Cambodia – Subnational Administrative Boundaries" (COD-AB).

## Khmer text

All Khmer strings are drafts and listed in [`KHMER_TO_REVIEW.md`](KHMER_TO_REVIEW.md) for a native speaker.
UI text lives in [`src/i18n/km.json`](src/i18n/km.json); district names in `scripts/build-districts.mjs`;
month and weekday names in `src/components/risk.js`.

After editing the review list, check what still differs from the app:

```bash
node scripts/check-khmer.mjs
```

## Project structure

```
src/
  routes/      Dashboard, Replay, AlertPreview, Partners
  components/  Navbar, LanguageToggle, RiskMap, RiskScale, DistrictLedger, ReplayTimeline, ReplayChart,
               PhoneMock, ChatBubble, PortfolioCheck, FloodHistory, ExposureShare, ExposureTable, IssueSelect, ...
  data/        JSON / GeoJSON built by scripts/real-data, api.js, useData.js
  i18n/        en.json, km.json, I18nContext.jsx
  state/       SelectionContext.jsx (district, forecast date and loaded portfolio shared between pages)
  styles/      global.css (colour tokens incl. risk colours)
scripts/       boundaries, Khmer check, real-data/ (Python: download, train, test, write JSON)
```

Stack: Vite, React, react-router-dom, Leaflet + react-leaflet, Recharts. Plain CSS / CSS modules.
