import { memo, useEffect, useMemo, useRef } from 'react';
import { useI18n } from '../i18n/I18nContext.jsx';
import ReplayChart from './ReplayChart.jsx';
import { RISK_LEVELS, formatDate } from './risk.js';

// Collapse a daily series into runs of equal value: [{ value, days }]
function runs(series, valueOf) {
  const out = [];
  for (const row of series) {
    const value = valueOf(row);
    const prev = out[out.length - 1];
    if (prev && prev.value === value) prev.days += 1;
    else out.push({ value, days: 1 });
  }
  return out;
}

// One district's chance of flooding by day (height and colour), with a band underneath: dashed = on watch, blue = observed flooding
const Strip = memo(function Strip({ series, showObserved }) {
  return (
    <span className="strip" aria-hidden>
      <svg viewBox={`0 0 ${series.length} 1`} preserveAspectRatio="none">
        {RISK_LEVELS.map((l) => (
          <path key={l} className={l} d={series.map((r, i) => (r.risk_level === l ? `M${i} 1v${-r.probability}h1.02V1z` : '')).join('')} />
        ))}
      </svg>
      <span className="strip__flood">
        {runs(series, (r) => (r.watch ? 'watch' : r.observed_flood && showObserved ? 'flood' : undefined)).map((r, i) => (
          <i key={i} className={r.value} style={{ flex: r.days }} />
        ))}
      </span>
    </span>
  );
});

/**
 * Every district × every replay day, earliest warning first, under a date slider that lines up with the day columns.
 * Props: rows [{ district_id, props, series }], dates[], index, onChange(i), ticks[] (ISO dates to label),
 *        showObserved, selectedId, onSelect(id | null)
 */
export default function ReplayTimeline({ rows, dates, index, onChange, ticks, showObserved, selectedId, onSelect }) {
  const { t, lang, pick } = useI18n();
  const openRef = useRef(null);

  const ordered = useMemo(() => {
    const firstEvent = (r) => {
      const i = r.series.findIndex((d) => d.risk_level === 'high' || d.observed_flood);
      return i < 0 ? Infinity : i;
    };
    const peak = (r) => Math.max(...r.series.map((d) => d.probability));
    return rows
      .map((r) => ({ ...r, first: firstEvent(r), peak: peak(r) }))
      .sort((a, b) => (a.first === b.first ? b.peak - a.peak : a.first - b.first));
  }, [rows]);

  // A district picked on the map may be far down the list
  useEffect(() => {
    openRef.current?.scrollIntoView({ block: 'nearest' });
  }, [selectedId]);

  return (
    <div className="ledger">
      <div className="ledger__cols">
        <span>{t('bulletin.district')}</span>
        <div className="axis">
          {ticks.map((d) => (
            <span key={d} style={{ left: `${((dates.indexOf(d) + 0.5) / dates.length) * 100}%` }}>
              {formatDate(d, lang, { day: 'numeric', month: 'short' })}
            </span>
          ))}
          <input
            type="range"
            min={0}
            max={dates.length - 1}
            step={1}
            value={index}
            onChange={(e) => onChange(Number(e.target.value))}
            aria-label={t('replay.dateLabel')}
            aria-valuetext={formatDate(dates[index], lang)}
          />
        </div>
      </div>
      <ul>
        {ordered.map((r) => {
          const open = r.district_id === selectedId;
          return (
            <li key={r.district_id} ref={open ? openRef : null} className={`${r.first === Infinity ? 'is-quiet' : ''}${open ? ' is-open' : ''}`}>
              <button type="button" className="ledger__row" aria-expanded={open} onClick={() => onSelect(open ? null : r.district_id)}>
                <span className="ledger__name"><b>{pick(r.props, 'name')}</b></span>
                <Strip series={r.series} showObserved={showObserved} />
              </button>
              {open && (
                <div className="ledger__chart">
                  <h3>{t('replay.chart.title')}</h3>
                  <ReplayChart rows={r.series} currentDate={dates[index]} ticks={ticks} />
                </div>
              )}
            </li>
          );
        })}
        <li className="veil" aria-hidden>
          <div style={{ marginLeft: `${((index + 1) / dates.length) * 100}%` }} />
        </li>
      </ul>
    </div>
  );
}
