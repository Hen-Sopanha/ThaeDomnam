import { useI18n } from '../i18n/I18nContext.jsx';
import { formatPct } from './risk.js';

// Small pieces shared by the three pages.

/** Colour key. Props: levels in order, watch, note (text on the right) */
export function Legend({ levels = ['high', 'medium', 'low'], watch, note, children }) {
  const { t } = useI18n();
  return (
    <ul className="legend">
      {levels.map((l) => <li key={l}><i className={`swatch swatch--${l}`} aria-hidden />{t(`risk.${l}`)}</li>)}
      {watch && <li><i className="swatch swatch--watch" aria-hidden />{t('watch.tag')}</li>}
      {children}
      {note && <li className="legend__note">{note}</li>}
    </ul>
  );
}

/** A few choices side by side, one of them on. Props: label, options [{ value, label }], value, onChange, hideLabel */
export function Segmented({ label, options, value, onChange, hideLabel }) {
  return (
    <div className="segmented">
      {!hideLabel && <span className="segmented__label" aria-hidden>{label}</span>}
      <div className="segmented__box" role="group" aria-label={label}>
        {options.map((o) => (
          <button key={o.value} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)}>{o.label}</button>
        ))}
      </div>
    </div>
  );
}

/** Opens a shortened district list and closes it again */
export function ShowAll({ open, count, onToggle }) {
  const { t } = useI18n();
  return (
    <button type="button" className="btn btn--soft" aria-expanded={open} onClick={onToggle}>
      {open ? t('ui.showFewer') : t('ui.showAll', { count })}
      <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
        <path d={open ? 'M2.5 9 7 4.5 11.5 9' : 'M2.5 5 7 9.5 11.5 5'} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}

/** District name over its province, as the button that opens it in the panel at the top */
export function DistrictName({ props, selected, onSelect, children }) {
  const { pick } = useI18n();
  return (
    <button type="button" className={selected ? 'district is-selected' : 'district'} onClick={onSelect}>
      <b>{pick(props, 'name')}</b>{children}
      <span>{pick(props, 'province')}</span>
    </button>
  );
}

export function WatchTag() {
  const { t } = useI18n();
  return <i className="watch-tag">{t('watch.tag')}</i>;
}

/** Chance of flooding as a bar and a number */
export function Chance({ level, probability, watch }) {
  const { num } = useI18n();
  return (
    <div className="chance">
      <span className="chance__track" aria-hidden><i className={`fill--${level}`} style={{ width: `${Math.max(probability * 100, 1)}%` }} /></span>
      <b>{num(formatPct(probability))}</b>
      {watch && <WatchTag />}
    </div>
  );
}

/** After a pick further down the page: bring the map and the panel back into view */
export function scrollToTop() {
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' });
}
