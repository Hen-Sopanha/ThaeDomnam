import { useState } from 'react';
import { useI18n } from '../i18n/I18nContext.jsx';
import { formatDate } from './risk.js';

const LEVELS = ['high', 'medium', 'low']; // stacked from the baseline up: the level that matters most sits on the axis
const TICKS = [0, 10, 20, 30];

/** How many districts are at each risk level on each of the next 10 days */
export function outlookDays(forecast) {
  return forecast.districts[0].forecast.map((f, k) => {
    const day = { date: f.date, high: 0, medium: 0, low: 0 };
    for (const d of forecast.districts) day[d.forecast[k].risk_level]++;
    return day;
  });
}

/**
 * Next 10 days as stacked columns, one per day, with the riskiest day named in the title.
 * Props: forecast (getForecast())
 */
export default function OutlookChart({ forecast }) {
  const { t, lang, num } = useI18n();
  const [active, setActive] = useState(null); // index of the column under the pointer or keyboard focus
  const days = outlookDays(forecast);
  const total = forecast.districts.length;
  const peak = days.reduce((a, b) => (b.high > a.high || (b.high === a.high && b.medium > a.medium) ? b : a));
  // Khmer short weekdays are one or two letters (ស, សុ), too easy to misread: always write them in full
  const weekday = lang === 'km' ? 'long' : 'short';
  const day = (d, opts = { weekday, day: 'numeric', month: 'short' }) => formatDate(d, lang, opts);

  const title = peak.high
    ? t(peak.high === 1 ? 'insights.next.title_one' : 'insights.next.title', { date: day(peak.date), count: num(peak.high) })
    : peak.medium
      ? t('insights.next.titleMedium', { date: day(peak.date), count: num(peak.medium) })
      : t('insights.next.titleNone');
  const describe = (d) =>
    `${day(d.date, { weekday: 'long', day: 'numeric', month: 'long' })}: ${LEVELS.map((l) => `${t(`risk.${l}`)} ${num(d[l])}`).join(', ')}`;

  return (
    <article className="insight">
      <h2>{title}</h2>
      <p className="insight__sub">{t('insights.next.sub')}</p>
      <ul className="legend">
        {LEVELS.map((l) => (
          <li key={l}><i className={`swatch swatch--${l}`} aria-hidden />{t(`risk.${l}`)}</li>
        ))}
      </ul>

      <div className="outlook" onPointerLeave={() => setActive(null)}>
        <div className="outlook__axis" aria-hidden>
          {TICKS.map((v) => <span key={v} style={{ bottom: `${(v / total) * 100}%` }}>{num(v)}</span>)}
        </div>
        <ol className="outlook__plot">
          {TICKS.map((v) => <li key={`g${v}`} className="outlook__grid" style={{ bottom: `${(v / total) * 100}%` }} aria-hidden />)}
          {days.map((d, i) => (
            <li
              key={d.date}
              className={`outlook__day${i === active ? ' is-active' : ''}`}
              tabIndex={0}
              aria-label={describe(d)}
              onPointerEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
            >
              <div className="outlook__stack">
                {LEVELS.map((l) => d[l] > 0 && (
                  <i key={l} className={`swatch--${l}`} style={{ flexGrow: d[l] }}>
                    {/* the peak's High count, printed only where the segment has room for it */}
                    {l === 'high' && d === peak && d.high / total >= 0.12 && <b>{num(d.high)}</b>}
                  </i>
                ))}
              </div>
              <span className="outlook__date">
                <span>{formatDate(d.date, lang, { weekday })}</span> <span>{formatDate(d.date, lang, { day: 'numeric' })}</span>
              </span>
              {i === active && (
                <div className={`tip${i > days.length / 2 ? ' tip--left' : ''}`} role="presentation">
                  <strong>{day(d.date)}</strong>
                  {LEVELS.map((l) => (
                    <span key={l}><i className={`tip__key swatch--${l}`} /><b>{num(d[l])}</b> {t(`risk.${l}`)}</span>
                  ))}
                </div>
              )}
            </li>
          ))}
        </ol>
      </div>

      <details className="insight__table">
        <summary>{t('insights.table')}</summary>
        <table>
          <thead>
            <tr><th scope="col">{t('insights.day')}</th>{LEVELS.map((l) => <th key={l} scope="col" className="num">{t(`risk.${l}`)}</th>)}</tr>
          </thead>
          <tbody>
            {days.map((d) => (
              <tr key={d.date}><th scope="row">{day(d.date, { weekday: 'long', day: 'numeric', month: 'short' })}</th>{LEVELS.map((l) => <td key={l} className="num">{num(d[l])}</td>)}</tr>
            ))}
          </tbody>
        </table>
      </details>
    </article>
  );
}
