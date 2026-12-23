"""Offline tests: no Telegram or Gemini connection needed.

Run from the bot folder:  python -m unittest discover tests -v
"""

from __future__ import annotations

import asyncio
import json
import sys
import tempfile
import unittest
from datetime import date
from html.parser import HTMLParser
from pathlib import Path

BOT_DIR = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(BOT_DIR))

import messages as M  # noqa: E402
from advice import MATURE, NOT_PLANTED, UNKNOWN, YOUNG, choose_actions, growth_stage, harvest_case  # noqa: E402
from ai_chat import GeminiChat, Reply, farmer_context  # noqa: E402
from alerts import plan_alerts  # noqa: E402
from channel import new_rises, plan_posts, risks_on  # noqa: E402
from data import Forecasts, load_actions, load_districts, load_drivers  # noqa: E402
from matching import match_district  # noqa: E402
from storage import Storage, Subscriber  # noqa: E402

DISTRICTS = load_districts()
ACTIONS = load_actions()
DRIVERS = load_drivers()
FORECASTS = Forecasts(BOT_DIR.parent / "src" / "data" / "forecasts", DISTRICTS)
PEAM_RO = "KH1407"
LVEA_AEM = "KH0806"  # 2026: Low until 11 Aug, Watch 12-17 Aug, High from 18 Aug


class TagChecker(HTMLParser):
    """Telegram rejects messages with unbalanced HTML tags."""
    ALLOWED = {"b", "i", "code"}

    def __init__(self):
        super().__init__()
        self.stack = []

    def handle_starttag(self, tag, attrs):
        assert tag in self.ALLOWED, tag
        self.stack.append(tag)

    def handle_endtag(self, tag):
        assert self.stack and self.stack.pop() == tag, f"unbalanced </{tag}>"


def assert_valid_html(text: str) -> None:
    checker = TagChecker()
    checker.feed(text)
    assert not checker.stack, f"unclosed tags {checker.stack}"
    assert len(text) < 4096, "Telegram message too long"


class ForecastTests(unittest.TestCase):
    def test_lvea_aem_2026_story(self):
        self.assertIsNone(FORECASTS.risk(LVEA_AEM, date(2026, 8, 11)).alert_state)
        watch = FORECASTS.risk(LVEA_AEM, date(2026, 8, 12))
        self.assertEqual(watch.alert_state, "watch")
        high = FORECASTS.risk(LVEA_AEM, date(2026, 8, 18))
        self.assertEqual(high.alert_state, "high")
        self.assertEqual(len(high.days), 10)
        self.assertTrue(all(d.date > date(2026, 8, 18) for d in high.days))
        self.assertTrue(any(d.value for d in high.drivers))

    def test_calm_december_2026(self):
        for district_id in DISTRICTS:
            risk = FORECASTS.risk(district_id, date(2026, 12, 10))
            self.assertEqual(risk.risk_level, "low")
            self.assertIsNone(risk.alert_state)

    def test_off_season_has_no_forecast(self):
        self.assertIsNone(FORECASTS.risk(PEAM_RO, date(2026, 3, 1)))
        self.assertIn("July to December", M.no_forecast(date(2026, 3, 1)))

    def test_every_district_and_driver_known(self):
        for issued_on, rows in FORECASTS._issues:
            for district_id, row in rows.items():
                self.assertIn(district_id, DISTRICTS)
                for drv in row["drivers"]:
                    self.assertIn(drv["id"], DRIVERS)


class MatchingTests(unittest.TestCase):
    def check(self, text, expected_id):
        result = match_district(text, DISTRICTS)
        self.assertIsNotNone(result.exact, f"{text!r}: {result}")
        self.assertEqual(result.exact.id, expected_id)

    def test_exact(self):
        self.check("Peam Ro", PEAM_RO)
        self.check("peam ro district", PEAM_RO)
        self.check("ពាមរក៍", PEAM_RO)
        self.check("ស្រុកពាមរក៍", PEAM_RO)
        self.check("Kaoh Thum", "KH0804")
        self.check("ta khmau", "KH0811")

    def test_typo_suggests(self):
        result = match_district("Peam Roo", DISTRICTS)
        ids = [result.exact.id] if result.exact else [d.id for d in result.suggestions]
        self.assertIn(PEAM_RO, ids)

    def test_province_lists_districts(self):
        result = match_district("Kandal", DISTRICTS)
        self.assertIsNone(result.exact)
        self.assertEqual(len(result.suggestions), 11)

    def test_not_covered(self):
        result = match_district("Battambang", DISTRICTS)
        self.assertIsNone(result.exact)


class AdviceTests(unittest.TestCase):
    def test_stages(self):
        today = date(2025, 9, 15)
        self.assertEqual(growth_stage("wet_rice", date(2025, 5, 20), today)[0], MATURE)
        self.assertEqual(growth_stage("wet_rice", date(2025, 9, 1), today)[0], YOUNG)
        self.assertEqual(growth_stage("wet_rice", date(2025, 9, 25), today)[0], NOT_PLANTED)
        self.assertEqual(growth_stage("other", date(2025, 5, 1), today)[0], UNKNOWN)
        self.assertEqual(growth_stage("wet_rice", None, today)[0], UNKNOWN)

    def test_actions_from_vetted_list(self):
        for level in ("low", "medium", "high"):
            for crop in ("wet_rice", "dry_rice", "vegetables", "other", None):
                for stage in (UNKNOWN, NOT_PLANTED, YOUNG, "growing", MATURE):
                    ids = choose_actions(level, crop, stage)
                    self.assertTrue(1 <= len(ids) <= 2)
                    self.assertTrue(all(a in ACTIONS for a in ids))

    def test_watch_only_cheap_steps(self):
        self.assertEqual(choose_actions("medium", "wet_rice", MATURE, watch=True), ["move_inputs"])
        self.assertEqual(choose_actions("high", "wet_rice", MATURE, watch=True)[0], "harvest_early")

    def test_high_mature_harvests(self):
        self.assertEqual(choose_actions("high", "wet_rice", MATURE)[0], "harvest_early")
        self.assertEqual(choose_actions("high", "wet_rice", NOT_PLANTED)[0], "delay_transplant")


class MessageTests(unittest.TestCase):
    def test_all_forecasts_and_alerts_render(self):
        for today in (date(2025, 9, 1), date(2025, 10, 9), date(2026, 8, 12), date(2026, 8, 18),
                      date(2026, 9, 4), date(2026, 12, 10)):
            for district_id in DISTRICTS:
                risk = FORECASTS.risk(district_id, today)
                actions = choose_actions(risk.risk_level, "wet_rice", MATURE, watch=risk.watch)
                text = M.forecast_message(risk, today, actions, ACTIONS, DRIVERS)
                assert_valid_html(text)
                self.assertIn("chance of flooding in the next 7 days", text)
                if risk.alert_state:
                    assert_valid_html(M.alert_message(risk, today, actions, ACTIONS, DRIVERS))

    def test_harvest_answers(self):
        risk = FORECASTS.risk(LVEA_AEM, date(2026, 8, 18))
        for case in ("other_crop", "unknown_stage", "not_planted_high", "not_planted", "mature_high",
                     "mature_low", "immature_high", "immature_low"):
            assert_valid_html(M.harvest_answer(case, risk, "wet_rice", 100, ACTIONS))
        self.assertEqual(harvest_case("high", "wet_rice", MATURE), "mature_high")

    def test_static_texts(self):
        d = DISTRICTS[PEAM_RO]
        for text in (M.welcome(), M.ask_district(), M.district_suggest(), M.district_not_found(),
                     M.district_set(d), M.ask_crop(), M.ask_crop_other(), M.crop_other_note("<Mango>"),
                     M.ask_planting(), M.planting_bad(), M.subscribed(d), M.not_subscribed(), M.stopped(),
                     M.help_text(), M.prepare_checklist(), M.no_forecast(date(2025, 12, 1)), M.ai_unavailable(),
                     M.profile_summary(d, "other", "<b>x", None)):
            assert_valid_html(text)

    def test_khmer_formatting(self):
        self.assertEqual(M.km_num(83), "៨៣")
        self.assertEqual(M.km_date(date(2025, 9, 17)), "ពុធ ១៧ កញ្ញា")
        self.assertEqual(M.km_num("50,233 m³/s"), "៥០,២៣៣ m³/s")


class AlertTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.storage = Storage(Path(self.tmp.name) / "t.db")
        self.storage.save(Subscriber(1, LVEA_AEM, "wet_rice", None, date(2026, 4, 20), True))
        self.storage.save(Subscriber(2, "KH0302", "wet_rice", None, None, True))  # Chamkar Leu: stays low
        self.storage.save(Subscriber(3, LVEA_AEM, "wet_rice", None, None, False))  # unsubscribed

    def tearDown(self):
        self.storage.conn.close()
        self.tmp.cleanup()

    def plan(self, day, force=False):
        return plan_alerts(self.storage, FORECASTS, day, ACTIONS, DRIVERS, force=force)

    def kinds(self, day, force=False):
        return [(a.subscriber.chat_id, a.kind) for a in self.plan(day, force)]

    def test_watch_then_high_once_each(self):
        self.assertEqual(self.kinds(date(2026, 8, 11)), [])
        watch = self.plan(date(2026, 8, 12))
        self.assertEqual([(a.subscriber.chat_id, a.kind) for a in watch], [(1, "watch")])
        self.assertIn("FLOOD WATCH", watch[0].text)
        self.assertIn("not certain", watch[0].text)
        self.assertNotIn("Harvest early", watch[0].text)                 # Watch: cheap, safe steps only
        self.assertEqual(self.kinds(date(2026, 8, 13)), [])                # still Watch: no repeat
        high = self.plan(date(2026, 8, 18))
        self.assertEqual([(a.subscriber.chat_id, a.kind) for a in high], [(1, "high")])
        self.assertIn("FLOOD WARNING", high[0].text)
        self.assertIn("Harvest early", high[0].text)                      # rice planted 20 Apr is mature
        self.assertIn("chance of flooding in the next 7 days", high[0].text)
        self.assertEqual(self.kinds(date(2026, 8, 19)), [])                # still High: no repeat
        self.assertEqual(self.kinds(date(2026, 8, 19), force=True), [(1, "high")])
        self.assertEqual(self.kinds(date(2026, 12, 10)), [])               # calm: state resets, no message
        self.assertEqual(self.kinds(date(2026, 8, 12)), [(1, "watch")])    # rises again -> alert again


# ---------- end-to-end conversation with Telegram faked out ----------

from telegram.request import BaseRequest, RequestData  # noqa: E402


class FakeTelegram(BaseRequest):
    """Answers Bot API calls locally and records what the bot sent."""

    def __init__(self):
        self.sent: list[dict] = []
        self.msg_id = 100

    async def initialize(self):
        pass

    async def shutdown(self):
        pass

    @property
    def read_timeout(self):
        return 5

    async def do_request(self, url, method, request_data: RequestData | None = None, **kwargs):
        name = url.rsplit("/", 1)[-1]
        params = request_data.parameters if request_data else {}
        if name == "getMe":
            result = {"id": 999, "is_bot": True, "first_name": "ThaeDomnam", "username": "thaedomnam_bot",
                      "can_join_groups": True, "can_read_all_group_messages": False, "supports_inline_queries": False}
        elif name == "getChat":
            result = {"id": int(params["chat_id"]), "type": "channel", "title": "Test", "accent_color_id": 0,
                      "max_reaction_count": 1, "accepted_gift_types": {
                          "unlimited_gifts": False, "limited_gifts": False, "unique_gifts": False,
                          "premium_subscription": False, "gifts_from_channels": False}}
        elif name in ("sendMessage", "editMessageText"):
            self.sent.append({"method": name, **params})
            self.msg_id += 1
            chat_id = str(params.get("chat_id", 1))
            result = {"message_id": self.msg_id, "date": 0,
                      "chat": {"id": -1001 if chat_id.startswith("@") else int(chat_id), "type": "private"},
                      "text": params.get("text", "")}
        else:
            self.sent.append({"method": name, **params})
            result = True
        return 200, json.dumps({"ok": True, "result": result}).encode()


class ConversationTests(unittest.TestCase):
    def setUp(self):
        from config import Config
        import main as bot_main

        self.bot_main = bot_main
        self.tmp = tempfile.TemporaryDirectory()
        config = Config("123:TEST", "", "gemini-test", "gemini-backup", {42}, BOT_DIR.parent / "src" / "data" / "forecasts",
                        Path(self.tmp.name) / "t.db")
        self.fake = FakeTelegram()
        from telegram.ext import ApplicationBuilder

        builder = ApplicationBuilder.__init__  # noqa: F841  (keep linter quiet)
        original = bot_main.ApplicationBuilder

        fake = self.fake

        class PatchedBuilder(original):
            def build(self_inner):
                self_inner.request(fake).get_updates_request(FakeTelegram())
                return super().build()

        bot_main.ApplicationBuilder = PatchedBuilder
        try:
            self.app = bot_main.build_app(config)
        finally:
            bot_main.ApplicationBuilder = original
        self.update_id = 0

    def tearDown(self):
        self.app.bot_data["deps"].storage.conn.close()
        self.tmp.cleanup()

    def run_steps(self, steps):
        async def go():
            async with self.app:
                for step in steps:
                    await self.app.process_update(self.make_update(*step))
        asyncio.run(go())

    def make_update(self, kind, value, user_id=7):
        from telegram import Update

        self.update_id += 1
        user = {"id": user_id, "is_bot": False, "first_name": "Farmer"}
        chat = {"id": user_id, "type": "private"}
        if kind == "text":
            message = {"message_id": self.update_id, "date": 0, "chat": chat, "from": user, "text": value}
            if value.startswith("/"):
                message["entities"] = [{"type": "bot_command", "offset": 0, "length": len(value.split()[0])}]
            data = {"update_id": self.update_id, "message": message}
        else:  # button press
            data = {"update_id": self.update_id, "callback_query": {
                "id": str(self.update_id), "from": user, "chat_instance": "x", "data": value,
                "message": {"message_id": 1, "date": 0, "chat": chat, "from": user, "text": "q"}}}
        return Update.de_json(data, self.app.bot)

    def texts(self):
        return [m.get("text", "") for m in self.fake.sent if m["method"] == "sendMessage"]

    def test_full_flow_flood_and_dry_season(self):
        self.run_steps([
            ("text", "/setdate 2026-08-11", 42),       # admin: calm day before the Watch
            ("text", "/start"),
            ("text", "Kandal"),                         # province -> suggestions
            ("button", "d:KH0806"),                     # Lvea Aem
            ("button", "c:wet_rice"),
            ("text", "abc"),                            # bad date
            ("text", "២០/០៤/២០២៦"),                     # Khmer digits
        ])
        texts = self.texts()
        self.assertTrue(any("Did you mean" in t for t in texts))
        self.assertTrue(any("didn't understand that date" in t for t in texts))
        self.assertIn("Flood risk: Lvea Aem", texts[-1])
        for t in texts:
            assert_valid_html(t)

        n = len(self.texts())
        self.run_steps([
            ("text", "/setdate 2026-08-12", 42),       # Watch alert arrives by itself
            ("text", "/setdate 2026-08-18", 42),       # High alert arrives by itself
            ("text", M.BTN_HARVEST),
            ("text", M.BTN_PREPARE),
            ("text", "What should I do with my fertiliser?"),  # no Gemini key -> polite fallback
            ("text", "/setdate 2026-12-10", 42),              # calm season
            ("text", M.BTN_FORECAST),
            ("text", "/setdate 2026-03-01", 42),              # off season
            ("text", M.BTN_FORECAST),
        ])
        later = self.texts()[n:]
        self.assertIn("FLOOD WATCH: Lvea Aem", later[0])
        self.assertIn("Private alerts to farmers: 1 (Watch 1, High 0)", later[1])
        self.assertIn("FLOOD WARNING: Lvea Aem", later[2])
        self.assertIn("Private alerts to farmers: 1 (Watch 0, High 1)", later[3])
        self.assertIn("Yes", later[4])
        self.assertIn("How to prepare", later[5])
        self.assertIn("can't answer", later[6])
        self.assertIn("Private alerts to farmers: 0", later[7])
        self.assertIn("Low", later[8])
        self.assertIn("1% chance of flooding", later[8])
        self.assertIn("July to December", later[10])
        for t in later:
            assert_valid_html(t)

    def test_admin_commands_need_admin(self):
        self.run_steps([("text", "/setdate 2025-09-16", 7)])
        self.assertEqual(self.texts(), [])

    def test_alert_sent_on_setdate(self):
        self.run_steps([
            ("text", "/setdate 2026-12-10", 42),
            ("text", "/start"), ("text", "Lvea Aem"), ("button", "c:other"), ("text", "Mango"),
            ("text", "/setdate 2026-08-18", 42),
        ])
        texts = self.texts()
        self.assertTrue(any("can't give crop-specific advice" in t for t in texts))
        self.assertTrue(any("FLOOD WARNING: Lvea Aem" in t for t in texts))
        self.assertIn("Private alerts to farmers: 1", texts[-1])

    def test_unknown_district_and_none(self):
        self.run_steps([("text", "/start"), ("text", "Battambang")])
        self.assertIn("isn't covered", self.texts()[-1])


class ChannelTests(unittest.TestCase):
    def kinds(self, day):
        return [p.kind for p in plan_posts(FORECASTS, day, ACTIONS, "test_bot")]

    def test_schedule(self):
        self.assertEqual(self.kinds(date(2026, 8, 12)), ["alert"])      # Wednesday, risk rises
        self.assertEqual(self.kinds(date(2026, 8, 13)), [])             # nothing new
        self.assertEqual(self.kinds(date(2026, 8, 17)), ["summary"])    # Monday
        self.assertEqual(self.kinds(date(2026, 12, 14)), ["summary"])   # calm Monday: still posted
        self.assertEqual(self.kinds(date(2026, 1, 1)), ["season_end"])
        self.assertEqual(self.kinds(date(2026, 3, 2)), [])              # Monday, off season
        self.assertEqual(self.kinds(date(2026, 12, 21)), [])            # Monday, but no forecast issued that day

    def test_one_alert_lists_every_rise(self):
        text = plan_posts(FORECASTS, date(2026, 8, 12), ACTIONS, "test_bot")[0].text
        for risk in new_rises(FORECASTS, date(2026, 8, 12)):
            self.assertIn(risk.district.name_en, text)
        self.assertIn("Lvea Aem", text)

    def test_no_repeat_within_a_week(self):
        rank = {None: 0, "watch": 1, "high": 2}
        for issued_on, _ in FORECASTS._issues:
            for risk in new_rises(FORECASTS, issued_on):
                for back in range(1, 8):
                    old = risks_on(FORECASTS, date.fromordinal(issued_on.toordinal() - back)).get(risk.district.id)
                    self.assertTrue(old is None or rank[old.alert_state] < rank[risk.alert_state])

    def test_every_post_renders(self):
        for issued_on, _ in FORECASTS._issues:
            for post in plan_posts(FORECASTS, issued_on, ACTIONS, "test_bot", demo=True):
                assert_valid_html(post.text)
                self.assertIn("Demo", post.text)


class ChannelPostingTests(ConversationTests):
    """The same bot with a channel set. (Also re-runs the conversation tests, which must not change.)"""

    def use_channel(self, channel_id):
        import dataclasses

        d = self.app.bot_data["deps"]
        d.config = dataclasses.replace(d.config, channel_id=channel_id)

    def channel_texts(self, channel_id):
        return [m["text"] for m in self.fake.sent if m["method"] == "sendMessage" and str(m["chat_id"]) == channel_id]

    def test_private_channel_posts_once(self):
        self.use_channel("-100123")
        self.run_steps([("text", "/setdate 2026-08-12", 42), ("text", "/setdate 2026-08-12", 42)])
        posts = self.channel_texts("-100123")
        self.assertEqual(len(posts), 1)
        self.assertIn("@thaedomnam_bot", posts[0])
        self.assertNotIn("Demo", posts[0])
        self.assertIn("already posted", self.texts()[-1])

    def test_public_channel_marks_demo(self):
        self.use_channel("@test")
        self.run_steps([("text", "/setdate 2026-08-12", 42), ("text", "/postchannel", 42),
                        ("text", "/postchannel summary", 42)])
        posts = self.channel_texts("@test")
        self.assertEqual(len(posts), 3)
        self.assertTrue(all("Demo, not a live warning" in p for p in posts))
        self.assertIn("Weekly flood summary", posts[2])

    def test_only_admins_can_post(self):
        self.use_channel("-100123")
        self.run_steps([("text", "/postchannel summary", 7)])
        self.assertEqual(self.fake.sent, [])

    def test_admin_gets_channel_id(self):
        from telegram import Update

        def update(user_id):
            bot = {"id": 999, "is_bot": True, "first_name": "ThaeDomnam"}
            rights = {k: False for k in ("can_be_edited", "is_anonymous", "can_manage_chat", "can_delete_messages",
                                         "can_manage_video_chats", "can_restrict_members", "can_promote_members",
                                         "can_change_info", "can_invite_users", "can_post_stories",
                                         "can_edit_stories", "can_delete_stories")}
            return Update.de_json({"update_id": 1, "my_chat_member": {
                "chat": {"id": -100555, "type": "channel", "title": "A & B"}, "date": 0,
                "from": {"id": user_id, "is_bot": False, "first_name": "X"},
                "old_chat_member": {"user": bot, "status": "left"},
                "new_chat_member": {"user": bot, "status": "administrator", **rights}}}, self.app.bot)

        async def go():
            async with self.app:
                await self.app.process_update(update(7))
                await self.app.process_update(update(42))
        asyncio.run(go())
        self.assertEqual(len(self.texts()), 1)
        self.assertIn("TELEGRAM_CHANNEL_ID=-100555", self.texts()[0])


class GeminiTests(unittest.TestCase):
    def test_context_and_fake_client(self):
        sub = Subscriber(1, LVEA_AEM, "wet_rice", None, date(2026, 4, 20), True)
        today = date(2026, 8, 12)
        ctx = farmer_context(sub, FORECASTS.risk(LVEA_AEM, today), today, ACTIONS, DRIVERS)
        self.assertIn("Lvea Aem", ctx)
        self.assertIn("Flood watch: YES", ctx)
        self.assertIn("+73%", ctx)
        self.assertIn("mature", ctx)

        class FakeModels:
            async def generate_content(self, **kwargs):
                self.kwargs = kwargs
                return type("R", (), {"parsed": Reply(km="សួស្តី", en="Hello"), "text": ""})()

        chat = GeminiChat("", "m")
        chat.client = type("C", (), {"aio": type("A", (), {"models": FakeModels()})()})()
        reply = asyncio.run(chat.answer("hi", ctx, [{"role": "user", "text": "a"}, {"role": "model", "text": "b"}]))
        self.assertEqual(reply.en, "Hello")


class GeminiFallbackTests(unittest.TestCase):
    """Busy model (503): retry once, then the backup model; a wrong key (403) stops at once."""

    def make_chat(self, outcomes):
        import ai_chat
        from google.genai import errors

        ai_chat.RETRY_PAUSE = 0  # no waiting in tests
        calls = []

        class FakeModels:
            async def generate_content(self, model, **kwargs):
                calls.append(model)
                outcome = outcomes[model].pop(0)
                if isinstance(outcome, int):
                    raise (errors.ServerError if outcome >= 500 else errors.ClientError)(
                        outcome, {"error": {"code": outcome, "message": "x", "status": "X"}})
                return type("R", (), {"parsed": Reply(km=outcome, en=outcome), "text": ""})()

        chat = GeminiChat("", "main-model", "backup-model")
        chat.client = type("C", (), {"aio": type("A", (), {"models": FakeModels()})()})()
        return chat, calls

    def ask(self, chat):
        return asyncio.run(chat.answer("q", "context", []))

    def test_busy_then_ok_same_model(self):
        chat, calls = self.make_chat({"main-model": [503, "ok"], "backup-model": []})
        self.assertEqual(self.ask(chat).en, "ok")
        self.assertEqual(calls, ["main-model", "main-model"])

    def test_busy_twice_uses_backup(self):
        chat, calls = self.make_chat({"main-model": [503, 503], "backup-model": ["backup"]})
        self.assertEqual(self.ask(chat).en, "backup")
        self.assertEqual(calls, ["main-model", "main-model", "backup-model"])

    def test_everything_busy_returns_none(self):
        chat, calls = self.make_chat({"main-model": [503, 429], "backup-model": [503, 503]})
        self.assertIsNone(self.ask(chat))
        self.assertEqual(len(calls), 4)

    def test_wrong_key_does_not_retry(self):
        chat, calls = self.make_chat({"main-model": [403], "backup-model": ["never"]})
        self.assertIsNone(self.ask(chat))
        self.assertEqual(calls, ["main-model"])

    def test_same_model_twice_listed_once(self):
        self.assertEqual(GeminiChat("", "a", "a").models, ["a"])


if __name__ == "__main__":
    unittest.main()
