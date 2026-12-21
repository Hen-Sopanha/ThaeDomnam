import { ForecastLoadError } from '../data/api.js';
import { useI18n } from '../i18n/I18nContext.jsx';

/**
 * Shown in place of a forecast page when its forecast can't be loaded.
 * A download failure gets a plain message and a Try again button; anything else shows the error as is.
 * Props: error, onRetry
 */
export default function ForecastError({ error, onRetry }) {
  const { t } = useI18n();
  if (!(error instanceof ForecastLoadError)) return <p className="page-message">{String(error)}</p>;
  return (
    <div className="page-message" role="alert">
      <p>{t('common.forecastFailed')}</p>
      <button type="button" className="btn btn--plain" onClick={onRetry}>
        {t('common.retry')}
      </button>
    </div>
  );
}
