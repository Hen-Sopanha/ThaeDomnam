import { useMemo, useState } from 'react';
import { useI18n } from '../i18n/I18nContext.jsx';
import { formatInt, formatPeople } from './format.js';
import { SHORT_LIST, Share } from './PortfolioCheck.jsx';
import { Chance, DistrictName, ShowAll } from './ui.jsx';

/**
 * People and cropland in every district: the share living at High and Medium risk, then a sortable table.
 * Props: rows [{ district_id, props, risk_level, probability, people, cropland_ha, worst, worst_year, under_water }],
 *        period: the dates the under_water figures cover. under_water is null where FAO has no figure for that date,
 *        selectedId, onSelect(id), onExport
 */
export default function ExposureTable({ rows, period, selectedId, onSelect, onExport }) {
  const { t, num, pick } = useI18n();
  const [sort, setSort] = useState({ key: 'risk_level', dir: -1 });
  const [open, setOpen] = useState(false);

  const columns = [
    { key: 'district', label: t('partners.col.district') },
    { key: 'risk_level', label: t('partners.col.risk') },
    { key: 'people', label: t('partners.col.people') },
    { key: 'cropland_ha', label: t('partners.col.cropland') },
    { key: 'worst', label: t('partners.col.worst') },
    { key: 'under_water', label: t('partners.col.underWater', { period }) },
  ];
  const sorted = useMemo(() => {
    const val = (r) => (sort.key === 'risk_level' ? r.probability : sort.key === 'district' ? pick(r.props, 'name') : r[sort.key] ?? -1);
    return [...rows].sort((a, b) => {
      const va = val(a);
      const vb = val(b);
      return (typeof va === 'string' ? va.localeCompare(vb) : va - vb) * sort.dir;
    });
  }, [rows, sort, pick]);
  const onSort = (key) => setSort((s) => (s.key === key ? { key, dir: -s.dir } : { key, dir: key === 'district' ? 1 : -1 }));

  const people = (list) => list.reduce((s, r) => s + r.people, 0);
  const everyone = people(rows);
  const parts = ['high', 'medium']
    .map((level) => ({ level, people: people(rows.filter((r) => r.risk_level === level)) }))
    .filter((p) => p.people > 0)
    .map((p) => ({ ...p, width: `${(p.people / everyone) * 100}%` }));
  const high = parts.find((p) => p.level === 'high');

  return (
    <section className="panel" aria-labelledby="exposure-title">
      <div className="panel__head">
        <div>
          <h2 id="exposure-title">{t('partners.table.title')}</h2>
          <p className="panel__sub">{high ? t('partners.headline', { people: formatPeople(high.people) }) : t('partners.headline_none')}</p>
        </div>
        <button type="button" className="btn btn--soft" onClick={onExport}>{t('partners.export')}</button>
      </div>
      <Share parts={parts} rest="soft" />
      <ul className="share__key">
        {parts.map((p) => <li key={p.level}><i className={`swatch swatch--${p.level}`} aria-hidden /><b>{num(formatPeople(p.people))}</b> {t(`partners.share.${p.level}`)}</li>)}
        <li><b>{num(formatPeople(everyone))}</b> {t('partners.share.total')}</li>
      </ul>
      <div className="scroll">
        <table className="table table--exposure">
          <thead>
            <tr>
              {columns.map((c) => {
                const on = sort.key === c.key;
                return (
                  <th key={c.key} scope="col" aria-sort={on ? (sort.dir > 0 ? 'ascending' : 'descending') : 'none'}>
                    <button type="button" className={on ? 'sort is-on' : 'sort'} onClick={() => onSort(c.key)}>
                      {c.label}
                      <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d={on && sort.dir > 0 ? 'M1 7.5 5 2l4 5.5z' : 'M1 2.5 5 8l4-5.5z'} fill="currentColor" /></svg>
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {(open ? sorted : sorted.slice(0, SHORT_LIST)).map((r) => (
              <tr key={r.district_id}>
                <th scope="row"><DistrictName props={r.props} selected={r.district_id === selectedId} onSelect={() => onSelect(r.district_id)} /></th>
                <td><Chance level={r.risk_level} probability={r.probability} /></td>
                <td>{num(formatInt(r.people))}</td>
                <td>{num(formatInt(r.cropland_ha))}</td>
                <td>{num(r.worst.toFixed(1))} {r.worst_year && <span className="muted">({num(r.worst_year)})</span>}</td>
                <td>{r.under_water === null ? '–' : num(formatInt(r.under_water))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="panel__foot"><ShowAll open={open} count={rows.length} onToggle={() => setOpen((o) => !o)} /><p>{t('partners.method.body')}</p></div>
    </section>
  );
}
