import { useMemo, useState } from 'react';
import { useI18n } from '../i18n/I18nContext.jsx';
import { useSelection } from '../state/SelectionContext.jsx';
import { downloadCsv } from './csv.js';
import { formatDate, formatPct } from './risk.js';

const LEVELS = [0.1, 0.2, 0.3]; // share of the district under floodwater
// rounded down, so a cell never shows the level without having reached it (9.9% is "9%")
const formatShare = (s) => (s < 0.01 ? '<1%' : `${Math.floor(s * 100 + 1e-6)}%`);

/**
 * How often floodwater reached a chosen level in each district: the starting point for pricing flood cover.
 * Props: districts [GeoJSON properties], history (getFloodHistory())
 */
export default function FloodHistory({ districts, history }) {
  const { t, lang, num, pick } = useI18n();
  const { portfolio } = useSelection();
  const [level, setLevel] = useState(LEVELS[0]);
  const [onlyMine, setOnlyMine] = useState(false);
  const h = (key, vars) => t(`partners.history.${key}`, vars);
  const { years } = history;
  const span = { from: years[0], to: years.at(-1), years: years.length };
  const pct = formatPct(level);

  const rows = useMemo(() => {
    const props = Object.fromEntries(districts.map((d) => [d.district_id, d]));
    const mine = portfolio && onlyMine ? new Set(portfolio.rows.map((r) => r.district_id)) : null;
    const sum = (r) => r.peaks.reduce((s, p) => s + p.share, 0);
    return history.districts
      .filter((d) => !mine || mine.has(d.district_id))
      .map((d) => ({ ...d, props: props[d.district_id], reached: d.peaks.filter((p) => p.share >= level).length }))
      .sort((a, b) => b.reached - a.reached || sum(b) - sum(a));
  }, [history, districts, portfolio, onlyMine, level]);
  const often = rows.filter((r) => r.reached > years.length / 2).length;

  // one line per district and year, so it can go straight into a pricing sheet
  const exportHistory = () =>
    downloadCsv(
      [
        [h('csv.code'), t('partners.col.district'), t('partners.col.province'), h('csv.year'), h('csv.share'), h('csv.date'), h('csv.passes'), h('csv.reached', { level: pct })],
        ...rows.flatMap((r) =>
          r.peaks.map((p, i) => [r.district_id, pick(r.props, 'name'), pick(r.props, 'province'), years[i], p.share, p.date, p.passes, p.share >= level ? 1 : 0])
        ),
        [],
        [h('method')],
        [h('limits')],
      ],
      `thaedomnam_flood_history_${span.from}-${span.to}.csv`
    );

  return (
    <section className="history" aria-labelledby="history-title">
      <div className="partners__bar">
        <div>
          <h2 id="history-title">{h('title', span)}</h2>
          <p>{h('finding', { count: often, total: rows.length, level: pct, years: years.length })}</p>
          <div className="history__controls">
            <label className="issue">
              {h('level')}{' '}
              <select value={level} onChange={(e) => setLevel(Number(e.target.value))}>
                {LEVELS.map((l) => <option key={l} value={l}>{h('levelOption', { level: formatPct(l) })}</option>)}
              </select>
            </label>
            {portfolio && (
              <label className="check">
                <input type="checkbox" checked={onlyMine} onChange={(e) => setOnlyMine(e.target.checked)} />
                {h('onlyMine')}
              </label>
            )}
          </div>
        </div>
        <button type="button" className="btn btn--plain" onClick={exportHistory}>{h('export')}</button>
      </div>
      <div className="portfolio-wrap">
        <table className="portfolio portfolio--plan portfolio--history">
          <thead>
            <tr>
              <th>{t('partners.col.district')}</th>
              <th>{t('partners.col.province')}</th>
              <th className="num">{h('reached')}</th>
              {years.map((y) => <th key={y} className="year">{num(y)}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.district_id}>
                <td className="strong">{pick(r.props, 'name')}</td>
                <td className="muted">{pick(r.props, 'province')}</td>
                <td className="num strong">{h('of', { count: r.reached, years: years.length })}</td>
                {r.peaks.map((p, i) => (
                  <td key={years[i]} className={p.share >= level ? 'year is-reached' : 'year'} title={formatDate(p.date, lang)}>
                    {num(formatShare(p.share))}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="check-portfolio__limits">{h('method')} {h('limits')}</p>
    </section>
  );
}
