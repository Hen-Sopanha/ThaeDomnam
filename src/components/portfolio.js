// Match a lender's or insurer's client list to the flood forecast. Pure functions, all run in the browser.
import { parseCsv } from './csv.js';

/** Same meaning of "flooded" as scripts/real-data/build.py: floodwater on at least 10% of the district */
const FLOODED = 0.1;

// Compare names without case, spaces, punctuation or zero-width characters.
// ្ដ and ្ត look the same in Khmer and both spellings are common.
const norm = (s) => String(s ?? '').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]/gu, '').replace(/្ដ/g, '្ត');
// "Srok Peam Ro", "Peam Ro District" -> "Peam Ro"
const withoutType = (s) => s.trim().replace(/^(srok |krong |khet |ស្រុក|ក្រុង|ខេត្ត)\s*|\s+(district|municipality|city|province)$/gi, '');

// Accepted column titles, after norm()
const COLUMNS = {
  district: ['district', 'districtname', 'districtcode', 'districtid', 'ស្រុក'],
  province: ['province', 'provincename', 'ខេត្ត'],
  clients: ['clients', 'numberofclients', 'borrowers', 'numberofborrowers', 'policies', 'numberofpolicies', 'numberofloans', 'អតិថិជន', 'ចំនួនអតិថិជន'],
  amount: ['amountusd', 'amount', 'loanamountusd', 'loanamount', 'loanbalanceusd', 'loanbalance', 'balanceusd', 'balance',
    'outstandingusd', 'outstanding', 'insuredvalueusd', 'insuredvalue', 'suminsuredusd', 'suminsured', 'ទឹកប្រាក់', 'ទឹកប្រាក់ដុល្លារ'],
};

/** "$1,200.50" -> 1200.5; null when it is not clearly a number */
function number(s) {
  const v = String(s ?? '')
    .replace(/[០-៩]/g, (d) => d.charCodeAt(0) - 0x17e0)
    .replace(/usd|[$\s]/gi, '');
  return /^(\d+|\d{1,3}(,\d{3})+)(\.\d+)?$/.test(v) ? Number(v.replace(/,/g, '')) : null;
}

/**
 * Read a client list. Only the district, province, clients and amount columns are used; everything else is dropped.
 * Returns { error: 'excel'|'columns'|'empty'|'nomatch', outside? } or
 * { rows: [{ district_id, clients, amount }] (one per district), counted: is there a clients column,
 *   outside: { names[], amount }, unclear: [row numbers as Excel shows them] }
 */
export function readPortfolio(text, districts) {
  if (text.startsWith('PK') || text.includes('\0')) return { error: 'excel' };
  const [header = [], ...body] = parseCsv(text);
  const titles = header.map(norm);
  const col = Object.fromEntries(Object.entries(COLUMNS).map(([k, names]) => [k, titles.findIndex((h) => names.map(norm).includes(h))]));
  if (col.district < 0 || col.amount < 0) return { error: 'columns' };

  const byName = new Map();
  for (const d of districts) {
    for (const key of [d.district_id, d.district_id.slice(2), d.name_en, d.name_km]) byName.set(norm(key), d);
  }
  const find = (r) => {
    const d = byName.get(norm(r[col.district])) ?? byName.get(norm(withoutType(r[col.district] ?? '')));
    const province = norm(withoutType(r[col.province] ?? ''));
    // a province that does not fit means another district with the same name
    const fits = !province || (d && [d.province_id, d.province_id.slice(2), d.province_en, d.province_km].map(norm).includes(province));
    return fits ? d : undefined;
  };

  const sums = new Map();
  const outside = { names: [], amount: 0 };
  const unclear = [];
  let filled = 0;
  body.forEach((r, i) => {
    if (!r.some(Boolean)) return;
    filled++;
    const amount = number(r[col.amount]);
    const clients = col.clients < 0 ? 1 : number(r[col.clients]);
    const name = r[col.district];
    if (!name || amount == null || !Number.isInteger(clients)) {
      unclear.push(i + 2);
      return;
    }
    const d = find(r);
    if (!d) {
      if (!outside.names.includes(name)) outside.names.push(name);
      outside.amount += amount;
      return;
    }
    const sum = sums.get(d.district_id) ?? { district_id: d.district_id, clients: 0, amount: 0 };
    sum.clients += clients;
    sum.amount += amount;
    sums.set(d.district_id, sum);
  });
  if (!filled) return { error: 'empty' };
  if (!sums.size) return { error: 'nomatch', outside, unclear };
  return { rows: [...sums.values()], counted: col.clients >= 0, outside, unclear };
}

/** What is happening in a district, most urgent first. Picks the suggested step. */
const SITUATIONS = ['flooded', 'high', 'medium', 'low'];

/** Add the forecast to each district and put the ones to act on first: flooded, then by risk, then by amount */
export function planPortfolio(rows, forecast) {
  const risk = Object.fromEntries(forecast.districts.map((d) => [d.district_id, d]));
  return rows
    .map((r) => {
      const { risk_level, probability, flooded_share } = risk[r.district_id];
      return { ...r, risk_level, probability, flooded_share, situation: flooded_share >= FLOODED ? 'flooded' : risk_level };
    })
    .sort((a, b) => SITUATIONS.indexOf(a.situation) - SITUATIONS.indexOf(b.situation) || b.amount - a.amount);
}
