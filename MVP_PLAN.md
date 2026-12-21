# ThaeDomnam: from demo website to MVP

Status: proposal, nothing here is built yet. Written 20 Dec 2026.

## Why

The data and the model are real, but nothing runs, remembers or sends:

- The forecast is a saved file with two dates (17 Dec and 4 Sept 2026).
- The farmer chat is a scripted animation.
- There are no subscribers and no record of alerts.

## Goal

One working loop:

> A farmer picks a district in Telegram → the forecast changes → their phone gets a Khmer alert → the website shows it was sent.

## What changes

| Piece | Now | MVP |
| --- | --- | --- |
| Forecast | Saved JSON file | A daily job fetches new data, runs the saved model and stores each day's forecast |
| Farmer alerts | Phone mock-up | A real Telegram bot: choose a district, get alerts, ask "what should I do?" |
| Alert rule | None | Two kinds of alert, Watch (get ready) and High (act now). Sends only when a district's status changes, and logs every message |
| Website | Reads bundled files | Reads from the API and shows subscribers and sent alerts |
| Partners | CSV checked in the browser | No change: the file is still never uploaded |

**Not in the MVP:** logins, payments, SMS, an AI chatbot. Advice still comes only from the fixed list in `src/data/actions.json`.

## Stack

- **FastAPI** for the API, **SQLite** for storage, and a **Telegram bot**. All Python, so they can reuse the code in `scripts/real-data/`.
- The React site stays. Every page gets its data through `src/data/api.js`, so most of the change is in that file.
- GitHub Pages can keep hosting the site. The backend needs its own small server once it leaves the laptop.

```
Open data ──► daily job ──► SQLite ──► API ──► website
                              │
                              └──► alert rule ──► Telegram bot ──► farmer
```

### Data to store

| Table | Holds |
| --- | --- |
| `forecasts` | Issue date, district, risk level, probability, on watch or not, drivers, action, 10-day forecast |
| `subscribers` | Telegram chat id, district, language, active or not. No names or phone numbers |
| `alerts` | Subscriber, district, issue date, kind (Watch, High), time sent, delivered or failed, test or live |

### API (first version)

| Endpoint | Used for |
| --- | --- |
| `GET /forecasts` | Replaces `getForecasts()`, same return shape |
| `GET /alerts/summary` | Subscribers and alerts sent per district. Counts only, never chat ids |
| `POST /replay/step` | Moves the season replay on by one day. Needs a secret key |

Boundaries, actions, drivers and flood history rarely change, so they can stay as bundled files for now.

## Build order

### 1. API and database
- Export a forecast for every day of the 2026 season from `build.py`, not just two dates.
- Load them into SQLite and serve them from the API.
- Switch `getForecasts()` in `src/data/api.js` to the API.

**Done when:** the dashboard looks the same as today, but its forecast comes from the database.

### 2. Telegram bot
- Choose a province, then a district. Stop at any time.
- Ask for the current risk and what to do.
- Use polling, so it works from a laptop without a public address.

**Done when:** a team member can subscribe, get the current risk in Khmer, and unsubscribe from their own phone.

### 3. Alerts and season replay
- Send an alert when a district goes on watch or turns High, never twice for the same change.
- Watch messages say a flood is possible, not certain, and suggest only cheap, safe steps such as moving seed and fertiliser.
- Step through the 2026 season day by day. Every replay message is clearly marked as a test.
- Show subscribers and sent alerts on the website.

**Done when:** stepping the replay into a High day makes a real phone buzz, and the website shows that alert.

### 4. Live daily job
- Save the trained model, so the job predicts without retraining every day.
- Fetch new satellite, river and rain data once a day, then store the forecast.
- If a download fails, keep the last forecast and show how old it is.
- Move the backend to a server.

**Done when:** the forecast date on the website moves on by itself as new data arrives.

Steps 1–3 run on a laptop and need no hosting.

## Known problems and risks

| Issue | What to do |
| --- | --- |
| All 34 districts are Low on the latest forecast (dry season), so live data makes a dull demo | Use the 2026 season replay (step 3) |
| The pipeline only covers July–December, so the forecast would freeze after 31 December | Show "off season" from January to June |
| `build.py` only predicts for 2025 and 2026 | Extend it before July 2027 |
| High came before only 5 of 35 new floods in 2025, 13 of 21 in 2026 and 24 of 150 in 2015–2024 | Use Watch as well: 25 of 35, 20 of 21 and 89 of 150 |
| Even with Watch, about 4 in 10 new floods in 2015–2024 came without an alert, and half of the alerts were false | Small test group only, and say in the bot that it is a prototype, not an official warning |
| The satellite passes every 6–12 days, so a flood may begin before it is seen | Show the date of the latest data in each alert. Later: try river gauges, daily satellites or farmer reports through the bot |
| The Khmer text is a draft (`KHMER_TO_REVIEW.md`) | A native speaker checks every bot message before real farmers get it |
| Data licences are marked "check before wider use" in the README | Check them before opening it beyond the test group |

## Before starting

- [ ] Team agrees on FastAPI, SQLite and Telegram
- [ ] Create a bot with @BotFather and put its token in a local `.env` file (already ignored by git). Never commit or share it
- [ ] Update `PROJECT_CONTEXT.md`: rule 4 says not to call external APIs at runtime, which this plan changes
- [ ] Choose who is in the test group
- [ ] Choose who reviews the Khmer messages
