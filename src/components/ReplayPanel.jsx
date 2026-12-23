import { useState } from 'react';
import { useI18n } from '../i18n/I18nContext.jsx';
import { formatDate, formatPct } from './risk.js';
import { Thresholds } from './DistrictPanel.jsx';
import { Ticks } from './ReplayTimeline.jsx';
import { WatchTag } from './ui.jsx';

const H = 190;
const y = (p) => 19 + (1 - p) * 171; // same scale as the Dashboard panel

/**
 * One district's whole season, with the day shown marked. Pointing at the curve names a day; clicking moves the replay there.
 * Props: row { props, series, firstHigh, firstFlood }, dates[], index, ticks[], year, playing, onChange(i)
 */
export default function ReplayPanel({ row, dates, index, ticks, year, playing, onChange }) {
  const { t, lang, num, pick } = useI18n();
  const [hover, setHover] = useState(null);
  const { series } = row;
  const last = series.length - 1;
  const now = series[index];
  const x = (i) => `${(i / last) * 100}%`;
  const pct = (p) => num(formatPct(p));
  const day = (i) => formatDate(dates[i], lang, { day: 'numeric', month: 'long' });
  // the record starts on 1 August: something already there on day one may have begun earlier
  const since = (i) => (i === Infinity ? t('replay.never') : i === 0 ? t('replay.orEarlier', { date: day(0) }) : day(i));
  const dayAt = (e) => {
    const box = e.currentTarget.getBoundingClientRect();
    return Math.min(last, Math.max(0, Math.round(((e.clientX - box.left) / box.width) * last)));
  };
  const facts = [
    ['firstHigh', since(row.firstHigh)],
    ['firstFlood', since(row.firstFlood)],
    ['floodedToday', t(now.observed_flood ? 'replay.yes' : 'replay.no')],
  ];

  return (
    <section className="panel panel--dark" aria-live={playing ? 'off' : 'polite'}>
      <div className="dark__body">
        <header className="dark__head"><h2>{pick(row.props, 'name')}</h2><span>{pick(row.props, 'province')}</span></header>
        <div className="dark__risk dark__risk--steady">
          <strong>{pct(now.probability)}</strong>
          <div>
            <span className="dark__tags"><span className={`chip chip--${now.risk_level}`}>{t(`risk.${now.risk_level}`)}</span>{now.watch && <WatchTag />}</span>
            <span>{t('replay.chart.title')}</span>
          </div>
        </div>
        <dl className="facts facts--large">
          {facts.map(([key, value]) => <div key={key}><dt>{t(`replay.${key}`)}</dt><dd>{value}</dd></div>)}
        </dl>
      </div>
      <div className="dark__caption"><h3>{t('replay.curve', { year })}</h3><span><i className="swatch swatch--seen" aria-hidden />{t('replay.chart.flooded')}</span></div>
      <div className="water">
        <button
          type="button"
          aria-label={t('replay.curveHint')}
          onPointerMove={(e) => setHover(dayAt(e))}
          onPointerLeave={() => setHover(null)}
          onBlur={() => setHover(null)}
          onKeyDown={(e) => {
            const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
            if (!step) return;
            e.preventDefault();
            onChange(Math.min(last, Math.max(0, index + step)));
          }}
          onClick={(e) => e.detail > 0 && onChange(dayAt(e))}
        >
          <svg viewBox={`0 0 ${last} ${H}`} preserveAspectRatio="none" aria-hidden="true">
            <path className="water__surface" d={`M0 ${H}${series.map((r, i) => `L${i} ${y(r.probability).toFixed(1)}`).join('')}L${last} ${H}Z`} />
            <path className="water__seen" d={series.map((r, i) => (r.observed_flood ? `M${Math.max(0, i - 0.5)} 181h1.03v9h-1.03z` : '')).join('')} />
          </svg>
          <i className="water__now" style={{ left: x(index) }} />
          {hover != null && <i className="water__now water__now--hover" style={{ left: x(hover) }} />}
        </button>
        <Thresholds side="right" />
        {hover != null && (
          <div className="water__tip" style={{ left: x(hover), transform: `translateX(-${x(hover)})` }}>
            <b>{t(`risk.${series[hover].risk_level}`)} {pct(series[hover].probability)}</b>{day(hover)}
          </div>
        )}
      </div>
      <div className="dark__axis"><Ticks ticks={ticks} last={last} /></div>
    </section>
  );
}
