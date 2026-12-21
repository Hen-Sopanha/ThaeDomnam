import { useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useSelection } from '../state/SelectionContext.jsx';
import PageHeader from '../components/PageHeader.jsx';
import RiskMap from '../components/RiskMap.jsx';
import RiskGauge from '../components/RiskGauge.jsx';
import DistrictLedger from '../components/DistrictLedger.jsx';
import IssueSelect from '../components/IssueSelect.jsx';
import MonthStats from '../components/MonthStats.jsx';
import InsightStats from '../components/InsightStats.jsx';
import OutlookChart from '../components/OutlookChart.jsx';
import ActFirst from '../components/ActFirst.jsx';
import SeasonChart from '../components/SeasonChart.jsx';
import ProvinceMap from '../components/ProvinceMap.jsx';
import { formatDate } from '../components/risk.js';
import { useI18n } from '../i18n/I18nContext.jsx';
import { useData, useForecast } from '../data/useData.js';
import ForecastError from '../components/ForecastError.jsx';
import { getActions, getDistricts, getDrivers, getExposure, getFloodMonths, getForecastIndex, getModelInfo, getReplay, getRivers } from '../data/api.js';

const STACKED_QUERY = '(max-width: 1024px)'; // must match the breakpoint in global.css

export default function Dashboard() {
  const { t, lang, pick } = useI18n();
  const { data, error } = useData({
    districts: getDistricts,
    forecastIndex: getForecastIndex,
    actions: getActions,
    drivers: getDrivers,
    floodMonths: getFloodMonths,
    exposure: getExposure,
    replay: getReplay,
    rivers: getRivers,
    model: getModelInfo,
  });
  const { selectedId, setSelectedId } = useSelection(); // shared with the other forecast pages
  const { forecast, error: forecastError, retry: retryForecast } = useForecast(data?.forecastIndex);
  const mapRef = useRef(null);

  const riskById = useMemo(
    () => Object.fromEntries((forecast?.districts ?? []).map((d) => [d.district_id, d.risk_level])),
    [forecast]
  );

  const watchIds = useMemo(
    () => new Set((forecast?.districts ?? []).filter((d) => d.watch).map((d) => d.district_id)),
    [forecast]
  );

  const rows = useMemo(() => {
    if (!data || !forecast) return [];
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
  if (forecastError) return <ForecastError error={forecastError} onRetry={retryForecast} />;
  if (!data || !forecast) return <p className="page-message">{t('common.loading')}</p>;

  // On tablet/phone the panel sits below the map: bring it into view after a tap
  const selectDistrict = (id) => {
    setSelectedId(id);
    if (window.matchMedia(STACKED_QUERY).matches) {
      requestAnimationFrame(() =>
        document.getElementById('district-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      );
    }
  };

  // "Where to act first": open that district on the map below
  const showOnMap = (id) => {
    setSelectedId(id);
    requestAnimationFrame(() => mapRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  };

  const marks = rows.map((r) => ({ id: r.district_id, probability: r.probability, level: r.risk_level }));
  const open = rows.find((r) => r.district_id === selectedId);

  const high = labels.length;
  const headline = high === 0 ? 'headline_none' : high === 1 ? 'headline_one' : 'headline';
  const date = forecast.generated_at;
  const propsById = Object.fromEntries(rows.map((r) => [r.district_id, r.props]));
  const days = forecast.districts[0]?.forecast ?? [];
  const [trainFrom, trainTo] = data.model.trained_on.split('-');

  return (
    <>
      <section className="insights" aria-label={t('insights.label')}>
        <PageHeader
          title={t(`bulletin.${headline}`, { high, total: rows.length })}
          aside={<ProvinceMap districts={data.districts} forecast={forecast} rivers={data.rivers} />}
        >
          {watchIds.size > 0 && (
            <p>{t(watchIds.size === 1 ? 'bulletin.watch_one' : 'bulletin.watch', { count: watchIds.size })}</p>
          )}
          <IssueSelect index={data.forecastIndex} />
          {days.length > 0 && (
            <p className="bulletin__meta">
              {t('bulletin.meta', {
                from: formatDate(days[0].date, lang, { day: 'numeric', month: 'short' }),
                to: formatDate(days[days.length - 1].date, lang, { day: 'numeric', month: 'short', year: 'numeric' }),
                trainFrom,
                trainTo,
              })}
            </p>
          )}
          <div className="bulletin__intro">
            <p>{t('bulletin.intro', { total: rows.length })}</p>
            <p className="bulletin__disclaimer">{t('disclaimer')}</p>
            <div className="bulletin__actions">
              <Link to="/replay" className="btn btn--on-plate">{t('bulletin.toReplay')}</Link>
              <Link to="/alert" className="btn btn--on-plate-plain">{t('bulletin.toAlert')}</Link>
            </div>
          </div>
        </PageHeader>
        <InsightStats forecast={forecast} exposure={data.exposure} />
        <div className="insights__grid">
          <OutlookChart forecast={forecast} />
          <ActFirst
            forecast={forecast}
            exposure={data.exposure}
            actions={data.actions}
            districts={propsById}
            onSelect={showOnMap}
          />
          <SeasonChart
            index={data.forecastIndex}
            date={date}
            record={data.replay.find((s) => date.startsWith(String(s.year)))}
          />
        </div>
        <button
          type="button"
          className="insights__next"
          onClick={() => mapRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
        >
          {t('insights.toMap', { total: rows.length })}
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 6l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
        </button>
      </section>

      <section className="bulletin bulletin--below" ref={mapRef} aria-labelledby="map-title">
        <header className="bulletin__head">
          <h2 id="map-title">{t('bulletin.mapTitle', { date: formatDate(date, lang, { day: 'numeric', month: 'long', year: 'numeric' }) })}</h2>
          <MonthStats history={data.floodMonths} />
        </header>
        <RiskMap
          geojson={data.districts}
          riskById={riskById}
          selectedId={selectedId}
          onSelect={selectDistrict}
          watchIds={watchIds.size ? watchIds : null}
          labels={labels}
        >
          <RiskGauge
            marks={marks}
            selected={open && { name: pick(open.props, 'name'), probability: open.probability }}
            caption={t('bulletin.gauge')}
          />
        </RiskMap>
        <DistrictLedger rows={rows} actions={data.actions} drivers={data.drivers} selectedId={selectedId} onSelect={setSelectedId} />
      </section>
    </>
  );
}
