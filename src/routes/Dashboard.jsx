import { useMemo } from 'react';
import { useSelection } from '../state/SelectionContext.jsx';
import PageHeader from '../components/PageHeader.jsx';
import RiskMap from '../components/RiskMap.jsx';
import RiskScale from '../components/RiskScale.jsx';
import DistrictLedger from '../components/DistrictLedger.jsx';
import IssueSelect from '../components/IssueSelect.jsx';
import { toKhmerDigits } from '../components/risk.js';
import { useI18n } from '../i18n/I18nContext.jsx';
import { useData } from '../data/useData.js';
import { getActions, getDistricts, getDrivers, getForecasts } from '../data/api.js';

const STACKED_QUERY = '(max-width: 1024px)'; // must match the breakpoint in global.css

export default function Dashboard() {
  const { t, lang, pick } = useI18n();
  const { data, error } = useData({
    districts: getDistricts,
    forecasts: getForecasts,
    actions: getActions,
    drivers: getDrivers,
  });
  const { selectedId, setSelectedId, issue } = useSelection(); // shared with the other forecast pages
  const forecast = data?.forecasts[issue];

  const riskById = useMemo(
    () => Object.fromEntries((forecast?.districts ?? []).map((d) => [d.district_id, d.risk_level])),
    [forecast]
  );

  const rows = useMemo(() => {
    if (!data) return [];
    const props = Object.fromEntries(data.districts.features.map((f) => [f.properties.district_id, f.properties]));
    return forecast.districts
      .map((d) => ({ ...d, props: props[d.district_id] }))
      .sort((a, b) => b.probability - a.probability);
  }, [data, forecast]);
  const labels = useMemo(
    () => rows.filter((r) => r.risk_level === 'high').map((r) => ({ id: r.district_id, text: pick(r.props, 'name') })),
    [rows, pick]
  );

  if (error) return <p className="page-message">{String(error)}</p>;
  if (!data) return <p className="page-message">{t('common.loading')}</p>;

  // On tablet/phone the panel sits below the map: bring it into view after a tap
  const selectDistrict = (id) => {
    setSelectedId(id);
    if (window.matchMedia(STACKED_QUERY).matches) {
      requestAnimationFrame(() =>
        document.getElementById('district-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      );
    }
  };

  const num = (n) => (lang === 'km' ? toKhmerDigits(n) : n);
  const high = labels.length;
  const headline = high === 0 ? 'headline_none' : high === 1 ? 'headline_one' : 'headline';

  return (
    <section className="bulletin">
      <PageHeader title={t(`bulletin.${headline}`, { high: num(high), total: num(rows.length) })}>
        <IssueSelect forecasts={data.forecasts} />
      </PageHeader>
      <RiskMap geojson={data.districts} riskById={riskById} selectedId={selectedId} onSelect={selectDistrict} labels={labels}>
        <RiskScale />
      </RiskMap>
      <DistrictLedger rows={rows} actions={data.actions} drivers={data.drivers} selectedId={selectedId} onSelect={setSelectedId} />
    </section>
  );
}
