import { useI18n } from '../i18n/I18nContext.jsx';
import { formatInt } from './format.js';
import { formatPct, formatShare } from './risk.js';
import { WatchTag } from './ui.jsx';

const FULL = 0.75; // the top of the bars: a little above the largest flood on record (71%)
const H = 138;

/**
 * One district as a lender or insurer sees it: the money there, the risk, what to do, and how it flooded in past years.
 * Props: row (forecast entry with props), check (usePortfolio()), history (getFloodHistory()), level (share that counts as a flood year)
 */
export default function ClientPanel({ row, check, history, level }) {
  const { t, num, pick } = useI18n();
  const { plan, k, money, step, ready } = check;
  const mine = plan.find((r) => r.district_id === row.district_id);
  const { years } = history;
  const peaks = history.districts.find((d) => d.district_id === row.district_id).peaks;

  return (
    <section className="panel panel--dark" aria-live="polite">
      <div className="dark__body">
        <header className="dark__head"><h2>{pick(row.props, 'name')}</h2><span>{pick(row.props, 'province')}</span></header>
        {ready && (
          <div className="dark__money">
            <strong>{mine ? num(money(mine.amount)) : '–'}</strong>
            <span>{mine ? t('partners.panel.clients', { count: formatInt(mine.clients) }) : t('partners.panel.notInList')}</span>
          </div>
        )}
        <p className="dark__line">
          <span className={`chip chip--${row.risk_level}`}>{t(`risk.${row.risk_level}`)} {num(formatPct(row.probability))}</span>
          {row.watch && <WatchTag />}
          <span>{t('partners.panel.flooded', { share: formatShare(row.flooded_share) })}</span>
        </p>
        {mine && <><h3>{k('col.step')}</h3><p>{step(mine)}</p></>}
      </div>
      <div className="dark__caption dark__caption--stacked">
        <h3>{t('partners.panel.history', { from: years[0], to: years.at(-1) })}</h3>
        <span>{t('partners.panel.historyNote', { level: formatPct(level) })}</span>
      </div>
      <ol className="years">
        {peaks.map((p, i) => (
          <li key={years[i]} className={p.share >= level ? 'is-reached' : undefined}>
            <b>{num(formatShare(p.share))}</b><i style={{ height: Math.max(1, (p.share / FULL) * H) }} aria-hidden /><span>{num(years[i])}</span>
          </li>
        ))}
        <li className="years__level" style={{ bottom: (level / FULL) * H }} aria-hidden="true" />
      </ol>
    </section>
  );
}
