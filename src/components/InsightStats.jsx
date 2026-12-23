import { useI18n } from '../i18n/I18nContext.jsx';
import { underWaterOn } from '../data/api.js';
import { formatDate } from './risk.js';
import { formatInt, formatPeople } from './format.js';

/**
 * Who and what is exposed on one forecast day.
 * Props: forecast (getForecast()), exposure (getExposure())
 */
export default function InsightStats({ forecast, exposure }) {
  const { t, lang, num } = useI18n();
  const risk = Object.fromEntries(forecast.districts.map((d) => [d.district_id, d]));
  const high = exposure.filter((e) => risk[e.district_id].risk_level === 'high');
  const calm = high.length === 0 && !forecast.districts.some((d) => d.watch);

  // FAO's latest 10-day period that had started by the forecast date; null before its record begins
  const periods = exposure.map((e) => underWaterOn(e, forecast.generated_at));
  const fao = periods[0];
  const flooded = {
    key: 'flooded',
    value: fao ? formatPeople(periods.reduce((s, p) => s + p.people, 0)) : '–',
    note: fao
      ? t('insights.stats.faoPeriod', { period: `${num(Number(fao.start.slice(8)))}–${formatDate(fao.end, lang, { day: 'numeric', month: 'long' })}` })
      : t('partners.noFao', { date: formatDate(exposure[0].under_water[0].start, lang) }),
  };
  const stats = calm
    ? [flooded]
    : [
        {
          key: 'people',
          value: formatPeople(high.reduce((s, e) => s + e.people, 0)),
          note: t(high.length === 1 ? 'insights.stats.inDistricts_one' : 'insights.stats.inDistricts', { count: high.length }),
        },
        {
          key: 'cropland',
          value: `${formatInt(Math.round(high.reduce((s, e) => s + e.cropland_ha, 0) / 10) * 10)} ${lang === 'km' ? t('insights.stats.hectares') : 'ha'}`,
        },
        flooded,
      ];

  return (
    <dl className="stats">
      {/* quiet day: one plain sentence instead of zeros, the way official flood services say "no warnings" */}
      {calm && <div className="stats__calm"><dt>{t('insights.stats.noneTitle')}</dt><dd>{t('insights.stats.noneNote')}</dd></div>}
      {stats.map((s) => (
        <div key={s.key}><dt>{t(`insights.stats.${s.key}`)}{s.note && <span>{s.note}</span>}</dt><dd>{num(s.value)}</dd></div>
      ))}
    </dl>
  );
}
