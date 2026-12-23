// Match a lender's or insurer's client list to the flood forecast. Pure functions, all run in the browser.
import { parseCsv } from './csv.js';

/** Same meaning of "flooded" as scripts/real-data/build.py: floodwater on at least 10% of the district */
const FLOODED = 0.1;
/** Payments "due soon" fall in the same 7 days as the risk level */
export const DUE_DAYS = 7;

// Compare names without case, spaces, punctuation or zero-width characters.
// ្ដ and ្ត look the same in Khmer and both spellings are common.
const norm = (s) => String(s ?? '').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]/gu, '').replace(/្ដ/g, '្ត');
// "Srok Peam Ro", "Peam Ro District", "Khum Batheay" -> the bare name
const withoutType = (s) =>
  s.trim().replace(/^(srok |krong |khet |khum |sangkat |ស្រុក|ក្រុង|ខេត្ត|ឃុំ|សង្កាត់)\s*|\s+(district|municipality|city|province|commune)$/gi, '');

// Accepted column titles, after norm()
const COLUMNS = {
  district: ['district', 'districtname', 'districtcode', 'districtid', 'ស្រុក', 'ស្រុកខណ្ឌ'],
  commune: ['commune', 'communename', 'communecode', 'communeid', 'khum', 'sangkat', 'ឃុំ', 'សង្កាត់', 'ឃុំសង្កាត់'],
  province: ['province', 'provincename', 'ខេត្ត', 'រាជធានីខេត្ត'],
  clients: ['clients', 'numberofclients', 'borrowers', 'numberofborrowers', 'policies', 'numberofpolicies', 'numberofloans', 'អតិថិជន', 'ចំនួនអតិថិជន'],
  // amounts in the currency the cell or the currency column says; dollars if neither says
  amount: ['amountusd', 'amount', 'loanamountusd', 'loanamount', 'loanbalanceusd', 'loanbalance', 'balanceusd', 'balance',
    'outstandingusd', 'outstanding', 'insuredvalueusd', 'insuredvalue', 'suminsuredusd', 'suminsured', 'ទឹកប្រាក់', 'ទឹកប្រាក់ដុល្លារ'],
  // amounts always in riel
  amountKhr: ['amountkhr', 'amountriel', 'loanamountkhr', 'loanbalancekhr', 'balancekhr', 'outstandingkhr', 'insuredvaluekhr',
    'suminsuredkhr', 'ទឹកប្រាក់រៀល'],
  currency: ['currency', 'ccy', 'currencycode', 'រូបិយប័ណ្ណ'],
  due: ['nextduedate', 'duedate', 'nextpaymentdate', 'nextrepaymentdate', 'paymentduedate', 'nextinstallmentdate',
    'installmentduedate', 'ថ្ងៃត្រូវបង់', 'កាលបរិច្ឆេទត្រូវបង់'],
  dueAmount: ['amountdue', 'nextamountdue', 'nextdueamount', 'installment', 'installmentamount', 'nextinstallment',
    'repaymentamount', 'nextrepayment', 'nextpaymentamount', 'paymentamount', 'ប្រាក់ត្រូវបង់'],
};

const RIEL = /៛|khr|riel|រៀល/i;
const DOLLAR = /\$|usd|dollar|ដុល្លារ/i;

/** "$1,200.50" or "4,000,000 ៛" -> 1200.5 or 4000000; null when it is not clearly a number */
function number(s) {
  const v = String(s ?? '')
    .replace(/[០-៩]/g, (d) => d.charCodeAt(0) - 0x17e0)
    .replace(/usd|khr|riel|dollars?|៛|រៀល|ដុល្លារ|[$\s]/gi, '');
  return /^(\d+|\d{1,3}(,\d{3})+)(\.\d+)?$/.test(v) ? Number(v.replace(/,/g, '')) : null;
}

/** Currency named in a cell: 'khr', 'usd', null when it names none */
const currencyIn = (s) => (RIEL.test(s) ? 'khr' : DOLLAR.test(s) ? 'usd' : null);

/**
 * Reads due dates. 2026-08-31 always works. For 31/08/2026 or 8/31/2026 the whole column decides:
 * a first number above 12 means day first, a second number above 12 means month first; day first otherwise, as written in Cambodia.
 * Returns cell -> 'YYYY-MM-DD', '' for an empty cell, null when it is not a date.
 */
function dateReader(cells) {
  const SLASHED = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4}|\d{2})$/;
  let dayFirst = true;
  for (const c of cells) {
    const m = SLASHED.exec(String(c ?? '').trim());
    if (m && Number(m[1]) > 12) { dayFirst = true; break; }
    if (m && Number(m[2]) > 12) dayFirst = false;
  }
  const iso = (y, m, d) => {
    const year = y.length === 2 ? 2000 + Number(y) : Number(y);
    const date = new Date(Date.UTC(year, Number(m) - 1, Number(d)));
    if (date.getUTCFullYear() !== year || date.getUTCMonth() !== Number(m) - 1 || date.getUTCDate() !== Number(d)) return null;
    return date.toISOString().slice(0, 10);
  };
  return (cell) => {
    const s = String(cell ?? '').trim().replace(/[០-៩]/g, (d) => d.charCodeAt(0) - 0x17e0);
    if (!s) return '';
    const ymd = /^(\d{4})[/.-](\d{1,2})[/.-](\d{1,2})(?:[ T].*)?$/.exec(s);
    if (ymd) return iso(ymd[1], ymd[2], ymd[3]);
    const m = SLASHED.exec(s.replace(/\s.*$/, ''));
    if (!m) return null;
    return dayFirst ? iso(m[3], m[2], m[1]) : iso(m[3], m[1], m[2]);
  };
}

/** Add money that may be in two currencies: { usd, khr } */
const add = (a, b) => ({ usd: a.usd + b.usd, khr: a.khr + b.khr });
const NONE = { usd: 0, khr: 0 };

/**
 * Read a client list. Only the place, clients, amount, currency and due-date columns are used; everything else is dropped.
 * Returns { error: 'excel'|'columns'|'empty'|'nomatch', outside?, unclear?, ambiguous? } or
 * { rows: [{ district_id, clients, money: {usd, khr}, dues: [{ date, clients, money|null }] }] (one per district),
 *   counted: is there a clients column, currencies: { usd, khr } (which appear), hasDue, hasDueAmount,
 *   outside: { names[], provinces: [[name, rows]], rows, money }, unclear: [row numbers as Excel shows them],
 *   ambiguous: [row numbers], undated: [row numbers] }
 * communes: [{ id, en, km, district_id }] (getCommunes())
 */
export function readPortfolio(text, districts, communes = []) {
  if (text.startsWith('PK') || text.includes('\0')) return { error: 'excel' };
  const [header = [], ...body] = parseCsv(text);
  const titles = header.map(norm);
  const col = Object.fromEntries(Object.entries(COLUMNS).map(([k, names]) => [k, titles.findIndex((h) => names.map(norm).includes(h))]));
  const has = (k) => col[k] >= 0;
  if ((!has('district') && !has('commune')) || (!has('amount') && !has('amountKhr'))) return { error: 'columns' };

  const districtById = Object.fromEntries(districts.map((d) => [d.district_id, d]));
  const byName = new Map();
  for (const d of districts) {
    for (const key of [d.district_id, d.district_id.slice(2), d.name_en, d.name_km]) byName.set(norm(key), d);
  }
  const communeByCode = new Map();
  const communesByName = new Map(); // one name can be a commune in several districts
  for (const c of communes) {
    for (const key of [c.id, c.id.slice(2)]) communeByCode.set(norm(key), c);
    for (const key of [c.en, c.km].filter(Boolean)) {
      const list = communesByName.get(norm(key)) ?? [];
      if (!list.includes(c)) list.push(c);
      communesByName.set(norm(key), list);
    }
  }
  const provinceKeys = (d) => [d.province_id, d.province_id.slice(2), d.province_en, d.province_km].map(norm);

  /** -> { district } | { ambiguous: true } | {} */
  const find = (r) => {
    const province = norm(withoutType(r[col.province] ?? ''));
    // a province that does not fit means another place with the same name
    const fits = (d) => d && (!province || provinceKeys(d).includes(province));
    const place = r[col.district] ?? '';
    const d = byName.get(norm(place)) ?? byName.get(norm(withoutType(place)));
    if (d) return fits(d) ? { district: d } : {};
    // a commune code typed in the district column
    const coded = communeByCode.get(norm(place));
    if (coded) return fits(districtById[coded.district_id]) ? { district: districtById[coded.district_id] } : {};
    if (!has('commune')) return {};
    const commune = r[col.commune] ?? '';
    const byCode = communeByCode.get(norm(commune));
    if (byCode) return fits(districtById[byCode.district_id]) ? { district: districtById[byCode.district_id] } : {};
    const named = (communesByName.get(norm(commune)) ?? communesByName.get(norm(withoutType(commune))) ?? [])
      .map((c) => districtById[c.district_id])
      .filter(fits);
    const unique = [...new Set(named)];
    if (unique.length === 1) return { district: unique[0] };
    return unique.length > 1 ? { ambiguous: true } : {};
  };

  const readDate = has('due') ? dateReader(body.map((r) => r[col.due])) : null;
  const columnCurrency = has('amount') && RIEL.test(header[col.amount]) ? 'khr' : 'usd';

  const sums = new Map();
  const outside = { names: [], provinces: new Map(), rows: 0, money: { ...NONE } };
  const unclear = [];
  const ambiguous = [];
  const undated = [];
  const currencies = { usd: false, khr: false };
  let filled = 0;

  body.forEach((r, i) => {
    if (!r.some(Boolean)) return;
    filled++;
    const rowNumber = i + 2;
    const stated = has('currency') && r[col.currency] ? currencyIn(r[col.currency]) : null;
    if (has('currency') && r[col.currency] && !stated) {
      unclear.push(rowNumber);
      return;
    }
    // money in one row: the amount column (its currency from the cell, the currency column, then the column title) and the riel column
    const read = (cell, fallback) => {
      if (!String(cell ?? '').trim()) return { money: NONE, empty: true };
      const v = number(cell);
      if (v == null) return { money: null };
      const cur = currencyIn(cell) ?? stated ?? fallback;
      return { money: { ...NONE, [cur]: v } };
    };
    const parts = [has('amount') && read(r[col.amount], columnCurrency), has('amountKhr') && read(r[col.amountKhr], 'khr')].filter(Boolean);
    const clients = has('clients') ? number(r[col.clients]) : 1;
    const place = r[col.district] || (has('commune') && r[col.commune]);
    if (!place || parts.some((p) => !p.money) || parts.every((p) => p.empty) || !Number.isInteger(clients)) {
      unclear.push(rowNumber);
      return;
    }
    const money = parts.reduce((s, p) => add(s, p.money), NONE);

    const { district: d, ambiguous: twoPlaces } = find(r);
    if (twoPlaces) {
      ambiguous.push(rowNumber);
      return;
    }
    if (money.usd) currencies.usd = true;
    if (money.khr) currencies.khr = true;
    if (!d) {
      if (!outside.names.includes(place)) outside.names.push(place);
      const province = has('province') && r[col.province];
      if (province) outside.provinces.set(province, (outside.provinces.get(province) ?? 0) + 1);
      outside.rows++;
      outside.money = add(outside.money, money);
      return;
    }

    const sum = sums.get(d.district_id) ?? { district_id: d.district_id, clients: 0, money: { ...NONE }, dues: [] };
    sum.clients += clients;
    sum.money = add(sum.money, money);
    if (readDate) {
      const date = readDate(r[col.due]);
      if (date === null) undated.push(rowNumber);
      else if (date) {
        // the payment itself, in the row's currency; null when the file has no amount-due column
        const due = has('dueAmount') ? read(r[col.dueAmount], money.khr && !money.usd ? 'khr' : 'usd') : null;
        sum.dues.push({ date, clients, money: due?.money ?? null });
      }
    }
    sums.set(d.district_id, sum);
  });
  if (!filled) return { error: 'empty' };
  const outsideOut = { ...outside, provinces: [...outside.provinces].sort((a, b) => b[1] - a[1]) };
  if (!sums.size) return { error: 'nomatch', outside: outsideOut, unclear, ambiguous };
  return {
    rows: [...sums.values()],
    counted: has('clients'),
    currencies,
    hasDue: has('due'),
    hasDueAmount: has('due') && has('dueAmount'),
    outside: outsideOut,
    unclear,
    ambiguous,
    undated,
  };
}

/**
 * The currency results are shown in: riel when the file has only riel, otherwise dollars.
 * A file with both needs the lender's own exchange rate (riel per dollar) to add them up.
 */
export function unitOf(portfolio) {
  return portfolio.currencies.khr && !portfolio.currencies.usd ? 'khr' : 'usd';
}
export const needsRate = (portfolio) => portfolio.currencies.khr && portfolio.currencies.usd;

/** { usd, khr } -> one number in `unit`; riel turned into dollars at `rate` riel per dollar */
export function inUnit(money, unit, rate) {
  if (unit === 'khr') return money.khr;
  return money.usd + (money.khr ? money.khr / rate : 0);
}

/** What is happening in a district, most urgent first. Picks the suggested step. */
const SITUATIONS = ['flooded', 'high', 'watch', 'medium', 'low'];

const addDays = (iso, n) => {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

/** The days counted as "due soon" for a forecast: its issue date and the 7 days after */
export const dueWindow = (forecast) => ({ from: forecast.generated_at, to: addDays(forecast.generated_at, DUE_DAYS) });

/**
 * Add the forecast to each district and put the ones to act on first:
 * flooding seen, then High, Watch (a new flood may start within 7 days), Medium and Low, then by amount (largest first).
 * Amounts are in `unit` (see unitOf); `rate` is riel per dollar, needed only when the file has both currencies.
 * Each row gains amount, and dueClients and dueAmount (null without an amount-due column) for payments due in dueWindow().
 */
export function planPortfolio(portfolio, forecast, rate) {
  const unit = unitOf(portfolio);
  const risk = Object.fromEntries(forecast.districts.map((d) => [d.district_id, d]));
  const { from, to } = dueWindow(forecast);
  return portfolio.rows
    .map((r) => {
      const { risk_level, probability, flooded_share, watch } = risk[r.district_id];
      const soon = r.dues.filter((d) => d.date >= from && d.date <= to);
      return {
        district_id: r.district_id,
        clients: r.clients,
        amount: inUnit(r.money, unit, rate),
        dueClients: soon.reduce((s, d) => s + d.clients, 0),
        dueAmount: portfolio.hasDueAmount ? soon.reduce((s, d) => s + (d.money ? inUnit(d.money, unit, rate) : 0), 0) : null,
        risk_level,
        probability,
        flooded_share,
        watch: !!watch,
        situation: flooded_share >= FLOODED ? 'flooded' : watch && risk_level !== 'high' ? 'watch' : risk_level,
      };
    })
    .sort((a, b) => SITUATIONS.indexOf(a.situation) - SITUATIONS.indexOf(b.situation) || b.amount - a.amount);
}
