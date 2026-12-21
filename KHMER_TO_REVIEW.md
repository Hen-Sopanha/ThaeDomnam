# Khmer strings to review

All Khmer text was written by Claude Code and **needs a native speaker to check it**.
The source of truth is [src/i18n/km.json](src/i18n/km.json). Edit that file directly; this list is a checklist.

## Step 1: UI shell

| Key | English | Khmer (draft) | OK? |
| --- | --- | --- | --- |
| tagline | Flood early warning | ការព្រមានជាមុនពីទឹកជំនន់ | ☐ |
| nav.dashboard | Dashboard | ផ្ទាំងទិន្នន័យ | ☐ |
| nav.replay | 2025 Replay | ទឹកជំនន់ ២០២៥ | ☐ |
| nav.alert | Farmer Alert | សារជូនដំណឹងកសិករ | ☐ |
| nav.partners | Partners | ដៃគូ | ☐ |
| lang.label | Language | ភាសា | ☐ |
| footer | Prototype · Demo data · … | គំរូសាកល្បង · ទិន្នន័យសាកល្បង · … | ☐ |
| pages.dashboard.title | Flood risk dashboard | ផ្ទាំងហានិភ័យទឹកជំនន់ | ☐ |
| pages.dashboard.subtitle | District flood risk for the next 10 days. | ហានិភ័យទឹកជំនន់តាមស្រុក សម្រាប់ ១០ ថ្ងៃខាងមុខ។ | ☐ |
| pages.replay.title | 2025 flood replay | ការចាក់ឡើងវិញ ទឹកជំនន់ឆ្នាំ ២០២៥ | ☐ |
| pages.replay.subtitle | Predicted risk vs. observed flooding, 1 Sep – 15 Oct 2025. | ព្យាករហានិភ័យ ធៀបនឹងទឹកជំនន់ជាក់ស្តែង ១ កញ្ញា – ១៥ តុលា ២០២៥។ | ☐ |
| pages.alert.title | Farmer alert preview | គំរូសារជូនដំណឹងកសិករ | ☐ |
| pages.alert.subtitle | What a farmer receives in the chat bot. | សារដែលកសិករទទួលបានតាមរយៈ chat bot។ | ☐ |
| pages.partners.title | Partner view | ទិដ្ឋភាពសម្រាប់ដៃគូ | ☐ |
| pages.partners.subtitle | Portfolio exposure for lenders and insurers. | ហានិភ័យផលប័ត្រ សម្រាប់ស្ថាប័នឥណទាន និងក្រុមហ៊ុនធានារ៉ាប់រង។ | ☐ |
| common.comingSoon | Coming in the next step. | នឹងមកដល់នៅជំហានបន្ទាប់។ | ☐ |
| common.demoData | Demo data | ទិន្នន័យសាកល្បង | ☐ |

## Step 2: Dashboard UI (src/i18n/km.json)

| Key | English | Khmer (draft) | OK? |
| --- | --- | --- | --- |
| risk.low | Low | ទាប | ☐ |
| risk.medium | Medium | មធ្យម | ☐ |
| risk.high | High | ខ្ពស់ | ☐ |
| legend.title | Flood risk | ហានិភ័យទឹកជំនន់ | ☐ |
| legend.updated | Last updated | ធ្វើបច្ចុប្បន្នភាពចុងក្រោយ | ☐ |
| panel.empty | Click a district on the map to see its flood risk, 10-day forecast and recommended action. | ចុចលើស្រុកណាមួយនៅលើផែនទី ដើម្បីមើលហានិភ័យទឹកជំនន់ ការព្យាករ ១០ ថ្ងៃ និងសកម្មភាពដែលបានណែនាំ។ | ☐ |
| panel.close | Close | បិទ | ☐ |
| panel.riskNow | Flood risk now | ហានិភ័យទឹកជំនន់បច្ចុប្បន្ន | ☐ |
| panel.forecast | Next 10 days | ១០ ថ្ងៃខាងមុខ | ☐ |
| panel.why | Why | មូលហេតុ | ☐ |
| panel.action | Recommended farmer action | សកម្មភាពណែនាំសម្រាប់កសិករ | ☐ |
| common.loading | Loading… | កំពុងផ្ទុក… | ☐ |

## Step 2: Farmer actions (src/data/actions.json)

| id | English | Khmer (draft) | OK? |
| --- | --- | --- | --- |
| harvest_early | Harvest early if the grain is mature. | ប្រមូលផលឲ្យបានឆាប់ ប្រសិនបើគ្រាប់ស្រូវទុំហើយ។ | ☐ |
| delay_transplant | Delay transplanting by about one week. | ពន្យារពេលស្ទូងប្រហែលមួយសប្តាហ៍។ | ☐ |
| move_inputs | Move seed and fertiliser to higher ground. | រើគ្រាប់ពូជ និងជី ទៅទុកនៅកន្លែងខ្ពស់។ | ☐ |
| contact_lender | Contact your lender early if you expect losses. | ទាក់ទងស្ថាប័នឥណទានរបស់អ្នកឲ្យបានឆាប់ ប្រសិនបើអ្នករំពឹងថានឹងខាតបង់។ | ☐ |
| monitor | No action needed. Keep monitoring alerts. | មិនចាំបាច់ធ្វើអ្វីទេ។ សូមបន្តតាមដានការជូនដំណឹង។ | ☐ |

## Step 2: Risk drivers (src/data/drivers.json)

| id | English | Khmer (draft) | OK? |
| --- | --- | --- | --- |
| upstream_discharge_rising | Upstream river discharge rising | លំហូរទឹកទន្លេពីខាងលើកំពុងកើនឡើង | ☐ |
| mekong_level_high | Mekong water level near flood alert level | កម្ពស់ទឹកទន្លេមេគង្គជិតដល់កម្រិតប្រុងប្រយ័ត្ន | ☐ |
| rain_3day_high | Heavy rain in the last 3 days | ភ្លៀងធ្លាក់ខ្លាំងក្នុងរយៈពេល ៣ ថ្ងៃចុងក្រោយ | ☐ |
| rain_forecast_high | Heavy rain forecast this week | មានការព្យាករថានឹងមានភ្លៀងធ្លាក់ខ្លាំងនៅសប្តាហ៍នេះ | ☐ |
| soil_saturated | Soil already saturated from recent rain | ដីឆ្អែតទឹករួចហើយ ដោយសារភ្លៀងថ្មីៗ | ☐ |
| low_lying_floodplain | Low-lying area that flooded in past years | តំបន់ទំនាបដែលធ្លាប់លិចទឹកក្នុងឆ្នាំមុនៗ | ☐ |
| satellite_water_expanding | Satellite shows standing water expanding | រូបភាពផ្កាយរណបបង្ហាញថាផ្ទៃទឹកកំពុងរីកធំ | ☐ |
| river_levels_falling | River levels falling | កម្ពស់ទឹកទន្លេកំពុងស្រក | ☐ |
| little_rain | Little rain recorded or forecast | មានភ្លៀងតិចតួច ទាំងបច្ចុប្បន្ន និងការព្យាករ | ☐ |

## Step 2: Province and district names

Source: `KM_NAMES` / `PROVINCES` in [scripts/build-districts.mjs](scripts/build-districts.mjs).
After fixing, re-run `node scripts/build-districts.mjs raw/khm_admin_boundaries.geojson/khm_admin2.geojson src/data/districts.geojson`.

| Code | English | Khmer (draft) | OK? |
| --- | --- | --- | --- |
| KH03 | Kampong Cham (province) | កំពង់ចាម | ☐ |
| KH08 | Kandal (province) | កណ្ដាល | ☐ |
| KH14 | Prey Veng (province) | ព្រៃវែង | ☐ |
| KH0301 | Batheay | បាធាយ | ☐ |
| KH0302 | Chamkar Leu | ចំការលើ | ☐ |
| KH0303 | Cheung Prey | ជើងព្រៃ | ☐ |
| KH0305 | Kampong Cham | កំពង់ចាម | ☐ |
| KH0306 | Kampong Siem | កំពង់សៀម | ☐ |
| KH0307 | Kang Meas | កងមាស | ☐ |
| KH0308 | Kaoh Soutin | កោះសូទិន | ☐ |
| KH0313 | Prey Chhor | ព្រៃឈរ | ☐ |
| KH0314 | Srei Santhor | ស្រីសន្ធរ | ☐ |
| KH0315 | Stueng Trang | ស្ទឹងត្រង់ | ☐ |
| KH0801 | Kandal Stueng | កណ្ដាលស្ទឹង | ☐ |
| KH0802 | Kien Svay | កៀនស្វាយ | ☐ |
| KH0803 | Khsach Kandal | ខ្សាច់កណ្ដាល | ☐ |
| KH0804 | Kaoh Thum | កោះធំ | ☐ |
| KH0805 | Leuk Daek | លើកដែក | ☐ |
| KH0806 | Lvea Aem | ល្វាឯម | ☐ |
| KH0807 | Mukh Kampul | មុខកំពូល | ☐ |
| KH0808 | Angk Snuol | អង្គស្នួល | ☐ |
| KH0809 | Ponhea Lueu | ពញាឮ | ☐ |
| KH0810 | S'ang | ស្អាង | ☐ |
| KH0811 | Ta Khmau | តាខ្មៅ | ☐ |
| KH1401 | Ba Phnum | បាភ្នំ | ☐ |
| KH1402 | Kamchay Mear | កំចាយមារ | ☐ |
| KH1403 | Kampong Trabaek | កំពង់ត្របែក | ☐ |
| KH1404 | Kanhchriech | កញ្ជ្រៀច | ☐ |
| KH1405 | Me Sang | មេសាង | ☐ |
| KH1406 | Peam Chor | ពាមជរ | ☐ |
| KH1407 | Peam Ro | ពាមរក៍ | ☐ |
| KH1408 | Pea Reang | ពារាំង | ☐ |
| KH1409 | Preah Sdach | ព្រះស្ដេច | ☐ |
| KH1410 | Prey Veng | ព្រៃវែង | ☐ |
| KH1411 | Pur Rieng | ពោធិ៍រៀង | ☐ |
| KH1412 | Sithor Kandal | ស៊ីធរកណ្ដាល | ☐ |
| KH1413 | Svay Antor | ស្វាយអន្ទរ | ☐ |

## Step 3: 2025 Replay (src/i18n/km.json)

| Key | English | Khmer (draft) | OK? |
| --- | --- | --- | --- |
| replay.play | Play | ចាក់ | ☐ |
| replay.pause | Pause | ផ្អាក | ☐ |
| replay.dateLabel | Replay date | កាលបរិច្ឆេទ | ☐ |
| replay.observedToggle | Actual flooding (satellite) | ទឹកជំនន់ជាក់ស្តែង (ផ្កាយរណប) | ☐ |
| replay.observedShort | Flooding observed | បានរកឃើញទឹកជំនន់ | ☐ |
| replay.caption.high | {count} districts at High risk | ស្រុកចំនួន {count} មានហានិភ័យខ្ពស់ | ☐ |
| replay.caption.none | No districts at High risk | គ្មានស្រុកណាមានហានិភ័យខ្ពស់ទេ | ☐ |
| replay.caption.lead | flooding observed {days} days later | បានរកឃើញទឹកជំនន់ {days} ថ្ងៃក្រោយមក | ☐ |
| replay.caption.flooded | {count} districts flooded | ស្រុកចំនួន {count} លិចទឹក | ☐ |
| replay.chart.title | Predicted flood risk, 1 Sep – 15 Oct 2025 | ហានិភ័យទឹកជំនន់ដែលបានព្យាករ ១ កញ្ញា – ១៥ តុលា ២០២៥ | ☐ |
| replay.chart.threshold | High (65%) | ខ្ពស់ (65%) | ☐ |
| replay.chart.hint | Click a district to see its risk timeline. | ចុចលើស្រុកណាមួយ ដើម្បីមើលហានិភ័យតាមពេលវេលា។ | ☐ |

(The `_one` variants of the caption keys use ១ in place of {count}/{days}.)

## Step 4: Farmer alert (src/i18n/km.json)

In chat messages, `\n` is a line break and `{...}` parts are filled in automatically (district, province, %, date, reason, action). Keep the `{...}` parts unchanged.

| Key | English | Khmer (draft) | OK? |
| --- | --- | --- | --- |
| alert.district | Farmer's district | ស្រុករបស់កសិករ | ☐ |
| alert.showTranslation | Show English translation | បង្ហាញការបកប្រែជាភាសាអង់គ្លេស | ☐ |
| alert.botName | ThaeDomnam | ThaeDomnam | ☐ |
| alert.botSubtitle | Flood alerts · bot | ការជូនដំណឹងទឹកជំនន់ · បូត | ☐ |
| alert.inputPlaceholder | Message | សរសេរសារ… | ☐ |
| alert.how.title | How it works | របៀបដំណើរការ | ☐ |
| alert.how.step1 | Every day the model forecasts flood risk for each district. | ជារៀងរាល់ថ្ងៃ ម៉ូដែលព្យាករហានិភ័យទឹកជំនន់សម្រាប់ស្រុកនីមួយៗ។ | ☐ |
| alert.how.step2 | Farmers get a free alert in Khmer, with the reason and what to do. | កសិករទទួលបានសារជូនដំណឹងជាភាសាខ្មែរដោយឥតគិតថ្លៃ រួមទាំងមូលហេតុ និងអ្វីដែលត្រូវធ្វើ។ | ☐ |
| alert.how.step3 | Advice is only ever picked from a fixed list of safe actions. | ដំបូន្មានត្រូវបានជ្រើសរើសតែពីបញ្ជីសកម្មភាពសុវត្ថិភាពដែលបានកំណត់ទុកប៉ុណ្ណោះ។ | ☐ |
| alertMsg.high.alert | ⚠️ FLOOD WARNING: {district}, {province}\nFlood risk is HIGH ({pct}). Highest on {peakDate} ({peakPct}).\nWhy: {driver}.\nWhat to do: {action} | ⚠️ ការព្រមានទឹកជំនន់៖ ស្រុក{district} ខេត្ត{province}\nហានិភ័យទឹកជំនន់ខ្ពស់ ({pct})។ ខ្ពស់បំផុតនៅថ្ងៃ{peakDate} ({peakPct})។\nមូលហេតុ៖ {driver}។\nអ្វីដែលត្រូវធ្វើ៖ {action} | ☐ |
| alertMsg.high.question | Should I harvest now? | តើខ្ញុំគួរច្រូតកាត់ឥឡូវនេះទេ? | ☐ |
| alertMsg.high.reply | If most of your grain is mature, yes: harvest in the next 1–2 days and dry the paddy on higher ground. If it is not mature yet, move seed and fertiliser to higher ground and wait for our next alert. | បើគ្រាប់ស្រូវភាគច្រើនទុំហើយ គួរច្រូតក្នុងរយៈពេល ១–២ ថ្ងៃខាងមុខ ហើយហាលស្រូវនៅកន្លែងខ្ពស់។ បើមិនទាន់ទុំទេ សូមរើគ្រាប់ពូជ និងជីទៅកន្លែងខ្ពស់ ហើយរង់ចាំការជូនដំណឹងបន្ទាប់របស់យើង។ | ☐ |
| alertMsg.medium.alert | 🔔 FLOOD WATCH: {district}, {province}\nFlood risk is MEDIUM ({pct}). Highest on {peakDate} ({peakPct}).\nWhy: {driver}.\nSuggested: {action} | 🔔 ការតាមដានទឹកជំនន់៖ ស្រុក{district} ខេត្ត{province}\nហានិភ័យទឹកជំនន់មធ្យម ({pct})។ ខ្ពស់បំផុតនៅថ្ងៃ{peakDate} ({peakPct})។\nមូលហេតុ៖ {driver}។\nការណែនាំ៖ {action} | ☐ |
| alertMsg.medium.question | Do I need to do anything now? | តើខ្ញុំត្រូវធ្វើអ្វីឥឡូវនេះទេ? | ☐ |
| alertMsg.medium.reply | It is not urgent yet. {action} We will message you again if the risk turns High. | មិនទាន់បន្ទាន់ទេ។ {action} យើងនឹងផ្ញើសារម្តងទៀត ប្រសិនបើហានិភ័យឡើងដល់កម្រិតខ្ពស់។ | ☐ |
| alertMsg.low.alert | ✅ {district}, {province}\nFlood risk is LOW ({pct}) for the next 10 days.\n{action} | ✅ ស្រុក{district} ខេត្ត{province}\nហានិភ័យទឹកជំនន់ទាប ({pct}) សម្រាប់ ១០ ថ្ងៃខាងមុខ។\n{action} | ☐ |
| alertMsg.low.question | Is it safe to transplant this week? | តើសប្តាហ៍នេះអាចស្ទូងបានដោយសុវត្ថិភាពទេ? | ☐ |
| alertMsg.low.reply | Flood risk stays low for the next 10 days, so you can go ahead. We will alert you if anything changes. | ហានិភ័យទឹកជំនន់នៅតែទាបសម្រាប់ ១០ ថ្ងៃខាងមុខ ដូច្នេះអ្នកអាចស្ទូងបាន។ យើងនឹងជូនដំណឹងអ្នក ប្រសិនបើមានការប្រែប្រួល។ | ☐ |

## Step 5: Partners (src/i18n/km.json)

`{...}` parts are filled in automatically. Keep them unchanged.

| Key | English | Khmer (draft) | OK? |
| --- | --- | --- | --- |
| partners.cards.clients | Total clients | អតិថិជនសរុប | ☐ |
| partners.cards.clientsSub | across {n} districts | ក្នុងស្រុកចំនួន {n} | ☐ |
| partners.cards.highClients | Clients in High-risk districts | អតិថិជនក្នុងស្រុកហានិភ័យខ្ពស់ | ☐ |
| partners.cards.highClientsSub | {pct} of clients · {n} districts | {pct} នៃអតិថិជន · ស្រុកចំនួន {n} | ☐ |
| partners.cards.value | Portfolio value | តម្លៃផលប័ត្រ | ☐ |
| partners.cards.exposure | Exposure this week | ហានិភ័យប៉ះពាល់សប្តាហ៍នេះ | ☐ |
| partners.cards.exposureSub | {pct} of portfolio exposed | {pct} នៃផលប័ត្រប្រឈមហានិភ័យ | ☐ |
| partners.table.title | Portfolio by district | ផលប័ត្រតាមស្រុក | ☐ |
| partners.export | Export CSV | នាំចេញ CSV | ☐ |
| partners.col.district | District | ស្រុក | ☐ |
| partners.col.province | Province | ខេត្ត | ☐ |
| partners.col.clients | Clients | អតិថិជន | ☐ |
| partners.col.value | Portfolio value (USD) | តម្លៃផលប័ត្រ (USD) | ☐ |
| partners.col.risk | Risk level | កម្រិតហានិភ័យ | ☐ |
| partners.col.peak7 | Peak risk (7 days) | ហានិភ័យខ្ពស់បំផុត (៧ ថ្ងៃ) | ☐ |
| partners.col.exposure | Exposure this week (USD) | ហានិភ័យប៉ះពាល់សប្តាហ៍នេះ (USD) | ☐ |
| partners.csv.probability | Current probability | ប្រូបាប៊ីលីតេបច្ចុប្បន្ន | ☐ |
| partners.csv.note | DEMO DATA: all figures are mock values for a hackathon prototype. | ទិន្នន័យសាកល្បង៖ តួលេខទាំងអស់ជាតម្លៃសាកល្បងសម្រាប់គំរូ hackathon។ | ☐ |
| partners.chart.title | Exposure by risk level | ហានិភ័យប៉ះពាល់តាមកម្រិតហានិភ័យ | ☐ |
| partners.chart.sub | Exposure this week, grouped by each district's current risk level. | ហានិភ័យប៉ះពាល់សប្តាហ៍នេះ ចាត់ក្រុមតាមកម្រិតហានិភ័យបច្ចុប្បន្នរបស់ស្រុកនីមួយៗ។ | ☐ |
| partners.chart.exposure | Exposure | ហានិភ័យប៉ះពាល់ | ☐ |
| partners.chart.districts | districts | ស្រុក | ☐ |
| partners.chart.clients | clients | អតិថិជន | ☐ |
| partners.method.title | How exposure is calculated | របៀបគណនាហានិភ័យប៉ះពាល់ | ☐ |
| partners.method.body | Exposure this week = portfolio value in a district × the highest flood probability forecast for that district in the next 7 days. Only districts whose peak reaches Medium or above (≥ 35%) are counted. Summed across districts. | ហានិភ័យប៉ះពាល់សប្តាហ៍នេះ = តម្លៃផលប័ត្រក្នុងស្រុក × ប្រូបាប៊ីលីតេទឹកជំនន់ខ្ពស់បំផុតដែលបានព្យាករសម្រាប់ស្រុកនោះក្នុងរយៈពេល ៧ ថ្ងៃខាងមុខ។ គិតតែស្រុកដែលហានិភ័យខ្ពស់បំផុតឡើងដល់កម្រិតមធ្យម ឬខ្ពស់ជាងនេះ (≥ 35%) ប៉ុណ្ណោះ។ បូកបញ្ចូលគ្នាពីគ្រប់ស្រុក។ | ☐ |

## Step 6: Date names (src/components/risk.js)

Chrome cannot format Khmer dates itself, so these names are hard-coded. Edit them in `src/components/risk.js`.

- Months: មករា, កុម្ភៈ, មីនា, មេសា, ឧសភា, មិថុនា, កក្កដា, សីហា, កញ្ញា, តុលា, វិច្ឆិកា, ធ្នូ ☐
- Weekdays (Sun → Sat): អាទិត្យ, ច័ន្ទ, អង្គារ, ពុធ, ព្រហស្បតិ៍, សុក្រ, សៅរ៍ ☐
- Short weekdays, used in the 10-day forecast boxes (Sun → Sat): អា, ច, អ, ពុ, ព្រ, សុ, ស ☐
- Dates use Khmer digits, e.g. ២៣ វិច្ឆិកា ២០២៦ ☐

## Mobile menu (src/i18n/km.json)

| Key | English | Khmer (draft) | OK? |
| --- | --- | --- | --- |
| nav.menu | Menu | ម៉ឺនុយ | ☐ |

## Telegram bot (bot/messages.py)

Edit the Khmer in `bot/messages.py` (buttons and labels are near the top). Answers to typed questions are written by Gemini and can't be reviewed in advance; test them with real questions before recording.

### Buttons and labels

| English | Khmer (draft) | OK? |
| --- | --- | --- |
| My forecast | 📊 ការព្យាករ | ☐ |
| Harvest now? | 🌾 គួរប្រមូលផលឥឡូវទេ? | ☐ |
| How to prepare | 🧰 ត្រៀមខ្លួន | ☐ |
| Not sure | មិនដឹងច្បាស់ | ☐ |
| None of these | មិនមែនទេ | ☐ |
| Wet-season rice | ស្រូវវស្សា | ☐ |
| Dry-season rice | ស្រូវប្រាំង | ☐ |
| Vegetables | បន្លែ | ☐ |
| Other | ផ្សេងៗ | ☐ |
| Low (risk) | ទាប | ☐ |
| Medium (risk) | មធ្យម | ☐ |
| High (risk) | ខ្ពស់ | ☐ |
| Demo data | ទិន្នន័យសាកល្បង | ☐ |
| Ask a question (typing box) | សួរសំណួរ | ☐ |
| Weekdays (Mon → Sun) | ច័ន្ទ, អង្គារ, ពុធ, ព្រហស្បតិ៍, សុក្រ, សៅរ៍, អាទិត្យ | ☐ |
| Menu: Subscribe / Change district / Change crop / Help / Stop alerts | ចុះឈ្មោះ / ប្តូរស្រុក / ប្តូរដំណាំ / ជំនួយ / ឈប់ទទួលការព្រមាន | ☐ |

### Messages

#### Welcome (/start) ☐

Khmer:
```
សួស្តី! 👋 ខ្ញុំជា <b>ThaeDomnam</b> ជំនួយការព្រមានទឹកជំនន់សម្រាប់កសិករ។ ខ្ញុំនឹងផ្ញើការព្រមានមកអ្នក នៅពេលហានិភ័យទឹកជំនន់នៅស្រុករបស់អ្នកខ្ពស់ ហើយអ្នកអាចសួរខ្ញុំពីរបៀបត្រៀមខ្លួន និងការពារដំណាំ។
```
English:
```
Hello! 👋 I'm <b>ThaeDomnam</b>, a flood early-warning assistant for farmers. I'll alert you when flood risk in your district is high, and you can ask me how to prepare and protect your crop.
```

#### Ask district ☐

Khmer:
```
តើស្រែ ឬចម្ការរបស់អ្នកនៅស្រុកណា? សូមវាយឈ្មោះស្រុក (ឧ. ពាមរក៍)។
បច្ចុប្បន្ន យើងគ្របដណ្តប់តែខេត្តព្រៃវែង កណ្តាល និងកំពង់ចាម។
```
English:
```
Which district is your field in? Please type the district name (e.g. Peam Ro).
For now we cover Prey Veng, Kandal and Kampong Cham provinces.
```

#### District suggestions ☐

Khmer:
```
រកមិនឃើញឈ្មោះស្រុកនោះច្បាស់ទេ។ តើអ្នកចង់និយាយពីស្រុកណាមួយខាងក្រោមនេះទេ?
```
English:
```
I couldn't find that district exactly. Did you mean one of these?
```

#### District not covered ☐

Khmer:
```
សូមអភ័យទោស ស្រុកនេះមិនទាន់មាននៅក្នុងគម្រោងសាកល្បងរបស់យើងទេ។ បច្ចុប្បន្ន យើងគ្របដណ្តប់តែខេត្តព្រៃវែង កណ្តាល និងកំពង់ចាម។ សូមវាយឈ្មោះស្រុកម្តងទៀត។
```
English:
```
Sorry, that district isn't covered by our pilot yet. For now we cover Prey Veng, Kandal and Kampong Cham provinces. Please type the district name again.
```

#### District set ☐

Khmer:
```
✅ បានកំណត់៖ ស្រុកពាមរក៍ ខេត្តព្រៃវែង។
```
English:
```
✅ Set: Peam Ro district, Prey Veng.
```

#### Ask crop ☐

Khmer:
```
តើអ្នកដាំដំណាំអ្វី?
```
English:
```
What are you growing?
```

#### Ask other crop name ☐

Khmer:
```
សូមវាយឈ្មោះដំណាំរបស់អ្នក។
```
English:
```
Please type the name of your crop.
```

#### Other crop note ☐

Khmer:
```
អរគុណ។ សូមអភ័យទោស យើងមិនទាន់អាចផ្តល់ដំបូន្មានជាក់លាក់សម្រាប់ដំណាំ «ស្វាយ» បានទេ។ អ្នកនឹងនៅតែទទួលបានការព្រមានទឹកជំនន់ និងដំបូន្មានទូទៅពីការត្រៀមខ្លួន។
```
English:
```
Thank you. Sorry, we can't give crop-specific advice for “ស្វាយ” yet. You'll still get flood alerts and general advice on preparing for floods.
```

#### Ask planting date ☐

Khmer:
```
តើអ្នកបានដាំ ឬស្ទូងនៅថ្ងៃណា? សូមវាយជា ថ្ងៃ/ខែ/ឆ្នាំ (ឧ. ១៥/០៧/២០២៥)។ ប្រសិនបើមិនទាន់ដាំ សូមវាយថ្ងៃដែលអ្នកគ្រោងនឹងដាំ។
```
English:
```
When did you plant or transplant? Type it as day/month/year (e.g. 15/07/2025). If you haven't planted yet, type the date you plan to plant.
```

#### Bad date ☐

Khmer:
```
ខ្ញុំមិនយល់កាលបរិច្ឆេទនោះទេ។ សូមវាយជា ថ្ងៃ/ខែ/ឆ្នាំ ឧ. ១៥/០៧/២០២៥។
```
English:
```
I didn't understand that date. Please type it as day/month/year, e.g. 15/07/2025.
```

#### Subscribed ☐

Khmer:
```
🎉 រួចរាល់! អ្នកបានចុះឈ្មោះទទួលការព្រមានសម្រាប់ស្រុកពាមរក៍ ខេត្តព្រៃវែង។ ខ្ញុំនឹងផ្ញើសារមកអ្នក នៅពេលហានិភ័យទឹកជំនន់ខ្ពស់។ ប្រើប៊ូតុងខាងក្រោម ឬសួរខ្ញុំដោយផ្ទាល់ពីការត្រៀមខ្លួនសម្រាប់ទឹកជំនន់។
```
English:
```
🎉 All set! You're subscribed to alerts for Peam Ro district, Prey Veng. I'll message you when flood risk is high. Use the buttons below, or ask me anything about preparing for floods.
```

#### Not subscribed ☐

Khmer:
```
សូមចុះឈ្មោះជាមុនសិន ដោយវាយ /start។
```
English:
```
Please subscribe first by typing /start.
```

#### Stopped ☐

Khmer:
```
អ្នកបានឈប់ទទួលការព្រមានហើយ។ វាយ /start ដើម្បីចុះឈ្មោះម្តងទៀត។
```
English:
```
You've stopped alerts. Type /start to subscribe again.
```

#### Help ☐

Khmer:
```
<b>របៀបប្រើ</b>
• ចុចប៊ូតុងខាងក្រោម ដើម្បីមើលការព្យាករ ឬដំបូន្មាន
• វាយសំណួររបស់អ្នកជាភាសាខ្មែរ ឧ. «តើខ្ញុំគួររើជីទៅណា?»
• /district ប្តូរស្រុក · /crop ប្តូរដំណាំ · /stop ឈប់ទទួលការព្រមាន
```
English:
```
<b>How to use</b>
• Tap the buttons below for your forecast or advice
• Type your question, e.g. “Where should I move my fertiliser?”
• /district change district · /crop change crop · /stop stop alerts
```

#### Prepare checklist ☐

Khmer:
```
🧰 <b>របៀបត្រៀមខ្លួនមុនទឹកជំនន់</b>
• រើគ្រាប់ពូជ ជី និងស្រូវដែលទុកក្នុងផ្ទះ ទៅកន្លែងខ្ពស់ ហើយគ្របឲ្យជិត
• រើសត្វពាហនៈ និងសត្វចិញ្ចឹម ទៅកន្លែងខ្ពស់
• ពិនិត្យ និងសម្អាតប្រឡាយបង្ហូរទឹកជុំវិញស្រែ
• រក្សាម៉ាស៊ីនបូមទឹក និងឧបករណ៍កសិកម្ម នៅកន្លែងសុវត្ថិភាព
• ដាក់ឯកសារសំខាន់ៗ (អត្តសញ្ញាណប័ណ្ណ កិច្ចសន្យាប្រាក់កម្ចី) ក្នុងថង់ការពារទឹក
• សាកថ្មទូរស័ព្ទ ហើយតាមដានការព្រមានពីអាជ្ញាធរមូលដ្ឋាន
```
English:
```
🧰 <b>How to prepare before a flood</b>
• Move seed, fertiliser and stored rice to higher ground and cover them
• Move cattle and other animals to higher ground
• Check and clear the drainage channels around your fields
• Keep water pumps and farm equipment somewhere safe
• Put important documents (ID card, loan papers) in a waterproof bag
• Charge your phone and follow warnings from local authorities
```

#### No forecast ☐

Khmer:
```
មិនទាន់មានការព្យាករសម្រាប់ថ្ងៃច័ន្ទ ១ ធ្នូ ២០២៥ នៅឡើយទេ។
```
English:
```
No forecast is available for Monday 1 Dec 2025 yet.
```

#### AI unavailable ☐

Khmer:
```
សូមអភ័យទោស ខ្ញុំមិនអាចឆ្លើយសំណួរនេះបាននៅពេលនេះទេ។ សូមសាកល្បងប្រើប៊ូតុងខាងក្រោម។
```
English:
```
Sorry, I can't answer that right now. Please try the buttons below.
```

#### Alert (example: Peam Ro, 15 Sep 2025, mature rice) ☐

Khmer:
```
⚠️ <b>ការព្រមានទឹកជំនន់៖ ស្រុកពាមរក៍ ខេត្តព្រៃវែង</b>
ហានិភ័យទឹកជំនន់ 🔴 <b>ខ្ពស់</b> (៧៥%)។ ខ្ពស់បំផុតនៅថ្ងៃសៅរ៍ ២០ កញ្ញា (៨៥%)។

<b>មូលហេតុ</b>
• លំហូរទឹកទន្លេពីខាងលើកំពុងកើនឡើង
• រូបភាពផ្កាយរណបបង្ហាញថាផ្ទៃទឹកកំពុងរីកធំ
• តំបន់ទំនាបដែលធ្លាប់លិចទឹកក្នុងឆ្នាំមុនៗ

<b>អ្វីដែលត្រូវធ្វើឥឡូវនេះ</b>
• ប្រមូលផលឲ្យបានឆាប់ ប្រសិនបើគ្រាប់ស្រូវទុំហើយ។
• រើគ្រាប់ពូជ និងជី ទៅទុកនៅកន្លែងខ្ពស់។

សួរខ្ញុំបាន ប្រសិនបើអ្នកមានសំណួរ។
```
English:
```
⚠️ <b>FLOOD WARNING: Peam Ro district, Prey Veng</b>
Flood risk is 🔴 <b>HIGH</b> (75%). Highest on Saturday 20 Sep (85%).

<b>Why</b>
• Upstream river discharge rising
• Satellite shows standing water expanding
• Low-lying area that flooded in past years

<b>What to do now</b>
• Harvest early if the grain is mature.
• Move seed and fertiliser to higher ground.

Ask me if you have any questions.
```

#### Forecast (example) ☐

Khmer:
```
🌊 <b>ហានិភ័យទឹកជំនន់៖ ស្រុកពាមរក៍ ខេត្តព្រៃវែង</b>
ថ្ងៃនេះ (ច័ន្ទ ១៥ កញ្ញា)៖ 🔴 <b>ខ្ពស់</b> (៧៥%)

<b>១០ ថ្ងៃខាងមុខ</b> (១៦ កញ្ញា – ២៥ កញ្ញា)
🔴🔴🔴🔴🔴🔴🔴🔴🔴🔴
ខ្ពស់បំផុត៖ សៅរ៍ ២០ កញ្ញា — ខ្ពស់ (៨៥%)

<b>មូលហេតុ</b>
• លំហូរទឹកទន្លេពីខាងលើកំពុងកើនឡើង
• រូបភាពផ្កាយរណបបង្ហាញថាផ្ទៃទឹកកំពុងរីកធំ
• តំបន់ទំនាបដែលធ្លាប់លិចទឹកក្នុងឆ្នាំមុនៗ

<b>អ្វីដែលត្រូវធ្វើ</b>
• ប្រមូលផលឲ្យបានឆាប់ ប្រសិនបើគ្រាប់ស្រូវទុំហើយ។
• រើគ្រាប់ពូជ និងជី ទៅទុកនៅកន្លែងខ្ពស់។
```
English:
```
🌊 <b>Flood risk: Peam Ro district, Prey Veng</b>
Today (Monday 15 Sep): 🔴 <b>High</b> (75%)

<b>Next 10 days</b> (16 Sep – 25 Sep)
🔴🔴🔴🔴🔴🔴🔴🔴🔴🔴
Highest: Saturday 20 Sep — High (85%)

<b>Why</b>
• Upstream river discharge rising
• Satellite shows standing water expanding
• Low-lying area that flooded in past years

<b>What to do</b>
• Harvest early if the grain is mature.
• Move seed and fertiliser to higher ground.
```

#### Harvest answer: other_crop ☐

Khmer:
```
🌾 ហានិភ័យទឹកជំនន់នៅស្រុកពាមរក៍ ខេត្តព្រៃវែង៖ 🔴 ខ្ពស់ (៧៥%)។
សូមអភ័យទោស យើងមិនទាន់អាចផ្តល់ដំបូន្មានអំពីការប្រមូលផលសម្រាប់ដំណាំនេះបានទេ។ សូមមើល «ត្រៀមខ្លួន» សម្រាប់ដំបូន្មានទូទៅ។
```
English:
```
🌾 Flood risk in Peam Ro district, Prey Veng: 🔴 High (75%).
Sorry, we can't advise on harvesting for this crop yet. See “How to prepare” for general advice.
```

#### Harvest answer: unknown_stage ☐

Khmer:
```
🌾 ហានិភ័យទឹកជំនន់នៅស្រុកពាមរក៍ ខេត្តព្រៃវែង៖ 🔴 ខ្ពស់ (៧៥%)។
វាអាស្រ័យលើថាតើគ្រាប់ស្រូវទុំហើយឬនៅ។ ប្រមូលផលឲ្យបានឆាប់ ប្រសិនបើគ្រាប់ស្រូវទុំហើយ។ ប្រសិនបើមិនទាន់ទុំ ការប្រមូលផលមុនពេលនឹងធ្វើឲ្យខាតទិន្នផល។ វាយ /crop ដើម្បីបញ្ចូលថ្ងៃដាំ ដើម្បីទទួលបានដំបូន្មានច្បាស់ជាងនេះ។
```
English:
```
🌾 Flood risk in Peam Ro district, Prey Veng: 🔴 High (75%).
It depends on whether the grain is mature. Harvest early if the grain is mature. If it isn't mature, harvesting early loses yield. Type /crop to add your planting date for clearer advice.
```

#### Harvest answer: not_planted_high ☐

Khmer:
```
🌾 ហានិភ័យទឹកជំនន់នៅស្រុកពាមរក៍ ខេត្តព្រៃវែង៖ 🔴 ខ្ពស់ (៧៥%)។
អ្នកមិនទាន់បានដាំនៅឡើយទេ។ ពន្យារពេលស្ទូងប្រហែលមួយសប្តាហ៍។ រហូតដល់ហានិភ័យធ្លាក់ចុះ។
```
English:
```
🌾 Flood risk in Peam Ro district, Prey Veng: 🔴 High (75%).
You haven't planted yet. Delay transplanting by about one week. Wait until the risk goes down.
```

#### Harvest answer: not_planted ☐

Khmer:
```
🌾 ហានិភ័យទឹកជំនន់នៅស្រុកពាមរក៍ ខេត្តព្រៃវែង៖ 🔴 ខ្ពស់ (៧៥%)។
អ្នកមិនទាន់បានដាំនៅឡើយទេ ដូច្នេះមិនទាន់មានអ្វីត្រូវប្រមូលផលទេ។ សូមបន្តតាមដានការព្យាករ មុនពេលស្ទូង។
```
English:
```
🌾 Flood risk in Peam Ro district, Prey Veng: 🔴 High (75%).
You haven't planted yet, so there is nothing to harvest. Keep checking the forecast before you transplant.
```

#### Harvest answer: mature_high ☐

Khmer:
```
🌾 ហានិភ័យទឹកជំនន់នៅស្រុកពាមរក៍ ខេត្តព្រៃវែង៖ 🔴 ខ្ពស់ (៧៥%)។
ស្រូវវស្សារបស់អ្នកមានអាយុប្រហែល ១១៨ ថ្ងៃ។ <b>បាទ/ចាស</b> ប្រសិនបើគ្រាប់ស្រូវទុំហើយ សូមប្រមូលផលឲ្យបានឆាប់ មុនថ្ងៃសៅរ៍ ២០ កញ្ញា ហើយរើផលទៅទុកនៅកន្លែងខ្ពស់។
```
English:
```
🌾 Flood risk in Peam Ro district, Prey Veng: 🔴 High (75%).
Your wet-season rice is about 118 days old. <b>Yes</b>, if the grain is mature, harvest early before Saturday 20 Sep and store the harvest on higher ground.
```

#### Harvest answer: mature_low ☐

Khmer:
```
🌾 ហានិភ័យទឹកជំនន់នៅស្រុកពាមរក៍ ខេត្តព្រៃវែង៖ 🔴 ខ្ពស់ (៧៥%)។
ស្រូវវស្សារបស់អ្នកមានអាយុប្រហែល ១១៨ ថ្ងៃ។ មិនមានហានិភ័យទឹកជំនន់ខ្ពស់ក្នុង ១០ ថ្ងៃខាងមុខទេ។ អ្នកអាចប្រមូលផលតាមពេលធម្មតា ហើយបន្តតាមដានការព្រមាន។
```
English:
```
🌾 Flood risk in Peam Ro district, Prey Veng: 🔴 High (75%).
Your wet-season rice is about 118 days old. No high flood risk is expected in the next 10 days. You can harvest at the normal time and keep watching for alerts.
```

#### Harvest answer: immature_high ☐

Khmer:
```
🌾 ហានិភ័យទឹកជំនន់នៅស្រុកពាមរក៍ ខេត្តព្រៃវែង៖ 🔴 ខ្ពស់ (៧៥%)។
ស្រូវវស្សារបស់អ្នកមានអាយុប្រហែល ១១៨ ថ្ងៃ។ <b>មិនទាន់ទេ</b>។ ដំណាំរបស់អ្នកប្រហែលជាមិនទាន់ទុំ ការប្រមូលផលឥឡូវនឹងខាតទិន្នផលច្រើន។ ជំនួសវិញ៖
• រើគ្រាប់ពូជ និងជី ទៅទុកនៅកន្លែងខ្ពស់។
• ទាក់ទងស្ថាប័នឥណទានរបស់អ្នកឲ្យបានឆាប់ ប្រសិនបើអ្នករំពឹងថានឹងខាតបង់។
```
English:
```
🌾 Flood risk in Peam Ro district, Prey Veng: 🔴 High (75%).
Your wet-season rice is about 118 days old. <b>Not yet.</b> Your crop is probably not mature, so harvesting now would lose much of the yield. Instead:
• Move seed and fertiliser to higher ground.
• Contact your lender early if you expect losses.
```

#### Harvest answer: immature_low ☐

Khmer:
```
🌾 ហានិភ័យទឹកជំនន់នៅស្រុកពាមរក៍ ខេត្តព្រៃវែង៖ 🔴 ខ្ពស់ (៧៥%)។
ស្រូវវស្សារបស់អ្នកមានអាយុប្រហែល ១១៨ ថ្ងៃ។ <b>មិនទាន់ទេ</b>។ ដំណាំរបស់អ្នកមិនទាន់ទុំ ហើយហានិភ័យទឹកជំនន់មិនខ្ពស់។ សូមបន្តថែទាំធម្មតា។
```
English:
```
🌾 Flood risk in Peam Ro district, Prey Veng: 🔴 High (75%).
Your wet-season rice is about 118 days old. <b>Not yet.</b> Your crop isn't mature and flood risk isn't high. Keep caring for it as usual.
```
