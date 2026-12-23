import { useI18n } from '../i18n/I18nContext.jsx';
import { formatDate, formatDay, formatRange } from './risk.js';
import { Legend } from './ui.jsx';

const LEVELS = ['high', 'medium', 'low'];

/** How many districts are at each risk level on each of the next 10 days */
export function outlookDays(forecast) {
  return forecast.districts[0].forecast.map((f, k) => {
    const day = { date: f.date, high: 0, medium: 0, low: 0 };
    for (const d of forecast.districts) day[d.forecast[k].risk_level]++;
    return day;
  });
}

/**
 * Next 10 days, one row a day, with the riskiest day named in the title. Every district takes the same width,
 * so a part is exactly as long as its number.
 * Props: forecast (getForecast())
 */
export default function OutlookChart({ forecast }) {
  const { t, lang, num } = useI18n();
  const days = outlookDays(forecast);
  const total = forecast.districts.length;
  const peak = days.reduce((a, b) => (b.high > a.high || (b.high === a.high && b.medium > a.medium) ? b : a));
  const on = formatDate(peak.date, lang, { day: 'numeric', month: 'long' });
  const title = peak.high
    ? t(peak.high === 1 ? 'insights.next.title_one' : 'insights.next.title', { date: on, count: peak.high })
    : peak.medium
      ? t('insights.next.titleMedium', { date: on, count: peak.medium })
      : t('insights.next.titleNone');

  return (
    <section className="panel panel--small outlook" aria-labelledby="outlook-title">
      <h2 id="outlook-title">{title}</h2>
      <p className="panel__sub">{t('ui.outlookNote', { total })}</p>
      <Legend note={formatRange(days[0].date, days.at(-1).date, lang)} />
      <ol className="outlook__days">
        {days.map((d) => (
          <li key={d.date}>
            <span className="outlook__date"><span>{formatDay(d.date, lang).weekday}</span><b>{formatDate(d.date, lang, { day: 'numeric', month: 'short' })}</b></span>
            <span className="outlook__bar" role="img" aria-label={LEVELS.map((l) => `${t(`risk.${l}`)} ${num(d[l])}`).join(', ')}>
              {LEVELS.map((l) => d[l] > 0 && <i key={l} className={`outlook__part outlook__part--${l}${d[l] === 1 ? ' is-one' : ''}`} style={{ width: `${(d[l] / total) * 100}%` }}>{num(d[l])}</i>)}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
