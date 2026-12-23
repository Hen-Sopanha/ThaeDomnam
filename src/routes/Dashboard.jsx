import { useMemo, useState } from 'react';
import { useSelection } from '../state/SelectionContext.jsx';
import { useChatPage } from '../state/ChatContext.jsx';
import DistrictMap from '../components/DistrictMap.jsx';
import DistrictPanel from '../components/DistrictPanel.jsx';
import DistrictTable from '../components/DistrictTable.jsx';
import IssueSelect from '../components/IssueSelect.jsx';
import InsightStats from '../components/InsightStats.jsx';
import OutlookChart from '../components/OutlookChart.jsx';
import SeasonChart from '../components/SeasonChart.jsx';
import ForecastError from '../components/ForecastError.jsx';
import { Legend, scrollToTop } from '../components/ui.jsx';
import { useI18n } from '../i18n/I18nContext.jsx';
import { useData, useForecast } from '../data/useData.js';
import { getActions, getDistricts, getDrivers, getExposure, getForecastIndex, getReplay, getRivers } from '../data/api.js';

export default function Dashboard() {
  const { t } = useI18n();
  const { data, error } = useData({
    districts: getDistricts,
    forecastIndex: getForecastIndex,
    actions: getActions,
    drivers: getDrivers,
    exposure: getExposure,
    replay: getReplay,
    rivers: getRivers,
  });
  const { selectedId, setSelectedId } = useSelection(); // shared with the chat
  const { forecast, error: forecastError, retry: retryForecast } = useForecast(data?.forecastIndex);
  const [showAll, setShowAll] = useState(false);

  const rows = useMemo(() => {
    if (!data || !forecast) return [];
    const props = Object.fromEntries(data.districts.features.map((f) => [f.properties.district_id, f.properties]));
    return forecast.districts
      .map((d) => ({ ...d, props: props[d.district_id] }))
      .sort((a, b) => b.probability - a.probability || Number(b.watch) - Number(a.watch));
  }, [data, forecast]);

  // Until someone picks a district, the panel shows the one most likely to flood
  const shown = rows.find((r) => r.district_id === selectedId) ?? rows[0];
  useChatPage(shown ? `District shown in the panel beside the map: ${shown.props.name_en} (${shown.props.province_en}).` : '');

  if (error) return <p className="page-message">{String(error)}</p>;
  if (forecastError) return <ForecastError error={forecastError} onRetry={retryForecast} />;
  if (!data || !forecast) return <p className="page-message">{t('common.loading')}</p>;

  const total = rows.length;
  const high = rows.filter((r) => r.risk_level === 'high').length;
  const watch = rows.filter((r) => r.watch).length;
  const headline = t(`bulletin.${high === 0 ? 'headline_none' : high === 1 ? 'headline_one' : 'headline'}`, { high, total });
  const date = forecast.generated_at;

  return (
    <>
      <div className="row row--screen">
        <section className="panel panel--map">
          <div className="hero">
            <h1>{headline}</h1>
            {watch > 0 && <p>{t(watch === 1 ? 'bulletin.watch_one' : 'bulletin.watch', { count: watch })}</p>}
            <div className="hero__foot">
              <IssueSelect index={data.forecastIndex} />
              <Legend watch />
            </div>
          </div>
          <DistrictMap geojson={data.districts} rivers={data.rivers} rows={rows} selectedId={shown.district_id} onSelect={setSelectedId} label={headline} />
        </section>
        <DistrictPanel row={shown} actions={data.actions} drivers={data.drivers} />
      </div>

      <div className={showAll ? 'row is-expanded' : 'row'}>
        <DistrictTable
          rows={rows}
          exposure={data.exposure}
          actions={data.actions}
          selectedId={shown.district_id}
          onSelect={(id) => {
            setSelectedId(id);
            scrollToTop();
          }}
          open={showAll}
          onToggle={() => setShowAll((o) => !o)}
        />
        <div className="aside">
          <InsightStats forecast={forecast} exposure={data.exposure} />
          <OutlookChart forecast={forecast} />
        </div>
      </div>

      <SeasonChart index={data.forecastIndex} date={date} record={data.replay.find((s) => date.startsWith(String(s.year)))} />
    </>
  );
}
