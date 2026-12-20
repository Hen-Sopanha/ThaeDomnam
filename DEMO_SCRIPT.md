# Demo video: recording script (≈ 2:45)

## Before recording

- Browser window **1440 × 900**, zoom 100%, bookmarks bar hidden. Internet on (fonts + map).
- `npm run dev`, open http://localhost:5173/open-data-hackathon/ (or the GitHub Pages link).
- Open each page once beforehand so the map tiles are cached.
- **Forecast date:** the dashboard opens on the latest forecast (December, dry season, all Low). Before recording, choose
  **4 Sept 2026 · peak of the 2026 season** in the "Forecast issued" line. Dashboard, Farmer Alert and Partners all follow it
  until you refresh.
- To restart the replay from 1 Aug, refresh `/replay`.
- Keyboard: on the replay slider, ← / → move one day.

All numbers below come from the app's data or `src/data/model_test.json`. The sample portfolio on Partners is the one exception: it is
invented, so say so on camera. Don't say any other statistics on camera.

## Script

| Time | Screen | Action | Voice-over (suggestion) |
| --- | --- | --- | --- |
| 0:00 | Dashboard | 4 Sept 2026 selected, map visible, no district open | "In late September 2025, flooding affected more than 20,000 families and 10,000 hectares of rice across nine provinces. Farmers had little warning, and of Cambodia's 40 insurers only one offers crop insurance." |
| 0:20 | Dashboard | Point at the red districts on the map, then the top of the list | "ThaeDomnam estimates the chance of flooding in every district over the next 7 days, from real open data: Copernicus radar satellites, Mekong river flow and daily rainfall. This is 4 September 2026: 17 of 34 districts at high risk." |
| 0:35 | Dashboard | Click **Peam Ro** on the map; its row opens in the list | "For each district we show the risk, the next 10 days, the measurements behind it, and what a farmer should do. Here, 27% of the district is already under water and the Mekong upstream rose 34% in a week." |
| 0:55 | Flood Replay | Open page (season 2026), press **▶ Play** | "Here's how it would have worked in the 2026 season, which the model never saw in training. Colours are our predicted risk; blue hatching is flooding actually seen by satellite." |
| 1:05 | Flood Replay | **Pause around 18–20 Aug**, point at **Kang Meas** | "On 18 August, Kang Meas turns red. The satellite first sees flooding there on 24 August, six days later." |
| 1:15 | Flood Replay | Play on to ~**2 Sep** (hatching spreads), pause | "By early September, 15 districts are at high risk and 15 are flooded." |
| 1:25 | Flood Replay | Switch **Flood season** to **2025** and drag to **9 Oct** | "We're honest about limits. In 2026 the model gave a High warning before 12 of 19 new floods. In 2025 it was only 5 of 24: in early October many districts flooded at once without one." |
| 1:40 | Farmer Alert | Open **Farmer Alert** (still on Peam Ro) | "When risk is high, farmers get a free alert in Khmer." |
| 1:50 | Farmer Alert | Wait for the 3 messages, then untick **Show English translation** | "It explains why and what to do, and farmers can ask follow-up questions. Advice is only ever chosen from a fixed list of safe actions." |
| 2:05 | Farmer Alert | Pick a Low district in the dropdown (e.g. **Prey Chhor**) | "Low risk gets a calm message, so alerts stay trusted." |
| 2:15 | Partners | Open page, click **Use sample portfolio**, point at the red bar | "Lenders and insurers load their own client list. This sample is invented. About 1.3 of 2.5 million dollars is in districts at high risk, and the file never leaves their computer." |
| 2:27 | Partners | Scroll to **Where to act first**, point at Kaoh Thum, then Khsach Kandal; click **Export action list** | "They see where to act first: clients to call today where flooding has been seen, and clients to call before it spreads." |
| 2:35 | Any page | Click **ខ្មែរ** in the navbar | "The whole platform works in Khmer and English. ThaeDomnam: early warning for farmers, risk data for the institutions that support them." |

## Pages at a glance (if you need to improvise)

- **Dashboard, 4 Sept 2026:** 17 High, 2 Medium, 15 Low. **Latest (December):** all 34 Low.
- **Replay 2026:** most flooding from late August to the end of September; none after mid-October. Srei Santhor was a false
  alarm (High on 11 Sep, never flooded).
- **Partners, 4 Sept 2026:** 1.67 of 3.28 million people and 358,940 of 765,570 ha of cropland are in High-risk districts.
- **Partners, sample portfolio, 4 Sept 2026:** $1,330,000 of $2,450,000 in High-risk districts (840 clients, 7 districts). On the latest
  forecast it is $0, because every district is Low. Switch **Suggested steps for** to *an insurer* to show the other user.
- **Partners, flood history (optional, about 10 seconds, for insurers):** "From 11 seasons of satellite data, floodwater covered at least
  10% of Peam Ro in 9 of 11 years. That is where an insurer starts when pricing." At the 30% level no district was reached in more than
  half of the years; the most is Peam Chor, 5 of 11. Don't call it a premium or a loss estimate.
