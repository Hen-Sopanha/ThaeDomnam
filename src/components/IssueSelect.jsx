import { useI18n } from '../i18n/I18nContext.jsx';
import { useSelection } from '../state/SelectionContext.jsx';
import { formatDate } from './risk.js';

/** Which forecast the page shows: the latest one, or the worst day of the last flood season. Props: forecasts[] */
export default function IssueSelect({ forecasts }) {
  const { t, lang } = useI18n();
  const { issue, setIssue } = useSelection();
  return (
    <label className="issue">
      {t('bulletin.issued')}{' '}
      <select value={issue} onChange={(e) => setIssue(Number(e.target.value))}>
        {forecasts.map((f, i) => (
          <option key={f.generated_at} value={i}>
            {formatDate(f.generated_at, lang)} · {t(i === 0 ? 'bulletin.latest' : 'bulletin.peak')}
          </option>
        ))}
      </select>
    </label>
  );
}
