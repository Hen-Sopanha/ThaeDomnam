import { useMemo, useState } from 'react';
import ClientPanel from '../components/ClientPanel.jsx';
import ExposureTable from '../components/ExposureTable.jsx';
import FloodHistory, { LEVELS } from '../components/FloodHistory.jsx';
import ForecastError from '../components/ForecastError.jsx';
import { PortfolioPlan, PortfolioSummary, usePortfolio } from '../components/PortfolioCheck.jsx';
import { downloadCsv } from '../components/csv.js';
import { formatDate } from '../components/risk.js';
import { scrollToTop } from '../components/ui.jsx';
import { useI18n } from '../i18n/I18nContext.jsx';
import { useChatPage } from '../state/ChatContext.jsx';
import { useData, useForecast } from '../data/useData.js';
import { getCommunes, getDistricts, getExposure, getFloodHistory, getForecastIndex, underWaterOn } from '../data/api.js';

function buildRows(data, forecast) {
  const props = Object.fromEntries(data.districts.features.map((f) => [f.properties.district_id, f.properties]));
  const risk = Object.fromEntries(forecast.districts.map((d) => [d.district_id, d]));
  return data.exposure.map((e) => ({
    district_id: e.district_id,
    props: props[e.district_id],
    risk_level: risk[e.district_id].risk_level,
    probability: risk[e.district_id].probability,
    watch: risk[e.district_id].watch,
    flooded_share: risk[e.district_id].flooded_share,
    people: e.people,
    cropland_ha: e.cropland_ha,
    worst: e.families_affected_per_1000.worst,
    worst_year: e.families_affected_per_1000.worst_year,
    under_water: underWaterOn(e, forecast.generated_at)?.people ?? null, // null before FAO's record begins
  }));
}

function exportExposure(rows, period, t, pick, generatedAt) {
  const columns = [
    ['district', t('partners.col.district')],
    ['province', t('partners.col.province')],
    ['risk_level', t('partners.col.risk')],
    ['probability', t('panel.riskNow')],
    ['people', t('partners.col.people')],
    ['cropland_ha', t('partners.col.cropland')],
    ['worst', t('partners.col.worst')],
    ['worst_year', t('partners.csv.worstYear')],
    ['under_water', t('partners.col.underWater', { period })],
  ];
  const cell = (r, key) => (key === 'risk_level' ? t(`risk.${r.risk_level}`) : key === 'district' ? pick(r.props, 'name') : key === 'province' ? pick(r.props, 'province') : r[key]);
  downloadCsv(
    [
      columns.map(([, label]) => label),
      ...rows.map((r) => columns.map(([key]) => cell(r, key))),
      [],
      [t('partners.method.body')],
    ],
    `thaedomnam_exposure_${generatedAt}.csv`
  );
}

export default function Partners() {
  const { t, lang, num, pick } = useI18n();
  const { data, error } = useData({ districts: getDistricts, forecastIndex: getForecastIndex, exposure: getExposure, history: getFloodHistory, communes: getCommunes });
  const { forecast, error: forecastError, retry: retryForecast } = useForecast(data?.forecastIndex);
  const [picked, setPicked] = useState(null);
  const [level, setLevel] = useState(LEVELS[0]); // share of a district under water that counts as a flood year

  const rows = useMemo(() => (data && forecast ? buildRows(data, forecast) : []), [data, forecast]);
  const districts = useMemo(() => data?.districts.features.map((f) => f.properties) ?? [], [data]);
  const check = usePortfolio(districts, data?.communes, forecast);

  // Until someone picks a district: the first one to act on, or the likeliest to flood when no client list is loaded
  const likeliest = rows.reduce((a, b) => (!a || b.probability > a.probability ? b : a), null);
  const shown = rows.find((r) => r.district_id === (picked ?? check.plan[0]?.district_id)) ?? likeliest;
  useChatPage(shown ? `District shown in the panel at the top: ${shown.props.name_en} (${shown.props.province_en}).` : '');

  if (error) return <p className="page-message">{String(error)}</p>;
  if (forecastError) return <ForecastError error={forecastError} onRetry={retryForecast} />;
  if (!data || !forecast) return <p className="page-message">{t('common.loading')}</p>;

  // the same 10-day FAO period for every district
  const fao = underWaterOn(data.exposure[0], forecast.generated_at);
  const period = fao
    ? `${num(Number(fao.start.slice(8)))}–${formatDate(fao.end, lang, { day: 'numeric', month: 'short' })}`
    : t('partners.noFao', { date: formatDate(data.exposure[0].under_water[0].start, lang) });
  const list = {
    selectedId: shown.district_id,
    onSelect: (id) => {
      setPicked(id);
      scrollToTop();
    },
  };

  return (
    <>
      <div className="row">
        <PortfolioSummary check={check} index={data.forecastIndex} />
        <ClientPanel row={shown} check={check} history={data.history} level={level} />
      </div>
      {check.ready && <PortfolioPlan check={check} {...list} />}
      <FloodHistory districts={districts} history={data.history} level={level} onLevel={setLevel} {...list} />
      <ExposureTable rows={rows} period={period} onExport={() => exportExposure(rows, period, t, pick, forecast.generated_at)} {...list} />
    </>
  );
}
