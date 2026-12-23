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

Open http://localhost:5173/ (the app uses hash routing, so pages look like `…/#/replay`). Live site:
https://hen-sopanha.github.io/ThaeDomnam/ (file links in the build are relative, so it works under any repository name).
Add `?lang=km` **before the `#`** to open the app in Khmer, e.g.
http://localhost:5173/?lang=km#/replay. The **EN | ខ្មែរ** toggle in the navbar also switches language.

The layout works on desktop (designed for 1440×900 recording), tablet (panels stack under each other)
and phone (≤ 760px: sideways-scrolling tables).

Internet is needed while running: the font (Kantumruy Pro, Khmer and Latin) comes from Google Fonts.

## Pages

| Route | Page | What it shows |
| --- | --- | --- |
| `#/` | Dashboard | District risk map (Prey Veng, Kandal, Kampong Cham) beside every district ranked by risk, with its 10-day forecast, reasons and farmer action |
| `#/replay` | Flood Replay | 1 Aug – 31 Oct of 2026 and 2025: predicted risk vs. satellite-observed flooding, with play button and a district-by-day timeline |
| `#/partners` | Partners | **Portfolio check**: a lender or insurer loads its client list and gets the amount in districts at risk plus a list of steps to export. **Flood history**: how often each district flooded in 2016–2026, for insurers. Below them: people and cropland in districts at risk, people in unusual flooding now, past flood impact, CSV export |

**Ask ThaeDomnam** (every page): a chat bubble in the corner, for lenders and insurers. It answers from what is on
screen: the forecast for the selected day, the page (e.g. the day the Replay is on) and, if a client list is loaded,
totals per district (never client rows). It answers in the language the visitor types, not the EN/KM toggle. Answers come from Gemini through a small
Cloudflare Worker in `worker/` that holds the key; set up with `worker/README.md`. Without `VITE_CHAT_URL` the site
works and the chat says it isn't set up.

## Data

All components read data only through [`src/data/api.js`](src/data/api.js):
`getDistricts()`, `getForecasts()`, `getReplay()`, `getActions()`, `getDrivers()`, `getExposure()`, `getFloodHistory()`, `getFloodMonths()`, `getSamplePortfolio()`.
To use a live API, replace the bodies of those functions and keep the same return shapes
(documented in the file).

| File | Content |
| --- | --- |
| `src/data/districts.geojson` | 34 district boundaries, ids are official codes (e.g. `KH1407`) |
| `src/data/forecasts/` | One forecast per day of the 2025 and 2026 seasons (1 July to the latest date with data), loaded only when picked; `index.json` lists the days, each season's peak and how many districts were at High each day |
| `src/data/replay.json` | Daily predicted risk + observed flooding, 1 Aug – 31 Oct, 2026 and 2025 |
| `src/data/exposure.json` | People, cropland, people in unusual flooding and past flood impact per district |
| `src/data/flood_history.json` | Largest flood seen in each district each season, 2016–2026, with its date and number of satellite passes |
| `src/data/flood_months.json` | Average flooded share of a district in each month, July–December 2016–2025, for the month chart on Flood Replay |
| `src/data/rivers.json` | The Mekong, Bassac and Tonle Sap around the 34 districts, for the maps on the Dashboard and Flood Replay |
| `src/data/model_test.json` | Full test results of the model (not shown in the app) |
| `src/data/drivers.json` | Explanation of each risk driver (EN + KM) with its data source |
| `src/data/actions.json` | Fixed list of farmer actions (EN + KM), written by us |
| `src/data/sample_portfolio.csv` | **Invented** client list for the portfolio check, labelled as such in the app and its export |

### Where the data comes from

All of it is public data. We did not measure anything ourselves. Check each licence before wider use.

#### Observed flooding, 2015–2026

- **Source:** Copernicus Global Flood Monitoring (Sentinel-1 radar), stored by EODC. Free with attribution.
- **How we got it:** `fetch_satellite.py` lists every flood map over our provinces for July–December of each year in EODC's public
  catalogue. It reads each map online, counts the readable and the flooded pixels in each district, and saves only those counts, the
  image ID and the time. It reads every 4th pixel in each direction (one per 80 m) to save time.
- **Amount:** 7,515 maps checked, of which 2,686 had readable data over our districts.
- **Good to know:** Copernicus marks the floodwater, not us. Water that is normal for the season is not counted.

#### Mekong flow at Kratie

- **Source:** GloFAS (Copernicus) through the Open-Meteo Flood API. CC BY 4.0.
- **How we got it:** `fetch_weather.py` sends one point on the river (12.525, 105.925) and the dates to the API, and gets back the flow for
  each day since 1 June 2015, in m³/s. Kratie is upstream of all our districts, so they all use the same value.
- **Good to know:** this is a river model estimate, not a station reading.

#### Rivers on the maps

- **Source:** Natural Earth 1:10m rivers and lake centrelines. Public domain.
- **How we got it:** download https://naciscdn.org/naturalearth/10m/physical/ne_10m_rivers_lake_centerlines.zip, unzip it into
  `raw/real/natural_earth/`, then run `scripts/real-data/rivers.py`. It keeps the lines near our districts and writes `src/data/rivers.json`.
- **Good to know:** Natural Earth names the Bassac "Mekong"; the script renames it. The lines are drawn for orientation only and play no part in the forecast.

#### Daily rainfall per district

- **Source:** Open-Meteo Historical Weather API (weather reanalysis). CC BY 4.0.
- **How we got it:** `fetch_weather.py` picks one point inside each district, sends the coordinates to the API, and gets back the rain for each
  day in mm, June–December of each year since 2015, in Cambodian time.
- **Good to know:** this is a weather model estimate, not a rain gauge, and one point cannot show differences inside a district.

#### People and cropland exposed

- **Source:** FAO EVE flood exposure, on HDX. CC BY.
- **How we got it:** `fetch_exposure.py` asks HDX for the latest district file for Cambodia and downloads it (CSV). It has one row per district
  for about every 10 days since August 2025. We match it by official district code.
- **Good to know:** people in unusual flooding come straight from the file. The total people and cropland of a district are
  worked out by us from FAO's "number affected" and "% affected".

#### Families affected by floods, 2014–2019

- **Source:** Commune Database, on Open Development Cambodia. CC BY-SA.
- **How we got it:** `fetch_exposure.py` downloads six Excel files, one per year. They give the families affected per 1,000 families in each
  commune. The first four digits of the commune code are the district, so we take the average of the communes in each district.

#### District boundaries

- **Source:** HDX COD-AB, Cambodia ADM2 (2018). See HDX for the licence.
- **How we got it:** one map file downloaded from HDX. `build-districts.mjs` keeps our three provinces and simplifies the lines so the app's map
  loads fast. The flood counts use the original, full-detail lines.

There is no open data on loans or insurance per district, so money only appears when a partner loads its own list.

### Portfolio check

The CSV needs a place column and an amount column. Everything else is optional. Other columns, such as client names, are ignored.

| Column | Accepted titles (examples) | Notes |
| --- | --- | --- |
| Place | `district`, `commune` (`khum`, `sangkat`, ឃុំ) | District by code, English or Khmer name. Commune by code (KH030101) or name, from `src/data/communes.json`. A commune name used in more than one district needs a `province` column or the code, otherwise the row is listed, not guessed |
| Amount | `amount_usd`, `loan_balance`, `outstanding`, `amount_khr` | Currency from the cell (`$`, `៛`, `KHR`), then a `currency` column, then the title (`_khr` means riel); dollars otherwise |
| `clients` | `borrowers`, `policies` | Without it each row is one client |
| `province` | | Tells apart places with the same name, and groups the rows we don't cover |
| `next_due_date` | `due_date`, `next_payment_date` | 2026-08-31 or 31/08/2026. For x/y/z dates the whole column decides the order: day first unless a second number above 12 says month first |
| `amount_due` | `installment`, `repayment_amount` | Without it, "due soon" counts clients only |

Riel only: results in riel. Dollars only: in dollars. Both: nothing is added up until the user types their own exchange rate;
the app has no built-in rate. "Due soon" is the forecast's issue date and the 7 days after it, the same days as the risk level.

The file is read in the browser, never uploaded, and gone after a refresh. If the visitor uses the chat, totals per district (clients, amounts, payments due) go to Gemini, never rows. Rows that cannot be used are listed, not dropped silently.
Rows in places we don't cover are counted and grouped by province.

Districts are ordered by: floodwater already on 10% or more of the district, then risk level, then amount; the page says so. The
suggested step comes from a fixed list per situation, for lenders and for insurers (`partners.portfolio.steps` in `src/i18n/`). We wrote
these steps; no lender or insurer has reviewed them yet. The logic is in `src/components/portfolio.js`.
`src/data/communes.json` is made by `python3 scripts/real-data/communes.py` from `data/clean_families_affected.csv`
(Open Development Cambodia commune codes and names; there is no open village list, so villages are not matched).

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

### Watch: an earlier, less certain alert

The main model mostly learns that floods continue, so it is late for new ones. A second model with the same inputs is trained only on
districts that are not flooded. A district is **on watch** when it is not flooded, not already High, and this model gives at least a 22%
chance that a flood starts within 7 days. Watch means "get ready"; High means "act now".

In the app, Watch is a dashed outline on the map, a tag in the district list, a dashed line under the replay timeline and its own farmer
message. It does not change the risk level or colour, so a district can be Low and on watch. Its advice is always to move seed and
fertiliser: cheap and safe if the alert turns out false. The Partners page does not use Watch yet.

| | 2015–2024 | 2025 | 2026 |
| --- | --- | --- | --- |
| New floods with High in the 10 days before | 24 of 150 | 5 of 35 | 13 of 21 |
| New floods with Watch or High in the 10 days before | 89 of 150 | 25 of 35 | 20 of 21 |
| False alerts, High only | 8 of 35 | 0 of 7 | 4 of 21 |
| False alerts, Watch or High | 105 of 210 | 11 of 47 | 18 of 44 |

An alert is false if no flood is seen during it or in the 10 days after. For 2015–2024 each season was predicted by models trained on the
other nine. The 22% level was chosen on those years, so 2025 and 2026 are the fairer test. Full numbers: `watch` in `model_test.json`.

### Limits

- The model is good at saying that flooding will continue and weaker at catching the start of it. In early October 2025
  about a dozen districts flooded together with no High warning. Watch catches more, but about half of its alerts were false in 2015–2024.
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
.venv/bin/python scripts/real-data/flood_months.py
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
  routes/      Dashboard, Replay, Partners
  assets/      logo and favicon
  components/  Navbar, LanguageToggle, IssueSelect (forecast date), DistrictMap (SVG map, geo.js), ui.jsx (small shared pieces),
               DistrictPanel, DistrictTable, OutlookChart, SeasonChart (Dashboard), ReplayPanel, ReplayTimeline, MonthStats (Replay),
               PortfolioCheck, ClientPanel, FloodHistory, ExposureTable (Partners), ChatWidget, ...
  data/        JSON / GeoJSON built by scripts/real-data, api.js, useData.js
  i18n/        en.json, km.json, I18nContext.jsx
  state/       SelectionContext.jsx (district, forecast date and loaded portfolio shared between pages),
               ChatContext.jsx (what a page tells the chat)
  styles/      global.css (colour tokens incl. risk colours)
scripts/       boundaries, Khmer check, real-data/ (Python: download, train, test, write JSON)
worker/        Cloudflare Worker between the website chat and Gemini (holds the key)
bot/           Telegram bot for farmers (bot/README.md)
```

Stack: Vite, React, react-router-dom. Plain CSS / CSS modules. The map and charts are drawn as SVG by the components themselves.
