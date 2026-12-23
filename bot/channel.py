"""Posts for the public Telegram channel: a flood alert on days when a district's risk rises, and a Monday summary.

Everything is worked out from the forecast files, not from what was posted before, so jumping between dates
with /setdate always gives the posts the channel would have had on that day.
"""

from __future__ import annotations

from dataclasses import dataclass
from datetime import date, timedelta

from data import DistrictRisk, Forecasts
from messages import channel_alert, channel_season_end, channel_summary

RANK = {None: 0, "watch": 1, "high": 2}
QUIET_DAYS = 7  # a district back at a level it had within this many days waits for the Monday summary
MONDAY = 0


@dataclass
class ChannelPost:
    kind: str  # "alert", "summary" or "season_end"
    text: str


def risks_on(forecasts: Forecasts, day: date) -> dict[str, DistrictRisk]:
    """Every district's risk from the forecast issued on exactly this day (empty if none was issued)."""
    issue = forecasts.issue_for(day)
    if not issue or issue[0] != day:
        return {}
    return {i: risk for i in forecasts.districts if (risk := forecasts.risk(i, day))}


def new_rises(forecasts: Forecasts, today: date) -> list[DistrictRisk]:
    """Districts now at Watch or High that were below that level on each of the last QUIET_DAYS days."""
    recent: dict[str, int] = {}
    for back in range(1, QUIET_DAYS + 1):
        for district_id, risk in risks_on(forecasts, today - timedelta(days=back)).items():
            recent[district_id] = max(recent.get(district_id, 0), RANK[risk.alert_state])
    return [risk for district_id, risk in risks_on(forecasts, today).items()
            if RANK[risk.alert_state] > recent.get(district_id, 0)]


def summary_post(forecasts: Forecasts, today: date, actions: dict, bot_username: str, demo: bool = False) -> ChannelPost | None:
    now = risks_on(forecasts, today)
    if not now:
        return None
    before = risks_on(forecasts, today - timedelta(days=7))
    improved = [risk for i, risk in now.items()
                if i in before and RANK[risk.alert_state] < RANK[before[i].alert_state]]
    return ChannelPost("summary", channel_summary(list(now.values()), improved, today, actions, bot_username, demo))


def plan_posts(forecasts: Forecasts, today: date, actions: dict, bot_username: str, demo: bool = False) -> list[ChannelPost]:
    """The channel's posts for `today`: often none, at most one alert plus (on Mondays) the summary."""
    if (today.month, today.day) == (1, 1):
        return [ChannelPost("season_end", channel_season_end(demo))]
    posts = []
    if rises := new_rises(forecasts, today):
        posts.append(ChannelPost("alert", channel_alert(rises, today, actions, bot_username, demo)))
    if today.weekday() == MONDAY and (summary := summary_post(forecasts, today, actions, bot_username, demo)):
        posts.append(summary)
    return posts
