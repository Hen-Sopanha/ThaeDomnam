# ThaeDomnam: handoff for a new chat

*Written 22 Dec 2026, 11:00 (Asia/Bangkok). Read this first, then check the repo for anything newer.*

## 1. Project in one paragraph

ThaeDomnam is a district-level flood early-warning service for Cambodia (Prey Veng, Kandal, Kampong Cham; 34 districts), built for **Open Data X AI Venture Hackathon 1.0** (MPTC). Team of 5: Hen Sopanha (team lead), Sun Sovisal, Davath Pechlika, Din Mengsea, Tan Vouchleang. **Farmers get free alerts on Telegram** (a personal bot, plus channels for general news and alerts). **The website is for paying subscribers**: microfinance lenders, crop insurers and large farms.

**Dates:** training days 19–20 Dec · demo video recording **22–23 Dec** (pre-recorded screen recordings) · **demo and pitching day 26 Dec**.

## 2. Where things are

- **Repo:** `github.com/Hen-Sopanha/ThaeDomnam` (called `open-data-hackathon` until 23 Dec) (default branch `main`; the site deploys to GitHub Pages on every push to `main`).
- **Live site:** https://hen-sopanha.github.io/ThaeDomnam/
- **Laptop copy:** `D:\Documents\CodeFile\open-data-hackathon` (Windows, git with `core.autocrlf=true`, Python 3.14, Node 22).
- **Other files:** `D:\Documents\ThaeDomnam` (application slides PDF, older demo video).
- **claude.ai project "ThaeDomnam (Open AI Comp)":** `ThaeDomnam.md` (proposal summary, **out of date**), `ThaeDomnam Application Slide.md` (old application deck, **out of date**), and this handoff as `claude/ThaeDomnam Handoff.md`.

## 3. Current state of `main` (after pull request #5)

| Part | Where | State |
| --- | --- | --- |
| Data pipeline + model | `scripts/real-data/` (by Sovisal), docs in `DATA_PIPELINE.md` | Real data: Sentinel-1 flood maps (2015–2026), Open-Meteo rain, GloFAS Mekong flow at Kratie. Logistic regression, trained 2015–2024, tested on 2025/2026. A second "Watch" model gives an early alert for districts not flooded yet. Daily forecasts for 1 Jul–31 Dec 2025 and 1 Jul–17 Dec 2026 in `src/data/forecasts/*.json`. Results in `src/data/model_test.json` |
| Website | `src/` (React + Vite, own SVG map and charts; redesigned 23 Dec on branch `ui-redesign`), EN/KM toggle | 3 pages: **Dashboard, Flood Replay, Partners** (portfolio check from a client CSV). The Farmer Alert page was **removed** in pull request #5 (old `#/alert` links go to the Dashboard) |
| Website chat "Ask ThaeDomnam" | `src/components/ChatWidget.jsx`, `chatContext.js`, `src/state/ChatContext.jsx` | Floating bubble on every page. Knows the page, the forecast day on screen (all districts), the Replay day, the model test results and, on Partners, **per-district totals only** of the loaded client list (never client rows). Answers in the language the visitor types (the EN/KM toggle decides only when the text shows no language) |
| Chat backend | `worker/` (Cloudflare Worker `thaedomnam-chat`, address `https://thaedomnam-chat.thaedomnam.workers.dev`) | Holds the Gemini key as a Cloudflare secret. Allows only the origins in `ALLOWED_ORIGINS` (GitHub Pages + localhost). Models: **gemini-3.5-flash-lite first, gemini-3.5-flash as backup**; retry on 429/5xx; 12 s per attempt, 32 s in all; logs `Answered by <model> … after Ns` (see with `npx wrangler tail`). GitHub repository variable `CHAT_URL` gives the site this address at build time |
| Telegram bot | `bot/` (Python, python-telegram-bot, google-genai, SQLite) | Reads the same daily forecasts. Subscribe: type the district (Khmer or English, fuzzy matching), crop, planting date. **Watch alert** (flood possible, cheap safe steps) and **High alert** (act now, crop-aware actions), once per rise. Buttons: My forecast / Harvest now? / How to prepare. Typed questions go to Gemini (flash-lite first, flash as backup). Every message is Khmer with English underneath. Footer worded like a weather forecast: "X% chance of flooding in the next 7 days · Issued: date". Admin commands: `/setdate YYYY-MM-DD`, `/sendalerts`, `/date`, `/stats`, `/myid` |
| CI | `.github/workflows/checks.yml`, `deploy.yml` | Every push and pull request runs the bot tests (27), the Worker tests (9) and the website build |

**Secrets (values never in git, never paste them in chat):** `bot\.env` on the laptop (bot token, Gemini key, model names, admin IDs, all set). The Gemini key is also a Cloudflare secret (`npx wrangler secret put GEMINI_API_KEY`). The Gemini key had to be created in the Google Cloud Console (AI Studio blocked the account as "suspicious").

## 4. Decisions the user made (keep to these)

- **Always ask before deciding features or constraints.** Use multiple-choice questions, then build.
- **Bot:** Python, in `bot/`. Hybrid chat (buttons + Gemini). Watch + High alerts. Khmer with English below. District typed by the farmer, with "did you mean" suggestions. Crops: wet-season rice, dry-season rice, vegetables, other ("we can't advise on that crop yet"). Admin `/setdate` for the demo. Only listed admin Telegram IDs. Bot uses its own crop-aware action choice.
- **Website:** for microfinance lenders first, then NGOs, then insurers; large farms later (business plan, 23 Dec). Chat uses Gemini through the Worker. It sends only a summary of client data. Protection is origin-only (by the user's choice; a non-browser can fake the origin). Chat answers follow the language the visitor types (changed 23 Dec).
- **Models:** flash-lite first, flash as backup, everywhere (Gemini Flash kept returning 503 "busy").
- Khmer translations: the user says they are fine.

## 5. Demo recording plan (2026 data)

Story: **Lvea Aem (Kandal)**: Low until 11 Aug 2026 → **Watch 12 Aug** (Mekong flow +73%) → **High 18 Aug** (flooded area 3% → 10%, 79% chance) → 17% of the district under water by 25 Aug. Calm season: 10 Dec 2026 (all Low). Full step-by-step script in `bot/README.md` ("Recording the demo").

- **Bot:** delete `bot\thaedomnam_bot.db` and restart before recording. Send `/setdate` from a second Telegram account so it doesn't show in the farmer's chat. Keep the laptop awake.
- **Website:** use the same 2026 dates. Show one chat question on Partners with the sample client list loaded.

## 6. Open items / next steps

1. **Record** the bot video and the website video (22–23 Dec).
2. **Test answer quality** in the bot and the chat: a district that isn't covered, off-topic questions, "will it definitely flood?", numbers that aren't on the page. Tighten the prompts if needed (bot: `bot/ai_chat.py` SYSTEM_PROMPT; site: `worker/src/index.js` SYSTEM_PROMPT, then `npx wrangler deploy`).
3. **Update the pitch deck and `ThaeDomnam.md`.** They still show the old plan: LightGBM, CHIRPS/terrain/soil, "farm-level" risk, mock screenshots, the Farmer Alert page, and "Backtest results: TODO". Use the real model, data sources, test numbers, Telegram bot + channels, website chat, and the business model (farmers free; lenders, insurers and large farms subscribe).
4. **Prepare judge Q&A:** false alarms, why district level, how farmers find the bot, who pays, January–June (no forecasts outside the flood season).
5. **Possible feature (not started):** the bot posting summaries to a Telegram channel. Ask the user for details first.
6. **Optional:** a Cloudflare usage alert; watch Gemini quota on demo day; replace keys after the hackathon if they were ever shown.

### Honest test numbers (from `src/data/model_test.json`)

| | 2025 (unseen) | 2026 (unseen) |
| --- | --- | --- |
| When it said High, flooded within 7 days | 87% | 85% |
| New floods warned at High beforehand | 5 of 35 | 13 of 21 |
| Typical warning time (High) | 7 days | 6 days |
| New floods warned at Watch or High | 25 of 35 (11 of 47 alerts false) | 20 of 21 (18 of 44 alerts false) |

### Known technical limits (for slides and Q&A)

- The model uses no weather forecast (only rain that has already fallen, river flow and satellite maps). That limits how far ahead it can warn.
- One river gauge (Kratie) is used for every district.
- The main model mostly learns that "floods continue"; the Watch model exists to catch new floods earlier.
- A satellite pass stays valid for up to 12 days.
- Only two test seasons, and they differ a lot.
- "Flooded" means at least 10% of the district under water.
- Forecasts are files built offline. The bot reads them only at startup and sends alerts only through `/setdate` (a live version needs a daily job and a scheduled alert check; see `MVP_PLAN.md`).

## 7. How work was delivered (practical notes)

- **Delivering changes:** the assistant works in a cloud copy of the repo (it can clone but **can't push**). It hands over commits as a **git bundle** placed in the laptop repo folder, and the user runs:
  `git fetch <name>.bundle <branch>:<branch>` → `git switch <branch>` → `git push -u origin <branch>` → `del <name>.bundle`, then opens a pull request. For small edits it writes files straight into the laptop folder, and the user commits them.
- **The assistant can't delete files on the laptop,** so the user runs `del` and any git command that deletes files.
- **Line endings:** laptop files are CRLF. Compare with `git -c core.autocrlf=true status`, or the Linux side shows every file as changed.
- **`.gitignore`:** `.env.*` is ignored, with an exception for `!.env.example`. Never commit `bot/.env`, `.env.local` or `worker/.dev.vars`.
- **Network:** github.io and Telegram/Gemini aren't reachable from the assistant's workspace. Live checks are done by the user, using `npx wrangler tail` and the browser console.
- **Branches:** `frontend-sovisal`, `telegram-bot`, `website-chat` and `remove-farmer-alert` are all merged into `main` and can be deleted.
