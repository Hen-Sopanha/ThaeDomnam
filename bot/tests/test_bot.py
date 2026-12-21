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
from data import Forecasts, load_actions, load_districts, load_drivers  # noqa: E402
from matching import match_district  # noqa: E402
from storage import Storage, Subscriber  # noqa: E402

DISTRICTS = load_districts()
ACTIONS = load_actions()
DRIVERS = load_drivers()
FORECASTS = Forecasts(BOT_DIR / "data" / "forecasts.json", DISTRICTS)
PEAM_RO = "KH1407"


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
    def test_flood_season(self):
        risk = FORECASTS.risk(PEAM_RO, date(2025, 9, 15))
        self.assertEqual(risk.risk_level, "high")
        self.assertTrue(all(d.date > date(2025, 9, 15) for d in risk.days))
        self.assertEqual(len(risk.days), 10)

    def test_before_high(self):
        self.assertNotEqual(FORECASTS.risk(PEAM_RO, date(2025, 9, 13)).risk_level, "high")

    def test_dry_season_low_everywhere(self):
        for district_id in DISTRICTS:
            self.assertEqual(FORECASTS.risk(district_id, date(2026, 2, 10)).risk_level, "low")

    def test_gap_has_no_forecast(self):
        self.assertIsNone(FORECASTS.risk(PEAM_RO, date(2025, 12, 1)))

    def test_website_current_forecast_included(self):
        self.assertEqual(FORECASTS.risk(PEAM_RO, date(2026, 11, 23)).risk_level, "high")

    def test_every_district_and_driver_known(self):
        raw = json.loads((BOT_DIR / "data" / "forecasts.json").read_text(encoding="utf-8"))
        for issue in raw["issues"]:
            for row in issue["districts"]:
                self.assertIn(row["district_id"], DISTRICTS)
                for drv in row["drivers"]:
                    self.assertIn(drv, DRIVERS)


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

    def test_high_mature_harvests(self):
        self.assertEqual(choose_actions("high", "wet_rice", MATURE)[0], "harvest_early")
        self.assertEqual(choose_actions("high", "wet_rice", NOT_PLANTED)[0], "delay_transplant")


class MessageTests(unittest.TestCase):
    def test_all_forecasts_and_alerts_render(self):
        for today in (date(2025, 9, 1), date(2025, 9, 16), date(2025, 10, 15), date(2026, 2, 10), date(2026, 11, 23)):
            for district_id in DISTRICTS:
                risk = FORECASTS.risk(district_id, today)
                actions = choose_actions(risk.risk_level, "wet_rice", MATURE)
                assert_valid_html(M.forecast_message(risk, today, actions, ACTIONS, DRIVERS, True))
                assert_valid_html(M.alert_message(risk, today, actions, ACTIONS, DRIVERS, True))

    def test_harvest_answers(self):
        risk = FORECASTS.risk(PEAM_RO, date(2025, 9, 15))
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


class AlertTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.storage = Storage(Path(self.tmp.name) / "t.db")
        self.storage.save(Subscriber(1, PEAM_RO, "wet_rice", None, date(2025, 5, 20), True))
        self.storage.save(Subscriber(2, "KH0301", "wet_rice", None, None, True))  # Batheay: stays low
        self.storage.save(Subscriber(3, PEAM_RO, "wet_rice", None, None, False))  # unsubscribed

    def tearDown(self):
        self.storage.conn.close()
        self.tmp.cleanup()

    def plan(self, day, force=False):
        return plan_alerts(self.storage, FORECASTS, day, ACTIONS, DRIVERS, True, force=force)

    def test_alert_once_per_high_period(self):
        self.assertEqual(self.plan(date(2025, 9, 13)), [])
        first = self.plan(date(2025, 9, 15))
        self.assertEqual([a.subscriber.chat_id for a in first], [1])
        self.assertIn("ប្រមូលផល", first[0].text)  # mature rice -> harvest early
        self.assertEqual(self.plan(date(2025, 9, 16)), [])          # still High: no repeat
        self.assertEqual(len(self.plan(date(2025, 9, 16), force=True)), 1)
        self.assertEqual(self.plan(date(2026, 2, 10)), [])          # dry season resets state
        self.assertEqual(len(self.plan(date(2025, 9, 15))), 1)      # High again -> alert again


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
        elif name in ("sendMessage", "editMessageText"):
            self.sent.append({"method": name, **params})
            self.msg_id += 1
            result = {"message_id": self.msg_id, "date": 0, "chat": {"id": int(params.get("chat_id", 1)), "type": "private"},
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
        config = Config("123:TEST", "", "gemini-test", {42}, BOT_DIR / "data" / "forecasts.json",
                        Path(self.tmp.name) / "t.db", None)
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
            ("text", "/setdate 2025-09-16", 42),       # admin sets flood season (not subscribed yet)
            ("text", "/start"),
            ("text", "Kandal"),                         # province -> suggestions
            ("button", "d:KH0804"),                     # Kaoh Thum
            ("button", "c:wet_rice"),
            ("text", "abc"),                            # bad date
            ("text", "២០/០៥/២០២៥"),                     # Khmer digits
        ])
        texts = self.texts()
        self.assertTrue(any("Did you mean" in t for t in texts))
        self.assertTrue(any("didn't understand that date" in t for t in texts))
        self.assertTrue(any("FLOOD WARNING: Kaoh Thum" in t for t in texts), texts[-1])
        for t in texts:
            assert_valid_html(t)

        n = len(self.texts())
        self.run_steps([
            ("text", M.BTN_HARVEST),
            ("text", M.BTN_PREPARE),
            ("text", "What should I do with my fertiliser?"),  # no Gemini key -> polite fallback
            ("text", "/setdate 2026-02-10", 42),              # dry season
            ("text", M.BTN_FORECAST),
        ])
        later = self.texts()[n:]
        self.assertIn("Yes", later[0])
        self.assertIn("How to prepare", later[1])
        self.assertIn("can't answer", later[2])
        self.assertIn("Alerts sent: 0", later[3])
        self.assertIn("Low", later[4])

    def test_admin_commands_need_admin(self):
        self.run_steps([("text", "/setdate 2025-09-16", 7)])
        self.assertEqual(self.texts(), [])

    def test_alert_sent_on_setdate(self):
        self.run_steps([
            ("text", "/setdate 2026-02-10", 42),
            ("text", "/start"), ("text", "Peam Ro"), ("button", "c:other"), ("text", "Mango"),
            ("text", "/setdate 2025-09-15", 42),
        ])
        texts = self.texts()
        self.assertTrue(any("can't give crop-specific advice" in t for t in texts))
        self.assertTrue(any("FLOOD WARNING: Peam Ro" in t for t in texts))
        self.assertIn("Alerts sent: 1", texts[-1])

    def test_unknown_district_and_none(self):
        self.run_steps([("text", "/start"), ("text", "Battambang")])
        self.assertIn("isn't covered", self.texts()[-1])


class GeminiTests(unittest.TestCase):
    def test_context_and_fake_client(self):
        sub = Subscriber(1, PEAM_RO, "wet_rice", None, date(2025, 5, 20), True)
        today = date(2025, 9, 15)
        ctx = farmer_context(sub, FORECASTS.risk(PEAM_RO, today), today, ACTIONS, DRIVERS)
        self.assertIn("Peam Ro", ctx)
        self.assertIn("High", ctx)
        self.assertIn("mature", ctx)

        class FakeModels:
            async def generate_content(self, **kwargs):
                self.kwargs = kwargs
                return type("R", (), {"parsed": Reply(km="សួស្តី", en="Hello"), "text": ""})()

        chat = GeminiChat("", "m")
        chat.client = type("C", (), {"aio": type("A", (), {"models": FakeModels()})()})()
        reply = asyncio.run(chat.answer("hi", ctx, [{"role": "user", "text": "a"}, {"role": "model", "text": "b"}]))
        self.assertEqual(reply.en, "Hello")


if __name__ == "__main__":
    unittest.main()
