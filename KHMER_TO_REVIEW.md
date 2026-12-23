# Khmer strings to review

All Khmer text was written by Claude Code and **needs a native speaker to check it**.
The source of truth is [src/i18n/km.json](src/i18n/km.json). Edit that file directly; this list is a checklist.

## Step 1: UI shell

| Key | English | Khmer (draft) | OK? |
| --- | --- | --- | --- |
| tagline | Flood early warning | ការព្រមានជាមុនពីទឹកជំនន់ | ☐ |
| nav.dashboard | Dashboard | ផ្ទាំងទិន្នន័យ | ☐ |
| nav.replay | Flood Replay | ទឹកជំនន់កន្លងមក | ☐ |
| nav.partners | Partners | ដៃគូ | ☐ |
| lang.label | Language | ភាសា | ☐ |
| footer | Prototype · Data: Copernicus, Open-Meteo, FAO, Open Development Cambodia · Open Data X AI Venture Hackathon 1.0 | គំរូសាកល្បង · ទិន្នន័យ៖ Copernicus, Open-Meteo, FAO, Open Development Cambodia · Open Data X AI Venture Hackathon 1.0 | ☐ |

## Step 2: Dashboard UI (src/i18n/km.json)

| Key | English | Khmer (draft) | OK? |
| --- | --- | --- | --- |
| risk.low | Low | ទាប | ☐ |
| risk.medium | Medium | មធ្យម | ☐ |
| risk.high | High | ខ្ពស់ | ☐ |
| panel.riskNow | Chance of flooding in the next 7 days | ឱកាសលិចទឹកក្នុង ៧ ថ្ងៃខាងមុខ | ☐ |
| panel.why | Why | មូលហេតុ | ☐ |
| panel.action | Recommended farmer action | សកម្មភាពណែនាំសម្រាប់កសិករ | ☐ |
| common.loading | Loading… | កំពុងផ្ទុក… | ☐ |
| common.forecastFailed | Couldn't load this forecast. Check your connection and try again. | មិនអាចផ្ទុកការព្យាករណ៍នេះបានទេ។ សូមពិនិត្យការតភ្ជាប់ ហើយព្យាយាមម្តងទៀត។ | ☐ |
| common.retry | Try again | ព្យាយាមម្តងទៀត | ☐ |
| provinceMap.label | Districts at high risk of flooding, by province: | ស្រុកដែលមានហានិភ័យទឹកជំនន់ខ្ពស់ តាមខេត្ត៖ | ☐ |
| provinceMap.count | {high} of {total} at High | ខ្ពស់ {high} ក្នុងចំណោម {total} | ☐ |
| provinceMap.phnomPenh | Phnom Penh | ភ្នំពេញ | ☐ |
| provinceMap.mekong | Mekong | ទន្លេមេគង្គ | ☐ |
| bulletin.intro | Flood risk for the next 10 days in the {total} districts of Kampong Cham, Kandal and Prey Veng, worked out from open satellite, river and rain data. | ហានិភ័យទឹកជំនន់សម្រាប់ ១០ ថ្ងៃខាងមុខ នៅស្រុកទាំង {total} នៃខេត្តកំពង់ចាម កណ្ដាល និងព្រៃវែង គណនាពីទិន្នន័យបើកចំហរបស់ផ្កាយរណប ទន្លេ និងទឹកភ្លៀង។ | ☐ |
| bulletin.toReplay | Replay past floods | មើលទឹកជំនន់កន្លងមកឡើងវិញ | ☐ |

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
| flooded_now | Share of the district already flooded | ផ្ទៃដីស្រុកដែលកំពុងលិចទឹក | ☐ |
| satellite_water_expanding | Flooded area growing | ផ្ទៃលិចទឹកកំពុងរីកធំ | ☐ |
| upstream_discharge_rising | Mekong flow upstream, rising over 7 days | លំហូរទន្លេមេគង្គខាងលើ កើនឡើងក្នុង ៧ ថ្ងៃ | ☐ |
| river_flow_high | Mekong flow upstream, high for the season | លំហូរទន្លេមេគង្គខាងលើ ខ្ពស់សម្រាប់រដូវនេះ | ☐ |
| rain_3day_high | Heavy rain in the last 3 days | ភ្លៀងធ្លាក់ខ្លាំងក្នុងរយៈពេល ៣ ថ្ងៃចុងក្រោយ | ☐ |
| rain_30day_high | Very wet last 30 days | ភ្លៀងធ្លាក់ច្រើនក្នុងរយៈពេល ៣០ ថ្ងៃចុងក្រោយ | ☐ |
| low_lying_floodplain | Often flooded at this time of year, 2015–2024 | ជាញឹកញាប់លិចទឹកនៅពេលនេះនៃឆ្នាំ ២០១៥–២០២៤ | ☐ |
| no_flooding_seen | Little or no floodwater in the district | ស្ទើរតែគ្មានទឹកជំនន់ក្នុងស្រុក | ☐ |
| river_levels_falling | Mekong flow upstream, falling over 7 days | លំហូរទន្លេមេគង្គខាងលើ ថយចុះក្នុង ៧ ថ្ងៃ | ☐ |
| little_rain | Little rain in the last 7 days | មានភ្លៀងតិចក្នុងរយៈពេល ៧ ថ្ងៃចុងក្រោយ | ☐ |
| rarely_floods | Rarely flooded at this time of year, 2015–2024 | កម្រលិចទឹកនៅពេលនេះនៃឆ្នាំ ២០១៥–២០២៤ | ☐ |
| some_floodwater | Some floodwater already in the district | មានទឹកជំនន់ខ្លះនៅក្នុងស្រុករួចហើយ | ☐ |
| floods_some_years | How often it floods at this time of year, 2015–2024 | ភាពញឹកញាប់នៃទឹកជំនន់នៅពេលនេះនៃឆ្នាំ ២០១៥–២០២៤ | ☐ |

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

## Step 3: Flood Replay (src/i18n/km.json)

| Key | English | Khmer (draft) | OK? |
| --- | --- | --- | --- |
| replay.play | Play | ចាក់ | ☐ |
| replay.pause | Pause | ផ្អាក | ☐ |
| replay.dateLabel | Replay date | កាលបរិច្ឆេទ | ☐ |
| replay.observedToggle | Actual flooding (satellite) | ទឹកជំនន់ជាក់ស្តែង (ផ្កាយរណប) | ☐ |
| replay.chart.title | Chance of flooding within 7 days | ឱកាសលិចទឹកក្នុងរយៈពេល ៧ ថ្ងៃ | ☐ |
| replay.chart.threshold | High (65%) | ខ្ពស់ (65%) | ☐ |

(The `_one` variants of the caption keys use ១ in place of {count}/{days}.)

## Step 5: Partners (src/i18n/km.json)

`{...}` parts are filled in automatically. Keep them unchanged.

| Key | English | Khmer (draft) | OK? |
| --- | --- | --- | --- |
| partners.table.title | People and cropland by district | មនុស្ស និងដីដាំដំណាំតាមស្រុក | ☐ |
| partners.export | Export CSV | នាំចេញ CSV | ☐ |
| partners.col.district | District | ស្រុក | ☐ |
| partners.col.province | Province | ខេត្ត | ☐ |
| partners.col.risk | Risk, next 7 days | ហានិភ័យ ៧ ថ្ងៃខាងមុខ | ☐ |
| partners.method.title | Where the figures come from | ប្រភពនៃតួលេខ | ☐ |
| partners.method.body | People, cropland and people in unusual flooding: FAO flood exposure estimates. “Unusual” leaves out normal seasonal water. Families hit: Open Development Cambodia, average of the communes in each district. | ចំនួនមនុស្ស ដីដាំដំណាំ និងមនុស្សរងទឹកជំនន់មិនធម្មតា៖ ការប៉ាន់ស្មានរបស់ FAO។ «មិនធម្មតា» មិនរាប់បញ្ចូលទឹកតាមរដូវធម្មតាទេ។ គ្រួសាររងគ្រោះ៖ Open Development Cambodia ជាមធ្យមភាគនៃឃុំក្នុងស្រុកនីមួយៗ។ | ☐ |

## New headlines and labels (src/i18n/km.json)

| Key | English | Khmer (draft) | OK? |
| --- | --- | --- | --- |
| alert.headline | What farmers in {district} receive | សារដែលកសិករនៅស្រុក{district}ទទួលបាន | ☐ |
| partners.headline | {people} people live in districts at high risk of flooding | មនុស្ស {people} នាក់រស់នៅក្នុងស្រុកដែលមានហានិភ័យទឹកជំនន់ខ្ពស់ | ☐ |
| partners.share.high | people in High-risk districts | នាក់ក្នុងស្រុកហានិភ័យខ្ពស់ | ☐ |
| partners.share.medium | people in Medium-risk districts | នាក់ក្នុងស្រុកហានិភ័យមធ្យម | ☐ |
| partners.share.total | people in all districts covered | នាក់ក្នុងស្រុកទាំងអស់ | ☐ |
| bulletin.headline | {high} of {total} districts are at high risk of flooding | ស្រុក {high} ក្នុងចំណោម {total} មានហានិភ័យទឹកជំនន់ខ្ពស់ | ☐ |
| bulletin.headline_one | 1 of {total} districts is at high risk of flooding | ស្រុក ១ ក្នុងចំណោម {total} មានហានិភ័យទឹកជំនន់ខ្ពស់ | ☐ |
| bulletin.headline_none | No districts are at high risk of flooding | គ្មានស្រុកណាមានហានិភ័យទឹកជំនន់ខ្ពស់ទេ | ☐ |
| bulletin.issued | Forecast issued | ព្យាករណ៍ចេញថ្ងៃទី | ☐ |
| bulletin.district | District | ស្រុក | ☐ |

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

## Real-data update (src/i18n/km.json)

| Key | English | Khmer (draft) | OK? |
| --- | --- | --- | --- |
| replay.chart.flooded | Flooding observed | បានរកឃើញទឹកជំនន់ | ☐ |
| replay.season | Flood season | រដូវទឹកជំនន់ | ☐ |
| partners.headline_none | No one lives in a district at high risk of flooding this week | សប្តាហ៍នេះ គ្មានអ្នករស់នៅក្នុងស្រុកដែលមានហានិភ័យទឹកជំនន់ខ្ពស់ទេ | ☐ |
| partners.share.detail | {districts} districts · {cropland} ha of cropland | {districts} ស្រុក · ដីដាំដំណាំ {cropland} ហិកតា | ☐ |
| partners.col.people | People | ចំនួនមនុស្ស | ☐ |
| partners.col.cropland | Cropland (ha) | ដីដាំដំណាំ (ហិកតា) | ☐ |
| partners.col.worst | Families hit per 1,000, worst year 2014–2019 | គ្រួសាររងគ្រោះក្នុង ១,០០០ ឆ្នាំធ្ងន់បំផុត ២០១៤–២០១៩ | ☐ |
| partners.col.underWater | People in unusual flooding, {period} | មនុស្សរងទឹកជំនន់មិនធម្មតា {period} | ☐ |
| partners.csv.worstYear | Worst year | ឆ្នាំធ្ងន់បំផុត | ☐ |
| bulletin.latest | latest | ថ្មីបំផុត | ☐ |
| bulletin.peak | peak of the {year} season | ចំណុចកំពូលនៃរដូវ {year} | ☐ |
| bulletin.week | 7 days | ៧ ថ្ងៃ | ☐ |
| bulletin.gauge | Each line is one district | បន្ទាត់នីមួយៗ គឺស្រុកមួយ | ☐ |

## Portfolio check (src/i18n/km.json)

`{...}` parts and the column titles district, clients and amount_usd must stay unchanged.

| Key | English | Khmer (draft) | OK? |
| --- | --- | --- | --- |
| partners.everyone | Everyone in the area | មនុស្សទាំងអស់ក្នុងតំបន់ | ☐ |
| partners.portfolio.title | Check your portfolio | ពិនិត្យផលប័ត្ររបស់អ្នក | ☐ |
| partners.portfolio.private | The file is read in your browser and is not saved. If you ask the chat a question, only totals per district (clients, amounts and payments due) are sent to Google Gemini, never names or rows from your file. | ឯកសារត្រូវបានអានក្នុងកម្មវិធីរុករករបស់អ្នក ហើយមិនត្រូវបានរក្សាទុកទេ។ ប្រសិនបើអ្នកសួរសំណួរក្នុងការជជែក មានតែចំនួនសរុបតាមស្រុក (អតិថិជន ទឹកប្រាក់ និងប្រាក់ត្រូវបង់) ប៉ុណ្ណោះដែលត្រូវបានផ្ញើទៅ Google Gemini មិនមែនឈ្មោះ ឬជួរដេកពីឯកសាររបស់អ្នកទេ។ | ☐ |
| partners.portfolio.template | Download an example file | ទាញយកឯកសារគំរូ | ☐ |
| partners.portfolio.choose | Choose CSV file | ជ្រើសរើសឯកសារ CSV | ☐ |
| partners.portfolio.useSample | Use sample portfolio | ប្រើផលប័ត្រគំរូ | ☐ |
| partners.portfolio.remove | Remove | ដកចេញ | ☐ |
| partners.portfolio.sample | Sample portfolio | ផលប័ត្រគំរូ | ☐ |
| partners.portfolio.sampleNote | Sample portfolio: invented figures, not a real institution | ផលប័ត្រគំរូ៖ តួលេខប្រឌិត មិនមែនជាស្ថាប័នពិតទេ | ☐ |
| partners.portfolio.headline | {amount} of {total} is in districts at high risk of flooding | {amount} ក្នុងចំណោម {total} ស្ថិតក្នុងស្រុកដែលមានហានិភ័យទឹកជំនន់ខ្ពស់ | ☐ |
| partners.portfolio.headline_none | None of the {total} is in a district at high risk of flooding | ក្នុងចំណោម {total} គ្មានចំនួនណាស្ថិតក្នុងស្រុកដែលមានហានិភ័យទឹកជំនន់ខ្ពស់ទេ | ☐ |
| partners.portfolio.unclear | Not counted, because the district or a number is missing or unclear. Rows in your file: {rows}. | មិនបានរាប់បញ្ចូល ព្រោះស្រុក ឬតួលេខបាត់ ឬមិនច្បាស់។ ជួរដេកក្នុងឯកសាររបស់អ្នក៖ {rows}។ | ☐ |
| partners.portfolio.uncounted | The file has no clients column, so each row counts as one client. | ឯកសារនេះគ្មានជួរឈរ clients ទេ ដូច្នេះជួរដេកនីមួយៗរាប់ជាអតិថិជនម្នាក់។ | ☐ |
| partners.portfolio.share.high | in High-risk districts | ក្នុងស្រុកហានិភ័យខ្ពស់ | ☐ |
| partners.portfolio.share.medium | in Medium-risk districts | ក្នុងស្រុកហានិភ័យមធ្យម | ☐ |
| partners.portfolio.share.total | in all districts counted | ក្នុងស្រុកទាំងអស់ដែលបានរាប់ | ☐ |
| partners.portfolio.detail | {clients} clients · {districts} districts | អតិថិជន {clients} នាក់ · {districts} ស្រុក | ☐ |
| partners.portfolio.actFirst | Where to act first | កន្លែងត្រូវចាត់វិធានការមុនគេ | ☐ |
| partners.portfolio.stepsFor | Suggested steps for | ជំហានណែនាំសម្រាប់ | ☐ |
| partners.portfolio.roles.lender | a lender | ស្ថាប័នឥណទាន | ☐ |
| partners.portfolio.roles.insurer | an insurer | ក្រុមហ៊ុនធានារ៉ាប់រង | ☐ |
| partners.portfolio.export | Export action list | នាំចេញបញ្ជីសកម្មភាព | ☐ |
| partners.portfolio.col.district | District | ស្រុក | ☐ |
| partners.portfolio.col.province | Province | ខេត្ត | ☐ |
| partners.portfolio.col.risk | Risk, next 7 days | ហានិភ័យ ៧ ថ្ងៃខាងមុខ | ☐ |
| partners.portfolio.col.chance | Chance of flooding in the next 7 days | ឱកាសលិចទឹកក្នុង ៧ ថ្ងៃខាងមុខ | ☐ |
| partners.portfolio.col.flooded | District under floodwater (satellite) | ផ្ទៃស្រុកដែលលិចទឹក (ផ្កាយរណប) | ☐ |
| partners.portfolio.col.clients | Clients | អតិថិជន | ☐ |
| partners.portfolio.col.step | Suggested step | ជំហានណែនាំ | ☐ |
| partners.portfolio.steps.lender.flooded | Flooding seen. Call clients now and offer to reschedule payments. | បានឃើញទឹកជំនន់។ ទូរសព្ទទៅអតិថិជនឥឡូវនេះ ហើយផ្តល់ជម្រើសរៀបចំកាលវិភាគសងប្រាក់ឡើងវិញ។ | ☐ |
| partners.portfolio.steps.lender.high | Call clients this week. Ask about the harvest and upcoming payments. | ទូរសព្ទទៅអតិថិជនក្នុងសប្តាហ៍នេះ។ សួរអំពីការប្រមូលផល និងការសងប្រាក់ខាងមុខ។ | ☐ |
| partners.portfolio.steps.lender.medium | Have client phone numbers ready. Check the next forecast. | រៀបចំលេខទូរសព្ទអតិថិជនឲ្យរួចរាល់។ ពិនិត្យការព្យាករបន្ទាប់។ | ☐ |
| partners.portfolio.steps.lender.low | No step needed now. | មិនចាំបាច់ធ្វើអ្វីឥឡូវនេះទេ។ | ☐ |
| partners.portfolio.steps.insurer.flooded | Flooding seen. Contact clients and plan field visits. | បានឃើញទឹកជំនន់។ ទាក់ទងអតិថិជន និងរៀបចំផែនការចុះពិនិត្យផ្ទាល់។ | ☐ |
| partners.portfolio.steps.insurer.high | Put field assessors on standby. Remind clients how to report a loss. | ត្រៀមអ្នកវាយតម្លៃឲ្យរួចរាល់។ រំលឹកអតិថិជនអំពីរបៀបរាយការណ៍ការខាតបង់។ | ☐ |
| partners.portfolio.steps.insurer.medium | Check client contact details. Check the next forecast. | ពិនិត្យព័ត៌មានទំនាក់ទំនងរបស់អតិថិជន។ ពិនិត្យការព្យាករបន្ទាប់។ | ☐ |
| partners.portfolio.steps.insurer.low | No step needed now. | មិនចាំបាច់ធ្វើអ្វីឥឡូវនេះទេ។ | ☐ |
| partners.portfolio.limits | Amounts are everything you have in a district, not the expected loss. Risk is for the whole district, so one farm can differ. Use this to reach clients early, not to refuse a loan or decide a claim. | ទឹកប្រាក់គឺជាចំនួនសរុបដែលអ្នកមានក្នុងស្រុក មិនមែនជាការខាតបង់ដែលរំពឹងទុកទេ។ ហានិភ័យគឺសម្រាប់ស្រុកទាំងមូល ដូច្នេះកសិដ្ឋាននីមួយៗអាចខុសគ្នា។ សូមប្រើវាដើម្បីទាក់ទងអតិថិជនឲ្យបានឆាប់ មិនមែនដើម្បីបដិសេធកម្ចី ឬសម្រេចលើសំណងទេ។ | ☐ |
| partners.portfolio.errors.excel | This looks like an Excel file. In Excel, choose File, Save As, CSV UTF-8, then load that file. | ឯកសារនេះហាក់ដូចជាឯកសារ Excel។ ក្នុង Excel សូមជ្រើស File, Save As, CSV UTF-8 រួចផ្ទុកឯកសារនោះ។ | ☐ |
| partners.portfolio.errors.empty | The file has no rows under the column titles. | ឯកសារនេះគ្មានទិន្នន័យនៅក្រោមឈ្មោះជួរឈរទេ។ | ☐ |
| partners.portfolio.errors.nomatch | No row could be matched to a district we cover. | គ្មានជួរដេកណាត្រូវនឹងស្រុកដែលមានការព្យាករទេ។ | ☐ |
| partners.portfolio.errors.unreadable | The file could not be read. Choose it again. | មិនអាចអានឯកសារបានទេ។ សូមជ្រើសរើសម្តងទៀត។ | ☐ |

## Flood history (src/i18n/km.json)

| Key | English | Khmer (draft) | OK? |
| --- | --- | --- | --- |
| partners.history.title | Flood history by district, {from}–{to} | ប្រវត្តិទឹកជំនន់តាមស្រុក {from}–{to} | ☐ |
| partners.history.finding | In {count} of {total} districts, floodwater covered at least {level} of the district in more than half of the {years} years. | ក្នុងស្រុក {count} ក្នុងចំណោម {total} ទឹកជំនន់បានគ្របដណ្តប់យ៉ាងតិច {level} នៃផ្ទៃស្រុក ក្នុងរយៈពេលលើសពីពាក់កណ្តាលនៃ {years} ឆ្នាំ។ | ☐ |
| partners.history.level | Count a year when floodwater covers | រាប់ឆ្នាំដែលទឹកជំនន់គ្របដណ្តប់ | ☐ |
| partners.history.levelOption | at least {level} of the district | យ៉ាងតិច {level} នៃផ្ទៃស្រុក | ☐ |
| partners.history.onlyMine | Only districts in the portfolio | តែស្រុកក្នុងផលប័ត្រប៉ុណ្ណោះ | ☐ |
| partners.history.export | Export flood history | នាំចេញប្រវត្តិទឹកជំនន់ | ☐ |
| partners.history.reached | Years reached | ចំនួនឆ្នាំដែលដល់កម្រិត | ☐ |
| partners.history.of | {count} of {years} | {count} ក្នុង {years} | ☐ |
| partners.history.method | Each figure is the largest share of the district that Sentinel-1 radar saw under floodwater between 1 July and 31 October, leaving out water that is normal for the season. | តួលេខនីមួយៗគឺជាភាគរយធំបំផុតនៃផ្ទៃស្រុកដែលរ៉ាដា Sentinel-1 បានឃើញលិចទឹក ពីថ្ងៃទី ១ កក្កដា ដល់ ៣១ តុលា ដោយមិនរាប់បញ្ចូលទឹកធម្មតាតាមរដូវ។ | ☐ |
| partners.history.limits | The satellite passes every 6 to 12 days, so short floods can be missed. Flooded area is only a weak guide to losses. Use it as a starting point for pricing, together with your own claims and crop data. | ផ្កាយរណបឆ្លងកាត់រៀងរាល់ ៦ ទៅ ១២ ថ្ងៃម្តង ដូច្នេះទឹកជំនន់រយៈពេលខ្លីអាចមើលមិនឃើញ។ ផ្ទៃលិចទឹកគ្រាន់តែជាសូចនាករខ្សោយនៃការខាតបង់ប៉ុណ្ណោះ។ សូមប្រើវាជាចំណុចចាប់ផ្តើមសម្រាប់កំណត់តម្លៃ រួមជាមួយទិន្នន័យសំណង និងដំណាំរបស់អ្នក។ | ☐ |
| partners.history.csv.code | District code | លេខកូដស្រុក | ☐ |
| partners.history.csv.year | Year | ឆ្នាំ | ☐ |
| partners.history.csv.share | Largest share under floodwater | ភាគធំបំផុតនៃផ្ទៃស្រុកដែលលិចទឹក | ☐ |
| partners.history.csv.date | Date seen | កាលបរិច្ឆេទដែលបានឃើញ | ☐ |
| partners.history.csv.passes | Satellite passes used | ចំនួនដងដែលផ្កាយរណបឆ្លងកាត់ | ☐ |
| partners.history.csv.reached | Reached {level} (1 = yes) | ដល់ {level} (1 = បាទ/ចាស) | ☐ |

## Watch alerts (src/i18n/km.json)

"Watch" is the early alert: get ready, a flood is possible but not certain. "High" means act now. Please check that the two words cannot be confused.

| Key | English | Khmer (draft) | OK? |
| --- | --- | --- | --- |
| watch.tag | Watch | ប្រុងប្រយ័ត្ន | ☐ |
| watch.key | On watch: a new flood may start within 7 days | ត្រូវប្រុងប្រយ័ត្ន៖ ទឹកជំនន់ថ្មីអាចចាប់ផ្តើមក្នុងរយៈពេល ៧ ថ្ងៃ | ☐ |
| bulletin.watch | {count} districts are on watch: a new flood may start within 7 days | ស្រុកចំនួន {count} ត្រូវប្រុងប្រយ័ត្ន៖ ទឹកជំនន់ថ្មីអាចចាប់ផ្តើមក្នុងរយៈពេល ៧ ថ្ងៃ | ☐ |
| bulletin.watch_one | 1 district is on watch: a new flood may start within 7 days | ស្រុកចំនួន ១ ត្រូវប្រុងប្រយ័ត្ន៖ ទឹកជំនន់ថ្មីអាចចាប់ផ្តើមក្នុងរយៈពេល ៧ ថ្ងៃ | ☐ |
| alert.how.levels | Watch means get ready: a flood is possible, not certain. High means act now. | «ប្រុងប្រយ័ត្ន» មានន័យថាត្រូវត្រៀមខ្លួន៖ ទឹកជំនន់អាចកើតមាន តែមិនទាន់ប្រាកដទេ។ «ខ្ពស់» មានន័យថាត្រូវធ្វើសកម្មភាពភ្លាម។ | ☐ |
| alertMsg.watch.alert | 🔔 FLOOD WATCH: {district}, {province}\nA flood may start within the next 7 days. It is not certain, but get ready now.\nWhy: {driver}.\nWhat to do: {action} | 🔔 សូមប្រុងប្រយ័ត្នទឹកជំនន់៖ ស្រុក{district} ខេត្ត{province}\nទឹកជំនន់អាចចាប់ផ្តើមក្នុងរយៈពេល ៧ ថ្ងៃខាងមុខ។ មិនទាន់ប្រាកដទេ ប៉ុន្តែសូមត្រៀមខ្លួនឥឡូវនេះ។\nមូលហេតុ៖ {driver}។\nអ្វីដែលត្រូវធ្វើ៖ {action} | ☐ |
| alertMsg.watch.question | Will it flood for sure? | តើនឹងមានទឹកជំនន់ប្រាកដមែនទេ? | ☐ |
| alertMsg.watch.reply | Not for sure. Some of these alerts are not followed by a flood. {action} We will message you again if the risk turns High. | មិនទាន់ប្រាកដទេ។ ពេលខ្លះ បន្ទាប់ពីសារបែបនេះ មិនមានទឹកជំនន់ទេ។ {action} យើងនឹងផ្ញើសារម្តងទៀត ប្រសិនបើហានិភ័យឡើងដល់កម្រិតខ្ពស់។ | ☐ |

## Peak and low month (src/i18n/km.json)

| Key | English | Khmer (draft) | OK? |
| --- | --- | --- | --- |
| bulletin.months.peak | Peak month | ខែទឹកជំនន់ច្រើនបំផុត | ☐ |
| bulletin.months.low | Low month | ខែទឹកជំនន់តិចបំផុត | ☐ |
| bulletin.months.note | Average share of a district under floodwater, {first}–{last}, {from}–{to} | ភាគរយជាមធ្យមនៃផ្ទៃស្រុកដែលលិចទឹក ខែ{first}–{last} ឆ្នាំ {from}–{to} | ☐ |

## Forecast date picker (src/i18n/km.json)

| Key | English | Khmer (draft) | OK? |
| --- | --- | --- | --- |
| picker.title | Pick a forecast date | ជ្រើសរើសថ្ងៃព្យាករណ៍ | ☐ |
| picker.latest | Latest | ថ្មីបំផុត | ☐ |
| picker.peak | Peak {year} | កំពូល {year} | ☐ |
| picker.prev | Previous month | ខែមុន | ☐ |
| picker.next | Next month | ខែបន្ទាប់ | ☐ |
| picker.high | {count} districts at High risk | ស្រុក {count} មានហានិភ័យខ្ពស់ | ☐ |
| picker.high_one | 1 district at High risk | ស្រុក ១ មានហានិភ័យខ្ពស់ | ☐ |
| picker.high_none | No districts at High risk | គ្មានស្រុកណាមានហានិភ័យខ្ពស់ទេ | ☐ |
| picker.key | Longer red line: more districts at High risk that day | បន្ទាត់ក្រហមវែងជាង៖ ស្រុកច្រើនជាងមានហានិភ័យខ្ពស់នៅថ្ងៃនោះ | ☐ |
| partners.noFao | no FAO figures before {date} | គ្មានតួលេខ FAO មុន {date} | ☐ |

## Flood Replay figures (src/i18n/km.json)

| Key | English | Khmer (draft) | OK? |
| --- | --- | --- | --- |
| replay.today.high | Districts at High risk | ស្រុកហានិភ័យខ្ពស់ | ☐ |
| replay.today.watch | Districts on watch | ស្រុកត្រូវប្រុងប្រយ័ត្ន | ☐ |
| replay.today.flooded | Districts flooded | ស្រុកលិចទឹក | ☐ |
| replay.today.lead | First warned before flooding | ព្រមានដំបូងមុនទឹកជំនន់ | ☐ |
| replay.today.days | {days} days | {days} ថ្ងៃ | ☐ |
| replay.today.days_one | 1 day | 1 ថ្ងៃ | ☐ |
| replay.record.title | {year} season, {from} – {to} | រដូវ {year} · {from} – {to} | ☐ |
| replay.record.floods | New floods | ទឹកជំនន់ថ្មី | ☐ |
| replay.record.high | Warned ahead at High | បានព្រមានជាមុននៅកម្រិតខ្ពស់ | ☐ |
| replay.record.watch | Warned ahead at Watch or High | បានព្រមានជាមុននៅកម្រិតប្រុងប្រយ័ត្ន ឬខ្ពស់ | ☐ |
| replay.record.false | False alerts | ការព្រមានមិនពិត | ☐ |
| replay.record.falseValue | {false} of {alerts} | {false} ក្នុងចំណោម {alerts} | ☐ |

## Dashboard summary and charts (src/i18n/km.json)

| Key | English | Khmer (draft) | OK? |
| --- | --- | --- | --- |
| insights.label | Flood risk summary | សេចក្តីសង្ខេបហានិភ័យទឹកជំនន់ | ☐ |
| insights.table | Show as table | បង្ហាញជាតារាង | ☐ |
| insights.day | Day | ថ្ងៃ | ☐ |
| insights.toMap | Map and all {total} districts | ផែនទី និងស្រុកទាំង {total} | ☐ |
| insights.stats.people | People in districts at High risk | មនុស្សក្នុងស្រុកដែលមានហានិភ័យខ្ពស់ | ☐ |
| insights.stats.inDistricts | in {count} districts | ក្នុងស្រុកចំនួន {count} | ☐ |
| insights.stats.inDistricts_one | in 1 district | ក្នុងស្រុកចំនួន 1 | ☐ |
| insights.stats.cropland | Cropland in districts at High risk | ដីដាំដំណាំក្នុងស្រុកដែលមានហានិភ័យខ្ពស់ | ☐ |
| insights.stats.hectares | hectares | ហិកតា | ☐ |
| insights.stats.flooded | People in unusual flooding now | មនុស្សរងទឹកជំនន់មិនធម្មតាឥឡូវនេះ | ☐ |
| insights.stats.faoPeriod | FAO satellite estimate, {period} | ការប៉ាន់ស្មានពីផ្កាយរណបរបស់ FAO, {period} | ☐ |
| insights.stats.watch | Districts on watch | ស្រុកត្រូវប្រុងប្រយ័ត្ន | ☐ |
| insights.stats.watchNote | a new flood may start within 7 days | ទឹកជំនន់ថ្មីអាចចាប់ផ្តើមក្នុងរយៈពេល ៧ ថ្ងៃ | ☐ |
| insights.next.title | Risk peaks on {date}: {count} districts at High | ហានិភ័យខ្ពស់បំផុតនៅ {date}៖ ស្រុក {count} មានហានិភ័យខ្ពស់ | ☐ |
| insights.next.title_one | Risk peaks on {date}: 1 district at High | ហានិភ័យខ្ពស់បំផុតនៅ {date}៖ ស្រុក 1 មានហានិភ័យខ្ពស់ | ☐ |
| insights.next.titleMedium | No district reaches High in the next 10 days; most at Medium on {date} ({count}) | គ្មានស្រុកណាឡើងដល់កម្រិតខ្ពស់ក្នុង ១០ ថ្ងៃខាងមុខទេ។ កម្រិតមធ្យមច្រើនបំផុតនៅ {date} ({count}) | ☐ |
| insights.next.titleNone | Every district stays at Low risk for the next 10 days | ស្រុកទាំងអស់នៅតែមានហានិភ័យទាបក្នុង ១០ ថ្ងៃខាងមុខ | ☐ |
| insights.next.sub | Districts at each risk level, day by day, for the next 10 days | ចំនួនស្រុកតាមកម្រិតហានិភ័យ ប្រចាំថ្ងៃ សម្រាប់ ១០ ថ្ងៃខាងមុខ | ☐ |
| insights.act.title | Where to act first | កន្លែងដែលត្រូវធ្វើសកម្មភាពមុនគេ | ☐ |
| insights.act.sub | Districts most likely to flood within 7 days, and what farmers there should do. Select one to see it on the map. | ស្រុកដែលទំនងជាលិចទឹកបំផុតក្នុងរយៈពេល ៧ ថ្ងៃ និងអ្វីដែលកសិករនៅទីនោះគួរធ្វើ។ ជ្រើសរើសស្រុកមួយ ដើម្បីមើលនៅលើផែនទី។ | ☐ |
| insights.act.none | No district is at Medium or High risk or on watch. The highest chances of flooding: | គ្មានស្រុកណាមានហានិភ័យមធ្យម ឬខ្ពស់ ឬត្រូវប្រុងប្រយ័ត្នទេ។ ឱកាសលិចទឹកខ្ពស់បំផុត៖ | ☐ |
| insights.act.people | {people} people | មនុស្ស {people} នាក់ | ☐ |
| insights.act.more | {count} more districts need attention: see the full list below | ស្រុក {count} ទៀតត្រូវការការយកចិត្តទុកដាក់៖ សូមមើលបញ្ជីពេញខាងក្រោម | ☐ |
| insights.act.more_one | 1 more district needs attention: see the full list below | ស្រុក 1 ទៀតត្រូវការការយកចិត្តទុកដាក់៖ សូមមើលបញ្ជីពេញខាងក្រោម | ☐ |
| insights.season.title | {year} season: High risk peaked on {date}, with {count} districts | រដូវ {year}៖ ហានិភ័យខ្ពស់ឡើងដល់កំពូលនៅ {date} ដោយមានស្រុក {count} | ☐ |
| insights.season.titleNone | {year} season: no district has reached High risk | រដូវ {year}៖ មិនទាន់មានស្រុកណាឡើងដល់ហានិភ័យខ្ពស់ទេ | ☐ |
| insights.season.sub | Districts at High risk on each day of the season. Select a day to open its forecast. | ចំនួនស្រុកដែលមានហានិភ័យខ្ពស់ ប្រចាំថ្ងៃក្នុងរដូវ។ ជ្រើសរើសថ្ងៃមួយ ដើម្បីបើកការព្យាករណ៍របស់ថ្ងៃនោះ។ | ☐ |
| insights.season.peak | Peak | កំពូល | ☐ |
| insights.season.shown | Shown | កំពុងបង្ហាញ | ☐ |
| insights.season.districtsHigh | districts at High risk | ស្រុកមានហានិភ័យខ្ពស់ | ☐ |
| insights.season.open | Select to open this day | ជ្រើសរើស ដើម្បីបើកថ្ងៃនេះ | ☐ |
| insights.season.record | Track record, August–October {year}: {high} of {floods} new floods were warned at High in advance (typically {days} days ahead), and {watch} at Watch or High. {false} of {alerts} alerts were false. | លទ្ធផលកន្លងមក ខែសីហា–តុលា {year}៖ ទឹកជំនន់ថ្មី {high} ក្នុងចំណោម {floods} ត្រូវបានព្រមានជាមុននៅកម្រិតខ្ពស់ (ជាធម្មតា {days} ថ្ងៃមុន) និង {watch} នៅកម្រិតប្រុងប្រយ័ត្ន ឬខ្ពស់។ ការព្រមាន {false} ក្នុងចំណោម {alerts} មិនពិត។ | ☐ |
| bulletin.mapTitle | Every district on {date} | ស្រុកនីមួយៗ នៅ {date} | ☐ |

## Official-service fixes (Dec 2026)

| Key | English | Khmer (draft) | OK? |
| --- | --- | --- | --- |
| disclaimer | This is a research prototype, not an official flood warning. For official warnings, follow the Ministry of Water Resources and Meteorology (MOWRAM) and the National Committee for Disaster Management (NCDM). | នេះជាគំរូសាកល្បងសម្រាប់ស្រាវជ្រាវ មិនមែនជាការព្រមានទឹកជំនន់ផ្លូវការទេ។ សម្រាប់ការព្រមានផ្លូវការ សូមតាមដានក្រសួងធនធានទឹក និងឧតុនិយម និងគណៈកម្មាធិការជាតិគ្រប់គ្រងគ្រោះមហន្តរាយ។ | ☐ |
| bulletin.meta | Covers {from} to {to} · one forecast for each day of the season · model trained on floods from {trainFrom}–{trainTo} | គ្របដណ្តប់ពី {from} ដល់ {to} · ការព្យាករណ៍មួយសម្រាប់ថ្ងៃនីមួយៗនៃរដូវ · ម៉ូដែលបានហ្វឹកហាត់លើទឹកជំនន់ឆ្នាំ {trainFrom}–{trainTo} | ☐ |
| insights.stats.noneTitle | No people or cropland in districts at High risk | គ្មានប្រជាជន ឬដីដាំដុះនៅក្នុងស្រុកដែលមានហានិភ័យខ្ពស់ទេ | ☐ |
| insights.stats.noneNote | No district is at High risk or on watch in this forecast. | គ្មានស្រុកណាមួយមានហានិភ័យខ្ពស់ ឬស្ថិតក្រោមការតាមដាននៅក្នុងការព្យាករណ៍នេះទេ។ | ☐ |

## Portfolio check for real lenders (Dec 2026)

| Key | English | Khmer (draft) | OK? |
| --- | --- | --- | --- |
| partners.portfolio.intro | Load your client list as a CSV file. It needs a place column (district or commune) and an amount column, in dollars (amount_usd) or riel (amount_khr). Optional: clients, province, currency, next_due_date and amount_due. See how much is in districts at risk, what falls due soon, and where to act first. | ផ្ទុកបញ្ជីអតិថិជនរបស់អ្នកជាឯកសារ CSV។ វាត្រូវមានជួរឈរទីកន្លែង (ស្រុក ឬឃុំ) និងជួរឈរទឹកប្រាក់ ជាដុល្លារ (amount_usd) ឬជារៀល (amount_khr)។ ជម្រើសបន្ថែម៖ clients, province, currency, next_due_date និង amount_due។ មើលថាតើប៉ុន្មាននៅក្នុងស្រុកដែលមានហានិភ័យ អ្វីដែលត្រូវបង់ឆាប់ៗ និងកន្លែងដែលត្រូវធ្វើសកម្មភាពមុន។ | ☐ |
| partners.portfolio.outside | Not counted: {rows} ({amount}, {share} of your file) in places we have no forecast for yet: {places}. We cover the 34 districts listed in the table at the bottom of this page. | មិនបានរាប់៖ {rows} ({amount}, {share} នៃឯកសាររបស់អ្នក) នៅទីកន្លែងដែលយើងមិនទាន់មានការព្យាករណ៍៖ {places}។ យើងគ្របដណ្តប់ស្រុកទាំង ៣៤ ដែលមាននៅក្នុងតារាងខាងក្រោមនៃទំព័រនេះ។ | ☐ |
| partners.portfolio.outsideNoShare | Not counted: {rows} ({amount}) in places we have no forecast for yet: {places}. We cover the 34 districts listed in the table at the bottom of this page. | មិនបានរាប់៖ {rows} ({amount}) នៅទីកន្លែងដែលយើងមិនទាន់មានការព្យាករណ៍៖ {places}។ យើងគ្របដណ្តប់ស្រុកទាំង ៣៤ ដែលមាននៅក្នុងតារាងខាងក្រោមនៃទំព័រនេះ។ | ☐ |
| partners.portfolio.outsideRows | Not counted: {rows} in places we have no forecast for yet: {places}. We cover the 34 districts listed in the table at the bottom of this page. | មិនបានរាប់៖ {rows} នៅទីកន្លែងដែលយើងមិនទាន់មានការព្យាករណ៍៖ {places}។ យើងគ្របដណ្តប់ស្រុកទាំង ៣៤ ដែលមាននៅក្នុងតារាងខាងក្រោមនៃទំព័រនេះ។ | ☐ |
| partners.portfolio.outsideProvince | {name} ({rows} rows) | {name} ({rows} ជួរ) | ☐ |
| partners.portfolio.outsideProvince_one | {name} (1 row) | {name} (១ ជួរ) | ☐ |
| partners.portfolio.rows | {count} rows | {count} ជួរ | ☐ |
| partners.portfolio.rows_one | 1 row | ១ ជួរ | ☐ |
| partners.portfolio.ambiguous | Not counted, because the commune name is used in more than one district. Add a district or province column, or use the commune code. Rows in your file: {rows}. | មិនបានរាប់ ដោយសារឈ្មោះឃុំនេះមាននៅក្នុងស្រុកច្រើនជាងមួយ។ សូមបន្ថែមជួរឈរស្រុក ឬខេត្ត ឬប្រើលេខកូដឃុំ។ ជួរក្នុងឯកសាររបស់អ្នក៖ {rows}។ | ☐ |
| partners.portfolio.undated | Due dates we could not read, so these rows are not counted as due soon: {rows}. Write dates as 31/08/2026 or 2026-08-31. | ថ្ងៃត្រូវបង់ដែលយើងមិនអាចអានបាន ដូច្នេះជួរទាំងនេះមិនត្រូវបានរាប់ថាត្រូវបង់ឆាប់ៗទេ៖ {rows}។ សូមសរសេរកាលបរិច្ឆេទជា 31/08/2026 ឬ 2026-08-31។ | ☐ |
| partners.portfolio.order | Order: districts where flooding is already seen, then High risk, Watch, Medium and Low risk. Within each, the largest amount first. | លំដាប់៖ ស្រុកដែលឃើញទឹកជំនន់រួចហើយ បន្ទាប់មកហានិភ័យខ្ពស់ ត្រូវប្រុងប្រយ័ត្ន មធ្យម និងទាប។ ក្នុងក្រុមនីមួយៗ ទឹកប្រាក់ច្រើនជាងគេមុន។ |
| partners.portfolio.steps.lender.watch | A flood is possible. Have client phone numbers ready and note payments due soon. | ទឹកជំនន់អាចកើតឡើង។ រៀបចំលេខទូរសព្ទអតិថិជនឲ្យរួចរាល់ និងកត់ត្រាប្រាក់ដែលត្រូវបង់ឆាប់ៗ។ | ☐ |
| partners.portfolio.steps.insurer.watch | A flood is possible. Check client contact details and remind clients how to report a loss. | ទឹកជំនន់អាចកើតឡើង។ ពិនិត្យព័ត៌មានទំនាក់ទំនងរបស់អតិថិជន និងរំលឹកអតិថិជនអំពីរបៀបរាយការណ៍ការខាតបង់។ | ☐ |
| partners.portfolio.watchLine | On Watch: {amount} ({clients} clients, {districts} districts). A new flood may start there within 7 days, but it is not certain. | ត្រូវប្រុងប្រយ័ត្ន៖ {amount} (អតិថិជន {clients} នាក់ · {districts} ស្រុក)។ ទឹកជំនន់ថ្មីអាចចាប់ផ្តើមនៅទីនោះក្នុងរយៈពេល ៧ ថ្ងៃ ប៉ុន្តែមិនទាន់ប្រាកដទេ។ | ☐ |
| partners.portfolio.watchLine_one | On Watch: {amount} ({clients} clients, 1 district). A new flood may start there within 7 days, but it is not certain. | ត្រូវប្រុងប្រយ័ត្ន៖ {amount} (អតិថិជន {clients} នាក់ · ១ ស្រុក)។ ទឹកជំនន់ថ្មីអាចចាប់ផ្តើមនៅទីនោះក្នុងរយៈពេល ៧ ថ្ងៃ ប៉ុន្តែមិនទាន់ប្រាកដទេ។ | ☐ |
| partners.portfolio.col.watch | On Watch (1 = yes) | ត្រូវប្រុងប្រយ័ត្ន (1 = បាទ/ចាស) | ☐ |
| partners.portfolio.units.usd | USD | ដុល្លារ | ☐ |
| partners.portfolio.units.khr | KHR | រៀល | ☐ |
| partners.portfolio.rate.title | Enter your exchange rate to add up riel and dollars | បញ្ចូលអត្រាប្តូរប្រាក់របស់អ្នក ដើម្បីបូកប្រាក់រៀល និងដុល្លារ | ☐ |
| partners.portfolio.rate.intro | Your file has amounts in riel and in dollars. Type the rate you use, and the riel amounts are turned into dollars. Nothing is shown until then, so no total uses a rate you did not choose. | ឯកសាររបស់អ្នកមានទឹកប្រាក់ជារៀល និងជាដុល្លារ។ សូមវាយអត្រាដែលអ្នកប្រើ ហើយទឹកប្រាក់រៀលនឹងត្រូវប្តូរជាដុល្លារ។ គ្មានអ្វីត្រូវបានបង្ហាញរហូតដល់ពេលនោះទេ ដូច្នេះគ្មានសរុបណាមួយប្រើអត្រាដែលអ្នកមិនបានជ្រើសរើសទេ។ | ☐ |
| partners.portfolio.rate.label | Your exchange rate: 1 US dollar = | អត្រាប្តូរប្រាក់របស់អ្នក៖ ១ ដុល្លារអាមេរិក = | ☐ |
| partners.portfolio.rate.unit | riel | រៀល | ☐ |
| partners.portfolio.rate.note | Riel turned into dollars at {rate} riel per dollar, the rate you entered. | ប្រាក់រៀលត្រូវបានប្តូរជាដុល្លារតាមអត្រា {rate} រៀលក្នុងមួយដុល្លារ ដែលជាអត្រាដែលអ្នកបានបញ្ចូល។ | ☐ |
| partners.portfolio.due.line | Payments due {period}: {parts}. | ការបង់ប្រាក់ត្រូវបង់ {period}៖ {parts}។ | ☐ |
| partners.portfolio.due.and | and | និង | ☐ |
| partners.portfolio.due.amountPart.high | {amount} in High-risk districts ({clients}) | {amount} នៅក្នុងស្រុកហានិភ័យខ្ពស់ ({clients}) | ☐ |
| partners.portfolio.due.amountPart.medium | {amount} in Medium-risk districts ({clients}) | {amount} នៅក្នុងស្រុកហានិភ័យមធ្យម ({clients}) | ☐ |
| partners.portfolio.due.clientsPart.high | {clients} in High-risk districts | {clients} នៅក្នុងស្រុកហានិភ័យខ្ពស់ | ☐ |
| partners.portfolio.due.clientsPart.medium | {clients} in Medium-risk districts | {clients} នៅក្នុងស្រុកហានិភ័យមធ្យម | ☐ |
| partners.portfolio.due.clients | {count} clients | អតិថិជន {count} នាក់ | ☐ |
| partners.portfolio.due.client_one | 1 client | អតិថិជន ១ នាក់ | ☐ |
| partners.portfolio.due.none | No payments in your file fall due {period} in districts at High or Medium risk. | គ្មានការបង់ប្រាក់ណាមួយក្នុងឯកសាររបស់អ្នកត្រូវបង់ {period} នៅក្នុងស្រុកដែលមានហានិភ័យខ្ពស់ ឬមធ្យមទេ។ | ☐ |
| partners.portfolio.errors.columns | The first row needs column titles for the place (district or commune) and the amount (amount_usd or amount_khr). | ជួរទីមួយត្រូវមានចំណងជើងជួរឈរសម្រាប់ទីកន្លែង (ស្រុក ឬឃុំ) និងទឹកប្រាក់ (amount_usd ឬ amount_khr)។ | ☐ |
| partners.portfolio.col.amount | Amount ({unit}) | ទឹកប្រាក់ ({unit}) | ☐ |
| partners.portfolio.col.due | Due {period} | ត្រូវបង់ {period} | ☐ |
| partners.portfolio.col.dueClients | Clients with a payment due {period} | អតិថិជនដែលត្រូវបង់ប្រាក់ {period} | ☐ |
| partners.portfolio.col.dueAmount | Amount due {period} ({unit}) | ទឹកប្រាក់ត្រូវបង់ {period} ({unit}) | ☐ |

## Website chat (src/i18n/km.json)

The "Ask ThaeDomnam" chat on every page. Its answers are written by Gemini in the language the site is set to and can't be reviewed in advance; test a few Khmer answers before recording.

| Key | English | Khmer (draft) | OK? |
| --- | --- | --- | --- |
| chat.open | Ask ThaeDomnam | សួរ ThaeDomnam | ☐ |
| chat.title | Ask ThaeDomnam | សួរ ThaeDomnam | ☐ |
| chat.subtitle | Questions about the forecast, this page or your client list | សំណួរអំពីការព្យាករ ទំព័រនេះ ឬបញ្ជីអតិថិជនរបស់អ្នក | ☐ |
| chat.close | Close chat | បិទការជជែក | ☐ |
| chat.clear | Clear | សម្អាត | ☐ |
| chat.placeholder | Ask a question… | សួរសំណួរ… | ☐ |
| chat.send | Send | ផ្ញើ | ☐ |
| chat.thinking | Thinking… | កំពុងគិត… | ☐ |
| chat.note | AI answers can be wrong. Check the figures on the page. Only totals per district are shared, never individual clients. | ចម្លើយពី AI អាចខុស។ សូមពិនិត្យតួលេខនៅលើទំព័រ។ យើងចែករំលែកតែចំនួនសរុបតាមស្រុកប៉ុណ្ណោះ មិនមែនព័ត៌មានអតិថិជនម្នាក់ៗទេ។ | ☐ |
| chat.busy | The AI is busy right now. Please try again in a minute. | AI កំពុងរវល់នៅពេលនេះ។ សូមព្យាយាមម្តងទៀតក្នុងរយៈពេលមួយនាទី។ | ☐ |
| chat.failed | Sorry, something went wrong. Please try again. | សូមអភ័យទោស មានបញ្ហាកើតឡើង។ សូមព្យាយាមម្តងទៀត។ | ☐ |
| chat.offline | The chat isn't set up on this copy of the website yet. | ការជជែកមិនទាន់បានរៀបចំនៅលើគេហទំព័រនេះនៅឡើយទេ។ | ☐ |
| chat.hello | Hello! Ask me about the flood forecast, what this page shows, or the client list you loaded. | សួស្តី! សួរខ្ញុំអំពីការព្យាករទឹកជំនន់ អ្វីដែលទំព័រនេះបង្ហាញ ឬបញ្ជីអតិថិជនដែលអ្នកបានបញ្ចូល។ | ☐ |
| chat.suggestions.dashboard.0 | Which districts are at High risk on this day? | តើស្រុកណាខ្លះមានហានិភ័យខ្ពស់នៅថ្ងៃនេះ? | ☐ |
| chat.suggestions.dashboard.1 | Why is the top district at risk? | ហេតុអ្វីស្រុកដែលមានហានិភ័យខ្ពស់ជាងគេ ប្រឈមនឹងគ្រោះ? | ☐ |
| chat.suggestions.dashboard.2 | How accurate is this forecast? | តើការព្យាករនេះត្រឹមត្រូវប៉ុណ្ណា? | ☐ |
| chat.suggestions.replay.0 | What is happening on the day shown? | តើមានអ្វីកើតឡើងនៅថ្ងៃដែលបង្ហាញ? | ☐ |
| chat.suggestions.replay.1 | Did the model warn before the floods this season? | តើម៉ូដែលបានព្រមានមុនទឹកជំនន់ក្នុងរដូវនេះទេ? | ☐ |
| chat.suggestions.replay.2 | What does Watch mean? | តើ «ប្រុងប្រយ័ត្ន» មានន័យដូចម្តេច? | ☐ |
| chat.suggestions.partners.0 | Which of my districts are most exposed? | តើស្រុកណាខ្លះរបស់ខ្ញុំប្រឈមខ្លាំងជាងគេ? | ☐ |
| chat.suggestions.partners.1 | How many payments are due in districts at High risk or flooded? | តើមានការបង់ប្រាក់ប៉ុន្មានដែលត្រូវបង់នៅស្រុកមានហានិភ័យខ្ពស់ ឬលិចទឹក? | ☐ |
| chat.suggestions.partners.2 | How should I read the risk levels for my portfolio? | តើខ្ញុំគួរយល់កម្រិតហានិភ័យសម្រាប់បញ្ជីអតិថិជនរបស់ខ្ញុំដោយរបៀបណា? | ☐ |

## Telegram bot (bot/messages.py)

Edit the Khmer in `bot/messages.py` (buttons and labels are near the top). Reasons and actions come from `src/data/drivers.json` and `src/data/actions.json`, listed above. Answers to typed questions are written by Gemini and can't be reviewed in advance; test them with real questions before recording.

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
| Watch (alert level) | ប្រុងប្រយ័ត្ន | ☐ |
| X% chance of flooding in the next 7 days | ឱកាសកើតទឹកជំនន់ X% ក្នុង ៧ ថ្ងៃខាងមុខ | ☐ |
| Issued: (date) | ចេញផ្សាយ៖ | ☐ |
| Ask a question (typing box) | សួរសំណួរ | ☐ |
| Weekdays (Mon → Sun) | ច័ន្ទ, អង្គារ, ពុធ, ព្រហស្បតិ៍, សុក្រ, សៅរ៍, អាទិត្យ | ☐ |
| Menu: Subscribe / My forecast / Change district / Change crop / Help / Stop alerts | ចុះឈ្មោះ / ការព្យាករ / ប្តូរស្រុក / ប្តូរដំណាំ / ជំនួយ / ឈប់ទទួលការព្រមាន | ☐ |

### Messages

#### Welcome (/start) ☐

Khmer:
```
សួស្តី! 👋 ខ្ញុំជា <b>ThaeDomnam</b> ជំនួយការព្រមានទឹកជំនន់សម្រាប់កសិករ។ ខ្ញុំនឹងផ្ញើការព្រមានមកអ្នក នៅពេលទឹកជំនន់អាចនឹងកើតឡើង ឬហានិភ័យទឹកជំនន់នៅស្រុករបស់អ្នកខ្ពស់ ហើយអ្នកអាចសួរខ្ញុំពីរបៀបត្រៀមខ្លួន និងការពារដំណាំ។
```
English:
```
Hello! 👋 I'm <b>ThaeDomnam</b>, a flood early-warning assistant for farmers. I'll alert you when a flood is possible or flood risk in your district is high, and you can ask me how to prepare and protect your crop.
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
✅ បានកំណត់៖ ស្រុកល្វាឯម ខេត្តកណ្ដាល។
```
English:
```
✅ Set: Lvea Aem district, Kandal.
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
🎉 រួចរាល់! អ្នកបានចុះឈ្មោះទទួលការព្រមានសម្រាប់ស្រុកល្វាឯម ខេត្តកណ្ដាល។ ខ្ញុំនឹងផ្ញើសារមកអ្នក នៅពេលទឹកជំនន់អាចនឹងកើតឡើង (🟠 ប្រុងប្រយ័ត្ន) និងនៅពេលហានិភ័យខ្ពស់ (🔴)។ ប្រើប៊ូតុងខាងក្រោម ឬសួរខ្ញុំដោយផ្ទាល់ពីការត្រៀមខ្លួនសម្រាប់ទឹកជំនន់។
```
English:
```
🎉 All set! You're subscribed to alerts for Lvea Aem district, Kandal. I'll message you when a flood is possible (🟠 Watch) and when the risk is high (🔴). Use the buttons below, or ask me anything about preparing for floods.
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

#### No forecast (off season) ☐

Khmer:
```
មិនមានការព្យាករសម្រាប់ថ្ងៃអាទិត្យ ១ មីនា ២០២៦ ទេ។ យើងចេញការព្យាករតែក្នុងរដូវទឹកជំនន់ ពីខែកក្កដា ដល់ខែធ្នូ។
```
English:
```
There is no forecast for Sunday 1 Mar 2026. Forecasts are issued during the flood season, July to December.
```

#### No forecast (other dates) ☐

Khmer:
```
មិនទាន់មានការព្យាករសម្រាប់ថ្ងៃពុធ ៣០ ធ្នូ ២០២៦ នៅឡើយទេ។
```
English:
```
No forecast is available for Wednesday 30 Dec 2026 yet.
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

#### Watch alert (example: Lvea Aem, 12 Aug 2026) ☐

Khmer:
```
🟠 <b>ការប្រុងប្រយ័ត្នទឹកជំនន់៖ ស្រុកល្វាឯម ខេត្តកណ្ដាល</b>
ទឹកជំនន់អាចនឹងចាប់ផ្តើមក្នុង ៧ ថ្ងៃខាងមុខ ប៉ុន្តែមិនទាន់ប្រាកដទេ។ សូមត្រៀមខ្លួនជាមុន។

<b>មូលហេតុ</b>
• លំហូរទន្លេមេគង្គខាងលើ កើនឡើងក្នុង ៧ ថ្ងៃ (+៧៣%)
• លំហូរទន្លេមេគង្គខាងលើ ខ្ពស់សម្រាប់រដូវនេះ (៥០,២៣៣ m³/s)
• ស្ទើរតែគ្មានទឹកជំនន់ក្នុងស្រុក (៣%)

<b>ជំហានងាយៗ ដែលអាចធ្វើបានឥឡូវ</b>
• រើគ្រាប់ពូជ និងជី ទៅទុកនៅកន្លែងខ្ពស់។

សួរខ្ញុំបាន ប្រសិនបើអ្នកមានសំណួរ។

🗓 <b>ឱកាសកើតទឹកជំនន់ ៣២% ក្នុង ៧ ថ្ងៃខាងមុខ</b>
ចេញផ្សាយ៖ ១២ សីហា ២០២៦
```
English:
```
🟠 <b>FLOOD WATCH: Lvea Aem district, Kandal</b>
A flood may start in the next 7 days, but it is not certain. Get ready early.

<b>Why</b>
• Mekong flow upstream, rising over 7 days (+73%)
• Mekong flow upstream, high for the season (50,233 m³/s)
• Little or no floodwater in the district (3%)

<b>Simple steps you can take now</b>
• Move seed and fertiliser to higher ground.

Ask me if you have any questions.

🗓 <b>32% chance of flooding in the next 7 days</b>
Issued: 12 Aug 2026
```

#### High alert (example: Lvea Aem, 18 Aug 2026, mature rice) ☐

Khmer:
```
⚠️ <b>ការព្រមានទឹកជំនន់៖ ស្រុកល្វាឯម ខេត្តកណ្ដាល</b>
ហានិភ័យទឹកជំនន់ 🔴 <b>ខ្ពស់</b>។

<b>មូលហេតុ</b>
• ផ្ទៃលិចទឹកកំពុងរីកធំ (៣% → ១០%)
• លំហូរទន្លេមេគង្គខាងលើ ខ្ពស់សម្រាប់រដូវនេះ (៤១,០១៩ m³/s)
• ជាញឹកញាប់លិចទឹកនៅពេលនេះនៃឆ្នាំ ២០១៥–២០២៤ (៣៣%)

<b>អ្វីដែលត្រូវធ្វើឥឡូវនេះ</b>
• ប្រមូលផលឲ្យបានឆាប់ ប្រសិនបើគ្រាប់ស្រូវទុំហើយ។
• រើគ្រាប់ពូជ និងជី ទៅទុកនៅកន្លែងខ្ពស់។

សួរខ្ញុំបាន ប្រសិនបើអ្នកមានសំណួរ។

🗓 <b>ឱកាសកើតទឹកជំនន់ ៧៩% ក្នុង ៧ ថ្ងៃខាងមុខ</b>
ចេញផ្សាយ៖ ១៨ សីហា ២០២៦
```
English:
```
⚠️ <b>FLOOD WARNING: Lvea Aem district, Kandal</b>
Flood risk is 🔴 <b>HIGH</b>.

<b>Why</b>
• Flooded area growing (3% → 10%)
• Mekong flow upstream, high for the season (41,019 m³/s)
• Often flooded at this time of year, 2015–2024 (33%)

<b>What to do now</b>
• Harvest early if the grain is mature.
• Move seed and fertiliser to higher ground.

Ask me if you have any questions.

🗓 <b>79% chance of flooding in the next 7 days</b>
Issued: 18 Aug 2026
```

#### Forecast (example: Lvea Aem, 12 Aug 2026, on Watch) ☐

Khmer:
```
🌊 <b>ហានិភ័យទឹកជំនន់៖ ស្រុកល្វាឯម ខេត្តកណ្ដាល</b>
ថ្ងៃនេះ (ពុធ ១២ សីហា)៖ 🟢 <b>ទាប</b>
🟠 <b>ប្រុងប្រយ័ត្ន</b>៖ ទឹកជំនន់អាចចាប់ផ្តើមក្នុង ៧ ថ្ងៃខាងមុខ

<b>១០ ថ្ងៃខាងមុខ</b> (១៣ សីហា – ២២ សីហា)
🟢🟢🟢🟢🟢🟢🟢🟡🟡🟡
ខ្ពស់បំផុត៖ សៅរ៍ ២២ សីហា — មធ្យម (៥៣%)

<b>មូលហេតុ</b>
• លំហូរទន្លេមេគង្គខាងលើ កើនឡើងក្នុង ៧ ថ្ងៃ (+៧៣%)
• លំហូរទន្លេមេគង្គខាងលើ ខ្ពស់សម្រាប់រដូវនេះ (៥០,២៣៣ m³/s)
• ស្ទើរតែគ្មានទឹកជំនន់ក្នុងស្រុក (៣%)

<b>អ្វីដែលត្រូវធ្វើ</b>
• រើគ្រាប់ពូជ និងជី ទៅទុកនៅកន្លែងខ្ពស់។

🗓 <b>ឱកាសកើតទឹកជំនន់ ៣២% ក្នុង ៧ ថ្ងៃខាងមុខ</b>
ចេញផ្សាយ៖ ១២ សីហា ២០២៦
```
English:
```
🌊 <b>Flood risk: Lvea Aem district, Kandal</b>
Today (Wednesday 12 Aug): 🟢 <b>Low</b>
🟠 <b>Watch</b>: a flood may start in the next 7 days

<b>Next 10 days</b> (13 Aug – 22 Aug)
🟢🟢🟢🟢🟢🟢🟢🟡🟡🟡
Highest: Saturday 22 Aug — Medium (53%)

<b>Why</b>
• Mekong flow upstream, rising over 7 days (+73%)
• Mekong flow upstream, high for the season (50,233 m³/s)
• Little or no floodwater in the district (3%)

<b>What to do</b>
• Move seed and fertiliser to higher ground.

🗓 <b>32% chance of flooding in the next 7 days</b>
Issued: 12 Aug 2026
```

#### Harvest answer: other_crop ☐

Khmer:
```
🌾 ហានិភ័យទឹកជំនន់នៅស្រុកល្វាឯម ខេត្តកណ្ដាល៖ 🔴 ខ្ពស់ (៧៩%)។
សូមអភ័យទោស យើងមិនទាន់អាចផ្តល់ដំបូន្មានអំពីការប្រមូលផលសម្រាប់ដំណាំនេះបានទេ។ សូមមើល «ត្រៀមខ្លួន» សម្រាប់ដំបូន្មានទូទៅ។
```
English:
```
🌾 Flood risk in Lvea Aem district, Kandal: 🔴 High (79%).
Sorry, we can't advise on harvesting for this crop yet. See “How to prepare” for general advice.
```

#### Harvest answer: unknown_stage ☐

Khmer:
```
🌾 ហានិភ័យទឹកជំនន់នៅស្រុកល្វាឯម ខេត្តកណ្ដាល៖ 🔴 ខ្ពស់ (៧៩%)។
វាអាស្រ័យលើថាតើគ្រាប់ស្រូវទុំហើយឬនៅ។ ប្រមូលផលឲ្យបានឆាប់ ប្រសិនបើគ្រាប់ស្រូវទុំហើយ។ ប្រសិនបើមិនទាន់ទុំ ការប្រមូលផលមុនពេលនឹងធ្វើឲ្យខាតទិន្នផល។ វាយ /crop ដើម្បីបញ្ចូលថ្ងៃដាំ ដើម្បីទទួលបានដំបូន្មានច្បាស់ជាងនេះ។
```
English:
```
🌾 Flood risk in Lvea Aem district, Kandal: 🔴 High (79%).
It depends on whether the grain is mature. Harvest early if the grain is mature. If it isn't mature, harvesting early loses yield. Type /crop to add your planting date for clearer advice.
```

#### Harvest answer: not_planted_high ☐

Khmer:
```
🌾 ហានិភ័យទឹកជំនន់នៅស្រុកល្វាឯម ខេត្តកណ្ដាល៖ 🔴 ខ្ពស់ (៧៩%)។
អ្នកមិនទាន់បានដាំនៅឡើយទេ។ ពន្យារពេលស្ទូងប្រហែលមួយសប្តាហ៍។ រហូតដល់ហានិភ័យធ្លាក់ចុះ។
```
English:
```
🌾 Flood risk in Lvea Aem district, Kandal: 🔴 High (79%).
You haven't planted yet. Delay transplanting by about one week. Wait until the risk goes down.
```

#### Harvest answer: not_planted ☐

Khmer:
```
🌾 ហានិភ័យទឹកជំនន់នៅស្រុកល្វាឯម ខេត្តកណ្ដាល៖ 🔴 ខ្ពស់ (៧៩%)។
អ្នកមិនទាន់បានដាំនៅឡើយទេ ដូច្នេះមិនទាន់មានអ្វីត្រូវប្រមូលផលទេ។ សូមបន្តតាមដានការព្យាករ មុនពេលស្ទូង។
```
English:
```
🌾 Flood risk in Lvea Aem district, Kandal: 🔴 High (79%).
You haven't planted yet, so there is nothing to harvest. Keep checking the forecast before you transplant.
```

#### Harvest answer: mature_high ☐

Khmer:
```
🌾 ហានិភ័យទឹកជំនន់នៅស្រុកល្វាឯម ខេត្តកណ្ដាល៖ 🔴 ខ្ពស់ (៧៩%)។
ស្រូវវស្សារបស់អ្នកមានអាយុប្រហែល ១០៩ ថ្ងៃ។ <b>បាទ/ចាស</b> ប្រសិនបើគ្រាប់ស្រូវទុំហើយ សូមប្រមូលផលឲ្យបានឆាប់ មុនថ្ងៃពុធ ២៦ សីហា ហើយរើផលទៅទុកនៅកន្លែងខ្ពស់។
```
English:
```
🌾 Flood risk in Lvea Aem district, Kandal: 🔴 High (79%).
Your wet-season rice is about 109 days old. <b>Yes</b>, if the grain is mature, harvest early before Wednesday 26 Aug and store the harvest on higher ground.
```

#### Harvest answer: mature_low ☐

Khmer:
```
🌾 ហានិភ័យទឹកជំនន់នៅស្រុកល្វាឯម ខេត្តកណ្ដាល៖ 🔴 ខ្ពស់ (៧៩%)។
ស្រូវវស្សារបស់អ្នកមានអាយុប្រហែល ១០៩ ថ្ងៃ។ មិនមានហានិភ័យទឹកជំនន់ខ្ពស់ក្នុង ១០ ថ្ងៃខាងមុខទេ។ អ្នកអាចប្រមូលផលតាមពេលធម្មតា ហើយបន្តតាមដានការព្រមាន។
```
English:
```
🌾 Flood risk in Lvea Aem district, Kandal: 🔴 High (79%).
Your wet-season rice is about 109 days old. No high flood risk is expected in the next 10 days. You can harvest at the normal time and keep watching for alerts.
```

#### Harvest answer: immature_high ☐

Khmer:
```
🌾 ហានិភ័យទឹកជំនន់នៅស្រុកល្វាឯម ខេត្តកណ្ដាល៖ 🔴 ខ្ពស់ (៧៩%)។
ស្រូវវស្សារបស់អ្នកមានអាយុប្រហែល ១០៩ ថ្ងៃ។ <b>មិនទាន់ទេ</b>។ ដំណាំរបស់អ្នកប្រហែលជាមិនទាន់ទុំ ការប្រមូលផលឥឡូវនឹងខាតទិន្នផលច្រើន។ ជំនួសវិញ៖
• រើគ្រាប់ពូជ និងជី ទៅទុកនៅកន្លែងខ្ពស់។
• ទាក់ទងស្ថាប័នឥណទានរបស់អ្នកឲ្យបានឆាប់ ប្រសិនបើអ្នករំពឹងថានឹងខាតបង់។
```
English:
```
🌾 Flood risk in Lvea Aem district, Kandal: 🔴 High (79%).
Your wet-season rice is about 109 days old. <b>Not yet.</b> Your crop is probably not mature, so harvesting now would lose much of the yield. Instead:
• Move seed and fertiliser to higher ground.
• Contact your lender early if you expect losses.
```

#### Harvest answer: immature_low ☐

Khmer:
```
🌾 ហានិភ័យទឹកជំនន់នៅស្រុកល្វាឯម ខេត្តកណ្ដាល៖ 🔴 ខ្ពស់ (៧៩%)។
ស្រូវវស្សារបស់អ្នកមានអាយុប្រហែល ១០៩ ថ្ងៃ។ <b>មិនទាន់ទេ</b>។ ដំណាំរបស់អ្នកមិនទាន់ទុំ ហើយហានិភ័យទឹកជំនន់មិនខ្ពស់។ សូមបន្តថែទាំធម្មតា។
```
English:
```
🌾 Flood risk in Lvea Aem district, Kandal: 🔴 High (79%).
Your wet-season rice is about 109 days old. <b>Not yet.</b> Your crop isn't mature and flood risk isn't high. Keep caring for it as usual.
```

## Telegram channel (bot/messages.py, "public channel")

| English | Khmer (draft) | OK? |
| --- | --- | --- |
| Flood warning (channel title) | ការព្រមានទឹកជំនន់ | ☐ |
| Flood watch (channel title) | ការប្រុងប្រយ័ត្នទឹកជំនន់ | ☐ |
| Flood risk has gone up in these districts: | ហានិភ័យទឹកជំនន់បានកើនឡើងនៅស្រុកខាងក្រោម៖ | ☐ |
| (X districts) | (X ស្រុក) | ☐ |
| Watch: a flood is possible, but not certain | ប្រុងប្រយ័ត្ន៖ ទឹកជំនន់អាចកើតឡើង ប៉ុន្តែមិនទាន់ប្រាកដទេ | ☐ |
| % = chance of flooding in the next 7 days | % = ឱកាសកើតទឹកជំនន់ក្នុង ៧ ថ្ងៃខាងមុខ | ☐ |
| Weekly flood summary | សេចក្តីសង្ខេបទឹកជំនន់ប្រចាំសប្តាហ៍ | ☐ |
| The other X districts: no alert | ស្រុក X ផ្សេងទៀត៖ គ្មានការព្រមាន | ☐ |
| No alerts in any of the X districts we follow. | គ្មានការព្រមាននៅស្រុកទាំង X ដែលយើងតាមដានទេ។ | ☐ |
| Better than last week | ប្រសើរជាងសប្តាហ៍មុន | ☐ |
| Follow warnings from local authorities | តាមដានការព្រមានពីអាជ្ញាធរមូលដ្ឋាន | ☐ |
| For your own district, ask @bot | សម្រាប់ការព្យាករនៅស្រុករបស់អ្នក សូមសួរ @bot | ☐ |
| Demo, not a live warning | ការសាកល្បង មិនមែនជាការព្រមានពិតប្រាកដទេ | ☐ |
| The flood season has ended. We issue forecasts from July to December only. They start again in July. | រដូវទឹកជំនន់បានបញ្ចប់។ យើងចេញការព្យាករតែពីខែកក្កដា ដល់ខែធ្នូ។ ការព្យាករនឹងចាប់ផ្តើមម្តងទៀតនៅខែកក្កដា។ | ☐ |

## Website redesign (src/i18n/km.json)

| Key | English | Khmer (draft) | OK? |
| --- | --- | --- | --- |
| ui.tenDays | 10 days | ១០ ថ្ងៃ | ☐ |
| ui.showAll | Show all {count} districts | បង្ហាញស្រុកទាំង {count} | ☐ |
| ui.showFewer | Show fewer districts | បង្ហាញតិចជាងនេះ | ☐ |
| ui.prevDay | Previous day | ថ្ងៃមុន | ☐ |
| ui.nextDay | Next day | ថ្ងៃបន្ទាប់ | ☐ |
| ui.daily | Chance of flooding, day by day | ឱកាសលិចទឹកប្រចាំថ្ងៃ | ☐ |
| ui.outlookNote | The numbers in each bar are districts. Every day adds up to all {total}. | លេខក្នុងរបារនីមួយៗ គឺចំនួនស្រុក។ ថ្ងៃនីមួយៗសរុបស្មើនឹងស្រុកទាំង {total}។ | ☐ |
| replay.curve | {year} season | រដូវ {year} | ☐ |
| replay.curveHint | Select a day in this district’s season | ជ្រើសរើសថ្ងៃមួយក្នុងរដូវរបស់ស្រុកនេះ | ☐ |
| replay.list | The season, district by district | រដូវទឹកជំនន់តាមស្រុក | ☐ |
| replay.listNote | Each row is one district’s chance of flooding, day by day. Taller means more likely. The earliest warnings come first. | ជួរនីមួយៗបង្ហាញឱកាសលិចទឹករបស់ស្រុកមួយ ប្រចាំថ្ងៃ។ ខ្ពស់ជាង មានន័យថាទំនងជាង។ ស្រុកដែលត្រូវបានព្រមានមុនគេនៅខាងលើ។ | ☐ |
| replay.firstHigh | First day at High | ថ្ងៃដំបូងនៅកម្រិតខ្ពស់ | ☐ |
| replay.firstFlood | First flooding seen | ឃើញទឹកជំនន់ដំបូង | ☐ |
| replay.floodedToday | Flooded on this day | ទឹកជំនន់នៅថ្ងៃនេះ | ☐ |
| replay.never | None this season | គ្មានក្នុងរដូវនេះ | ☐ |
| replay.orEarlier | {date} or earlier | {date} ឬមុននេះ | ☐ |
| replay.yes | Yes | មាន | ☐ |
| replay.no | No | គ្មាន | ☐ |
| bulletin.months.title | Floods usually peak in {month} | ទឹកជំនន់ច្រើនបំផុតជាធម្មតានៅខែ{month} | ☐ |
| partners.panel.clients | {count} clients | អតិថិជន {count} នាក់ | ☐ |
| partners.panel.notInList | Not in this client list | មិនមានក្នុងបញ្ជីអតិថិជននេះ | ☐ |
| partners.panel.flooded | {share} under floodwater | លិចទឹក {share} នៃស្រុក | ☐ |
| partners.panel.history | Flood history by year, {from}–{to} | ប្រវត្តិទឹកជំនន់តាមឆ្នាំ {from}–{to} | ☐ |
| partners.panel.historyNote | Largest share of the district under floodwater each year. Dashed line: {level}. | ភាគរយធំបំផុតនៃស្រុកដែលលិចទឹកក្នុងឆ្នាំនីមួយៗ។ បន្ទាត់ដាច់៖ {level}។ | ☐ |
| partners.portfolio.col.floodedShort | Under floodwater | លិចទឹក | ☐ |
