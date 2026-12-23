import { useI18n } from '../i18n/I18nContext.jsx';
import { formatDate } from './risk.js';

/** Floodwater by month in past years, the peak month named in the title. Props: history (getFloodMonths()) */
export default function MonthStats({ history }) {
  const { t, lang, num } = useI18n();
  const { months } = history;
  const peak = months.reduce((a, b) => (b.share > a.share ? b : a));
  const name = (m) => formatDate(`2000-${String(m.month).padStart(2, '0')}-01`, lang, { month: 'long' });

  return (
    <section className="panel panel--small" aria-labelledby="months-title">
      <h2 id="months-title">{t('bulletin.months.title', { month: name(peak) })}</h2>
      <p className="panel__sub">{t('bulletin.months.note', { first: name(months[0]), last: name(months.at(-1)), from: history.from, to: history.to })}</p>
      <ol className="months">
        {months.map((m) => (
          <li key={m.month} className={m === peak ? 'is-peak' : undefined}>
            <span>{name(m)}</span>
            <span className="months__bar"><i style={{ width: `${(m.share / peak.share) * 72}%` }} /><b>{num(`${(m.share * 100).toFixed(1)}%`)}</b></span>
          </li>
        ))}
      </ol>
    </section>
  );
}
