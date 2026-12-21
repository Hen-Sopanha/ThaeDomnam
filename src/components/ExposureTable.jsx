import { useMemo, useState } from 'react';
import { useI18n } from '../i18n/I18nContext.jsx';
import RiskBadge from './RiskBadge.jsx';
import { formatInt } from './format.js';

/**
 * Sortable table of who and what is in each district.
 * Props: rows [{ district_id, district, province, risk_level, probability, people, cropland_ha, worst, worst_year, under_water }],
 *        period: the dates the under_water figures cover. under_water is null where FAO has no figure for that date
 */
export default function ExposureTable({ rows, period }) {
  const { t, num } = useI18n();
  const [sort, setSort] = useState({ key: 'risk_level', dir: -1 });

  const columns = [
    { key: 'district', label: t('partners.col.district') },
    { key: 'province', label: t('partners.col.province') },
    { key: 'risk_level', label: t('partners.col.risk') },
    { key: 'people', label: t('partners.col.people'), num: true },
    { key: 'cropland_ha', label: t('partners.col.cropland'), num: true },
    { key: 'worst', label: t('partners.col.worst'), num: true },
    { key: 'under_water', label: t('partners.col.underWater', { period }), num: true },
  ];

  const sorted = useMemo(() => {
    const val = (r) => (sort.key === 'risk_level' ? r.probability : r[sort.key] ?? -1);
    return [...rows].sort((a, b) => {
      const va = val(a);
      const vb = val(b);
      return (typeof va === 'string' ? va.localeCompare(vb) : va - vb) * sort.dir;
    });
  }, [rows, sort]);

  const onSort = (key) => setSort((s) => (s.key === key ? { key, dir: -s.dir } : { key, dir: key === 'district' || key === 'province' ? 1 : -1 }));

  const most = Math.max(1, ...rows.map((r) => r.under_water ?? 0));

  return (
    <div className="portfolio-wrap">
      <table className="portfolio">
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.key} colSpan={c.key === 'under_water' ? 2 : undefined} className={c.num ? 'num' : undefined} aria-sort={sort.key === c.key ? (sort.dir > 0 ? 'ascending' : 'descending') : 'none'}>
                <button type="button" className="sort" onClick={() => onSort(c.key)}>
                  {c.label}
                  <span aria-hidden>{sort.key === c.key ? (sort.dir > 0 ? ' ↑' : ' ↓') : ''}</span>
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map((r) => (
            <tr key={r.district_id}>
              <td className="strong">{r.district}</td>
              <td className="muted">{r.province}</td>
              <td>
                <RiskBadge level={r.risk_level} probability={r.probability} />
              </td>
              <td className="num">{num(formatInt(r.people))}</td>
              <td className="num">{num(formatInt(r.cropland_ha))}</td>
              <td className="num">
                {num(r.worst.toFixed(1))} {r.worst_year && <span className="muted">({num(r.worst_year)})</span>}
              </td>
              <td className="meter" aria-hidden>
                <i className={r.risk_level} style={{ width: `${((r.under_water ?? 0) / most) * 100}%` }} />
              </td>
              <td className="num strong">{r.under_water === null ? '–' : num(formatInt(r.under_water))}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
