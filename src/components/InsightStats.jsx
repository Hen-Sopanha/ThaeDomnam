import { useI18n } from '../i18n/I18nContext.jsx';
import { underWaterOn } from '../data/api.js';
import { formatDate } from './risk.js';
import { formatInt, formatPeople } from './format.js';

/**
 * The four numbers that decide who needs help first, for one forecast.
 * Props: forecast (getForecast()), exposure (getExposure())
 */
export default function InsightStats({ forecast, exposure }) {
  const { t, lang, num } = useI18n();
  const risk = Object.fromEntries(forecast.districts.map((d) => [d.district_id, d]));
  const high = exposure.filter((e) => risk[e.district_id].risk_level === 'high');
  const watch = forecast.districts.filter((d) => d.watch).length;
  const date = forecast.generated_at;

  // FAO's latest 10-day period that had started by the forecast date; null before its record begins
  const periods = exposure.map((e) => underWaterOn(e, date));
  const fao = periods[0];
  const flooded = fao ? periods.reduce((s, p) => s + p.people, 0) : null;
  const faoPeriod = fao && `${num(Number(fao.start.slice(8)))}–${formatDate(fao.end, lang, { day: 'numeric', month: 'short' })}`;

  const stats = [
    {
      key: 'people',
      value: formatPeople(high.reduce((s, e) => s + e.people, 0)),
      note: t(high.length === 1 ? 'insights.stats.inDistricts_one' : 'insights.stats.inDistricts', { count: high.length }),
      level: 'high',
    },
    {
      key: 'cropland',
      value: formatInt(Math.round(high.reduce((s, e) => s + e.cropland_ha, 0) / 100) * 100),
      note: t('insights.stats.hectares'),
      level: 'high',
    },
    {
      key: 'flooded',
      value: flooded == null ? '–' : formatPeople(flooded),
      note: fao
        ? t('insights.stats.faoPeriod', { period: faoPeriod })
        : t('partners.noFao', { date: formatDate(exposure[0].under_water[0].start, lang) }),
      level: 'flood',
    },
    {
      key: 'watch',
      value: watch,
      note: t('insights.stats.watchNote'),
      level: 'watch',
    },
  ];

  // Quiet day: one plain sentence instead of three zeros, the way official flood services say "no warnings"
  const calm = high.length === 0 && watch === 0;
  const shown = calm ? stats.filter((s) => s.key === 'flooded') : stats;

  return (
    <dl className={calm ? 'kpis kpis--calm' : 'kpis'}>
      {calm && (
        <div className="kpi kpi--none">
          <dt>{t('insights.stats.noneTitle')}</dt>
          <dd>{t('insights.stats.noneNote')}</dd>
        </div>
      )}
      {shown.map((s) => (
        <div key={s.key} className={`kpi kpi--${s.level}`}>
          <dt>{t(`insights.stats.${s.key}`)}</dt>
          <dd>
            <b>{num(s.value)}</b>
            <span>{s.note}</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}
