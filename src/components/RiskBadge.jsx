import { useI18n } from '../i18n/I18nContext.jsx';
import { formatPct } from './risk.js';

// "■ High 78%". The square's colour comes from .risk--{level} in global.css
export default function RiskBadge({ level, probability }) {
  const { t, num } = useI18n();
  return (
    <span className={`risk risk--${level}`}>
      <i aria-hidden />
      {t(`risk.${level}`)}
      {probability != null && <> {num(formatPct(probability))}</>}
    </span>
  );
}
