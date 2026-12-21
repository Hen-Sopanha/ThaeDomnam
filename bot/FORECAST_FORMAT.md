# Forecast file format (for the ML team)

The bot reads **one file**: `bot/data/forecasts.json`. Right now it holds mock data
built by `bot/scripts/build_mock_forecasts.py`. When the model is ready, write its output
to the same file in the same format and restart the bot. No bot code needs to change.

## Shape

```json
{
  "format_version": 1,
  "source": "mock",
  "note": "Free text, e.g. model name and training period",
  "thresholds": { "medium": 0.35, "high": 0.65 },
  "issues": [
    {
      "issued_on": "2025-09-15",
      "districts": [
        {
          "district_id": "KH1407",
          "risk_level": "high",
          "probability": 0.66,
          "drivers": ["upstream_discharge_rising", "rain_3day_high", "low_lying_floodplain"],
          "forecast": [
            { "date": "2025-09-16", "risk_level": "high", "probability": 0.71 },
            { "date": "2025-09-17", "risk_level": "high", "probability": 0.80 }
          ]
        }
      ]
    }
  ]
}
```

## Fields

| Field | Meaning |
| --- | --- |
| `source` | `"mock"` for fake data. Any other value (e.g. `"lightgbm-v1"`) is treated as real model output, and the bot stops adding the "demo data" label. |
| `thresholds` | Probability cut-offs for Medium and High. Must match the website legend (0.35 / 0.65). |
| `issues` | One entry per day the model was run. Daily runs are best; weekly is fine in the dry season. |
| `issued_on` | Date of the run (`YYYY-MM-DD`). |
| `district_id` | Official code used by the website, e.g. `KH1407` (Peam Ro). Must exist in `src/data/districts.geojson`. |
| `probability` / `risk_level` | **Headline** flood risk for the district on the issue date: the probability of flooding in the next 3–10 days. The bot alerts farmers when this is `high`. |
| `drivers` | 1–3 reasons, using ids from `src/data/drivers.json` (e.g. from SHAP). Unknown ids are skipped. |
| `forecast` | Daily risk for the next 10 days after `issued_on`. Used for the "peak day" and the 10-day outlook. |

## How the bot picks a forecast

For the current date (real date, or the date set by an admin with `/setdate`), the bot uses the
**latest issue on or before that date**, as long as it is at most 7 days old. If no issue is that recent,
it tells the farmer that no forecast is available for that date.

Mock data currently covers:

| Period | Issues | Story |
| --- | --- | --- |
| 1 Sep – 15 Oct 2025 | daily | Flood season, same as the website's 2025 Replay (e.g. Peam Ro turns High on 15 Sep, flooding from 20 Sep) |
| 5 Jan – 27 Apr 2026 | weekly | Dry season, all districts Low |
| 23 Nov 2026 | one | Same as the website dashboard |
