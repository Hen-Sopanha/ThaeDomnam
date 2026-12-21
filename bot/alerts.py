"""Decide who gets an automatic alert. Alerts go out only when a district's risk is High."""

from __future__ import annotations

from dataclasses import dataclass
from datetime import date

from advice import choose_actions, growth_stage
from data import Forecasts
from messages import alert_message
from storage import Storage, Subscriber


@dataclass
class PlannedAlert:
    subscriber: Subscriber
    text: str


def plan_alerts(storage: Storage, forecasts: Forecasts, today: date, actions: dict, drivers: dict,
                show_demo: bool, force: bool = False, only: list[Subscriber] | None = None) -> list[PlannedAlert]:
    """Alerts to send for `today`.

    A subscriber is alerted when their district turns High. They are not alerted again while it stays
    High (unless force=True, used by the admin /sendalerts command), and are alerted again the next time
    it turns High after dropping. Subscriber states are updated here.
    """
    planned = []
    for sub in only if only is not None else storage.subscribers():
        risk = forecasts.risk(sub.district_id, today)
        is_high = risk is not None and risk.risk_level == "high"
        if is_high and (force or sub.last_alert_level != "high"):
            stage, _ = growth_stage(sub.crop, sub.planting_date, today)
            action_ids = choose_actions("high", sub.crop, stage)
            planned.append(PlannedAlert(sub, alert_message(risk, today, action_ids, actions, drivers, show_demo)))
        new_state = "high" if is_high else None
        if sub.last_alert_level != new_state:
            sub.last_alert_level = new_state
            storage.save(sub)
    return planned
