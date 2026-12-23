import { memo } from 'react';
import { useI18n } from '../i18n/I18nContext.jsx';
import { formatDate, formatPct } from './risk.js';
import { SHORT } from './DistrictTable.jsx';
import { Legend, ShowAll } from './ui.jsx';

const LEVELS = ['low', 'medium', 'high'];
const BASE = 37; // the chance of flooding stands on this line; watch and flooding are marked under it

/** Dates under (or over) a day axis. Each slides from its left edge to its right edge, so none leaves the axis. Props: ticks [{ date, at }], last */
export function Ticks({ ticks, last }) {
  const { lang } = useI18n();
  return (
    <div className="ticks" aria-hidden="true">
      {ticks.map(({ date, at }) => {
        const x = (at / last) * 100;
        return <span key={date} style={{ left: `${x}%`, transform: `translateX(-${x}%)` }}>{formatDate(date, lang, { day: 'numeric', month: 'short' })}</span>;
      })}
    </div>
  );
}

/** One district's season: height and colour are its chance of flooding that day; under it, dashes for watch and a band for flooding seen */
const Strip = memo(function Strip({ series, showObserved }) {
  const days = (test, draw) => series.map((r, i) => (test(r) ? draw(r, i) : '')).join('');
  return (
    <svg className="strip" viewBox={`0 0 ${series.length} 46`} preserveAspectRatio="none" aria-hidden="true">
      {LEVELS.map((l) => (
        <path key={l} className={`strip__${l}`} d={days((r) => r.risk_level === l, (r, i) => `M${i} ${BASE}v${-Math.max(0.6, r.probability * BASE).toFixed(1)}h1.03V${BASE}z`)} />
      ))}
      <path className="strip__watch" d={days((r) => r.watch, (r, i) => `M${i} 40.5h.6v2h-.6z`)} />
      {showObserved && <path className="strip__flood" d={days((r) => r.observed_flood, (r, i) => `M${i} 39h1.03v6h-1.03z`)} />}
    </svg>
  );
});

/**
 * Every district × every replay day, earliest warning first. Days after the one shown are faded.
 * Props: rows [{ district_id, props, series }] in order, dates[], index, ticks[], showObserved, selectedId, onSelect(id), open, onToggle
 */
export default function ReplayTimeline({ rows, dates, index, ticks, showObserved, selectedId, onSelect, open, onToggle }) {
  const { t, num, pick } = useI18n();
  return (
    <section className="panel" aria-labelledby="timeline-title">
      <div className="panel__head"><h2 id="timeline-title">{t('replay.list')}</h2><ShowAll open={open} count={rows.length} onToggle={onToggle} /></div>
      <p className="panel__sub">{t('replay.listNote')}</p>
      <Legend>
        <li><i className="swatch swatch--dash" aria-hidden />{t('watch.tag')}</li>
        <li><i className="swatch swatch--band" aria-hidden />{t('replay.observedToggle')}</li>
      </Legend>
      <div className="scroll">
        <div className="timeline">
          <div className="timeline__axis"><Ticks ticks={ticks} last={dates.length - 1} /></div>
          <ul>
            {(open ? rows : rows.slice(0, SHORT)).map((r) => (
              <li key={r.district_id}>
                <button
                  type="button"
                  className={r.district_id === selectedId ? 'timeline__row is-selected' : 'timeline__row'}
                  aria-pressed={r.district_id === selectedId}
                  aria-label={`${pick(r.props, 'name')}, ${pick(r.props, 'province')}, ${num(formatPct(r.series[index].probability))}`}
                  onClick={() => onSelect(r.district_id)}
                >
                  <span className="district"><b>{pick(r.props, 'name')}</b><span>{pick(r.props, 'province')}</span></span>
                  <Strip series={r.series} showObserved={showObserved} />
                </button>
              </li>
            ))}
          </ul>
          <div className="timeline__veil" aria-hidden="true"><i style={{ left: `${((index + 1) / dates.length) * 100}%` }} /></div>
        </div>
      </div>
      {open && <ShowAll open count={rows.length} onToggle={onToggle} />}
    </section>
  );
}
