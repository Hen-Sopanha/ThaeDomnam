"""Subscribers and bot settings in a small SQLite file (bot/thaedomnam_bot.db)."""

from __future__ import annotations

import sqlite3
from dataclasses import dataclass
from datetime import date
from pathlib import Path


@dataclass
class Subscriber:
    chat_id: int
    district_id: str | None = None
    crop: str | None = None
    crop_other: str | None = None
    planting_date: date | None = None
    subscribed: bool = False
    last_alert_level: str | None = None  # "high" after an alert, reset when risk drops


class Storage:
    def __init__(self, path: Path):
        self.conn = sqlite3.connect(path, check_same_thread=False)
        self.conn.row_factory = sqlite3.Row
        self.conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS subscribers (
                chat_id INTEGER PRIMARY KEY,
                district_id TEXT,
                crop TEXT,
                crop_other TEXT,
                planting_date TEXT,
                subscribed INTEGER NOT NULL DEFAULT 0,
                last_alert_level TEXT,
                updated_at TEXT DEFAULT CURRENT_TIMESTAMP
            );
            CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT);
            """
        )
        self.conn.commit()

    # ---- subscribers ----
    def get(self, chat_id: int) -> Subscriber | None:
        row = self.conn.execute("SELECT * FROM subscribers WHERE chat_id = ?", (chat_id,)).fetchone()
        return self._from_row(row) if row else None

    def save(self, s: Subscriber) -> None:
        self.conn.execute(
            """
            INSERT INTO subscribers (chat_id, district_id, crop, crop_other, planting_date, subscribed, last_alert_level)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(chat_id) DO UPDATE SET
                district_id = excluded.district_id, crop = excluded.crop, crop_other = excluded.crop_other,
                planting_date = excluded.planting_date, subscribed = excluded.subscribed,
                last_alert_level = excluded.last_alert_level, updated_at = CURRENT_TIMESTAMP
            """,
            (s.chat_id, s.district_id, s.crop, s.crop_other,
             s.planting_date.isoformat() if s.planting_date else None, int(s.subscribed), s.last_alert_level),
        )
        self.conn.commit()

    def subscribers(self) -> list[Subscriber]:
        rows = self.conn.execute("SELECT * FROM subscribers WHERE subscribed = 1 AND district_id IS NOT NULL").fetchall()
        return [self._from_row(r) for r in rows]

    @staticmethod
    def _from_row(row: sqlite3.Row) -> Subscriber:
        return Subscriber(
            chat_id=row["chat_id"],
            district_id=row["district_id"],
            crop=row["crop"],
            crop_other=row["crop_other"],
            planting_date=date.fromisoformat(row["planting_date"]) if row["planting_date"] else None,
            subscribed=bool(row["subscribed"]),
            last_alert_level=row["last_alert_level"],
        )

    # ---- settings ----
    def get_setting(self, key: str) -> str | None:
        row = self.conn.execute("SELECT value FROM settings WHERE key = ?", (key,)).fetchone()
        return row["value"] if row else None

    def set_setting(self, key: str, value: str | None) -> None:
        if value is None:
            self.conn.execute("DELETE FROM settings WHERE key = ?", (key,))
        else:
            self.conn.execute(
                "INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
                (key, value),
            )
        self.conn.commit()

    def demo_date(self) -> date | None:
        value = self.get_setting("demo_date")
        return date.fromisoformat(value) if value else None
