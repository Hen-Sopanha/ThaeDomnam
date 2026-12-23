import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../i18n/I18nContext.jsx';
import { useSelection } from '../state/SelectionContext.jsx';
import { formatDate } from './risk.js';
import { scrollToTop } from './ui.jsx';

const H = 150;

const addDays = (iso, n) => {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

/**
 * Districts at High risk on each day of the season the shown forecast belongs to. Pointing at a day names it;
 * clicking it opens that day's forecast. Beside it: how well warnings came before floods that season.
 * Props: index (getForecastIndex()), date (shown forecast), record (that season's getReplay() entry, if any)
 */
export default function SeasonChart({ index, date, record }) {
  const { t, lang, num } = useI18n();
  const { setIssue } = useSelection();
  const [hover, setHover] = useState(null); // day under the pointer or the arrow keys

  const season = index.seasons.find((s) => s.from <= date && date <= s.to) ?? index.seasons[0];
  const values = season.high;
  const last = values.length - 1;
  const most = Math.max(...values);
  const dates = values.map((_, i) => addDays(season.from, i));
  const shown = dates.indexOf(date);
  const x = (i) => (i / last) * 100; // percent of the width
  const top = (n) => H - (most ? n / most : 0) * (H - 12);
  const area = `M0 ${H}${values.map((v, i) => `L${(x(i) * 10).toFixed(1)} ${top(v).toFixed(1)}`).join('')}L1000 ${H}Z`;
  const peak = values.indexOf(most);

  const dayAt = (e) => {
    const box = e.currentTarget.getBoundingClientRect();
    return Math.min(last, Math.max(0, Math.round(((e.clientX - box.left) / box.width) * last)));
  };
  const open = (i) => {
    setIssue(dates[i] === index.latest ? null : dates[i]);
    setHover(null);
    scrollToTop();
  };
  const onKeyDown = (e) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!step) return;
    e.preventDefault();
    setHover((h) => Math.min(last, Math.max(0, (h ?? shown) + step)));
  };
  // Slides from its left edge to its right edge as the day goes from first to last, so it never leaves the chart
  const beside = (i) => ({ left: `${x(i)}%`, transform: `translateX(-${x(i)}%)` });
  const count = (n) => t(n === 0 ? 'picker.high_none' : n === 1 ? 'picker.high_one' : 'picker.high', { count: n });
  const day = (i) => formatDate(dates[i], lang, { day: 'numeric', month: 'long', year: 'numeric' });
  const s = record?.score;

  return (
    <section className="panel season" aria-labelledby="season-title">
      <div className="season__chart">
        <h2 id="season-title">
          {most ? t('insights.season.title', { year: season.year, date: formatDate(dates[peak], lang, { day: 'numeric', month: 'long' }), count: most }) : t('insights.season.titleNone', { year: season.year })}
        </h2>
        <p className="panel__sub">{t('insights.season.sub')}</p>
        <div className="season__plot">
          {hover == null
            ? <div className="season__label" style={beside(shown)}><b>{day(shown)}</b>{count(values[shown])}</div>
            : <div className="season__label season__label--tip" style={beside(hover)} role="status"><b>{count(values[hover])}</b>{day(hover)}<small>{t('insights.season.open')}</small></div>}
          <button
            type="button"
            aria-label={t('insights.season.sub')}
            onPointerMove={(e) => setHover(dayAt(e))}
            onPointerLeave={() => setHover(null)}
            onBlur={() => setHover(null)}
            onKeyDown={onKeyDown}
            onClick={(e) => open(e.detail === 0 ? hover ?? shown : dayAt(e))} // detail 0: Enter or Space
          >
            <svg viewBox={`0 0 1000 ${H}`} preserveAspectRatio="none" aria-hidden="true"><path d={area} /></svg>
            <i className="season__line" style={{ left: `${x(shown)}%` }} />
            {hover != null && <><i className="season__line season__line--hover" style={{ left: `${x(hover)}%` }} /><i className="season__dot" style={{ left: `${x(hover)}%`, top: top(values[hover]) }} /></>}
          </button>
        </div>
        <div className="season__months" aria-hidden="true">
          {dates.map((d, i) => d.endsWith('-01') && <span key={d} style={{ left: `${x(i)}%` }}>{formatDate(d, lang, { month: 'short' })}</span>)}
        </div>
      </div>
      <div className="season__record">
        {s && <p>{t('insights.season.record', { year: season.year, high: s.warned_high, floods: s.new_floods, days: s.median_lead_days, watch: s.warned_watch_or_high, false: s.false_alerts, alerts: s.alerts })}</p>}
        <Link to="/replay" className="btn">{t('bulletin.toReplay')}</Link>
      </div>
    </section>
  );
}
