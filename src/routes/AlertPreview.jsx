import { useMemo, useState } from 'react';
import PageHeader from '../components/PageHeader.jsx';
import PhoneMock from '../components/PhoneMock.jsx';
import ChatBubble, { ChatDate } from '../components/ChatBubble.jsx';
import IssueSelect from '../components/IssueSelect.jsx';
import RiskGauge from '../components/RiskGauge.jsx';
import RiskBadge from '../components/RiskBadge.jsx';
import { formatDate, formatPct, toKhmerDigits } from '../components/risk.js';
import { useI18n } from '../i18n/I18nContext.jsx';
import { useSelection } from '../state/SelectionContext.jsx';
import { useData, useForecast } from '../data/useData.js';
import ForecastError from '../components/ForecastError.jsx';
import { getActions, getDistricts, getDrivers, getForecastIndex } from '../data/api.js';
import en from '../i18n/en.json';
import km from '../i18n/km.json';

const DEFAULT_DISTRICT = 'KH1407'; // Peam Ro if nothing was clicked on the Dashboard

// Fill {placeholders} in a template string
const fill = (tpl, vars) => tpl.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));

export default function AlertPreview() {
  const { t, lang, num, pick } = useI18n();
  const { selectedId, setSelectedId } = useSelection();
  const [showTranslation, setShowTranslation] = useState(true);
  const { data, error } = useData({
    districts: getDistricts,
    forecastIndex: getForecastIndex,
    actions: getActions,
    drivers: getDrivers,
  });
  const { forecast, error: forecastError, retry: retryForecast } = useForecast(data?.forecastIndex);

  const districtId = selectedId ?? DEFAULT_DISTRICT;

  // districts grouped by province for the dropdown
  const groups = useMemo(() => {
    if (!data) return [];
    const byProv = {};
    for (const f of data.districts.features) (byProv[f.properties.province_id] ??= []).push(f.properties);
    return Object.values(byProv).map((list) => list.sort((a, b) => pick(a, 'name').localeCompare(pick(b, 'name'))));
  }, [data, pick]);

  if (error) return <p className="page-message">{String(error)}</p>;
  if (forecastError) return <ForecastError error={forecastError} onRetry={retryForecast} />;
  if (!data || !forecast) return <p className="page-message">{t('common.loading')}</p>;

  const district = data.districts.features.find((f) => f.properties.district_id === districtId).properties;
  const risk = forecast.districts.find((d) => d.district_id === districtId);
  const byId = Object.fromEntries(forecast.districts.map((d) => [d.district_id, d]));
  const action = data.actions.find((a) => a.id === risk.action_id);
  const [why] = risk.drivers;
  const driver = data.drivers.find((d) => d.id === why.id);
  const peak = risk.forecast.reduce((a, b) => (b.probability > a.probability ? b : a));
  const level = risk.risk_level;

  // Chat messages are always Khmer (the farmer's language); English is the optional translation line.
  const msg = (dict, dateLocale) => {
    const n = (v) => (dateLocale === 'km' ? toKhmerDigits(v) : v);
    const vars = {
      // every fixed action by id, so replies can only quote the list: {harvest_early}, {move_inputs}, ...
      ...Object.fromEntries(data.actions.map((a) => [a.id, a[dateLocale]])),
      district: district[`name_${dateLocale}`],
      province: district[`province_${dateLocale}`],
      pct: n(formatPct(risk.probability)),
      driver: `${driver[dateLocale]} (${n(why.value)})`,
      action: action?.[dateLocale] ?? '',
      peakDate: formatDate(peak.date, dateLocale, { weekday: 'long', day: 'numeric', month: 'long' }),
      peakPct: n(formatPct(peak.probability)),
    };
    const a = dict.alertMsg[risk.watch ? 'watch' : level] /* never High and on watch */;
    return {
      alert: fill(a.alert, vars),
      question: fill(a.question, vars),
      reply: fill(a.reply, vars),
    };
  };
  const kmMsg = msg(km, 'km');
  const enMsg = msg(en, 'en');

  return (
    <section className="alert">
      <div>
        <PageHeader title={t('alert.headline', { district: pick(district, 'name') })}>
          <IssueSelect index={data.forecastIndex} />
        </PageHeader>
        <div className="alert__body">
          <label className="field">
            <span className="field__label">{t('alert.district')}</span>
            <select value={districtId} onChange={(e) => setSelectedId(e.target.value)}>
              {groups.map((list) => (
                <optgroup key={list[0].province_id} label={pick(list[0], 'province')}>
                  {list.map((d) => (
                    <option key={d.district_id} value={d.district_id}>
                      {pick(d, 'name')} · {t(`risk.${byId[d.district_id].risk_level}`)}
                      {byId[d.district_id].watch && ` · ${t('watch.tag')}`}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </label>

          <div className="days">
            <div className="days__now">
              {t('panel.riskNow')} <RiskBadge level={level} probability={risk.probability} />
              {risk.watch && <em className="watch-tag">{t('watch.tag')}</em>}
            </div>
            <ol>
              {risk.forecast.map((f) => (
                <li key={f.date} className={f.risk_level}>
                  <div>
                    <b>{num(Math.round(f.probability * 100))}</b>
                    <i style={{ height: `${f.probability * 100}%` }} />
                  </div>
                  {formatDate(f.date, lang, { day: 'numeric', month: 'numeric' })}
                </li>
              ))}
            </ol>
          </div>

          <label className="check">
            <input type="checkbox" checked={showTranslation} onChange={(e) => setShowTranslation(e.target.checked)} />
            {t('alert.showTranslation')}
          </label>

          <div className="alert__how">
            <h2>{t('alert.how.title')}</h2>
            <p>{t('alert.how.step1')}</p>
            <p>{t('alert.how.step2')}</p>
            <p>{t('alert.how.levels')}</p>
            <p>{t('alert.how.step3')}</p>
          </div>
        </div>
      </div>

      {/* the level behind the phone stands at the district's risk, read off the gauge */}
      <div className="alert__field">
        <div className={`alert__water ${level}`} style={{ '--p': risk.probability }} aria-hidden />
        <RiskGauge
          marks={[]}
          selected={{ name: pick(district, 'name'), probability: risk.probability }}
        />
        {/* key: re-mount so the messages animate in again when the district or forecast changes */}
        <PhoneMock key={`${districtId}-${forecast.generated_at}`} title={t('alert.botName')} subtitle={t('alert.botSubtitle')} avatar="TD" footerPlaceholder={t('alert.inputPlaceholder')}>
          <ChatDate>{formatDate(forecast.generated_at, lang, { day: 'numeric', month: 'long', year: 'numeric' })}</ChatDate>
          <ChatBubble from="bot" km={kmMsg.alert} en={enMsg.alert} showTranslation={showTranslation} time="07:00" delay={0.1} />
          <ChatBubble from="user" km={kmMsg.question} en={enMsg.question} showTranslation={showTranslation} time="07:11" delay={0.9} />
          <ChatBubble from="bot" km={kmMsg.reply} en={enMsg.reply} showTranslation={showTranslation} time="07:12" delay={1.7} />
        </PhoneMock>
      </div>
    </section>
  );
}
