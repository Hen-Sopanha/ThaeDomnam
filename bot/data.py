"""Load districts, actions, drivers and the daily forecasts. All of it is shared with the website (src/data/)."""

from __future__ import annotations

import json
from dataclasses import dataclass, field
from datetime import date
from pathlib import Path

from config import WEB_DATA_DIR

MAX_ISSUE_AGE_DAYS = 7


@dataclass(frozen=True)
class District:
    id: str
    name_en: str
    name_km: str
    province_en: str
    province_km: str


@dataclass(frozen=True)
class Day:
    date: date
    risk_level: str
    probability: float


@dataclass(frozen=True)
class Driver:
    id: str
    value: str | None = None  # e.g. "+73%", "50,233 m³/s", "3% → 10%"


@dataclass(frozen=True)
class DistrictRisk:
    district: District
    issued_on: date
    risk_level: str          # low / medium / high on the issue date
    probability: float       # chance the district is flooded within the next 7 days
    watch: bool              # early alert: not flooded yet, but a new flood may start within 7 days
    flooded_share: float | None
    drivers: list[Driver]
    days: list[Day] = field(default_factory=list)  # daily outlook after "today"

    @property
    def peak(self) -> Day | None:
        return max(self.days, key=lambda d: d.probability) if self.days else None

    @property
    def alert_state(self) -> str | None:
        """What a farmer should be alerted about: 'high', 'watch' or nothing."""
        if self.risk_level == "high":
            return "high"
        return "watch" if self.watch else None


def _read(path: Path):
    return json.loads(path.read_text(encoding="utf-8"))


def load_districts(path: Path = WEB_DATA_DIR / "districts.geojson") -> dict[str, District]:
    out = {}
    for feature in _read(path)["features"]:
        p = feature["properties"]
        out[p["district_id"]] = District(p["district_id"], p["name_en"], p["name_km"], p["province_en"], p["province_km"])
    return out


def load_actions(path: Path = WEB_DATA_DIR / "actions.json") -> dict[str, dict]:
    return {a["id"]: a for a in _read(path)}


def load_drivers(path: Path = WEB_DATA_DIR / "drivers.json") -> dict[str, dict]:
    return {d["id"]: d for d in _read(path)}


class Forecasts:
    """The model's daily forecasts: one file per issue date in src/data/forecasts/ (YYYY-MM-DD.json).

    File shape (written by scripts/real-data/build.py, documented in src/data/api.js):
      { generated_at, districts: [{ district_id, risk_level, probability, watch, flooded_share,
                                    drivers: [{ id, value }], action_id, forecast: [{ date, risk_level, probability }] }] }
    """

    def __init__(self, folder: Path, districts: dict[str, District]):
        self.districts = districts
        self._issues: list[tuple[date, dict[str, dict]]] = []
        for path in sorted(folder.glob("????-??-??.json")):
            raw = _read(path)
            issued_on = date.fromisoformat(raw.get("generated_at", path.stem)[:10])
            self._issues.append((issued_on, {d["district_id"]: d for d in raw["districts"]}))
        self._issues.sort(key=lambda item: item[0])
        if not self._issues:
            raise FileNotFoundError(f"No forecast files found in {folder}")

    @property
    def first(self) -> date:
        return self._issues[0][0]

    @property
    def latest(self) -> date:
        return self._issues[-1][0]

    def issue_for(self, today: date) -> tuple[date, dict[str, dict]] | None:
        best = None
        for issued_on, rows in self._issues:
            if issued_on <= today:
                best = (issued_on, rows)
            else:
                break
        if best and (today - best[0]).days <= MAX_ISSUE_AGE_DAYS:
            return best
        return None

    def risk(self, district_id: str, today: date) -> DistrictRisk | None:
        issue = self.issue_for(today)
        if not issue or district_id not in issue[1] or district_id not in self.districts:
            return None
        issued_on, rows = issue
        row = rows[district_id]
        days = [
            Day(date.fromisoformat(d["date"]), d["risk_level"], float(d["probability"]))
            for d in row.get("forecast", [])
            if date.fromisoformat(d["date"]) > today
        ]
        drivers = [Driver(d["id"], d.get("value")) if isinstance(d, dict) else Driver(d) for d in row.get("drivers", [])]
        return DistrictRisk(
            district=self.districts[district_id],
            issued_on=issued_on,
            risk_level=row["risk_level"],
            probability=float(row["probability"]),
            watch=bool(row.get("watch", False)),
            flooded_share=row.get("flooded_share"),
            drivers=drivers,
            days=days,
        )
