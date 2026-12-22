"""Free-text chat with Gemini, limited to flood preparation and farming.

The model gets the farmer's district, crop, growth stage and the current forecast, and may only
recommend actions from the vetted list (src/data/actions.json) or the fixed preparation checklist.
It answers in Khmer with an English translation underneath.
"""

from __future__ import annotations

import asyncio
import logging
from datetime import date

from pydantic import BaseModel

from advice import choose_actions, growth_stage
from data import DistrictRisk
from messages import CROP_EN, LEVEL_EN, en_date
from storage import Subscriber

log = logging.getLogger(__name__)

MAX_HISTORY = 6  # previous messages (user + bot) kept for context


class Reply(BaseModel):
    km: str
    en: str


SYSTEM_PROMPT = """\
You are ThaeDomnam, a flood early-warning assistant for rice farmers in Cambodia, chatting on Telegram.

SCOPE
- Only help with: this farmer's flood risk and forecast, preparing for floods, protecting crops, seed,
  fertiliser, animals and equipment, harvest timing in relation to floods, and what to do after a flood.
- For anything else (homework, coding, politics, general chit-chat, other topics), politely say in one
  sentence that you can only help with flood preparation and crops, and suggest a flood question.
- If someone describes immediate danger to people (rising water at home, someone trapped), tell them to move
  to higher ground and contact local authorities right away. Do not give rescue instructions.

FACTS
- Use ONLY the forecast given in FARMER CONTEXT. Never invent probabilities, dates, rainfall amounts or
  water levels. If asked about another district, say you only have the forecast for the farmer's district
  and they can change it with /district.
- Recommended actions must come from ALLOWED ACTIONS or the PREPARATION CHECKLIST. Do not recommend
  chemicals, medicines, specific products, loans or insurance products.
- If the crop is "other" or the growth stage is unknown, say you can't give crop-specific advice and give
  general preparation advice instead.
- A forecast is a chance, not a certainty: never promise that a flood will or will not happen. The model uses
  satellite flood maps, Mekong river flow and recent rain; it does not use a weather forecast.
- If you are not sure, say so honestly and suggest asking the local agriculture office.

STYLE
- Simple, polite, everyday Khmer that a farmer understands. 2 to 4 short sentences, or a short list.
- "km": the answer in Khmer. "en": a faithful English translation of the same answer.
- Plain text only: no Markdown, no HTML.
"""

PREPARATION_CHECKLIST = """\
- Move seed, fertiliser and stored rice to higher ground and cover them
- Move cattle and other animals to higher ground
- Check and clear drainage channels around the fields
- Keep water pumps and farm equipment somewhere safe
- Put important documents (ID card, loan papers) in a waterproof bag
- Charge the phone and follow warnings from local authorities"""


def farmer_context(sub: Subscriber, risk: DistrictRisk | None, today: date,
                   actions: dict, drivers: dict) -> str:
    stage, days = growth_stage(sub.crop, sub.planting_date, today)
    crop = (f"other ({sub.crop_other})" if sub.crop == "other" else CROP_EN.get(sub.crop or "", "unknown"))
    lines = [
        f"Today's date: {en_date(today, year=True)}",
        f"Crop: {crop}",
        f"Planting/transplanting date: {sub.planting_date.isoformat() if sub.planting_date else 'unknown'}",
        f"Growth stage: {stage}" + (f" ({days} days since planting)" if days is not None and days >= 0 else ""),
    ]
    if risk is None:
        lines.append("Forecast: none available for today.")
        level = None
    else:
        d = risk.district
        level = risk.risk_level
        lines += [
            f"District: {d.name_en} ({d.name_km}), {d.province_en} province",
            f"Forecast issued: {en_date(risk.issued_on, year=True)}",
            f"Flood risk: {LEVEL_EN[level]}; {round(risk.probability * 100)}% chance the district is flooded "
            f"(at least 10% of it under water) within the next 7 days [Low < 35% <= Medium < 65% <= High]",
            "Flood watch: " + ("YES - not flooded yet, but a new flood may start within 7 days; suggest only "
                               "cheap, safe steps" if risk.watch else "no"),
            "Share of the district under floodwater on the latest satellite image: "
            + (f"{round(risk.flooded_share * 100)}%" if risk.flooded_share is not None else "unknown"),
            "Reasons: " + "; ".join(drivers[x.id]["en"] + (f" ({x.value})" if x.value else "")
                                    for x in risk.drivers if x.id in drivers),
            "Next days: " + ", ".join(
                f"{en_date(x.date)} {LEVEL_EN[x.risk_level]} {round(x.probability * 100)}%" for x in risk.days),
        ]
    recommended = choose_actions(level or "low", sub.crop, stage, watch=bool(risk and risk.watch))
    lines.append("Recommended actions right now: " + "; ".join(actions[a]["en"] for a in recommended))
    allowed = "\n".join(f"- {a['en']} (Khmer: {a['km']})" for a in actions.values())
    return (f"FARMER CONTEXT\n" + "\n".join(lines) +
            f"\n\nALLOWED ACTIONS\n{allowed}\n\nPREPARATION CHECKLIST\n{PREPARATION_CHECKLIST}")


RETRYABLE = {429, 500, 502, 503, 504}  # busy, rate limited or a passing server error
RETRY_PAUSE = 1.5  # seconds before trying the same model again


class GeminiChat:
    """Gemini with a backup: each model is tried twice when busy, then the next model in the list."""

    def __init__(self, api_key: str, model: str, fallback_model: str = ""):
        self.models = [m for m in dict.fromkeys([model, fallback_model]) if m]
        self.model = self.models[0] if self.models else model
        self.client = None
        if api_key:
            from google import genai  # imported here so the bot runs without the key

            self.client = genai.Client(api_key=api_key)

    @property
    def enabled(self) -> bool:
        return self.client is not None

    async def answer(self, question: str, context_text: str, history: list[dict]) -> Reply | None:
        if not self.client:
            return None
        from google.genai import errors, types

        contents = [
            types.Content(role=h["role"], parts=[types.Part(text=h["text"])]) for h in history[-MAX_HISTORY:]
        ]
        contents.append(types.Content(role="user", parts=[types.Part(text=f"{context_text}\n\nFARMER'S MESSAGE\n{question}")]))
        config = types.GenerateContentConfig(
            system_instruction=SYSTEM_PROMPT,
            temperature=0.3,
            response_mime_type="application/json",
            response_schema=Reply,
        )
        for model in self.models:
            for attempt in (1, 2):
                try:
                    response = await self.client.aio.models.generate_content(model=model, contents=contents, config=config)
                    reply = response.parsed if isinstance(response.parsed, Reply) else Reply.model_validate_json(response.text)
                    if reply.km.strip():
                        if model != self.models[0]:
                            log.info("Answered with the fallback model %s", model)
                        return reply
                    break  # empty answer: try the next model
                except errors.APIError as error:
                    if getattr(error, "code", None) not in RETRYABLE:
                        log.exception("Gemini request failed (%s), not retrying", model)
                        return None  # wrong key, blocked request, bad input: another model won't help
                    log.warning("Gemini %s busy (%s), attempt %d", model, error.code, attempt)
                    if attempt == 1:
                        await asyncio.sleep(RETRY_PAUSE)
                except Exception:  # network error, bad JSON
                    log.exception("Gemini request failed (%s)", model)
                    break
        return None
