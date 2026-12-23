import { useI18n } from '../i18n/I18nContext.jsx';
import { formatPeople } from './format.js';
import { Chance, DistrictName, ShowAll, WatchTag } from './ui.jsx';

export const SHORT = 10; // rows before "Show all"

/** The 10 days as ten small bars */
const Spark = ({ days }) => (
  <svg className="spark" width="110" height="32" viewBox="0 0 110 32" aria-hidden="true">
    <path d={days.map((f, i) => `M${i * 11} 31v${-f.probability * 30}h9v${f.probability * 30}z`).join('')} />
    <line x1="0" x2="110" y1="31.5" y2="31.5" />
  </svg>
);

/**
 * Every district, the most likely to flood first, with what farmers there should do.
 * Props: rows (sorted), exposure, actions, selectedId, onSelect(id), open, onToggle
 */
export default function DistrictTable({ rows, exposure, actions, selectedId, onSelect, open, onToggle }) {
  const { t, lang, num } = useI18n();
  const people = Object.fromEntries(exposure.map((e) => [e.district_id, e.people]));
  const action = Object.fromEntries(actions.map((a) => [a.id, a]));
  const urgent = rows.some((r) => r.risk_level !== 'low' || r.watch);

  return (
    <section className="panel" aria-labelledby="act-title">
      <div className="panel__head"><h2 id="act-title">{t('insights.act.title')}</h2><ShowAll open={open} count={rows.length} onToggle={onToggle} /></div>
      <p className="panel__sub">{t(urgent ? 'insights.act.sub' : 'insights.act.none')}</p>
      <div className="scroll">
        <table className="table table--districts">
          <thead>
            <tr><th scope="col">{t('bulletin.district')}</th><th scope="col">{t('bulletin.week')}</th><th scope="col">{t('ui.tenDays')}</th><th scope="col">{t('panel.action')}</th></tr>
          </thead>
          <tbody>
            {(open ? rows : rows.slice(0, SHORT)).map((r) => (
              <tr key={r.district_id}>
                <th scope="row"><DistrictName props={r.props} selected={r.district_id === selectedId} onSelect={() => onSelect(r.district_id)}>{r.watch && <WatchTag />}</DistrictName></th>
                <td><Chance level={r.risk_level} probability={r.probability} /></td>
                <td><Spark days={r.forecast} /></td>
                <td>{action[r.action_id]?.[lang] ?? action[r.action_id]?.en}<small>{t('insights.act.people', { people: num(formatPeople(people[r.district_id])) })}</small></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {open && <ShowAll open count={rows.length} onToggle={onToggle} />}
    </section>
  );
}
