"""Settings, read from bot/.env (copy .env.example to .env and fill it in)."""

from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path

from dotenv import load_dotenv

BOT_DIR = Path(__file__).resolve().parent
REPO_DIR = BOT_DIR.parent
WEB_DATA_DIR = REPO_DIR / "src" / "data"  # shared with the website: districts, actions, drivers

load_dotenv(BOT_DIR / ".env")


def _bool(value: str | None, default: bool) -> bool:
    if value is None or value.strip() == "":
        return default
    return value.strip().lower() in {"1", "true", "yes", "on"}


def _ids(value: str | None) -> set[int]:
    ids = set()
    for part in (value or "").replace(";", ",").split(","):
        part = part.strip()
        if part.lstrip("-").isdigit():
            ids.add(int(part))
    return ids


@dataclass(frozen=True)
class Config:
    telegram_token: str
    gemini_api_key: str
    gemini_model: str
    admin_ids: set[int]
    forecast_file: Path
    db_path: Path
    demo_label: bool | None  # None = automatic (shown when forecasts.json says source "mock")


def load_config() -> Config:
    demo_label_raw = os.getenv("SHOW_DEMO_LABEL", "auto").strip().lower()
    return Config(
        telegram_token=os.getenv("TELEGRAM_BOT_TOKEN", "").strip(),
        gemini_api_key=os.getenv("GEMINI_API_KEY", "").strip(),
        gemini_model=os.getenv("GEMINI_MODEL", "gemini-3.5-flash").strip(),
        admin_ids=_ids(os.getenv("ADMIN_IDS")),
        forecast_file=BOT_DIR / os.getenv("FORECAST_FILE", "data/forecasts.json"),
        db_path=BOT_DIR / os.getenv("DB_PATH", "thaedomnam_bot.db"),
        demo_label=None if demo_label_raw == "auto" else _bool(demo_label_raw, True),
    )
