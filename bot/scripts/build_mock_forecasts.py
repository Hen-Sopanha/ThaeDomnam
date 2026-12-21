"""Build MOCK forecasts for the bot in the agreed format (see bot/FORECAST_FORMAT.md).

All numbers are FAKE. They are derived from the website's mock data so the bot and the
website tell the same story:

  * Flood season: one forecast issued every day, 1 Sep - 15 Oct 2025, built from
    src/data/replay_2025.json (the website's "2025 Replay").
  * Dry season: one forecast issued every week, 5 Jan - 27 Apr 2026, all districts Low.
  * Current: the website's src/data/risk_forecast.json (issued 23 Nov 2026), copied as is.

Usage (from the repo root or the bot folder):
    python bot/scripts/build_mock_forecasts.py

Replace bot/data/forecasts.json with real model output in the same format when it exists.
"""

from __future__ import annotations

import json
import random
from collections import defaultdict
from datetime import date, timedelta
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]
SRC_DATA = REPO / "src" / "data"
OUT = REPO / "bot" / "data" / "forecasts.json"

MEDIUM, HIGH = 0.35, 0.65
DAYS_AHEAD = 10
rng = random.Random(20251215)  # deterministic: same output every run


def level_of(p: float) -> str:
    return "high" if p >= HIGH else "medium" if p >= MEDIUM else "low"


def clamp(p: float, lo: float = 0.02, hi: float = 0.97) -> float:
    return round(min(hi, max(lo, p)), 2)


def iso(d: date) -> str:
    return d.isoformat()


def drivers_for(level: str, rising: bool) -> list[str]:
    if level == "high":
        return ["upstream_discharge_rising" if rising else "mekong_level_high",
                rng.choice(["rain_3day_high", "satellite_water_expanding"]),
                "low_lying_floodplain"]
    if level == "medium":
        return [rng.choice(["upstream_discharge_rising", "soil_saturated"]), "rain_forecast_high"]
    return ["river_levels_falling", "little_rain"]


def flood_season_issues() -> list[dict]:
    replay = json.loads((SRC_DATA / "replay_2025.json").read_text(encoding="utf-8"))
    by_district: dict[str, dict[str, float]] = defaultdict(dict)
    for row in replay:
        by_district[row["district_id"]][row["date"]] = row["probability"]
    dates = sorted({row["date"] for row in replay})

    issues = []
    for day in dates:
        d0 = date.fromisoformat(day)
        districts = []
        for district_id, series in sorted(by_district.items()):
            p0 = series[day]
            forecast = []
            last = p0
            for k in range(1, DAYS_AHEAD + 1):
                target = iso(d0 + timedelta(days=k))
                # Past the end of the replay, let the risk recede slowly.
                base = series.get(target, last * 0.93)
                last = base
                # Further ahead, the forecast is less sure: it moves only part of the way
                # from today's risk towards what the replay shows for that day.
                p = clamp(p0 + (base - p0) * 0.85 ** k + rng.uniform(-0.03, 0.03))
                forecast.append({"date": target, "risk_level": level_of(p), "probability": p})
            yesterday = series.get(iso(d0 - timedelta(days=1)), p0)
            districts.append({
                "district_id": district_id,
                "risk_level": level_of(p0),
                "probability": round(p0, 2),
                "drivers": (["rain_forecast_high", "soil_saturated"]
                            if level_of(p0) == "low" and any(f["risk_level"] != "low" for f in forecast)
                            else drivers_for(level_of(p0), rising=p0 >= yesterday)),
                "forecast": forecast,
            })
        issues.append({"issued_on": day, "districts": districts})
    return issues


def dry_season_issues(district_ids: list[str]) -> list[dict]:
    issues = []
    d0 = date(2026, 1, 5)
    while d0 <= date(2026, 4, 27):
        districts = []
        for district_id in district_ids:
            p0 = clamp(rng.uniform(0.03, 0.14))
            forecast = []
            for k in range(1, DAYS_AHEAD + 1):
                p = clamp(p0 + rng.uniform(-0.02, 0.02), lo=0.02)
                forecast.append({"date": iso(d0 + timedelta(days=k)), "risk_level": level_of(p), "probability": p})
            districts.append({
                "district_id": district_id,
                "risk_level": "low",
                "probability": p0,
                "drivers": ["little_rain", "river_levels_falling"],
                "forecast": forecast,
            })
        issues.append({"issued_on": iso(d0), "districts": districts})
        d0 += timedelta(days=7)
    return issues


def current_issue() -> dict:
    web = json.loads((SRC_DATA / "risk_forecast.json").read_text(encoding="utf-8"))
    districts = [
        {k: d[k] for k in ("district_id", "risk_level", "probability", "drivers", "forecast")}
        for d in web["districts"]
    ]
    return {"issued_on": web["generated_at"], "districts": districts}


def main() -> None:
    geo = json.loads((SRC_DATA / "districts.geojson").read_text(encoding="utf-8"))
    district_ids = sorted(f["properties"]["district_id"] for f in geo["features"])

    issues = flood_season_issues() + dry_season_issues(district_ids) + [current_issue()]
    issues.sort(key=lambda i: i["issued_on"])
    out = {
        "format_version": 1,
        "source": "mock",
        "note": "MOCK DATA built by bot/scripts/build_mock_forecasts.py. Not real model output.",
        "thresholds": {"medium": MEDIUM, "high": HIGH},
        "issues": issues,
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    print(f"Wrote {OUT.relative_to(REPO)}: {len(issues)} issues "
          f"({issues[0]['issued_on']} .. {issues[-1]['issued_on']}), {len(district_ids)} districts")


if __name__ == "__main__":
    main()
