import { useI18n } from '../i18n/I18nContext.jsx';
import { RISK_LEVELS } from './risk.js';

// Map key drawn as the 0–100% probability scale itself, with the two thresholds marked
export default function RiskScale() {
  const { t } = useI18n();
  return (
    <div className="scale">
      <div className="scale__bar">
        {RISK_LEVELS.map((l) => <div key={l} className={l}>{t(`risk.${l}`)}</div>)}
      </div>
      <div className="scale__ticks">
        {[0, 35, 65, 100].map((n) => <span key={n} style={{ left: `${n}%` }}>{n}%</span>)}
      </div>
    </div>
  );
}
