import { useMemo, useState } from 'react';
import { useI18n } from '../i18n/I18nContext.jsx';
import { useSelection } from '../state/SelectionContext.jsx';
import { downloadCsv } from './csv.js';
import { formatDate, formatPct, formatShare } from './risk.js';
import { SHORT_LIST } from './PortfolioCheck.jsx';
import { DistrictName, Segmented, ShowAll } from './ui.jsx';

export const LEVELS = [0.1, 0.2, 0.3]; // share of the district under floodwater

/**
 * How often floodwater reached a chosen level in each district: the starting point for pricing flood cover.
 * Props: districts [GeoJSON properties], history (getFloodHistory()), level and onLevel (the chosen share, shared with the panel above),
 *        selectedId, onSelect(id)
 */
export default function FloodHistory({ districts, history, level, onLevel, selectedId, onSelect }) {
  const { t, lang, num, pick } = useI18n();
  const { portfolio } = useSelection();
  const [open, setOpen] = useState(false);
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

  // darker where more of the district was under water; blank below the chosen level
  const depth = (share) => (share < level ? '' : share >= 0.4 ? 'is-deep' : share >= 0.2 ? 'is-mid' : 'is-shallow');

  return (
    <section className="panel" aria-labelledby="history-title">
      <div className="panel__head">
        <div><h2 id="history-title">{h('title', span)}</h2><p className="panel__sub">{h('finding', { count: often, total: rows.length, level: pct, years: years.length })}</p></div>
        <div className="panel__tools">
          <Segmented label={h('level')} options={LEVELS.map((l) => ({ value: l, label: num(formatPct(l)) }))} value={level} onChange={onLevel} />
          <button type="button" className="btn btn--soft" onClick={exportHistory}>{h('export')}</button>
        </div>
      </div>
      {portfolio && (
        <label className="check">
          <input type="checkbox" checked={onlyMine} onChange={(e) => setOnlyMine(e.target.checked)} />
          {h('onlyMine')}
        </label>
      )}
      <div className="scroll">
        <table className="table table--history">
          <thead>
            <tr><th scope="col">{t('partners.col.district')}</th><th scope="col">{h('reached')}</th>{years.map((y) => <th key={y} scope="col">{num(y)}</th>)}</tr>
          </thead>
          <tbody>
            {(open ? rows : rows.slice(0, SHORT_LIST)).map((r) => (
              <tr key={r.district_id}>
                <th scope="row"><DistrictName props={r.props} selected={r.district_id === selectedId} onSelect={() => onSelect(r.district_id)} /></th>
                <td><b>{h('of', { count: r.reached, years: years.length })}</b></td>
                {r.peaks.map((p, i) => <td key={years[i]} title={formatDate(p.date, lang)}><span className={`year ${depth(p.share)}`}>{num(formatShare(p.share))}</span></td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="panel__foot">{rows.length > SHORT_LIST && <ShowAll open={open} count={rows.length} onToggle={() => setOpen((o) => !o)} />}<p>{h('method')} {h('limits')}</p></div>
    </section>
  );
}
