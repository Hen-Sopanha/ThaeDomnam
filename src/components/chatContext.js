// Builds the plain-English "WEBSITE CONTEXT" the chat sends with each question: the page the visitor is on,
// the forecast they are looking at, the model's test results and, if a client list is loaded, totals per district.
// Client names and rows never leave the browser: only the per-district totals from planPortfolio().
import { dueWindow, needsRate, planPortfolio, unitOf } from './portfolio.js';

export const MAX_CONTEXT = 15500; // the Worker refuses more than 16000 characters

const PAGES = {
  dashboard: 'Dashboard: map, table and panel of flood risk per district for the selected forecast day, with "where to act first", a 10-day outlook chart and the season so far.',
  replay: 'Flood Replay: plays a past season day by day, showing the forecast next to the flooding the satellite saw, and how often the model warned in time.',
  alert: 'Farmer Alert: a preview of the free Khmer Telegram alert a farmer in the selected district gets.',
  partners: 'Partners: for lenders and insurers. A client list (CSV) can be loaded to see which districts their clients are in, the flood risk there and payments due in the next 7 days.',
};

export const pageOf = (pathname) =>
  pathname.startsWith('/replay') ? 'replay' : pathname.startsWith('/alert') ? 'alert' : pathname.startsWith('/partners') ? 'partners' : 'dashboard';

const pct = (p) => `${Math.round(p * 100)}%`;
const LEVEL = { low: 'Low', medium: 'Medium', high: 'High' };

function forecastLines(forecast, props, driverInfo) {
  const rows = [...forecast.districts].sort((a, b) => b.probability - a.probability);
  const count = (f) => rows.filter(f).length;
  const lines = [
    `FORECAST on the site: issued ${forecast.generated_at}. ${count((d) => d.risk_level === 'high')} districts High, ` +
      `${count((d) => d.risk_level === 'medium')} Medium, ${count((d) => d.watch)} on Watch, out of ${rows.length}.`,
    'District: level and chance of flooding within 7 days; share under water on the latest satellite image; reasons; peak day in the 10-day outlook.',
  ];
  for (const d of rows) {
    const p = props[d.district_id];
    if (!p) continue;
    const reasons = (d.drivers ?? [])
      .slice(0, 2)
      .map((r) => `${driverInfo[r.id]?.en ?? r.id}${r.value ? ` (${r.value})` : ''}`)
      .join('; ');
    const peak = (d.forecast ?? []).reduce((best, f) => (!best || f.probability > best.probability ? f : best), null);
    lines.push(
      `- ${p.name_en} / ${p.name_km} (${p.province_en}): ${LEVEL[d.risk_level]} ${pct(d.probability)}` +
        `${d.watch ? ', WATCH' : ''}; under water ${d.flooded_share == null ? 'unknown' : pct(d.flooded_share)}` +
        `${reasons ? `; ${reasons}` : ''}${peak ? `; peak ${peak.date} ${pct(peak.probability)}` : ''}`
    );
  }
  return lines;
}

function testLines(modelTest) {
  if (!modelTest) return [];
  const lines = [`MODEL TEST RESULTS (trained on ${modelTest.trained_on}; tested on seasons it never saw). "Flooded" = ${modelTest.flooded_means}.`];
  for (const s of modelTest.tests ?? []) {
    lines.push(
      `- ${s.season}: when the forecast said High, the district was flooded within 7 days ${pct(s.high_correct)} of the time. ` +
        `Of ${s.new_floods} new floods, High warned before ${s.warned_high} (median ${s.median_lead_days} days ahead), ` +
        `Medium or High before ${s.warned_medium_or_high}.`
    );
  }
  for (const s of modelTest.watch?.seasons ?? []) {
    const w = s.watch_or_high;
    lines.push(`- Watch or High alerts, ${s.season}: warned before ${w.alerted} of ${w.new_floods} new floods; ${w.false_alerts} of ${w.alerts} alerts were false.`);
  }
  return lines;
}

function portfolioLines(portfolio, role, forecast, props) {
  if (!portfolio) return ['CLIENT LIST: none loaded (it can be loaded on the Partners page).'];
  const who = role === 'insurer' ? 'insurer' : 'lender';
  const head = `CLIENT LIST loaded by the visitor (a ${who}${portfolio.sample ? '; this is the INVENTED sample list, not real clients' : ''}). Totals per district only.`;
  if (needsRate(portfolio) && !portfolio.rate) {
    return [head, 'Amounts are in both riel and dollars and the visitor has not entered an exchange rate yet, so totals are not available.'];
  }
  const unit = unitOf(portfolio) === 'khr' ? 'riel' : 'US dollars';
  const plan = planPortfolio(portfolio, forecast, portfolio.rate);
  const { from, to } = dueWindow(forecast);
  const lines = [head, `Amounts in ${unit}. "Due" = payments due ${from} to ${to}.${portfolio.counted ? '' : ' The file has no clients column, so client counts are rows.'}`];
  const sum = (f, k) => plan.filter(f).reduce((s, r) => s + (r[k] ?? 0), 0);
  for (const sit of ['flooded', 'high', 'medium', 'low']) {
    const f = (r) => r.situation === sit;
    if (!plan.some(f)) continue;
    lines.push(`Total in districts ${sit === 'flooded' ? 'flooded now' : `at ${LEVEL[sit]} risk`}: ${sum(f, 'clients')} clients, ${Math.round(sum(f, 'amount'))}` +
      `${portfolio.hasDue ? `, ${sum(f, 'dueClients')} clients with payments due` : ''}${portfolio.hasDueAmount ? ` (${Math.round(sum(f, 'dueAmount'))} due)` : ''}.`);
  }
  for (const r of plan) {
    const p = props[r.district_id];
    lines.push(
      `- ${p ? `${p.name_en} / ${p.name_km}` : r.district_id}: ${r.situation === 'flooded' ? 'FLOODED NOW' : LEVEL[r.risk_level]} ${pct(r.probability)}; ` +
        `${r.clients} clients, ${Math.round(r.amount)}` +
        `${portfolio.hasDue ? `; ${r.dueClients} due` : ''}${r.dueAmount != null ? ` (${Math.round(r.dueAmount)})` : ''}`
    );
  }
  if (portfolio.outside?.rows) lines.push(`${portfolio.outside.rows} rows are outside the 3 provinces covered and are not included.`);
  if (portfolio.unclear?.length) lines.push(`${portfolio.unclear.length} rows could not be matched to a district.`);
  return lines;
}

/**
 * Everything the chat needs, as text. data: { districts (GeoJSON), drivers, actions, modelTest }.
 * Returns '' while the data or the forecast is still loading.
 */
export function buildContext({ page, data, forecast, selectedId, portfolio, role, pageInfo }) {
  if (!data || !forecast) return '';
  const props = Object.fromEntries(data.districts.features.map((f) => [f.properties.district_id, f.properties]));
  const driverInfo = Object.fromEntries(data.drivers.map((d) => [d.id, d]));
  const selected = selectedId && props[selectedId];
  const sections = [
    [`PAGE: ${PAGES[page]}`, selected ? `District selected on the map: ${selected.name_en} / ${selected.name_km} (${selected.province_en}).` : 'No district selected.'],
    pageInfo ? [pageInfo] : [],
    forecastLines(forecast, props, driverInfo),
    page === 'partners' || portfolio ? portfolioLines(portfolio, role, forecast, props) : [],
    testLines(data.modelTest),
    ['VETTED FARMER ACTIONS (the only advice to give farmers): ' + data.actions.map((a) => `${a.en} [Khmer: ${a.km}]`).join(' | ')],
  ];
  const text = sections.filter((s) => s.length).map((s) => s.join('\n')).join('\n\n');
  return text.length > MAX_CONTEXT ? `${text.slice(0, MAX_CONTEXT - 20)}\n[cut for length]` : text;
}
