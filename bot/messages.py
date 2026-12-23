"""All farmer-facing text: Khmer first, English underneath.

Every Khmer string here is a DRAFT and is listed in KHMER_TO_REVIEW.md (section "Telegram bot")
for the team lead to check. Messages use Telegram HTML formatting.
"""

from __future__ import annotations

from datetime import date
from html import escape

from advice import CROPS
from data import DistrictRisk, District

KM_DIGITS = "០១២៣៤៥៦៧៨៩"
KM_MONTHS = ["មករា", "កុម្ភៈ", "មីនា", "មេសា", "ឧសភា", "មិថុនា", "កក្កដា", "សីហា", "កញ្ញា", "តុលា", "វិច្ឆិកា", "ធ្នូ"]
# Monday first, to match date.weekday()
KM_WEEKDAYS = ["ច័ន្ទ", "អង្គារ", "ពុធ", "ព្រហស្បតិ៍", "សុក្រ", "សៅរ៍", "អាទិត្យ"]
EN_WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]

LEVEL_EMOJI = {"low": "🟢", "medium": "🟡", "high": "🔴"}
LEVEL_KM = {"low": "ទាប", "medium": "មធ្យម", "high": "ខ្ពស់"}
LEVEL_EN = {"low": "Low", "medium": "Medium", "high": "High"}
WATCH_EMOJI, WATCH_KM, WATCH_EN = "🟠", "ប្រុងប្រយ័ត្ន", "Watch"

CROP_KM = {"wet_rice": "ស្រូវវស្សា", "dry_rice": "ស្រូវប្រាំង", "vegetables": "បន្លែ", "other": "ផ្សេងៗ"}
CROP_EN = {"wet_rice": "Wet-season rice", "dry_rice": "Dry-season rice", "vegetables": "Vegetables", "other": "Other"}

# Reply-keyboard buttons (the text must match exactly when pressed)
BTN_FORECAST = "📊 ការព្យាករ · My forecast"
BTN_HARVEST = "🌾 គួរប្រមូលផលឥឡូវទេ? · Harvest now?"
BTN_PREPARE = "🧰 ត្រៀមខ្លួន · How to prepare"
BTN_NOT_SURE = "មិនដឹងច្បាស់ · Not sure"
BTN_NONE = "មិនមែនទេ · None of these"


# ---------- helpers ----------

def km_num(value) -> str:
    return "".join(KM_DIGITS[int(c)] if c in "0123456789" else c for c in str(value))


def pct(p: float) -> int:
    return round(p * 100)


def km_date(d: date, weekday: bool = True, year: bool = False) -> str:
    parts = [KM_WEEKDAYS[d.weekday()]] if weekday else []
    parts += [km_num(d.day), KM_MONTHS[d.month - 1]]
    if year:
        parts.append(km_num(d.year))
    return " ".join(parts)


def en_date(d: date, weekday: bool = True, year: bool = False) -> str:
    text = f"{d.day} {d.strftime('%b')}" + (f" {d.year}" if year else "")
    return f"{EN_WEEKDAYS[d.weekday()]} {text}" if weekday else text


def bi(km: str, en: str) -> str:
    """Khmer block, then the English block in italics."""
    return f"{km}\n\n<i>{en}</i>"


def e(text: str) -> str:
    return escape(text, quote=False)


def place_km(d: District) -> str:
    return f"ស្រុក{d.name_km} ខេត្ត{d.province_km}"


def place_en(d: District) -> str:
    return f"{d.name_en} district, {d.province_en}"


def issued_footer(risk: DistrictRisk) -> tuple[str, str]:
    """Bottom lines, worded like a weather forecast: chance in the next 7 days + issue date."""
    p = pct(risk.probability)
    return (f"\n\n🗓 <b>ឱកាសកើតទឹកជំនន់ {km_num(p)}% ក្នុង ៧ ថ្ងៃខាងមុខ</b>\n"
            f"ចេញផ្សាយ៖ {km_date(risk.issued_on, weekday=False, year=True)}",
            f"\n\n🗓 <b>{p}% chance of flooding in the next 7 days</b>\n"
            f"Issued: {en_date(risk.issued_on, weekday=False, year=True)}")


COVERAGE = ("បច្ចុប្បន្ន យើងគ្របដណ្តប់តែខេត្តព្រៃវែង កណ្តាល និងកំពង់ចាម។",
            "For now we cover Prey Veng, Kandal and Kampong Cham provinces.")


# ---------- onboarding ----------

def welcome() -> str:
    return bi(
        "សួស្តី! 👋 ខ្ញុំជា <b>ThaeDomnam</b> ជំនួយការព្រមានទឹកជំនន់សម្រាប់កសិករ។ "
        "ខ្ញុំនឹងផ្ញើការព្រមានមកអ្នក នៅពេលទឹកជំនន់អាចនឹងកើតឡើង ឬហានិភ័យទឹកជំនន់នៅស្រុករបស់អ្នកខ្ពស់ "
        "ហើយអ្នកអាចសួរខ្ញុំពីរបៀបត្រៀមខ្លួន និងការពារដំណាំ។",
        "Hello! 👋 I'm <b>ThaeDomnam</b>, a flood early-warning assistant for farmers. "
        "I'll alert you when a flood is possible or flood risk in your district is high, and you can ask me how to prepare "
        "and protect your crop.",
    )


def ask_district() -> str:
    return bi(
        f"តើស្រែ ឬចម្ការរបស់អ្នកនៅស្រុកណា? សូមវាយឈ្មោះស្រុក (ឧ. ពាមរក៍)។\n{COVERAGE[0]}",
        f"Which district is your field in? Please type the district name (e.g. Peam Ro).\n{COVERAGE[1]}",
    )


def district_suggest() -> str:
    return bi("រកមិនឃើញឈ្មោះស្រុកនោះច្បាស់ទេ។ តើអ្នកចង់និយាយពីស្រុកណាមួយខាងក្រោមនេះទេ?",
              "I couldn't find that district exactly. Did you mean one of these?")


def district_not_found() -> str:
    return bi(
        f"សូមអភ័យទោស ស្រុកនេះមិនទាន់មាននៅក្នុងគម្រោងសាកល្បងរបស់យើងទេ។ {COVERAGE[0]} សូមវាយឈ្មោះស្រុកម្តងទៀត។",
        f"Sorry, that district isn't covered by our pilot yet. {COVERAGE[1]} Please type the district name again.",
    )


def district_set(d: District) -> str:
    return bi(f"✅ បានកំណត់៖ {place_km(d)}។", f"✅ Set: {place_en(d)}.")


def ask_crop() -> str:
    return bi("តើអ្នកដាំដំណាំអ្វី?", "What are you growing?")


def crop_button(crop: str) -> str:
    return f"{CROP_KM[crop]} · {CROP_EN[crop]}"


def ask_crop_other() -> str:
    return bi("សូមវាយឈ្មោះដំណាំរបស់អ្នក។", "Please type the name of your crop.")


def crop_other_note(name: str) -> str:
    return bi(
        f"អរគុណ។ សូមអភ័យទោស យើងមិនទាន់អាចផ្តល់ដំបូន្មានជាក់លាក់សម្រាប់ដំណាំ «{e(name)}» បានទេ។ "
        "អ្នកនឹងនៅតែទទួលបានការព្រមានទឹកជំនន់ និងដំបូន្មានទូទៅពីការត្រៀមខ្លួន។",
        f"Thank you. Sorry, we can't give crop-specific advice for “{e(name)}” yet. "
        "You'll still get flood alerts and general advice on preparing for floods.",
    )


def ask_planting() -> str:
    return bi(
        "តើអ្នកបានដាំ ឬស្ទូងនៅថ្ងៃណា? សូមវាយជា ថ្ងៃ/ខែ/ឆ្នាំ (ឧ. ១៥/០៧/២០២៥)។ "
        "ប្រសិនបើមិនទាន់ដាំ សូមវាយថ្ងៃដែលអ្នកគ្រោងនឹងដាំ។",
        "When did you plant or transplant? Type it as day/month/year (e.g. 15/07/2025). "
        "If you haven't planted yet, type the date you plan to plant.",
    )


def planting_bad() -> str:
    return bi("ខ្ញុំមិនយល់កាលបរិច្ឆេទនោះទេ។ សូមវាយជា ថ្ងៃ/ខែ/ឆ្នាំ ឧ. ១៥/០៧/២០២៥។",
              "I didn't understand that date. Please type it as day/month/year, e.g. 15/07/2025.")


def subscribed(d: District) -> str:
    return bi(
        f"🎉 រួចរាល់! អ្នកបានចុះឈ្មោះទទួលការព្រមានសម្រាប់{place_km(d)}។ "
        "ខ្ញុំនឹងផ្ញើសារមកអ្នក នៅពេលទឹកជំនន់អាចនឹងកើតឡើង (🟠 ប្រុងប្រយ័ត្ន) និងនៅពេលហានិភ័យខ្ពស់ (🔴)។ "
        "ប្រើប៊ូតុងខាងក្រោម ឬសួរខ្ញុំដោយផ្ទាល់ពីការត្រៀមខ្លួនសម្រាប់ទឹកជំនន់។",
        f"🎉 All set! You're subscribed to alerts for {place_en(d)}. "
        "I'll message you when a flood is possible (🟠 Watch) and when the risk is high (🔴). "
        "Use the buttons below, or ask me anything about preparing for floods.",
    )


def not_subscribed() -> str:
    return bi("សូមចុះឈ្មោះជាមុនសិន ដោយវាយ /start។", "Please subscribe first by typing /start.")


def stopped() -> str:
    return bi("អ្នកបានឈប់ទទួលការព្រមានហើយ។ វាយ /start ដើម្បីចុះឈ្មោះម្តងទៀត។",
              "You've stopped alerts. Type /start to subscribe again.")


def help_text() -> str:
    return bi(
        "<b>របៀបប្រើ</b>\n"
        "• ចុចប៊ូតុងខាងក្រោម ដើម្បីមើលការព្យាករ ឬដំបូន្មាន\n"
        "• វាយសំណួររបស់អ្នកជាភាសាខ្មែរ ឧ. «តើខ្ញុំគួររើជីទៅណា?»\n"
        "• /district ប្តូរស្រុក · /crop ប្តូរដំណាំ · /stop ឈប់ទទួលការព្រមាន",
        "<b>How to use</b>\n"
        "• Tap the buttons below for your forecast or advice\n"
        "• Type your question, e.g. “Where should I move my fertiliser?”\n"
        "• /district change district · /crop change crop · /stop stop alerts",
    )


# ---------- forecast and alerts ----------

def _drivers(risk: DistrictRisk, drivers: dict) -> tuple[str, str]:
    known = [(drivers[d.id], d.value) for d in risk.drivers if d.id in drivers][:3]
    km = "\n".join(f"• {info['km']}" + (f" ({km_num(e(v))})" if v else "") for info, v in known)
    en = "\n".join(f"• {info['en']}" + (f" ({e(v)})" if v else "") for info, v in known)
    return km, en


def _actions(action_ids: list[str], actions: dict) -> tuple[str, str]:
    known = [actions[a] for a in action_ids if a in actions]
    return "\n".join(f"• {a['km']}" for a in known), "\n".join(f"• {a['en']}" for a in known)


def _strip(risk: DistrictRisk) -> str:
    return "".join(LEVEL_EMOJI[d.risk_level] for d in risk.days)


def _level(risk: DistrictRisk) -> tuple[str, str]:
    lvl = risk.risk_level
    return f"{LEVEL_EMOJI[lvl]} <b>{LEVEL_KM[lvl]}</b>", f"{LEVEL_EMOJI[lvl]} <b>{LEVEL_EN[lvl]}</b>"


def forecast_message(risk: DistrictRisk, today: date, action_ids: list[str], actions: dict, drivers: dict) -> str:
    d = risk.district
    drv_km, drv_en = _drivers(risk, drivers)
    act_km, act_en = _actions(action_ids, actions)
    lvl_km, lvl_en = _level(risk)
    peak = risk.peak

    km = [f"🌊 <b>ហានិភ័យទឹកជំនន់៖ {place_km(d)}</b>", f"ថ្ងៃនេះ ({km_date(today)})៖ {lvl_km}"]
    en = [f"🌊 <b>Flood risk: {place_en(d)}</b>", f"Today ({en_date(today)}): {lvl_en}"]
    if risk.watch:
        km.append(f"{WATCH_EMOJI} <b>{WATCH_KM}</b>៖ ទឹកជំនន់អាចចាប់ផ្តើមក្នុង ៧ ថ្ងៃខាងមុខ")
        en.append(f"{WATCH_EMOJI} <b>{WATCH_EN}</b>: a flood may start in the next 7 days")
    if risk.days:
        first, last = risk.days[0].date, risk.days[-1].date
        km.append(f"\n<b>{km_num(len(risk.days))} ថ្ងៃខាងមុខ</b> ({km_date(first, False)} – {km_date(last, False)})\n{_strip(risk)}")
        en.append(f"\n<b>Next {len(risk.days)} days</b> ({en_date(first, False)} – {en_date(last, False)})\n{_strip(risk)}")
        if peak.risk_level != "low":
            km.append(f"ខ្ពស់បំផុត៖ {km_date(peak.date)} — {LEVEL_KM[peak.risk_level]} ({km_num(pct(peak.probability))}%)")
            en.append(f"Highest: {en_date(peak.date)} — {LEVEL_EN[peak.risk_level]} ({pct(peak.probability)}%)")
    if drv_km:
        km.append(f"\n<b>មូលហេតុ</b>\n{drv_km}")
        en.append(f"\n<b>Why</b>\n{drv_en}")
    if act_km:
        km.append(f"\n<b>អ្វីដែលត្រូវធ្វើ</b>\n{act_km}")
        en.append(f"\n<b>What to do</b>\n{act_en}")
    foot_km, foot_en = issued_footer(risk)
    return bi("\n".join(km) + foot_km, "\n".join(en) + foot_en)


def alert_message(risk: DistrictRisk, today: date, action_ids: list[str], actions: dict, drivers: dict) -> str:
    """High alert ("act now") or Watch alert ("a flood is possible, take cheap, safe steps")."""
    d = risk.district
    drv_km, drv_en = _drivers(risk, drivers)
    act_km, act_en = _actions(action_ids, actions)
    peak = risk.peak

    if risk.alert_state == "high":
        km = [f"⚠️ <b>ការព្រមានទឹកជំនន់៖ {place_km(d)}</b>",
              f"ហានិភ័យទឹកជំនន់ {LEVEL_EMOJI['high']} <b>ខ្ពស់</b>។"]
        en = [f"⚠️ <b>FLOOD WARNING: {place_en(d)}</b>",
              f"Flood risk is {LEVEL_EMOJI['high']} <b>HIGH</b>."]
        if peak and peak.probability >= risk.probability:
            km[-1] += f" ខ្ពស់បំផុតនៅថ្ងៃ{km_date(peak.date)} ({km_num(pct(peak.probability))}%)។"
            en[-1] += f" Highest on {en_date(peak.date)} ({pct(peak.probability)}%)."
        todo_km, todo_en = "អ្វីដែលត្រូវធ្វើឥឡូវនេះ", "What to do now"
    else:
        km = [f"{WATCH_EMOJI} <b>ការប្រុងប្រយ័ត្នទឹកជំនន់៖ {place_km(d)}</b>",
              "ទឹកជំនន់អាចនឹងចាប់ផ្តើមក្នុង ៧ ថ្ងៃខាងមុខ ប៉ុន្តែមិនទាន់ប្រាកដទេ។ សូមត្រៀមខ្លួនជាមុន។"]
        en = [f"{WATCH_EMOJI} <b>FLOOD WATCH: {place_en(d)}</b>",
              "A flood may start in the next 7 days, but it is not certain. Get ready early."]
        todo_km, todo_en = "ជំហានងាយៗ ដែលអាចធ្វើបានឥឡូវ", "Simple steps you can take now"
    if drv_km:
        km.append(f"\n<b>មូលហេតុ</b>\n{drv_km}")
        en.append(f"\n<b>Why</b>\n{drv_en}")
    km.append(f"\n<b>{todo_km}</b>\n{act_km}")
    en.append(f"\n<b>{todo_en}</b>\n{act_en}")
    km.append("\nសួរខ្ញុំបាន ប្រសិនបើអ្នកមានសំណួរ។")
    en.append("\nAsk me if you have any questions.")
    foot_km, foot_en = issued_footer(risk)
    return bi("\n".join(km) + foot_km, "\n".join(en) + foot_en)


def no_forecast(today: date) -> str:
    if today.month <= 6:
        return bi(f"មិនមានការព្យាករសម្រាប់ថ្ងៃ{km_date(today, year=True)} ទេ។ "
                  "យើងចេញការព្យាករតែក្នុងរដូវទឹកជំនន់ ពីខែកក្កដា ដល់ខែធ្នូ។",
                  f"There is no forecast for {en_date(today, year=True)}. "
                  "Forecasts are issued during the flood season, July to December.")
    return bi(f"មិនទាន់មានការព្យាករសម្រាប់ថ្ងៃ{km_date(today, year=True)} នៅឡើយទេ។",
              f"No forecast is available for {en_date(today, year=True)} yet.")


# ---------- public channel ----------

def _by_province(risks: list[DistrictRisk]) -> tuple[str, str]:
    """One line per province, highest chance first: "• Kandal: Lvea Aem 79%, Kien Svay 60%"."""
    groups: dict[str, list[DistrictRisk]] = {}
    for risk in sorted(risks, key=lambda r: -r.probability):
        groups.setdefault(risk.district.province_en, []).append(risk)
    km = [f"• {rs[0].district.province_km}៖ " + ", ".join(f"{r.district.name_km} {km_num(pct(r.probability))}%" for r in rs)
          for rs in groups.values()]
    en = [f"• {province}: " + ", ".join(f"{r.district.name_en} {pct(r.probability)}%" for r in rs)
          for province, rs in groups.items()]
    return "\n".join(km), "\n".join(en)


def _channel_levels(risks: list[DistrictRisk]) -> tuple[list[str], list[str]]:
    """The High block, then the Watch block. Empty ones are left out."""
    km, en = [], []
    high = [r for r in risks if r.alert_state == "high"]
    watch = [r for r in risks if r.alert_state == "watch"]
    if high:
        list_km, list_en = _by_province(high)
        km.append(f"\n{LEVEL_EMOJI['high']} <b>{LEVEL_KM['high']}</b> ({km_num(len(high))} ស្រុក)\n{list_km}")
        en.append(f"\n{LEVEL_EMOJI['high']} <b>High: act now</b> ({len(high)})\n{list_en}")
    if watch:
        list_km, list_en = _by_province(watch)
        km.append(f"\n{WATCH_EMOJI} <b>{WATCH_KM}</b> ({km_num(len(watch))} ស្រុក)៖ ទឹកជំនន់អាចកើតឡើង ប៉ុន្តែមិនទាន់ប្រាកដទេ\n{list_km}")
        en.append(f"\n{WATCH_EMOJI} <b>Watch: possible, get ready</b> ({len(watch)})\n{list_en}")
    if risks:
        km.append("\n% = ឱកាសកើតទឹកជំនន់ក្នុង ៧ ថ្ងៃខាងមុខ")
        en.append("\n% = chance of flooding in the next 7 days")
    return km, en


def _channel_todo(risks: list[DistrictRisk], actions: dict) -> tuple[str, str]:
    ids = (["harvest_early"] if any(r.alert_state == "high" for r in risks) else []) + ["move_inputs"]
    act_km, act_en = _actions(ids, actions)
    return (f"\n<b>អ្វីដែលត្រូវធ្វើ</b>\n{act_km}\n• តាមដានការព្រមានពីអាជ្ញាធរមូលដ្ឋាន",
            f"\n<b>What to do</b>\n{act_en}\n• Follow warnings from local authorities")


def _channel_post(km: list[str], en: list[str], bot_username: str, demo: bool) -> str:
    km = km + [f"\n📍 សម្រាប់ការព្យាករនៅស្រុករបស់អ្នក សូមសួរ @{bot_username}"]
    en = en + [f"\n📍 For your own district, ask @{bot_username}"]
    if demo:
        km = ["🎬 <b>ការសាកល្បង មិនមែនជាការព្រមានពិតប្រាកដទេ</b>"] + km
        en = ["🎬 <b>Demo, not a live warning</b>"] + en
    return bi("\n".join(km), "\n".join(en))


def channel_alert(rises: list[DistrictRisk], today: date, actions: dict, bot_username: str, demo: bool = False) -> str:
    """One post for every district whose risk went up today."""
    if any(r.alert_state == "high" for r in rises):
        title_km, title_en = "⚠️ <b>ការព្រមានទឹកជំនន់</b>", "⚠️ <b>FLOOD WARNING</b>"
    else:
        title_km, title_en = f"{WATCH_EMOJI} <b>ការប្រុងប្រយ័ត្នទឹកជំនន់</b>", f"{WATCH_EMOJI} <b>FLOOD WATCH</b>"
    levels_km, levels_en = _channel_levels(rises)
    todo_km, todo_en = _channel_todo(rises, actions)
    return _channel_post(
        [title_km, km_date(today, year=True), "ហានិភ័យទឹកជំនន់បានកើនឡើងនៅស្រុកខាងក្រោម៖", *levels_km, todo_km],
        [title_en, en_date(today, year=True), "Flood risk has gone up in these districts:", *levels_en, todo_en],
        bot_username, demo)


def channel_summary(risks: list[DistrictRisk], improved: list[DistrictRisk], today: date, actions: dict,
                    bot_username: str, demo: bool = False) -> str:
    """Monday post: every district on alert now, and those that improved since last Monday."""
    active = [r for r in risks if r.alert_state]
    calm = len(risks) - len(active)
    km = ["📋 <b>សេចក្តីសង្ខេបទឹកជំនន់ប្រចាំសប្តាហ៍</b>", km_date(today, year=True)]
    en = ["📋 <b>Weekly flood summary</b>", en_date(today, year=True)]
    if active:
        levels_km, levels_en = _channel_levels(active)
        km += levels_km
        en += levels_en
        if calm:
            km.append(f"\n🟢 ស្រុក {km_num(calm)} ផ្សេងទៀត៖ គ្មានការព្រមាន")
            en.append(f"\n🟢 The other {calm} districts: no alert")
    else:
        km.append(f"\n🟢 គ្មានការព្រមាននៅស្រុកទាំង {km_num(calm)} ដែលយើងតាមដានទេ។")
        en.append(f"\n🟢 No alerts in any of the {calm} districts we follow.")
    if improved:
        km.append("\n📉 <b>ប្រសើរជាងសប្តាហ៍មុន</b>៖ " + ", ".join(r.district.name_km for r in improved))
        en.append("\n📉 <b>Better than last week</b>: " + ", ".join(r.district.name_en for r in improved))
    if active:
        todo_km, todo_en = _channel_todo(active, actions)
        km.append(todo_km)
        en.append(todo_en)
    return _channel_post(km, en, bot_username, demo)


def channel_season_end(demo: bool = False) -> str:
    text_km = ("📋 <b>រដូវទឹកជំនន់បានបញ្ចប់</b>\nយើងចេញការព្យាករតែពីខែកក្កដា ដល់ខែធ្នូ។ "
               "ការព្យាករនឹងចាប់ផ្តើមម្តងទៀតនៅខែកក្កដា។")
    text_en = ("📋 <b>The flood season has ended</b>\nWe issue forecasts from July to December only. "
               "They start again in July.")
    if demo:
        text_km = "🎬 <b>ការសាកល្បង</b>\n" + text_km
        text_en = "🎬 <b>Demo</b>\n" + text_en
    return bi(text_km, text_en)


# ---------- fixed answers (buttons) ----------

def prepare_checklist() -> str:
    return bi(
        "🧰 <b>របៀបត្រៀមខ្លួនមុនទឹកជំនន់</b>\n"
        "• រើគ្រាប់ពូជ ជី និងស្រូវដែលទុកក្នុងផ្ទះ ទៅកន្លែងខ្ពស់ ហើយគ្របឲ្យជិត\n"
        "• រើសត្វពាហនៈ និងសត្វចិញ្ចឹម ទៅកន្លែងខ្ពស់\n"
        "• ពិនិត្យ និងសម្អាតប្រឡាយបង្ហូរទឹកជុំវិញស្រែ\n"
        "• រក្សាម៉ាស៊ីនបូមទឹក និងឧបករណ៍កសិកម្ម នៅកន្លែងសុវត្ថិភាព\n"
        "• ដាក់ឯកសារសំខាន់ៗ (អត្តសញ្ញាណប័ណ្ណ កិច្ចសន្យាប្រាក់កម្ចី) ក្នុងថង់ការពារទឹក\n"
        "• សាកថ្មទូរស័ព្ទ ហើយតាមដានការព្រមានពីអាជ្ញាធរមូលដ្ឋាន",
        "🧰 <b>How to prepare before a flood</b>\n"
        "• Move seed, fertiliser and stored rice to higher ground and cover them\n"
        "• Move cattle and other animals to higher ground\n"
        "• Check and clear the drainage channels around your fields\n"
        "• Keep water pumps and farm equipment somewhere safe\n"
        "• Put important documents (ID card, loan papers) in a waterproof bag\n"
        "• Charge your phone and follow warnings from local authorities",
    )


def harvest_answer(case: str, risk: DistrictRisk | None, crop: str | None, days: int | None,
                   actions: dict) -> str:
    lvl = risk.risk_level if risk else None
    head_km = head_en = ""
    if risk:
        head_km = f"ហានិភ័យទឹកជំនន់នៅ{place_km(risk.district)}៖ {LEVEL_EMOJI[lvl]} {LEVEL_KM[lvl]} ({km_num(pct(risk.probability))}%)។\n"
        head_en = f"Flood risk in {place_en(risk.district)}: {LEVEL_EMOJI[lvl]} {LEVEL_EN[lvl]} ({pct(risk.probability)}%).\n"
    peak = risk.peak if risk else None
    peak_km = f" មុនថ្ងៃ{km_date(peak.date)}" if peak else ""
    peak_en = f" before {en_date(peak.date)}" if peak else ""
    crop_km = CROP_KM.get(crop or "", "")
    crop_en = CROP_EN.get(crop or "", "").lower()
    age_km = f"{crop_km}របស់អ្នកមានអាយុប្រហែល {km_num(days)} ថ្ងៃ។ " if days is not None and days >= 0 else ""
    age_en = f"Your {crop_en} is about {days} days old. " if days is not None and days >= 0 else ""

    texts = {
        "other_crop": (
            "សូមអភ័យទោស យើងមិនទាន់អាចផ្តល់ដំបូន្មានអំពីការប្រមូលផលសម្រាប់ដំណាំនេះបានទេ។ "
            "សូមមើល «ត្រៀមខ្លួន» សម្រាប់ដំបូន្មានទូទៅ។",
            "Sorry, we can't advise on harvesting for this crop yet. See “How to prepare” for general advice."),
        "unknown_stage": (
            f"វាអាស្រ័យលើថាតើគ្រាប់ស្រូវទុំហើយឬនៅ។ {actions['harvest_early']['km']} "
            "ប្រសិនបើមិនទាន់ទុំ ការប្រមូលផលមុនពេលនឹងធ្វើឲ្យខាតទិន្នផល។ វាយ /crop ដើម្បីបញ្ចូលថ្ងៃដាំ ដើម្បីទទួលបានដំបូន្មានច្បាស់ជាងនេះ។",
            f"It depends on whether the grain is mature. {actions['harvest_early']['en']} "
            "If it isn't mature, harvesting early loses yield. Type /crop to add your planting date for clearer advice."),
        "not_planted_high": (
            f"អ្នកមិនទាន់បានដាំនៅឡើយទេ។ {actions['delay_transplant']['km']} រហូតដល់ហានិភ័យធ្លាក់ចុះ។",
            f"You haven't planted yet. {actions['delay_transplant']['en']} Wait until the risk goes down."),
        "not_planted": (
            "អ្នកមិនទាន់បានដាំនៅឡើយទេ ដូច្នេះមិនទាន់មានអ្វីត្រូវប្រមូលផលទេ។ សូមបន្តតាមដានការព្យាករ មុនពេលស្ទូង។",
            "You haven't planted yet, so there is nothing to harvest. Keep checking the forecast before you transplant."),
        "mature_high": (
            f"{age_km}<b>បាទ/ចាស</b> ប្រសិនបើគ្រាប់ស្រូវទុំហើយ សូមប្រមូលផលឲ្យបានឆាប់{peak_km} ហើយរើផលទៅទុកនៅកន្លែងខ្ពស់។",
            f"{age_en}<b>Yes</b>, if the grain is mature, harvest early{peak_en} and store the harvest on higher ground."),
        "mature_low": (
            f"{age_km}មិនមានហានិភ័យទឹកជំនន់ខ្ពស់ក្នុង ១០ ថ្ងៃខាងមុខទេ។ អ្នកអាចប្រមូលផលតាមពេលធម្មតា ហើយបន្តតាមដានការព្រមាន។",
            f"{age_en}No high flood risk is expected in the next 10 days. You can harvest at the normal time and keep watching for alerts."),
        "immature_high": (
            f"{age_km}<b>មិនទាន់ទេ</b>។ ដំណាំរបស់អ្នកប្រហែលជាមិនទាន់ទុំ ការប្រមូលផលឥឡូវនឹងខាតទិន្នផលច្រើន។ ជំនួសវិញ៖\n"
            f"• {actions['move_inputs']['km']}\n• {actions['contact_lender']['km']}",
            f"{age_en}<b>Not yet.</b> Your crop is probably not mature, so harvesting now would lose much of the yield. Instead:\n"
            f"• {actions['move_inputs']['en']}\n• {actions['contact_lender']['en']}"),
        "immature_low": (
            f"{age_km}<b>មិនទាន់ទេ</b>។ ដំណាំរបស់អ្នកមិនទាន់ទុំ ហើយហានិភ័យទឹកជំនន់មិនខ្ពស់។ សូមបន្តថែទាំធម្មតា។",
            f"{age_en}<b>Not yet.</b> Your crop isn't mature and flood risk isn't high. Keep caring for it as usual."),
    }
    km, en = texts[case]
    return bi(f"🌾 {head_km}{km}", f"🌾 {head_en}{en}")


def ai_unavailable() -> str:
    return bi("សូមអភ័យទោស ខ្ញុំមិនអាចឆ្លើយសំណួរនេះបាននៅពេលនេះទេ។ សូមសាកល្បងប្រើប៊ូតុងខាងក្រោម។",
              "Sorry, I can't answer that right now. Please try the buttons below.")


def profile_summary(d: District, crop: str | None, crop_other: str | None, planting: date | None) -> str:
    crop_km = e(crop_other) if crop == "other" and crop_other else CROP_KM.get(crop or "", "—")
    crop_en = e(crop_other) if crop == "other" and crop_other else CROP_EN.get(crop or "", "—")
    plant_km = km_date(planting, weekday=False, year=True) if planting else "មិនដឹងច្បាស់"
    plant_en = en_date(planting, weekday=False, year=True) if planting else "not sure"
    return bi(
        f"📍 {place_km(d)}\n🌱 {crop_km}\n📅 ថ្ងៃដាំ៖ {plant_km}",
        f"📍 {place_en(d)}\n🌱 {crop_en}\n📅 Planting date: {plant_en}",
    )


assert set(CROP_KM) == set(CROPS)
