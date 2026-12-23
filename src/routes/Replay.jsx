import { useEffect, useMemo, useState } from 'react';
import { useChatPage } from '../state/ChatContext.jsx';
import DistrictMap from '../components/DistrictMap.jsx';
import MonthStats from '../components/MonthStats.jsx';
import ReplayPanel from '../components/ReplayPanel.jsx';
import ReplayTimeline, { Ticks } from '../components/ReplayTimeline.jsx';
import { formatDate, levelOf } from '../components/risk.js';
import { Legend, Segmented } from '../components/ui.jsx';
import { useI18n } from '../i18n/I18nContext.jsx';
import { useData } from '../data/useData.js';
import { getDistricts, getFloodMonths, getReplay, getRivers } from '../data/api.js';

const STEP_MS = 220; // ~4.5 days per second while playing
const OPENING_DAY = 17; // the page opens on 18 August 2026, when the first big flood of the newest season took off
const OPENING_DISTRICT = 'KH0806'; // Lvea Aem: High on 18 August, first flooding seen on 24 August
const TICKS = ['08-01', '09-01', '10-01', '10-31'];
const LOOKAHEAD_DAYS = 10; // how far ahead the caption looks for a flood that follows a warning

export default function Replay() {
  const { t, lang, num } = useI18n();
  const { data, error } = useData({ districts: getDistricts, replay: getReplay, rivers: getRivers, floodMonths: getFloodMonths });
  const [seasonIdx, setSeasonIdx] = useState(0); // 0 = most recent season
  const season = data?.replay[seasonIdx];

  const [index, setIndex] = useState(OPENING_DAY);
  const [playing, setPlaying] = useState(false);
  const [showObserved, setShowObserved] = useState(true);
  const [selectedId, setSelectedId] = useState(OPENING_DISTRICT);
  const [showAll, setShowAll] = useState(false);

  // ---- one row per district and day ----
  const model = useMemo(() => {
    if (!data) return null;
    const start = Date.parse(season.start);
    const dates = season.districts[0].probability.map((_, i) => new Date(start + i * 864e5).toISOString().slice(0, 10));
    const byDay = dates.map(() => ({})); // byDay[i][district_id] = row
    const byDistrict = {}; // byDistrict[id] = rows sorted by date
    for (const { district_id, probability, watch, flooded } of season.districts) {
      byDistrict[district_id] = dates.map((date, i) => {
        const p = probability[i];
        return (byDay[i][district_id] = { date, district_id, probability: p, risk_level: levelOf(p), watch: !!watch[i], observed_flood: !!flooded[i] });
      });
    }
    const rows = data.districts.features.map((f) => ({
      district_id: f.properties.district_id,
      props: f.properties,
      series: byDistrict[f.properties.district_id],
    }));
    return { dates, ticks: TICKS.map((d) => `${season.year}-${d}`), byDay, byDistrict, rows };
  }, [data, season]);

  // ---- playback ----
  useEffect(() => {
    if (!playing || !model) return;
    const id = setInterval(() => {
      setIndex((i) => {
        if (i >= model.dates.length - 1) {
          setPlaying(false);
          return i;
        }
        return i + 1;
      });
    }, STEP_MS);
    return () => clearInterval(id);
  }, [playing, model]);

  const togglePlay = () => {
    if (!playing && model && index >= model.dates.length - 1) setIndex(0); // restart from the top
    setPlaying((p) => !p);
  };

  const today = model?.byDay[index];

  const observedIds = useMemo(() => {
    if (!showObserved || !today) return null;
    return new Set(Object.values(today).filter((r) => r.observed_flood).map((r) => r.district_id));
  }, [today, showObserved]);

  // Districts in the order their first High risk or flood came, then by how high their risk got
  const ordered = useMemo(() => {
    if (!model) return [];
    const first = (test, series) => {
      const i = series.findIndex(test);
      return i < 0 ? Infinity : i;
    };
    return model.rows
      .map((r) => {
        const firstHigh = first((d) => d.risk_level === 'high', r.series);
        const firstFlood = first((d) => d.observed_flood, r.series);
        return { ...r, firstHigh, firstFlood, first: Math.min(firstHigh, firstFlood), peak: Math.max(...r.series.map((d) => d.probability)) };
      })
      .sort((a, b) => (a.first === b.first ? b.peak - a.peak : a.first - b.first));
  }, [model]);
  // What the website chat should know about the replay on screen
  const chatInfo = useMemo(() => {
    if (!model || !today) return '';
    const name = Object.fromEntries(model.rows.map((r) => [r.district_id, `${r.props.name_en} (${r.props.province_en})`]));
    const rows = Object.values(today);
    const list = (f) => rows.filter(f).map((r) => name[r.district_id]).join(', ') || 'none';
    const s = season.score;
    const lines = [
      `FLOOD REPLAY on screen: season ${season.year}, day shown ${model.dates[index]} (${playing ? 'playing' : 'paused'}).`,
      `That day: High: ${list((r) => r.risk_level === 'high')}. On Watch: ${list((r) => r.watch)}. ` +
        `Flooding seen by satellite: ${list((r) => r.observed_flood)}.`,
      `Season ${season.year} score: ${s.new_floods} new floods; warned at High before ${s.warned_high} ` +
        `(median ${s.median_lead_days} days ahead), at Medium or High before ${s.warned_medium_or_high}, ` +
        `at Watch or High before ${s.warned_watch_or_high}; ${s.alerts} alerts, of which ${s.false_alerts} false.`,
    ];
    if (selectedId && today[selectedId]) {
      const r = today[selectedId];
      lines.push(`District selected on the replay: ${name[selectedId]}: ${Math.round(r.probability * 100)}% ` +
        `(${r.risk_level}${r.watch ? ', Watch' : ''}${r.observed_flood ? ', flooding seen' : ''}).`);
    }
    return lines.join('\n');
  }, [model, today, season, index, playing, selectedId]);
  useChatPage(chatInfo);

  if (error) return <p className="page-message">{String(error)}</p>;
  if (!data || !model) return <p className="page-message">{t('common.loading')}</p>;

  const { score } = season;

  // ---- caption ----
  const rows = Object.values(today);
  const highNow = rows.filter((r) => r.risk_level === 'high').length;
  const floodedNow = rows.filter((r) => r.observed_flood).length;

  // "First warned N days before flooding": for each district at High (not yet flooded) whose flood follows,
  // days from the START of its High streak to the first observed flood. Report the shortest (conservative).
  let lead = null;
  for (const r of rows) {
    if (r.risk_level !== 'high' || r.observed_flood) continue;
    const series = model.byDistrict[r.district_id];
    let streakStart = index;
    while (streakStart > 0 && series[streakStart - 1].risk_level === 'high') streakStart--;
    for (let j = index + 1; j < Math.min(series.length, index + 1 + LOOKAHEAD_DAYS); j++) {
      if (series[j].observed_flood) {
        lead = lead == null ? j - streakStart : Math.min(lead, j - streakStart);
        break;
      }
    }
  }

  const short = (d) => formatDate(d, lang, { day: 'numeric', month: 'long' });
  const todayStats = [
    { key: 'high', value: num(highNow) },
    { key: 'watch', value: num(rows.filter((r) => r.watch).length) },
    { key: 'flooded', value: num(floodedNow) },
    { key: 'lead', value: lead == null ? '–' : t(lead === 1 ? 'replay.today.days_one' : 'replay.today.days', { days: lead }) },
  ];
  const record = [
    { key: 'floods', value: num(score.new_floods) },
    { key: 'high', value: num(score.warned_high) },
    { key: 'watch', value: num(score.warned_watch_or_high) },
    { key: 'false', value: t('replay.record.falseValue', { false: score.false_alerts, alerts: score.alerts }) },
  ];
  const day = formatDate(model.dates[index], lang, { day: 'numeric', month: 'long', year: 'numeric' });
  const ticks = model.ticks.map((d) => ({ date: d, at: model.dates.indexOf(d) }));
  const goTo = (i) => {
    setPlaying(false);
    setIndex(i);
  };
  const pickSeason = (i) => {
    setSeasonIdx(i);
    goTo(0);
  };

  return (
    <>
      <section className="panel player" aria-label={t('replay.dateLabel')}>
        <button type="button" className="btn player__play" onClick={togglePlay}>
          <svg width="14" height="16" viewBox="0 0 14 16" aria-hidden="true"><path d={playing ? 'M1 1h4v14H1zM9 1h4v14H9z' : 'M1 .5 13.5 8 1 15.5z'} fill="currentColor" /></svg>
          {playing ? t('replay.pause') : t('replay.play')}
        </button>
        <div className="player__slider">
          <input type="range" min={0} max={model.dates.length - 1} value={index} onChange={(e) => goTo(Number(e.target.value))} aria-label={t('replay.dateLabel')} aria-valuetext={day} />
          <Ticks ticks={ticks} last={model.dates.length - 1} />
        </div>
        <Segmented label={t('replay.season')} options={data.replay.map((s, i) => ({ value: i, label: num(s.year) }))} value={seasonIdx} onChange={pickSeason} />
      </section>

      <div className="row row--screen row--replay">
        <section className="panel panel--map">
          <div className="hero">
            <h1 className="hero__day">{day}</h1>
            <dl className="figures" aria-live={playing ? 'off' : 'polite'}>
              {todayStats.map((s) => <div key={s.key}><dt>{t(`replay.today.${s.key}`)}</dt><dd>{s.value}</dd></div>)}
            </dl>
            <div className="hero__foot">
              <label className="check">
                <input type="checkbox" checked={showObserved} onChange={(e) => setShowObserved(e.target.checked)} />
                <i className="swatch swatch--flood" aria-hidden />
                {t('replay.observedToggle')}
              </label>
              <Legend watch />
            </div>
          </div>
          <DistrictMap
            geojson={data.districts}
            rivers={data.rivers}
            rows={rows}
            selectedId={selectedId}
            onSelect={setSelectedId}
            observedIds={observedIds}
            label={`${day}. ${todayStats.map((s) => `${t(`replay.today.${s.key}`)}: ${s.value}`).join('. ')}`}
          />
        </section>
        <ReplayPanel row={ordered.find((r) => r.district_id === selectedId)} dates={model.dates} index={index} ticks={ticks} year={season.year} playing={playing} onChange={goTo} />
      </div>

      <div className={showAll ? 'row is-expanded' : 'row'}>
        <ReplayTimeline rows={ordered} dates={model.dates} index={index} ticks={ticks} showObserved={showObserved} selectedId={selectedId} onSelect={setSelectedId} open={showAll} onToggle={() => setShowAll((o) => !o)} />
        <div className="aside">
          <section className="record" aria-labelledby="record-title">
            <h2 id="record-title">{t('replay.record.title', { year: season.year, from: short(model.dates[0]), to: short(model.dates.at(-1)) })}</h2>
            <dl className="figures">
              {record.map((r) => <div key={r.key}><dt>{t(`replay.record.${r.key}`)}</dt><dd>{r.value}</dd></div>)}
            </dl>
          </section>
          <MonthStats history={data.floodMonths} />
        </div>
      </div>
    </>
  );
}
