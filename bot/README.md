# ThaeDomnam Telegram bot

Khmer flood alerts and flood-preparation chat for rice farmers. Every message is in Khmer with English
underneath.

The bot reads the model's real daily forecasts in `src/data/forecasts/` (written by
`scripts/real-data/build.py`, see `DATA_PIPELINE.md`), plus district names, actions and reasons from
`src/data/`. The bot and the website always show the same numbers.

## What it does

| For farmers | |
| --- | --- |
| `/start` | Subscribe: type the district name (Khmer or English, typos OK), pick a crop, type the planting date |
| 🟠 Watch alert | Sent when the district goes on Watch: a flood may start within 7 days, not certain. Suggests only cheap, safe steps |
| ⚠️ High alert | Sent when the district turns High: act now. Actions depend on the crop and its growth stage |
| 📊 My forecast | Risk today, the next 10 days, reasons with their real values, and what to do |
| 🌾 Harvest now? | Fixed answer based on risk, crop and how old the crop is |
| 🧰 How to prepare | Fixed preparation checklist |
| Typed questions | Answered by Gemini, only about floods and crops, using only the farmer's forecast and the vetted action list. If the model is busy, it retries once, then uses `GEMINI_FALLBACK_MODEL` |
| `/district`, `/crop`, `/forecast`, `/help`, `/stop` | Change details, stop alerts |

Forecasts and alerts end like a weather forecast: **“79% chance of flooding in the next 7 days · Issued: 18 Aug 2026”**.

**Alert rule:** a farmer is alerted when their district goes up (nothing → Watch, nothing → High, Watch → High),
never twice for the same change. Nothing is sent when the risk goes down; a later rise alerts again.

| For admins (Telegram IDs in `ADMIN_IDS`) | |
| --- | --- |
| `/setdate 2026-08-18` | Pretend today is that date. Watch and High alerts go out at once. `/setdate today` goes back to the real date |
| `/sendalerts` | Send the current Watch or High alert again (for re-recording) |
| `/postchannel` | Send this date's channel posts again. `/postchannel summary` sends the weekly summary for any day |
| `/date`, `/stats` | Show the bot date; subscribers, how many are on Watch or High, forecast dates, AI on/off |
| `/myid` | Anyone: shows your Telegram user ID |

Forecasts exist for **1 Jul – 31 Dec 2025** and **1 Jul – 17 Dec 2026**. From January to June the bot
says forecasts are issued only in the flood season.

## Setup (Windows, about 15 minutes)

### 1. Create the bot and get its token
1. In Telegram, open **@BotFather** (blue tick) and send `/newbot`.
2. Name: `ThaeDomnam`. Username: something ending in `bot`, e.g. `thaedomnam_flood_bot`.
3. BotFather replies with a token like `123456789:AA...`. Keep it secret: anyone with it controls the bot.
4. Optional: `/setuserpic` to add a profile picture, `/setdescription` for the text shown before /start.

### 2. Get a Gemini API key
1. Go to **https://aistudio.google.com/apikey** and sign in with a Google account.
2. Click **Create API key** and copy it.
3. The free tier is enough for the demo. Google may use free-tier prompts to improve its products,
   so don't type real farmers' personal details while testing.

### 3. Install and configure
Needs Python 3.10 or newer (`py --version`). In a terminal, from the repo folder:

```bat
cd bot
py -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
```

Open `bot\.env` and paste the token and the Gemini key.

### 4. Run it
```bat
python main.py
```
Open your bot in Telegram and send `/myid`. Put the number in `ADMIN_IDS` in `.env`,
stop the bot (Ctrl+C) and start it again. The bot only runs while this window is open.

### 5. Check it works (offline tests)
```bat
python -m unittest discover tests -v
```

## Telegram channel

One public channel for all 34 districts. Farmers who want only their own district use the bot.

| Post | When |
| --- | --- |
| ⚠️ / 🟠 Alert | On a day when any district goes up to Watch or High. One post lists them all |
| 📋 Weekly summary | Every Monday in the flood season, calm weeks too: who is High, on Watch, or better than last week |
| 📋 Season ended | 1 January |

A district back at a level it already had in the last 7 days gets no new alert; the Monday summary shows it.
With the real forecasts this gives 63 posts in the 2025 season and 44 in 2026 (about 2 a week).

**Set it up**
1. In Telegram, create a channel. Keep it **private** while testing and recording.
2. Start the bot (`python main.py`). In the channel: **Administrators → Add admin**, pick the bot, allow **Post messages**.
3. The bot sends you a line like `TELEGRAM_CHANNEL_ID=-100...` (you must be in `ADMIN_IDS` and have started the bot).
   Put it in `bot\.env` and restart the bot.
4. Send `/setdate 2026-08-12` to the bot. The alert appears in the channel.

Posts go out when an admin uses `/setdate` (once per date) or `/postchannel`. Nothing is posted by itself yet: that needs
the daily forecast job in `MVP_PLAN.md`. On a **public** channel, posts for a `/setdate` date are marked
"Demo, not a live warning" so nobody takes them for a real one. A private channel gets them without the mark.

## Recording the demo (2026 season, real data)

Use **two Telegram accounts** so the admin commands don't show in the farmer's chat:
the farmer phone (recorded) and an admin account (e.g. Telegram Desktop on a laptop, or a teammate's phone).

The story is **Lvea Aem, Kandal**: Low until 11 Aug 2026, on Watch from 12 Aug (Mekong flow up 73%),
High from 18 Aug (the satellite sees floodwater spread from 3% to 10% of the district), and 17% of the
district under water by 25 Aug.

| Step | Who | Action | What viewers see |
| --- | --- | --- | --- |
| 1 | Admin | `/setdate 2026-12-10` | (calm, end of season) |
| 2 | Farmer | `/start` → `Lvea Aem` → Wet-season rice → `01/05/2026` | Subscribed; forecast all 🟢 Low, “1% chance of flooding in the next 7 days” |
| 3 | Admin | `/setdate 2026-08-11` | Farmer taps 📊 My forecast: still Low |
| 4 | Admin | `/setdate 2026-08-12` | **🟠 Flood Watch arrives by itself**: possible, not certain; move seed and fertiliser |
| 5 | Farmer | Types `តើខ្ញុំគួររើជីទៅទុកនៅឯណា?` (or any flood question) | Gemini answer in Khmer + English |
| 6 | Admin | `/setdate 2026-08-18` | **⚠️ Flood Warning arrives by itself**: HIGH, flooded area 3% → 10%, 79% chance |
| 7 | Farmer | Tap 🌾 Harvest now? | “Yes, if the grain is mature, harvest early” |
| 8 | Farmer | Tap 🧰 How to prepare | Checklist |

Step 1 shows the calm season first; the rest goes forward through August. To start again from scratch,
stop the bot and delete `thaedomnam_bot.db`.

## Files

| File | Purpose |
| --- | --- |
| `main.py` | Telegram handlers and conversation flow |
| `messages.py` | All farmer-facing text (Khmer + English) |
| `advice.py` | Crop growth stage and choice of actions from the vetted list |
| `alerts.py` | Who gets a Watch or High alert |
| `channel.py` | What the public channel posts, and when |
| `ai_chat.py` | Gemini prompt and call |
| `data.py`, `matching.py`, `storage.py`, `config.py` | Data loading, district name matching, SQLite, settings |

## Before a real pilot (not needed for the demo)
- **Khmer review:** all bot text is listed in `KHMER_TO_REVIEW.md` ("Telegram bot" section).
- **Agronomist review:** the crop cycle lengths in `advice.py` (wet-season rice 120 days, dry-season
  rice 100, vegetables 60) and the preparation checklist are prototype assumptions.
- **Accuracy:** about half of Watch and High alerts in 2015–2024 were false, and some floods came without
  an alert (`src/data/model_test.json`). Tell test users it is a prototype, not an official warning.
- **Daily data:** the forecasts are files from `build.py`. A live bot needs the daily job in `MVP_PLAN.md`.
- **Privacy:** the bot stores chat ID, district, crop and planting date in `thaedomnam_bot.db`.
