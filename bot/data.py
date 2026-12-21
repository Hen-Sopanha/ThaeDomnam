"""Load districts, actions, drivers (shared with the website) and the forecast file."""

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
class DistrictRisk:
    district: District
    issued_on: date
    risk_level: str          # headline level on the issue date
    probability: float       # headline probability
    drivers: list[str]
    days: list[Day] = field(default_factory=list)  # next days after "today"

    @property
    def peak(self) -> Day | None:
        return max(self.days, key=lambda d: d.probability) if self.days else None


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
    """Forecast issues from bot/data/forecasts.json (format: bot/FORECAST_FORMAT.md)."""

    def __init__(self, path: Path, districts: dict[str, District]):
        raw = _read(path)
        self.source: str = raw.get("source", "unknown")
        self.is_mock: bool = self.source == "mock"
        self.districts = districts
        self._issues: list[tuple[date, dict[str, dict]]] = sorted(
            (date.fromisoformat(issue["issued_on"]), {d["district_id"]: d for d in issue["districts"]})
            for issue in raw["issues"]
        )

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
        return DistrictRisk(
            district=self.districts[district_id],
            issued_on=issued_on,
            risk_level=row["risk_level"],
            probability=float(row["probability"]),
            drivers=list(row.get("drivers", [])),
            days=days,
        )
