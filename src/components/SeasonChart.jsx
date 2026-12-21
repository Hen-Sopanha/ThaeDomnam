import { useEffect, useRef, useState } from 'react';
import { useI18n } from '../i18n/I18nContext.jsx';
import { useSelection } from '../state/SelectionContext.jsx';
import { formatDate } from './risk.js';

const H = 190;
const PAD = { top: 30, right: 14, bottom: 26, left: 30 };

const addDays = (iso, n) => {
  const d = new Date(`${iso}T00:00:00`);
  d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

function useWidth() {
  const ref = useRef(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setWidth(Math.round(e.contentRect.width)));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  return [ref, width];
}

/**
 * Districts at High risk on each day of the season the shown forecast belongs to, with that day marked.
 * Clicking a day opens its forecast. Underneath: how well warnings came before floods that season.
 * Props: index (getForecastIndex()), date (shown forecast), record (that season's getReplay() entry, if any)
 */
export default function SeasonChart({ index, date, record }) {
  const { t, lang, num } = useI18n();
  const { setIssue } = useSelection();
  const [ref, width] = useWidth();
  const [hover, setHover] = useState(null);

  const season = index.seasons.find((s) => s.from <= date && date <= s.to) ?? index.seasons[0];
  const values = season.high;
  const dates = values.map((_, i) => addDays(season.from, i));
  const peakI = values.indexOf(Math.max(...values));
  const shownI = dates.indexOf(date);
  const top = Math.max(10, Math.ceil(Math.max(...values) / 5) * 5);
  const ticks = Array.from({ length: top / 5 + 1 }, (_, i) => i * 5).filter((v) => top <= 20 || v % 10 === 0);

  const w = Math.max(width - PAD.left - PAD.right, 1);
  const h = H - PAD.top - PAD.bottom;
  const x = (i) => PAD.left + (i / (values.length - 1)) * w;
  const y = (v) => PAD.top + h - (v / top) * h;
  const line = values.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join('');
  const area = `${line}L${x(values.length - 1)},${y(0)}L${x(0)},${y(0)}Z`;
  const months = dates.map((d, i) => [d, i]).filter(([d]) => d.endsWith('-01'));

  const short = (d) => formatDate(d, lang, { day: 'numeric', month: 'short' });
  const nearest = (e) => {
    const box = e.currentTarget.getBoundingClientRect();
    const i = Math.round(((e.clientX - box.left - PAD.left) / w) * (values.length - 1));
    return Math.min(values.length - 1, Math.max(0, i));
  };
  const open = (i) => setIssue(dates[i] === index.latest ? null : dates[i]);

  // a label at the top of a marker, kept inside the plot
  const tag = (i, text, key) => {
    const anchor = x(i) < PAD.left + 60 ? 'start' : x(i) > PAD.left + w - 60 ? 'end' : 'middle';
    return <text key={key} x={x(i)} y={14} textAnchor={anchor} className="season__tag">{text}</text>;
  };

  const peakDate = formatDate(dates[peakI], lang, { day: 'numeric', month: 'long' });
  const title = values[peakI]
    ? t('insights.season.title', { year: season.year, date: peakDate, count: values[peakI] })
    : t('insights.season.titleNone', { year: season.year });
  const s = record?.score;

  return (
    <article className="insight insight--wide">
      <h2>{title}</h2>
      <p className="insight__sub">{t('insights.season.sub')}</p>
      <div className="season" ref={ref}>
        {width > 0 && (
          <svg
            width={width}
            height={H}
            role="img"
            aria-label={title}
            onPointerMove={(e) => setHover(nearest(e))}
            onPointerLeave={() => setHover(null)}
            onClick={(e) => open(nearest(e))}
          >
            {ticks.map((v) => (
              <g key={v}>
                <line x1={PAD.left} x2={PAD.left + w} y1={y(v)} y2={y(v)} className="season__grid" />
                <text x={PAD.left - 8} y={y(v) + 4} textAnchor="end" className="season__axis">{num(v)}</text>
              </g>
            ))}
            {months.map(([d, i]) => (
              <text key={d} x={x(i)} y={H - 6} textAnchor={i === 0 ? 'start' : 'middle'} className="season__axis">
                {formatDate(d, lang, { month: 'short' })}
              </text>
            ))}
            <path d={area} className="season__area" />
            <path d={line} className="season__line" />

            {peakI !== shownI && values[peakI] > 0 && (
              <>
                <circle cx={x(peakI)} cy={y(values[peakI])} r={4} className="season__dot" />
                {/* beside its dot, so it never meets the "Shown" label along the top */}
                <text
                  x={x(peakI) + (x(peakI) > PAD.left + w / 2 ? -10 : 10)}
                  y={y(values[peakI]) + 4}
                  textAnchor={x(peakI) > PAD.left + w / 2 ? 'end' : 'start'}
                  className="season__tag"
                >
                  {`${t('insights.season.peak')} ${short(dates[peakI])} · ${num(values[peakI])}`}
                </text>
              </>
            )}
            {shownI >= 0 && (
              <>
                <line x1={x(shownI)} x2={x(shownI)} y1={22} y2={y(0)} className="season__shown" />
                <circle cx={x(shownI)} cy={y(values[shownI])} r={5} className="season__dot season__dot--shown" />
                {tag(shownI, `${t('insights.season.shown')} ${short(dates[shownI])} · ${num(values[shownI])}`, 'shown')}
              </>
            )}
            {hover != null && <line x1={x(hover)} x2={x(hover)} y1={PAD.top} y2={y(0)} className="season__cross" />}
          </svg>
        )}
        {hover != null && (
          <div className={`tip${x(hover) > width / 2 ? ' tip--left' : ''}`} style={{ left: x(hover), top: y(values[hover]) }}>
            <span><b>{num(values[hover])}</b> {t('insights.season.districtsHigh')}</span>
            <span>{formatDate(dates[hover], lang, { weekday: lang === 'km' ? 'long' : 'short', day: 'numeric', month: 'short', year: 'numeric' })}</span>
            <em>{t('insights.season.open')}</em>
          </div>
        )}
      </div>

      {s && (
        <p className="insight__record">
          {t('insights.season.record', {
            year: record.year,
            high: s.warned_high,
            floods: s.new_floods,
            days: s.median_lead_days,
            watch: s.warned_watch_or_high,
            false: s.false_alerts,
            alerts: s.alerts,
          })}
        </p>
      )}

      <details className="insight__table">
        <summary>{t('insights.table')}</summary>
        <div className="insight__scroll">
          <table>
            <thead>
              <tr><th scope="col">{t('insights.day')}</th><th scope="col" className="num">{t('insights.season.districtsHigh')}</th></tr>
            </thead>
            <tbody>
              {dates.map((d, i) => (
                <tr key={d} className={i === shownI ? 'is-shown' : undefined}>
                  <th scope="row">
                    <button type="button" className="link" onClick={() => open(i)}>{formatDate(d, lang)}</button>
                  </th>
                  <td className="num">{num(values[i])}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </article>
  );
}
