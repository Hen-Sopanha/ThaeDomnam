import { useEffect, useRef } from 'react';
import { useI18n } from '../i18n/I18nContext.jsx';
import { formatDate, formatPct } from './risk.js';

/**
 * Every district with its 10-day forecast strip, worst first. The selected row opens in place.
 * Props: rows [{ ...forecast entry, props }], actions[], drivers[], selectedId, onSelect(id | null)
 */
export default function DistrictLedger({ rows, actions, drivers, selectedId, onSelect }) {
  const { t, lang, num, pick } = useI18n();
  const openRef = useRef(null);

  // A district picked on the map may be far down the list
  useEffect(() => {
    openRef.current?.scrollIntoView({ block: 'nearest' });
  }, [selectedId]);

  return (
    <div className="ledger">
      <div className="ledger__cols">
        <span>{t('bulletin.district')}</span>
        <span className="ledger__now">{t('bulletin.week')}</span>
        <div className="ledger__days">
          {rows[0].forecast.map((f) => <span key={f.date}>{formatDate(f.date, lang, { day: 'numeric' })}</span>)}
        </div>
      </div>
      <ul>
        {rows.map((r) => {
          const open = r.district_id === selectedId;
          const action = actions.find((a) => a.id === r.action_id);
          return (
            <li key={r.district_id} ref={open ? openRef : null} id={open ? 'district-panel' : undefined}
              className={`is-${r.risk_level}${open ? ' is-open' : ''}`}>
              <button type="button" className="ledger__row" aria-expanded={open} onClick={() => onSelect(open ? null : r.district_id)}>
                <span className="ledger__name">
                  <b>{pick(r.props, 'name')}</b> {r.watch && <em className="watch-tag">{t('watch.tag')}</em>} <span>{pick(r.props, 'province')}</span>
                </span>
                <span className="ledger__now">{num(formatPct(r.probability))}</span>
                <span className="ledger__days" aria-hidden>
                  {r.forecast.map((f) => <i key={f.date} className={f.risk_level} style={{ height: `${f.probability * 100}%` }} />)}
                </span>
              </button>
              {open && (
                <>
                  <div className="ledger__pcts">
                    <div className="ledger__days">
                      {r.forecast.map((f) => <span key={f.date}>{num(Math.round(f.probability * 100))}</span>)}
                    </div>
                  </div>
                  {r.watch && <p className="ledger__watch">{t('watch.key')}</p>}
                  <div className="ledger__detail">
                    <div>
                      <h3>{t('panel.action')}</h3>
                      <p>{action?.[lang] ?? action?.en}</p>
                    </div>
                    <div>
                      <h3>{t('panel.why')}</h3>
                      <dl>
                        {r.drivers.map(({ id, value }) => {
                          const d = drivers.find((x) => x.id === id);
                          return <div key={id}><dt>{d[lang]}: <b>{num(value)}</b></dt><dd>{d.source}</dd></div>;
                        })}
                      </dl>
                    </div>
                  </div>
                </>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
