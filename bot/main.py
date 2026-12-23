"""ThaeDomnam Telegram bot: Khmer flood alerts and flood-preparation chat for farmers.

Run:  python main.py      (settings in bot/.env, see README.md)
"""

from __future__ import annotations

import logging
import re
import warnings
from datetime import date, datetime, timedelta, timezone
from html import escape

from telegram import (BotCommand, InlineKeyboardButton, InlineKeyboardMarkup, KeyboardButton,
                      ReplyKeyboardMarkup, ReplyKeyboardRemove, Update)
from telegram.constants import ChatAction, ChatType, ParseMode
from telegram.error import Forbidden
from telegram.warnings import PTBUserWarning
from telegram.ext import (Application, ApplicationBuilder, CallbackQueryHandler, ChatMemberHandler, CommandHandler,
                          ContextTypes, ConversationHandler, MessageHandler, filters)

import messages as M
from advice import choose_actions, growth_stage, harvest_case
from ai_chat import GeminiChat, farmer_context
from alerts import plan_alerts
from channel import plan_posts, summary_post
from config import Config, load_config
from data import Forecasts, load_actions, load_districts, load_drivers
from matching import match_district
from storage import Storage, Subscriber

# Mixing button and text steps in one conversation is intended here.
warnings.filterwarnings("ignore", message=".*per_message.*", category=PTBUserWarning)

logging.basicConfig(format="%(asctime)s %(levelname)s %(name)s: %(message)s", level=logging.INFO)
logging.getLogger("httpx").setLevel(logging.WARNING)
log = logging.getLogger("thaedomnam")

CAMBODIA_TZ = timezone(timedelta(hours=7))

# Conversation states
DISTRICT, DISTRICT_PICK, CROP, CROP_OTHER, PLANTING = range(5)
# Which flow the conversation is in
FULL, ONLY_DISTRICT, ONLY_CROP = "full", "district", "crop"


# ---------- shared helpers ----------

class Deps:
    """Everything the handlers need, stored in application.bot_data['deps']."""

    def __init__(self, config: Config):
        self.config = config
        self.storage = Storage(config.db_path)
        self.districts = load_districts()
        self.actions = load_actions()
        self.drivers = load_drivers()
        self.forecasts = Forecasts(config.forecast_dir, self.districts)
        self.chat = GeminiChat(config.gemini_api_key, config.gemini_model, config.gemini_fallback_model)

    def today(self) -> date:
        return self.storage.demo_date() or datetime.now(CAMBODIA_TZ).date()


def deps(context: ContextTypes.DEFAULT_TYPE) -> Deps:
    return context.application.bot_data["deps"]


def main_keyboard() -> ReplyKeyboardMarkup:
    return ReplyKeyboardMarkup(
        [[KeyboardButton(M.BTN_FORECAST)], [KeyboardButton(M.BTN_HARVEST), KeyboardButton(M.BTN_PREPARE)]],
        resize_keyboard=True,
        input_field_placeholder="សួរសំណួរ · Ask a question",
    )


async def reply(update: Update, text: str, **kwargs) -> None:
    await update.effective_message.reply_text(text, parse_mode=ParseMode.HTML, **kwargs)


def get_sub(d: Deps, chat_id: int) -> Subscriber:
    return d.storage.get(chat_id) or Subscriber(chat_id=chat_id)


def parse_date(text: str) -> date | None:
    """Accept 15/07/2025, 15-7-2025, 15.07.25, 2025-07-15, also with Khmer digits."""
    text = "".join(str(M.KM_DIGITS.index(c)) if c in M.KM_DIGITS else c for c in text.strip())
    m = re.fullmatch(r"(\d{4})-(\d{1,2})-(\d{1,2})", text)
    if m:
        y, mo, d = map(int, m.groups())
    else:
        m = re.fullmatch(r"(\d{1,2})\s*[/.\-]\s*(\d{1,2})\s*[/.\-]\s*(\d{2}|\d{4})", text)
        if not m:
            return None
        d, mo, y = map(int, m.groups())
        y += 2000 if y < 100 else 0
    try:
        return date(y, mo, d)
    except ValueError:
        return None


async def send_forecast_or_alert(update: Update, context: ContextTypes.DEFAULT_TYPE, sub: Subscriber) -> None:
    """After subscribing: send an alert right away if the district is High, otherwise the forecast."""
    d = deps(context)
    today = d.today()
    alerts = plan_alerts(d.storage, d.forecasts, today, d.actions, d.drivers, only=[sub])
    if alerts:
        await reply(update, alerts[0].text, reply_markup=main_keyboard())
    else:
        await send_forecast(update, context, sub)


async def send_forecast(update: Update, context: ContextTypes.DEFAULT_TYPE, sub: Subscriber) -> None:
    d = deps(context)
    today = d.today()
    risk = d.forecasts.risk(sub.district_id, today)
    if risk is None:
        await reply(update, M.no_forecast(today), reply_markup=main_keyboard())
        return
    stage, _ = growth_stage(sub.crop, sub.planting_date, today)
    action_ids = choose_actions(risk.risk_level, sub.crop, stage, watch=risk.watch)
    await reply(update, M.forecast_message(risk, today, action_ids, d.actions, d.drivers),
                reply_markup=main_keyboard())


# ---------- subscription conversation ----------

async def start(update: Update, context: ContextTypes.DEFAULT_TYPE) -> int:
    context.user_data["flow"] = FULL
    context.user_data.pop("history", None)
    await reply(update, M.welcome(), reply_markup=ReplyKeyboardRemove())
    await reply(update, M.ask_district())
    return DISTRICT


async def change_district(update: Update, context: ContextTypes.DEFAULT_TYPE) -> int:
    if not get_sub(deps(context), update.effective_chat.id).subscribed:
        return await start(update, context)
    context.user_data["flow"] = ONLY_DISTRICT
    await reply(update, M.ask_district(), reply_markup=ReplyKeyboardRemove())
    return DISTRICT


async def change_crop(update: Update, context: ContextTypes.DEFAULT_TYPE) -> int:
    if not get_sub(deps(context), update.effective_chat.id).subscribed:
        return await start(update, context)
    context.user_data["flow"] = ONLY_CROP
    return await ask_crop(update, context)


async def district_typed(update: Update, context: ContextTypes.DEFAULT_TYPE) -> int:
    d = deps(context)
    result = match_district(update.message.text, d.districts)
    if result.exact:
        return await district_chosen(update, context, result.exact.id)
    if result.suggestions:
        buttons = [[InlineKeyboardButton(f"{x.name_km} · {x.name_en} ({x.province_en})", callback_data=f"d:{x.id}")]
                   for x in result.suggestions]
        buttons.append([InlineKeyboardButton(M.BTN_NONE, callback_data="d:none")])
        await reply(update, M.district_suggest(), reply_markup=InlineKeyboardMarkup(buttons))
        return DISTRICT_PICK
    await reply(update, M.district_not_found())
    return DISTRICT


async def district_picked(update: Update, context: ContextTypes.DEFAULT_TYPE) -> int:
    query = update.callback_query
    await query.answer()
    await query.edit_message_reply_markup(None)
    choice = query.data.split(":", 1)[1]
    if choice == "none" or choice not in deps(context).districts:
        await reply(update, M.district_not_found())
        return DISTRICT
    return await district_chosen(update, context, choice)


async def district_chosen(update: Update, context: ContextTypes.DEFAULT_TYPE, district_id: str) -> int:
    d = deps(context)
    sub = get_sub(d, update.effective_chat.id)
    if sub.district_id != district_id:
        sub.last_alert_level = None  # new district: alert again if it is High
    sub.district_id = district_id
    d.storage.save(sub)
    await reply(update, M.district_set(d.districts[district_id]))
    if context.user_data.get("flow") == ONLY_DISTRICT:
        await send_forecast_or_alert(update, context, sub)
        return ConversationHandler.END
    return await ask_crop(update, context)


async def ask_crop(update: Update, context: ContextTypes.DEFAULT_TYPE) -> int:
    buttons = [[InlineKeyboardButton(M.crop_button(c), callback_data=f"c:{c}")]
               for c in ("wet_rice", "dry_rice", "vegetables", "other")]
    await reply(update, M.ask_crop(), reply_markup=InlineKeyboardMarkup(buttons))
    return CROP


async def crop_picked(update: Update, context: ContextTypes.DEFAULT_TYPE) -> int:
    query = update.callback_query
    await query.answer()
    crop = query.data.split(":", 1)[1]
    await query.edit_message_text(f"🌱 {M.crop_button(crop)}")
    d = deps(context)
    sub = get_sub(d, update.effective_chat.id)
    sub.crop = crop
    if crop != "other":
        sub.crop_other = None
    d.storage.save(sub)
    if crop == "other":
        await reply(update, M.ask_crop_other())
        return CROP_OTHER
    buttons = InlineKeyboardMarkup([[InlineKeyboardButton(M.BTN_NOT_SURE, callback_data="p:unknown")]])
    await reply(update, M.ask_planting(), reply_markup=buttons)
    return PLANTING


async def crop_other_typed(update: Update, context: ContextTypes.DEFAULT_TYPE) -> int:
    d = deps(context)
    sub = get_sub(d, update.effective_chat.id)
    sub.crop_other = update.message.text.strip()[:60]
    sub.planting_date = None
    d.storage.save(sub)
    await reply(update, M.crop_other_note(sub.crop_other))
    return await finish(update, context, sub)


async def planting_typed(update: Update, context: ContextTypes.DEFAULT_TYPE) -> int:
    planting = parse_date(update.message.text)
    if planting is None:
        await reply(update, M.planting_bad())
        return PLANTING
    d = deps(context)
    sub = get_sub(d, update.effective_chat.id)
    sub.planting_date = planting
    d.storage.save(sub)
    return await finish(update, context, sub)


async def planting_unknown(update: Update, context: ContextTypes.DEFAULT_TYPE) -> int:
    query = update.callback_query
    await query.answer()
    await query.edit_message_reply_markup(None)
    d = deps(context)
    sub = get_sub(d, update.effective_chat.id)
    sub.planting_date = None
    d.storage.save(sub)
    return await finish(update, context, sub)


async def finish(update: Update, context: ContextTypes.DEFAULT_TYPE, sub: Subscriber) -> int:
    d = deps(context)
    district = d.districts[sub.district_id]
    summary = M.profile_summary(district, sub.crop, sub.crop_other, sub.planting_date)
    if context.user_data.get("flow") == ONLY_CROP:
        await reply(update, "✅\n" + summary, reply_markup=main_keyboard())
        return ConversationHandler.END
    sub.subscribed = True
    d.storage.save(sub)
    await reply(update, M.subscribed(district) + "\n\n" + summary, reply_markup=main_keyboard())
    await send_forecast_or_alert(update, context, sub)
    return ConversationHandler.END


async def cancel(update: Update, context: ContextTypes.DEFAULT_TYPE) -> int:
    sub = deps(context).storage.get(update.effective_chat.id)
    if sub and sub.subscribed:
        await reply(update, "👌", reply_markup=main_keyboard())
    else:
        await reply(update, M.not_subscribed(), reply_markup=ReplyKeyboardRemove())
    return ConversationHandler.END


# ---------- buttons and commands for subscribers ----------

async def require_sub(update: Update, context: ContextTypes.DEFAULT_TYPE) -> Subscriber | None:
    sub = deps(context).storage.get(update.effective_chat.id)
    if not sub or not sub.subscribed or not sub.district_id:
        await reply(update, M.not_subscribed())
        return None
    return sub


async def forecast_cmd(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    if sub := await require_sub(update, context):
        await send_forecast(update, context, sub)


async def harvest_btn(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    sub = await require_sub(update, context)
    if not sub:
        return
    d = deps(context)
    today = d.today()
    risk = d.forecasts.risk(sub.district_id, today)
    stage, days = growth_stage(sub.crop, sub.planting_date, today)
    case = harvest_case(risk.risk_level if risk else "low", sub.crop, stage)
    text = M.harvest_answer(case, risk, sub.crop, days, d.actions)
    await reply(update, text, reply_markup=main_keyboard())


async def prepare_btn(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    await reply(update, M.prepare_checklist(), reply_markup=main_keyboard())


async def help_cmd(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    await reply(update, M.help_text(), reply_markup=main_keyboard())


async def stop_cmd(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    d = deps(context)
    sub = d.storage.get(update.effective_chat.id)
    if sub:
        sub.subscribed = False
        d.storage.save(sub)
    await reply(update, M.stopped(), reply_markup=ReplyKeyboardRemove())


async def myid_cmd(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    await reply(update, f"Your Telegram user ID: <code>{update.effective_user.id}</code>")


async def free_text(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    """Anything typed that isn't a button: answered by Gemini."""
    sub = await require_sub(update, context)
    if not sub:
        return
    d = deps(context)
    if not d.chat.enabled:
        await reply(update, M.ai_unavailable(), reply_markup=main_keyboard())
        return
    await context.bot.send_chat_action(update.effective_chat.id, ChatAction.TYPING)
    today = d.today()
    risk = d.forecasts.risk(sub.district_id, today)
    question = update.message.text.strip()[:1000]
    history = context.user_data.setdefault("history", [])
    answer = await d.chat.answer(question, farmer_context(sub, risk, today, d.actions, d.drivers), history)
    if answer is None:
        await reply(update, M.ai_unavailable(), reply_markup=main_keyboard())
        return
    history += [{"role": "user", "text": question}, {"role": "model", "text": f"{answer.km}\n{answer.en}"}]
    del history[:-12]
    await reply(update, M.bi(escape(answer.km, quote=False), escape(answer.en, quote=False)),
                reply_markup=main_keyboard())


# ---------- admin commands ----------

def is_admin(update: Update, context: ContextTypes.DEFAULT_TYPE) -> bool:
    return update.effective_user is not None and update.effective_user.id in deps(context).config.admin_ids


async def send_planned(context: ContextTypes.DEFAULT_TYPE, planned) -> int:
    d = deps(context)
    sent = 0
    for alert in planned:
        try:
            await context.bot.send_message(alert.subscriber.chat_id, alert.text, parse_mode=ParseMode.HTML,
                                           reply_markup=main_keyboard())
            sent += 1
        except Forbidden:  # the user blocked the bot
            alert.subscriber.subscribed = False
            d.storage.save(alert.subscriber)
        except Exception:
            log.exception("Could not send alert to %s", alert.subscriber.chat_id)
    return sent


async def channel_is_public(context: ContextTypes.DEFAULT_TYPE) -> bool:
    channel_id = deps(context).config.channel_id
    if channel_id.startswith("@"):
        return True
    try:
        return bool((await context.bot.get_chat(channel_id)).username)
    except Exception:
        log.warning("Could not check whether the channel is public; treating it as public")
        return True


async def post_to_channel(context: ContextTypes.DEFAULT_TYPE, force: bool = False, summary: bool = False) -> str:
    """Send today's channel posts and return a short result for the admin.

    A post goes out once per date unless force=True. On a public channel, posts for a /setdate date are marked
    as a demo so nobody takes them for a real warning; a private channel gets them unmarked (for recording).
    """
    d = deps(context)
    if not d.config.channel_id:
        return "not set up"
    today = d.today()
    demo = d.storage.demo_date() is not None and await channel_is_public(context)
    args = (d.forecasts, today, d.actions, context.bot.username, demo)
    if summary:
        posts = [post] if (post := summary_post(*args)) else []
    else:
        posts = plan_posts(*args)
    if not posts:
        return "nothing to post for this date"
    results = []
    for post in posts:
        key = f"channel:{post.kind}:{today.isoformat()}"
        if not force and d.storage.get_setting(key):
            results.append(f"{post.kind} already posted (/postchannel sends it again)")
            continue
        try:
            await context.bot.send_message(d.config.channel_id, post.text, parse_mode=ParseMode.HTML)
        except Exception as error:
            log.exception("Could not post to the channel")
            results.append(f"{post.kind} FAILED ({escape(str(error), quote=False)})")
            continue
        d.storage.set_setting(key, "1")
        results.append(f"{post.kind} posted")
    return ", ".join(results)


async def postchannel_cmd(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    """/postchannel: send this date's channel posts again. /postchannel summary: the summary, on any day."""
    if not is_admin(update, context):
        return
    summary = " ".join(context.args).strip().lower() == "summary"
    await reply(update, f"Channel: {await post_to_channel(context, force=True, summary=summary)}.")


async def added_to_channel(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    """When an admin makes the bot an admin of a channel, tell them the ID to put in .env."""
    change = update.my_chat_member
    if change.chat.type != ChatType.CHANNEL or change.new_chat_member.status != "administrator":
        return
    if not is_admin(update, context):
        return
    log.info("Added to channel %s, ID %s", change.chat.title, change.chat.id)
    try:
        await context.bot.send_message(
            change.from_user.id,
            f"📣 Added to the channel <b>{escape(change.chat.title or '', quote=False)}</b>. Put this line in "
            f"bot/.env and restart the bot:\n<code>TELEGRAM_CHANNEL_ID={change.chat.id}</code>",
            parse_mode=ParseMode.HTML)
    except Exception:
        log.exception("Could not send the channel ID to the admin")


async def setdate_cmd(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    if not is_admin(update, context):
        return
    d = deps(context)
    arg = " ".join(context.args).strip().lower()
    if arg in {"today", "reset", "real"}:
        d.storage.set_setting("demo_date", None)
    else:
        new_date = parse_date(arg)
        if new_date is None:
            await reply(update, "Usage: <code>/setdate 2025-09-15</code> or <code>/setdate 15/09/2025</code>. "
                                "<code>/setdate today</code> goes back to the real date.")
            return
        d.storage.set_setting("demo_date", new_date.isoformat())
    today = d.today()
    planned = plan_alerts(d.storage, d.forecasts, today, d.actions, d.drivers)
    sent = await send_planned(context, planned)
    channel = await post_to_channel(context)
    has_forecast = d.forecasts.issue_for(today) is not None
    await reply(update, f"🗓 Bot date: <b>{M.en_date(today, year=True)}</b>"
                        f"{'' if d.storage.demo_date() else ' (real date)'}.\n"
                        f"Forecast available: {'yes' if has_forecast else 'NO'}. Private alerts to farmers: {sent}"
                        f" (Watch {sum(p.kind == 'watch' for p in planned)}, High {sum(p.kind == 'high' for p in planned)}).\n"
                        f"Channel: {channel}.")


async def date_cmd(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    if not is_admin(update, context):
        return
    d = deps(context)
    demo = d.storage.demo_date()
    await reply(update, f"🗓 Bot date: <b>{M.en_date(d.today(), year=True)}</b> ({'set with /setdate' if demo else 'real date'}).")


async def sendalerts_cmd(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    """Send the alert again to everyone in a High district (handy for re-recording)."""
    if not is_admin(update, context):
        return
    d = deps(context)
    planned = plan_alerts(d.storage, d.forecasts, d.today(), d.actions, d.drivers, force=True)
    sent = await send_planned(context, planned)
    await reply(update, f"Private alerts to farmers: {sent}.")


async def stats_cmd(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    if not is_admin(update, context):
        return
    d = deps(context)
    subs = d.storage.subscribers()
    today = d.today()
    states = [r.alert_state if (r := d.forecasts.risk(s.district_id, today)) else None for s in subs]
    await reply(update, f"Subscribers: {len(subs)}. Today: {states.count('high')} in High, "
                        f"{states.count('watch')} on Watch.\n"
                        f"Forecasts: {M.en_date(d.forecasts.first, False, True)} – {M.en_date(d.forecasts.latest, False, True)}. AI chat: {'on' if d.chat.enabled else 'off (no key)'}.")


async def on_error(update: object, context: ContextTypes.DEFAULT_TYPE) -> None:
    log.exception("Error while handling an update", exc_info=context.error)


async def post_init(app: Application) -> None:
    await app.bot.set_my_commands([
        BotCommand("start", "ចុះឈ្មោះ · Subscribe"),
        BotCommand("forecast", "ការព្យាករ · My forecast"),
        BotCommand("district", "ប្តូរស្រុក · Change district"),
        BotCommand("crop", "ប្តូរដំណាំ · Change crop"),
        BotCommand("help", "ជំនួយ · Help"),
        BotCommand("stop", "ឈប់ទទួលការព្រមាន · Stop alerts"),
    ])


# ---------- wiring ----------

def build_app(config: Config) -> Application:
    app = ApplicationBuilder().token(config.telegram_token).post_init(post_init).build()
    app.bot_data["deps"] = Deps(config)

    text = filters.TEXT & ~filters.COMMAND
    conversation = ConversationHandler(
        entry_points=[CommandHandler("start", start), CommandHandler("district", change_district),
                      CommandHandler("crop", change_crop)],
        states={
            DISTRICT: [MessageHandler(text, district_typed)],
            DISTRICT_PICK: [CallbackQueryHandler(district_picked, pattern=r"^d:"), MessageHandler(text, district_typed)],
            CROP: [CallbackQueryHandler(crop_picked, pattern=r"^c:")],
            CROP_OTHER: [MessageHandler(text, crop_other_typed)],
            PLANTING: [CallbackQueryHandler(planting_unknown, pattern=r"^p:unknown$"),
                       MessageHandler(text, planting_typed)],
        },
        fallbacks=[CommandHandler("cancel", cancel), CommandHandler("start", start)],
        allow_reentry=True,
    )
    app.add_handler(conversation)
    for name, handler in [("forecast", forecast_cmd), ("help", help_cmd), ("stop", stop_cmd), ("myid", myid_cmd),
                          ("setdate", setdate_cmd), ("date", date_cmd), ("sendalerts", sendalerts_cmd),
                          ("postchannel", postchannel_cmd), ("stats", stats_cmd)]:
        app.add_handler(CommandHandler(name, handler))
    app.add_handler(MessageHandler(filters.Text([M.BTN_FORECAST]), forecast_cmd))
    app.add_handler(MessageHandler(filters.Text([M.BTN_HARVEST]), harvest_btn))
    app.add_handler(MessageHandler(filters.Text([M.BTN_PREPARE]), prepare_btn))
    app.add_handler(MessageHandler(text, free_text))
    app.add_handler(ChatMemberHandler(added_to_channel, ChatMemberHandler.MY_CHAT_MEMBER))
    app.add_error_handler(on_error)
    return app


def main() -> None:
    config = load_config()
    if not config.telegram_token:
        raise SystemExit("TELEGRAM_BOT_TOKEN is missing. Copy .env.example to .env and fill it in (see README.md).")
    if not config.gemini_api_key:
        log.warning("GEMINI_API_KEY is missing: typed questions will get a 'can't answer' reply.")
    if not config.admin_ids:
        log.warning("ADMIN_IDS is empty: /setdate and /sendalerts are disabled. Use /myid to find your ID.")
    app = build_app(config)
    log.info("ThaeDomnam bot running. Press Ctrl+C to stop.")
    app.run_polling(allowed_updates=Update.ALL_TYPES)


if __name__ == "__main__":
    main()
