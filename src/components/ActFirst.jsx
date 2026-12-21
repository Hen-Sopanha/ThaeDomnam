import { useI18n } from '../i18n/I18nContext.jsx';
import RiskBadge from './RiskBadge.jsx';
import { formatPeople } from './format.js';

const MAX = 6;

/**
 * The districts most likely to flood in the next 7 days, as ranked bars, each with the action farmers there should take.
 * Medium, High and Watch first; if none, the few highest chances so the list is never empty.
 * Props: forecast, exposure, actions, districts (GeoJSON properties by id), onSelect(id)
 */
export default function ActFirst({ forecast, exposure, actions, districts, onSelect }) {
  const { t, lang, pick } = useI18n();
  const people = Object.fromEntries(exposure.map((e) => [e.district_id, e.people]));
  const action = Object.fromEntries(actions.map((a) => [a.id, a]));
  const ranked = [...forecast.districts].sort((a, b) => b.probability - a.probability || Number(b.watch) - Number(a.watch));
  const urgent = ranked.filter((d) => d.risk_level !== 'low' || d.watch);
  const rows = (urgent.length ? urgent : ranked.slice(0, 3)).slice(0, MAX);
  const extra = urgent.length - rows.length;

  return (
    <article className="insight">
      <h2>{t('insights.act.title')}</h2>
      <p className="insight__sub">{urgent.length ? t('insights.act.sub') : t('insights.act.none')}</p>
      <ol className="act">
        {rows.map((d) => {
          const props = districts[d.district_id];
          return (
            <li key={d.district_id}>
              <button type="button" className="act__row" onClick={() => onSelect(d.district_id)}>
                <span className="act__name">
                  <b>{pick(props, 'name')}</b> <span>{pick(props, 'province')}</span>
                  {d.watch && <i className="watch-tag">{t('watch.tag')}</i>}
                </span>
                <span className="act__bar" aria-hidden>
                  <i className={`swatch--${d.risk_level}`} style={{ width: `${Math.max(d.probability * 100, 1)}%` }} />
                </span>
                <span className="act__risk"><RiskBadge level={d.risk_level} probability={d.probability} /></span>
                <span className="act__do">
                  {action[d.action_id][lang] ?? action[d.action_id].en}
                  <span> · {t('insights.act.people', { people: formatPeople(people[d.district_id]) })}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      {extra > 0 && <p className="insight__more">{t(extra === 1 ? 'insights.act.more_one' : 'insights.act.more', { count: extra })}</p>}
    </article>
  );
}
