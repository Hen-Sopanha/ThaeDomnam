# Data pipeline: from raw data to the numbers in the app

```
1 COLLECT        2 CLEAN & MATCH       3 LABEL            4 INPUTS           5 MODEL            6 TEST             7 APP
satellite   ─┐
rain        ─┼─► one value per    ─►  flooded or    ─►   12 inputs     ─►  chance of     ─►  2025 and      ─►  Low / Medium /
river flow  ─┘   district and day     not flooded        per district      a flood in        2026 only          High + reasons
                                      (10% rule)         and day           7 days
```

The forecast covers 34 districts in Prey Veng, Kandal and Kampong Cham.

## The steps

### 1. Collect the raw data
| Data | Source | Script |
| --- | --- | --- |
| Flood maps, July–December 2015–2026 | Copernicus Global Flood Monitoring (Sentinel-1 radar) | `fetch_satellite.py` |
| Daily rain at one point in each district | Open-Meteo (weather model estimate) | `fetch_weather.py` |
| Daily Mekong flow at Kratie | GloFAS, through Open-Meteo (river model estimate) | `fetch_weather.py` |
| People and cropland under water; families affected 2014–2019 | FAO on HDX; Open Development Cambodia | `fetch_exposure.py` |

The satellite script reads each map online and saves only the pixel counts per district. Raw files are never edited.

### 2. Clean and match
- Change satellite times from UTC to Cambodian time (+7 hours).
- Remove repeated images, and add together images of the same district on the same day.
- Skip a day if the satellite saw less than half of the district. A skipped day means "unknown", not "no flood".
- Join everything by official district code and date.

### 3. Decide what counts as a flood
**Flooded share = flooded pixels ÷ pixels the satellite could read.**
A district is "flooded" when this is **10% or more**. Water that is normal for the season is not counted.

### 4. Prepare the model inputs
For each district and day, using only data from that day or earlier:
- **Satellite (3 inputs):** latest flooded share, its change since the pass before, and how many days old it is (valid for up to 12 days)
- **River (3):** Mekong flow, and its change over 3 and 7 days
- **Rain (3):** total of the last 3, 7 and 30 days
- **History (1):** how often the district floods at this time of year
- **Season (2):** the position of the day in the year

### 5. Train the model
A logistic regression learns from **50,439 district-days in 2015–2024**. It gives the chance that the district is flooded
within the next 7 days.

| Chance | Level |
| --- | --- |
| Below 35% | Low |
| 35% to 64% | Medium |
| 65% or more | High |

A second model, trained only on districts that are not flooded, gives the early **Watch** alert (22% or more).
Ten more models give the chance for each of the next 10 days.

### 6. Test on years the model never saw
| | 2025 | 2026 |
| --- | --- | --- |
| When it said High, flooding was seen within 7 days | 87% | 85% |
| New floods with a High warning before | 5 of 35 | 13 of 21 |
| New floods with a Watch or High warning before | 25 of 35 | 20 of 21 |
| Watch or High alerts that were false | 11 of 47 | 18 of 44 |

### 7. Write the files the app shows
`build.py` writes the forecast, the replay, the people and cropland numbers, and the test results into `src/data/`.
`flood_history.py` writes the largest flood of each season (1 July – 31 October, from 2016) for all 34 districts.
`flood_months.py` writes the average flooded share in each month (July–December, finished years from 2016).

## One real number, from start to end

**Lvea Aem district, Kandal, 4 September 2026**

| Step | Value |
| --- | --- |
| Pixels the satellite could read | 22,148 of 43,230 (51%, so the day counts) |
| Flooded pixels | 3,536 |
| Flooded share | 3,536 ÷ 22,148 = **16%**, above 10%, so flooded |
| Mekong flow at Kratie | 48,416 m³/s, up 34% in 7 days |
| Rain | 6 mm in 3 days, 23 mm in 7 days, 133 mm in 30 days |
| Model result | **97% chance, High** |
| What happened | The satellite saw up to 20% of the district flooded in the next 7 days |

This district was already flooded, so it was an easier case. The model is weaker at warning before a new flood starts (step 6).

## Run it again

From the project folder. This downloads newer data and replaces the files in `src/data/`, so the app's numbers can change:

```bash
python3 -m venv .venv
.venv/bin/pip install -r scripts/real-data/requirements.txt
.venv/bin/python scripts/real-data/fetch_satellite.py
.venv/bin/python scripts/real-data/fetch_weather.py
.venv/bin/python scripts/real-data/fetch_exposure.py
.venv/bin/python scripts/real-data/build.py
.venv/bin/python scripts/real-data/flood_history.py
.venv/bin/python scripts/real-data/flood_months.py
```

`clean.py` is a separate step. It makes `data/clean.csv` and the data dictionary for people to read and share.
The model reads the raw files directly and applies the rules in step 2 itself.

## Limits
- Rain and river flow are model estimates, not station readings.
- The satellite passes about every 6–12 days, so a flood can start before it is seen.
- Radar cannot tell harmful flooding from water let into rice fields on purpose.
- No weather forecast is used.
