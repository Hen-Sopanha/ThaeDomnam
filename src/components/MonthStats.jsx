import { useI18n } from '../i18n/I18nContext.jsx';
import { formatDate } from './risk.js';

const pct = (share) => `${(share * 100).toFixed(1)}%`;

/**
 * Floodwater by month in past years, with the peak and low month named beside the bars.
 * The other bars show their value on hover, tap or keyboard focus. Props: history (getFloodMonths())
 */
export default function MonthStats({ history }) {
  const { t, lang, num } = useI18n();
  const { months } = history;
  const sorted = [...months].sort((a, b) => b.share - a.share);
  const peak = sorted[0];
  const low = sorted.at(-1);
  const name = (m, month = 'long') => formatDate(`2000-${String(m.month).padStart(2, '0')}-01`, lang, { month });
  const note = t('bulletin.months.note', { first: name(months[0]), last: name(months.at(-1)), from: history.from, to: history.to });

  return (
    <div className="months">
      <dl>
        <div><dt>{t('bulletin.months.peak')}</dt><dd>{name(peak)}</dd></div>
        <div><dt>{t('bulletin.months.low')}</dt><dd>{name(low)}</dd></div>
      </dl>
      <ol className="months__chart" aria-label={note}>
        {months.map((m) => (
          <li key={m.month} tabIndex={0} className={m === peak ? 'is-peak' : m === low ? 'is-lowest' : undefined}>
            <div>
              <b>{num(pct(m.share))}</b>
              <i style={{ height: `${(m.share / peak.share) * 100}%` }} />
            </div>
            <span>{name(m, 'short')}</span>
          </li>
        ))}
      </ol>
      <p>{note}</p>
    </div>
  );
}
