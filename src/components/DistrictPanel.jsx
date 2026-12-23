import { useI18n } from '../i18n/I18nContext.jsx';
import { formatDate, formatDay, formatPct, formatRange } from './risk.js';
import { WatchTag } from './ui.jsx';

const W = 400;
const H = 190;
const y = (p) => 19 + (1 - p) * 171; // 0% on the ground line, 100% a little below the top

/** The 10 daily chances as the surface of rising water. Each day's height stands over its own column; the last one runs on past the edge. */
function surface(days) {
  const x = (i) => ((i + 0.5) * W) / days.length;
  let d = `M0 ${H}L0 ${y(days[0].probability).toFixed(1)}H${x(0)}`;
  days.slice(1).forEach((f, i) => {
    const mid = ((x(i) + x(i + 1)) / 2).toFixed(1);
    const to = y(f.probability).toFixed(1);
    d += `C${mid} ${y(days[i].probability).toFixed(1)} ${mid} ${to} ${x(i + 1).toFixed(1)} ${to}`;
  });
  return `${d}H${W * 1.5}V${H}Z`;
}

/** The lines where Medium and High begin, with their names. Shared by the dark panels. */
export function Thresholds({ side = 'left' }) {
  const { t, num } = useI18n();
  return [['high', 0.65], ['medium', 0.35]].map(([level, p]) => (
    <span key={level} className={`threshold threshold--${side}`} style={{ top: `${(y(p) / H) * 100}%` }}><b>{t(`risk.${level}`)} {num(formatPct(p))}</b></span>
  ));
}

/** Props: row (forecast entry with props), actions[], drivers[] */
export default function DistrictPanel({ row, actions, drivers }) {
  const { t, lang, num, pick } = useI18n();
  const action = actions.find((a) => a.id === row.action_id);
  const days = row.forecast;
  const pct = (p) => num(formatPct(p));

  return (
    <section className="panel panel--dark" aria-live="polite">
      <div className="dark__body">
        <header className="dark__head"><h2>{pick(row.props, 'name')}</h2><span>{pick(row.props, 'province')}</span></header>
        <div className="dark__risk">
          <strong>{pct(row.probability)}</strong>
          <div>
            <span className="dark__tags"><span className={`chip chip--${row.risk_level}`}>{t(`risk.${row.risk_level}`)}</span>{row.watch && <WatchTag />}</span>
            <span>{t('panel.riskNow')}</span>
          </div>
        </div>
        <h3>{t('panel.action')}</h3>
        <p>{action?.[lang] ?? action?.en}</p>
        <h3>{t('panel.why')}</h3>
        <dl className="facts">
          {row.drivers.map(({ id, value }) => {
            const d = drivers.find((x) => x.id === id);
            return <div key={id} title={d.source}><dt>{d[lang] ?? d.en}</dt><dd>{num(value)}</dd></div>;
          })}
        </dl>
      </div>
      <div className="dark__caption"><h3>{t('ui.daily')}</h3><span>{formatRange(days[0].date, days.at(-1).date, lang)}</span></div>
      <div className="water water--days" role="img" aria-label={days.map((f) => `${formatDate(f.date, lang, { day: 'numeric', month: 'long' })}: ${pct(f.probability)}`).join(', ')}>
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true"><path className="water__surface" d={surface(days)} /></svg>
        <Thresholds />
      </div>
      <ol className="dark__days" aria-hidden="true">
        {days.map((f) => {
          const { weekday, day } = formatDay(f.date, lang);
          return <li key={f.date}><b>{pct(f.probability)}</b><span>{weekday}</span><span>{day}</span></li>;
        })}
      </ol>
    </section>
  );
}
