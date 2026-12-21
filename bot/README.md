# ThaeDomnam Telegram bot

Free Khmer flood alerts and flood-preparation chat for rice farmers. Every message is in Khmer
with English underneath.

> **The forecasts are mock data** (`data/forecasts.json`, built from the website's mock data).
> While the file says `"source": "mock"`, the bot adds a small "ទិន្នន័យសាកល្បង · Demo data" line to
> forecast messages. See [FORECAST_FORMAT.md](FORECAST_FORMAT.md) for how the ML team plugs in real output.

## What it does

| For farmers | |
| --- | --- |
| `/start` | Subscribe: type the district name (Khmer or English, typos OK), pick a crop, type the planting date |
| Automatic alert | Sent when the district's flood risk turns **High**: level, %, peak day, why, and 1–2 actions |
| 📊 My forecast | Risk today and the next days, reasons and what to do |
| 🌾 Harvest now? | Fixed answer based on risk, crop and how old the crop is |
| 🧰 How to prepare | Fixed preparation checklist |
| Typed questions | Answered by Gemini, only about floods and crops, using only the farmer's forecast and the vetted action list |
| `/district`, `/crop`, `/forecast`, `/help`, `/stop` | Change details, stop alerts |

| For admins (Telegram IDs in `ADMIN_IDS`) | |
| --- | --- |
| `/setdate 2025-09-15` | Pretend today is that date. Alerts go out at once to subscribers whose district is High. `/setdate today` goes back to the real date |
| `/sendalerts` | Send the alert again to everyone in a High district (for re-recording) |
| `/date`, `/stats` | Show the bot date; subscribers, data source, AI on/off |
| `/myid` | Anyone: shows your Telegram user ID |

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

## Recording the demo: flood season vs dry season

Use **two Telegram accounts** so the admin commands don't show in the farmer's chat:
the farmer phone (recorded) and an admin account (e.g. Telegram Desktop on a laptop, or a teammate's phone).

| Step | Who | Action | What viewers see |
| --- | --- | --- | --- |
| 1 | Admin | `/setdate 2025-09-10` | (early flood season, risk still Low) |
| 2 | Farmer | `/start` → `Peam Ro` → Wet-season rice → `20/05/2025` | Subscribed; forecast 🟢 Low today, some 🟡 days ahead |
| 3 | Admin | `/setdate 2025-09-13` | Farmer taps 📊 My forecast: 🟡 Medium, rising |
| 4 | Admin | `/setdate 2025-09-15` | **Alert arrives by itself**: ⚠️ HIGH 75%, highest on Saturday 20 Sep, harvest early + move seed |
| 5 | Farmer | Tap 🌾 Harvest now? | "Yes, if the grain is mature, harvest early before Saturday 20 Sep" |
| 6 | Farmer | Types `តើខ្ញុំគួររើជីទៅទុកនៅឯណា?` (or any flood question) | Gemini answer in Khmer + English |
| 7 | Farmer | Tap 🧰 How to prepare | Checklist |
| 8 | Farmer | `/crop` → Dry-season rice → `01/12/2025` | Crop updated for the dry season |
| 9 | Admin | `/setdate 2026-02-10` | No alert. Farmer taps 📊: all 🟢 Low, "no action needed"; 🌾 says "not yet, keep caring for it" |

In the mock data, Peam Ro turns High on 15 Sep 2025 and flooding was observed from 20 Sep, the same
story as the website's 2025 Replay. Mock forecasts exist for 1 Sep – 15 Oct 2025, 5 Jan – 27 Apr 2026
and 23 Nov 2026; other dates say "no forecast available".

To start a recording from scratch, stop the bot and delete `thaedomnam_bot.db`.

## Files

| File | Purpose |
| --- | --- |
| `main.py` | Telegram handlers and conversation flow |
| `messages.py` | All farmer-facing text (Khmer + English) |
| `advice.py` | Crop growth stage and choice of actions from the vetted list |
| `alerts.py` | Who gets an alert (High only, once per High period) |
| `ai_chat.py` | Gemini prompt and call |
| `data.py`, `matching.py`, `storage.py`, `config.py` | Data loading, district name matching, SQLite, settings |
| `data/forecasts.json` | Forecasts the bot reads (mock for now) |
| `scripts/build_mock_forecasts.py` | Rebuilds the mock forecasts from `src/data/` |

District names, the action list and the driver explanations come from `src/data/` so the bot and
website always match.

## Before a real pilot (not needed for the demo)
- **Khmer review:** all bot text is listed in `KHMER_TO_REVIEW.md` ("Telegram bot" section).
- **Agronomist review:** the crop cycle lengths in `advice.py` (wet-season rice 120 days, dry-season
  rice 100, vegetables 60) and the preparation checklist are prototype assumptions.
- **Hosting:** run on a server instead of a laptop; daily forecast file from the model.
- **Privacy:** the bot stores chat ID, district, crop and planting date in `thaedomnam_bot.db`.
