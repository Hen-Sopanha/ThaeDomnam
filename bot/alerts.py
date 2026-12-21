"""Decide who gets an automatic alert: Watch (a flood may start, get ready) or High (act now)."""

from __future__ import annotations

from dataclasses import dataclass
from datetime import date

from advice import choose_actions, growth_stage
from data import Forecasts
from messages import alert_message
from storage import Storage, Subscriber

RANK = {None: 0, "watch": 1, "high": 2}


@dataclass
class PlannedAlert:
    subscriber: Subscriber
    kind: str  # "watch" or "high"
    text: str


def plan_alerts(storage: Storage, forecasts: Forecasts, today: date, actions: dict, drivers: dict,
                force: bool = False, only: list[Subscriber] | None = None) -> list[PlannedAlert]:
    """Alerts to send for `today`.

    A subscriber is alerted when their district's state goes up: nothing -> Watch, nothing -> High,
    or Watch -> High. They are never alerted twice for the same change, and nothing is sent when the state
    goes down (the stored state just follows it, so a later rise alerts again). force=True (admin
    /sendalerts) re-sends the current Watch or High alert. Subscriber states are updated here.
    """
    planned = []
    for sub in only if only is not None else storage.subscribers():
        risk = forecasts.risk(sub.district_id, today)
        state = risk.alert_state if risk else None
        previous = sub.last_alert_level if sub.last_alert_level in RANK else None
        if state and (force or RANK[state] > RANK[previous]):
            stage, _ = growth_stage(sub.crop, sub.planting_date, today)
            action_ids = choose_actions(risk.risk_level, sub.crop, stage, watch=risk.watch)
            planned.append(PlannedAlert(sub, state, alert_message(risk, today, action_ids, actions, drivers)))
        if sub.last_alert_level != state:
            sub.last_alert_level = state
            storage.save(sub)
    return planned
