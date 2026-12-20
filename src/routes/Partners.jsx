import { useMemo } from 'react';
import PageHeader from '../components/PageHeader.jsx';
import IssueSelect from '../components/IssueSelect.jsx';
import ExposureShare from '../components/ExposureShare.jsx';
import ExposureTable from '../components/ExposureTable.jsx';
import PortfolioCheck from '../components/PortfolioCheck.jsx';
import FloodHistory from '../components/FloodHistory.jsx';
import { downloadCsv } from '../components/csv.js';
import { formatDate } from '../components/risk.js';
import { formatPeople } from '../components/format.js';
import { useI18n } from '../i18n/I18nContext.jsx';
import { useSelection } from '../state/SelectionContext.jsx';
import { useData } from '../data/useData.js';
import { getDistricts, getExposure, getFloodHistory, getForecasts } from '../data/api.js';

function buildRows(data, forecast, pick) {
  const props = Object.fromEntries(data.districts.features.map((f) => [f.properties.district_id, f.properties]));
  const risk = Object.fromEntries(forecast.districts.map((d) => [d.district_id, d]));
  return data.exposure.map((e) => ({
    district_id: e.district_id,
    district: pick(props[e.district_id], 'name'),
    province: pick(props[e.district_id], 'province'),
    risk_level: risk[e.district_id].risk_level,
    probability: risk[e.district_id].probability,
    people: e.people,
    cropland_ha: e.cropland_ha,
    worst: e.families_affected_per_1000.worst,
    worst_year: e.families_affected_per_1000.worst_year,
    under_water: e.under_water.find((u) => u.issue === forecast.generated_at).people,
  }));
}

function exportExposure(rows, period, t, generatedAt) {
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
  const cell = (r, key) => (key === 'risk_level' ? t(`risk.${r.risk_level}`) : r[key]);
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
  const { t, lang, pick } = useI18n();
  const { issue } = useSelection();
  const { data, error } = useData({ districts: getDistricts, forecasts: getForecasts, exposure: getExposure, history: getFloodHistory });
  const forecast = data?.forecasts[issue];

  const rows = useMemo(() => (data ? buildRows(data, forecast, pick) : []), [data, forecast, pick]);
  const districts = useMemo(() => data?.districts.features.map((f) => f.properties) ?? [], [data]);

  if (error) return <p className="page-message">{String(error)}</p>;
  if (!data) return <p className="page-message">{t('common.loading')}</p>;

  const total = (list) => ({
    people: list.reduce((s, r) => s + r.people, 0),
    cropland_ha: list.reduce((s, r) => s + r.cropland_ha, 0),
    districts: list.length,
  });
  const high = total(rows.filter((r) => r.risk_level === 'high'));
  const medium = total(rows.filter((r) => r.risk_level === 'medium'));

  // the same 10-day FAO period for every district
  const { start, end } = data.exposure[0].under_water.find((u) => u.issue === forecast.generated_at);
  const period = `${Number(start.slice(8))}–${formatDate(end, lang, { day: 'numeric', month: 'short' })}`;

  return (
    <section className="partners">
      <div className="partners__top">
        <PageHeader
          title={high.districts ? t('partners.headline', { people: formatPeople(high.people) }) : t('partners.headline_none')}
        >
          <IssueSelect forecasts={data.forecasts} />
        </PageHeader>
        <div className="partners__method">
          <h2>{t('partners.method.title')}</h2>
          <p>{t('partners.method.body')}</p>
        </div>
      </div>

      <PortfolioCheck districts={districts} forecast={forecast} />
      <FloodHistory districts={districts} history={data.history} />

      <h2 className="partners__everyone">{t('partners.everyone')}</h2>
      <ExposureShare groups={{ high, medium }} total={total(rows)} />

      <div className="partners__bar">
        <h2>{t('partners.table.title')}</h2>
        <button type="button" className="btn btn--plain" onClick={() => exportExposure(rows, period, t, forecast.generated_at)}>
          {t('partners.export')}
        </button>
      </div>
      <ExposureTable rows={rows} period={period} />
    </section>
  );
}
