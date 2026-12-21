import { useI18n } from '../i18n/I18nContext.jsx';
import { RISK_LEVELS, formatPct } from './risk.js';

/**
 * The 0–100% risk scale, drawn like the painted depth gauges on Mekong riverbanks.
 * Doubles as the map key. Each line is one district at its current chance of flooding.
 * Props: marks [{ id, probability, level }], selected optional { name, probability }, caption optional
 */
export default function RiskGauge({ marks, selected, caption }) {
  const { t, num } = useI18n();
  return (
    <div className="gauge">
      {caption && <p className="gauge__caption">{caption}</p>}
      <div className="gauge__scale">
        {[0, 35, 65, 100].map((n) => <span key={n} className="gauge__tick" style={{ bottom: `${n}%` }}>{num(`${n}%`)}</span>)}
        {RISK_LEVELS.map((l) => <div key={l} className={`gauge__zone ${l}`}><span>{t(`risk.${l}`)}</span></div>)}
        <div className="gauge__marks" aria-hidden>
          {marks.map((m) => <i key={m.id} className={m.level} style={{ bottom: `${m.probability * 100}%` }} />)}
        </div>
        {selected && (
          <div className="gauge__flag" style={{ bottom: `${selected.probability * 100}%` }}>
            {selected.name} <b>{num(formatPct(selected.probability))}</b>
          </div>
        )}
      </div>
    </div>
  );
}
