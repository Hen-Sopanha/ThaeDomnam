import { useI18n } from '../i18n/I18nContext.jsx';
import { formatInt, formatPeople } from './format.js';

/**
 * Everyone living in the covered districts as one bar; the coloured part lives in High- and Medium-risk districts.
 * Props: groups { high|medium: { people, cropland_ha, districts } }, total { people, cropland_ha, districts }
 */
export default function ExposureShare({ groups, total }) {
  const { t, num } = useI18n();
  const detail = (g) => t('partners.share.detail', { districts: g.districts, cropland: formatInt(g.cropland_ha) });
  const parts = ['high', 'medium']
    .filter((l) => groups[l].districts > 0)
    .map((l) => ({ level: l, ...groups[l], width: `${(groups[l].people / total.people) * 100}%` }));

  return (
    <div className="share">
      <div className="share__bar" aria-hidden>
        {parts.map((p) => <div key={p.level} className={p.level} style={{ width: p.width }} />)}
      </div>
      <div className="share__labels">
        {parts.map((p) => (
          <div key={p.level} className={p.level} style={{ flexBasis: p.width }}>
            <b>{num(formatPeople(p.people))}</b>
            {t(`partners.share.${p.level}`)}
            <br />
            {detail(p)}
          </div>
        ))}
        <div>
          <b>{num(formatPeople(total.people))}</b>
          {t('partners.share.total')}
          <br />
          {detail(total)}
        </div>
      </div>
    </div>
  );
}
