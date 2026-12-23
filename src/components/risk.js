// Shared risk helpers. The colours are the --risk-* tokens in styles/global.css.

export const RISK_LEVELS = ['low', 'medium', 'high'];

/** Same thresholds as scripts/real-data/build.py */
export const levelOf = (p) => (p >= 0.65 ? 'high' : p >= 0.35 ? 'medium' : 'low');

export const formatPct = (p) => (p < 0.005 ? '<1%' : `${Math.round(p * 100)}%`);

// Khmer dates are formatted by hand: Chrome's built-in Intl data has no Khmer locale
// and silently falls back to English. Names are DRAFT (see KHMER_TO_REVIEW.md).
const KM_MONTHS = ['មករា', 'កុម្ភៈ', 'មីនា', 'មេសា', 'ឧសភា', 'មិថុនា', 'កក្កដា', 'សីហា', 'កញ្ញា', 'តុលា', 'វិច្ឆិកា', 'ធ្នូ'];
const KM_WEEKDAYS = ['អាទិត្យ', 'ច័ន្ទ', 'អង្គារ', 'ពុធ', 'ព្រហស្បតិ៍', 'សុក្រ', 'សៅរ៍'];
const KM_WEEKDAYS_SHORT = ['អា', 'ច', 'អ', 'ពុ', 'ព្រ', 'សុ', 'ស'];
const KM_DIGITS = '០១២៣៤៥៦៧៨៩';
export const toKhmerDigits = (s) => String(s).replace(/[0-9]/g, (d) => KM_DIGITS[d]);

function formatKhmerDate(date, opts) {
  const parts = [];
  if (opts.weekday) parts.push((opts.weekday === 'short' ? KM_WEEKDAYS_SHORT : KM_WEEKDAYS)[date.getDay()]);
  if (opts.month === 'numeric') {
    parts.push(toKhmerDigits(`${date.getDate()}/${date.getMonth() + 1}`));
  } else {
    if (opts.day) parts.push(toKhmerDigits(date.getDate()));
    if (opts.month) parts.push(KM_MONTHS[date.getMonth()]);
  }
  if (opts.year) parts.push(toKhmerDigits(date.getFullYear()));
  return parts.join(' ');
}

/** "24 Nov 2026" / "២៤ វិច្ឆិកា ២០២៦". `opts` uses Intl.DateTimeFormat option names. */
export function formatDate(iso, lang, opts = { day: 'numeric', month: 'short', year: 'numeric' }) {
  const date = new Date(`${iso}T00:00:00`);
  if (lang === 'km') return formatKhmerDate(date, opts);
  return date.toLocaleDateString('en-GB', opts);
}

/** Share of a district under floodwater. Rounded down, so it never shows 10% (flooded) before reaching it: 9.9% is "9%" */
export const formatShare = (s) => (s < 0.01 ? '<1%' : `${Math.floor(s * 100 + 1e-6)}%`);

/** The two lines under a day in a chart: "Wed" and "19" */
export const formatDay = (iso, lang) => ({
  // Khmer short weekdays are one or two letters and easy to misread, so Khmer shows the date alone
  weekday: lang === 'km' ? '' : formatDate(iso, lang, { weekday: 'short' }),
  day: formatDate(iso, lang, { day: 'numeric' }),
});

/** "19–28 August", or "28 Aug – 6 Sep" when it runs into the next month */
export function formatRange(from, to, lang) {
  const month = from.slice(0, 7) === to.slice(0, 7);
  return month
    ? `${formatDate(from, lang, { day: 'numeric' })}–${formatDate(to, lang, { day: 'numeric', month: 'long' })}`
    : `${formatDate(from, lang, { day: 'numeric', month: 'short' })} – ${formatDate(to, lang, { day: 'numeric', month: 'short' })}`;
}
