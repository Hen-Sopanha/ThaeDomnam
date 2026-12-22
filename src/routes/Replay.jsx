import { useEffect, useMemo, useState } from 'react';
import { useChatPage } from '../state/ChatContext.jsx';
import PageHeader from '../components/PageHeader.jsx';
import RiskMap from '../components/RiskMap.jsx';
import RiskGauge from '../components/RiskGauge.jsx';
import ReplayTimeline from '../components/ReplayTimeline.jsx';
import { formatDate, levelOf } from '../components/risk.js';
import { useI18n } from '../i18n/I18nContext.jsx';
import { useData } from '../data/useData.js';
import { getDistricts, getReplay } from '../data/api.js';

const STEP_MS = 220; // ~4.5 days per second while playing
const TICKS = ['08-01', '09-01', '10-01', '10-31'];
const LOOKAHEAD_DAYS = 10; // how far ahead the caption looks for a flood that follows a warning

export default function Replay() {
  const { t, lang, num, pick } = useI18n();
  const { data, error } = useData({ districts: getDistricts, replay: getReplay });
  const [seasonIdx, setSeasonIdx] = useState(0); // 0 = most recent season
  const season = data?.replay[seasonIdx];

  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [showObserved, setShowObserved] = useState(true);
  const [selectedId, setSelectedId] = useState(null);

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

  const riskById = useMemo(
    () => (today ? Object.fromEntries(Object.entries(today).map(([id, r]) => [id, r.risk_level])) : {}),
    [today]
  );

  const observedIds = useMemo(() => {
    if (!showObserved || !today) return null;
    return new Set(Object.values(today).filter((r) => r.observed_flood).map((r) => r.district_id));
  }, [today, showObserved]);

  const watchIds = useMemo(
    () => new Set(Object.values(today ?? {}).filter((r) => r.watch).map((r) => r.district_id)),
    [today]
  );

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

  const marks = rows.map((r) => ({ id: r.district_id, probability: r.probability, level: r.risk_level }));
  const open = selectedId && model.rows.find((r) => r.district_id === selectedId);

  const short = (d) => formatDate(d, lang, { day: 'numeric', month: 'long' });
  // the day shown: fixed tiles, so nothing jumps while the replay plays
  const todayStats = [
    { key: 'high', value: highNow, mark: <i className="stats__mark stats__mark--high" aria-hidden /> },
    { key: 'watch', value: watchIds.size, mark: <i className="watch-swatch" aria-hidden /> },
    { key: 'flooded', value: floodedNow, mark: <i className="flood-swatch" aria-hidden /> },
    { key: 'lead', value: lead, text: lead == null ? '–' : t(lead === 1 ? 'replay.today.days_one' : 'replay.today.days', { days: lead }) },
  ];
  const record = [
    { key: 'floods', value: score.new_floods },
    { key: 'high', value: score.warned_high },
    { key: 'watch', value: score.warned_watch_or_high },
    { key: 'false', value: t('replay.record.falseValue', { false: score.false_alerts, alerts: score.alerts }) },
  ];

  return (
    <section className="bulletin replay">
      <PageHeader title={formatDate(model.dates[index], lang, { day: 'numeric', month: 'long', year: 'numeric' })}>
        <dl className="stats" aria-live={playing ? 'off' : 'polite'}>
          {todayStats.map((st) => (
            <div key={st.key} className={st.value ? undefined : 'is-zero'}>
              <dt>{st.mark}{t(`replay.today.${st.key}`)}</dt>
              <dd>{st.text ?? num(st.value)}</dd>
            </div>
          ))}
        </dl>
        <div className="replay__controls">
          <label className="issue">
            {t('replay.season')}{' '}
            <select
              value={seasonIdx}
              onChange={(e) => {
                setPlaying(false);
                setIndex(0);
                setSeasonIdx(Number(e.target.value));
              }}
            >
              {data.replay.map((s, i) => <option key={s.year} value={i}>{num(s.year)}</option>)}
            </select>
          </label>
          <button type="button" className="btn" onClick={togglePlay}>
            <svg width="12" height="14" viewBox="0 0 12 14" fill="currentColor" aria-hidden>
              <path d={playing ? 'M0 0h4v14H0zM8 0h4v14H8z' : 'M0 0l12 7-12 7z'} />
            </svg>
            {playing ? t('replay.pause') : t('replay.play')}
          </button>
          <label className="check">
            <input type="checkbox" checked={showObserved} onChange={(e) => setShowObserved(e.target.checked)} />
            <span className="flood-swatch" aria-hidden />
            {t('replay.observedToggle')}
          </label>
        </div>
        <section className="record" aria-labelledby="record-title">
          <h2 id="record-title">
            {t('replay.record.title', { year: season.year, from: short(model.dates[0]), to: short(model.dates.at(-1)) })}
          </h2>
          <dl>
            {record.map((r) => (
              <div key={r.key}>
                <dt>{t(`replay.record.${r.key}`)}</dt>
                <dd>{num(r.value)}</dd>
              </div>
            ))}
          </dl>
        </section>
      </PageHeader>
      <RiskMap
        geojson={data.districts}
        riskById={riskById}
        selectedId={selectedId}
        onSelect={setSelectedId}
        observedIds={observedIds}
        watchIds={watchIds}
      >
        <RiskGauge
          marks={marks}
          selected={open && { name: pick(open.props, 'name'), probability: today[selectedId].probability }}
          caption={t('bulletin.gauge')}
        />
      </RiskMap>
      <ReplayTimeline
        rows={model.rows}
        dates={model.dates}
        index={index}
        onChange={(i) => {
          setPlaying(false);
          setIndex(i);
        }}
        ticks={model.ticks}
        showObserved={showObserved}
        selectedId={selectedId}
        onSelect={setSelectedId}
      />
    </section>
  );
}
