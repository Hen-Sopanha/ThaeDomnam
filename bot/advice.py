"""Crop stage and the choice of farmer actions.

The bot only ever recommends actions from the vetted list in src/data/actions.json.
The crop cycle lengths below are rough planning assumptions for the prototype and
should be checked by an agronomist before a real pilot.
"""

from __future__ import annotations

from datetime import date

# crop id -> (days from planting/transplanting to harvest, days before harvest counted as "mature")
CROPS: dict[str, tuple[int, int] | None] = {
    "wet_rice": (120, 20),
    "dry_rice": (100, 20),
    "vegetables": (60, 15),
    "other": None,
}
RICE = {"wet_rice", "dry_rice"}

# Growth stages
UNKNOWN, NOT_PLANTED, YOUNG, GROWING, MATURE = "unknown", "not_planted", "young", "growing", "mature"


def growth_stage(crop: str | None, planting: date | None, today: date) -> tuple[str, int | None]:
    """Return (stage, days since planting). Days is negative when planting is planned."""
    if planting is None or crop not in CROPS or CROPS[crop] is None:
        return UNKNOWN, None
    days = (today - planting).days
    cycle, mature_window = CROPS[crop]
    if days < 0:
        return NOT_PLANTED, days
    if days >= cycle - mature_window:
        return MATURE, days
    if days < 30:
        return YOUNG, days
    return GROWING, days


def choose_actions(level: str, crop: str | None, stage: str, watch: bool = False) -> list[str]:
    """Pick 1-2 action ids from the vetted list for this risk level, crop and stage.

    On Watch (a flood is possible, not certain) only cheap, safe steps are suggested.
    """
    if level != "high" and watch:
        return ["move_inputs"]
    if level == "low":
        return ["monitor"]
    if level == "medium":
        return ["move_inputs"]
    # High risk
    if crop == "other":
        return ["move_inputs", "contact_lender"]
    if stage == MATURE:
        return ["harvest_early", "move_inputs"]
    if stage == NOT_PLANTED and crop in RICE:
        return ["delay_transplant", "move_inputs"]
    if stage == UNKNOWN:
        return ["harvest_early", "move_inputs"]  # the action itself says "if the grain is mature"
    return ["move_inputs", "contact_lender"]


def harvest_case(level: str, crop: str | None, stage: str) -> str:
    """Which fixed answer to give to the 'Should I harvest now?' button."""
    if crop == "other":
        return "other_crop"
    if stage == UNKNOWN:
        return "unknown_stage"
    if stage == NOT_PLANTED:
        return "not_planted_high" if level == "high" else "not_planted"
    if stage == MATURE:
        return "mature_high" if level == "high" else "mature_low"
    return "immature_high" if level == "high" else "immature_low"
