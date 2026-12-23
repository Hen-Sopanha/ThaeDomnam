import { useEffect, useMemo, useRef, useState } from 'react';
import { useI18n } from '../i18n/I18nContext.jsx';
import { useSelection } from '../state/SelectionContext.jsx';
import { formatDate } from './risk.js';

// Dates are YYYY-MM-DD strings throughout; Date objects only to walk the calendar (local time, no time zone shifts).
const iso = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const parse = (s) => new Date(`${s}T00:00:00`);
const addDays = (s, n) => {
  const d = parse(s);
  d.setDate(d.getDate() + n);
  return iso(d);
};
const monthOf = (s) => s.slice(0, 7); // "2026-09"
const WEEK = [0, 1, 2, 3, 4, 5, 6];

/** { 'YYYY-MM-DD': districts at High } for every day that has a forecast, and the months they fall in */
function useDays(index) {
  return useMemo(() => {
    const high = new Map();
    for (const s of index.seasons) s.high.forEach((n, i) => high.set(addDays(s.from, i), n));
    const months = [...new Set([...high.keys()].map(monthOf))].sort();
    return { high, months, most: Math.max(1, ...high.values()) };
  }, [index]);
}

/** Six-week grid (Monday first) for a "YYYY-MM" month: ISO dates, null outside the month */
function weeksOf(month) {
  const first = parse(`${month}-01`);
  const start = addDays(`${month}-01`, -((first.getDay() + 6) % 7));
  const cells = Array.from({ length: 42 }, (_, i) => addDays(start, i));
  const weeks = [];
  for (let w = 0; w < 6; w++) weeks.push(cells.slice(w * 7, w * 7 + 7).map((d) => (monthOf(d) === month ? d : null)));
  return weeks.filter((w) => w.some(Boolean));
}

/**
 * Which forecast the page shows: any day of the seasons in the index. The arrows go one day back or forward;
 * the date opens a calendar.
 * Each day carries a mark sized by how many districts were at High risk, so flood days stand out.
 * Props: index (getForecastIndex())
 */
export default function IssueSelect({ index }) {
  const { t, lang, num } = useI18n();
  const { issue, setIssue } = useSelection();
  const date = issue ?? index.latest;
  const { high, months, most } = useDays(index);
  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState(monthOf(date));
  const [focus, setFocus] = useState(date); // the day that takes keyboard focus in the grid
  const root = useRef(null);
  const toggle = useRef(null);
  const grid = useRef(null);

  const peakOf = (d) => index.seasons.find((s) => s.peak === d);
  const tag = (d) => {
    if (d === index.latest) return t('bulletin.latest');
    const s = peakOf(d);
    return s ? t('bulletin.peak', { year: num(s.year) }) : null;
  };
  const highText = (n) =>
    n === 0 ? t('picker.high_none') : n === 1 ? t('picker.high_one') : t('picker.high', { count: num(n) });

  const show = () => {
    setMonth(monthOf(date));
    setFocus(date);
    setOpen(true);
  };
  const close = (refocus = true) => {
    setOpen(false);
    if (refocus) toggle.current?.focus();
  };
  const choose = (d) => {
    setIssue(d === index.latest ? null : d);
    close();
  };

  // Close on a click outside
  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => root.current && !root.current.contains(e.target) && close(false);
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open]);

  // Keep keyboard focus on the focused day as it moves (and when the calendar opens)
  useEffect(() => {
    if (open) grid.current?.querySelector(`[data-date="${focus}"]`)?.focus();
  }, [open, focus, month]);

  const m = months.indexOf(month);
  const goMonth = (step) => {
    const next = months[m + step];
    if (!next) return;
    setMonth(next);
    // keep the focused day in view: same day number if it has a forecast, else the nearest one in that month
    const inMonth = [...high.keys()].filter((d) => monthOf(d) === next);
    const same = `${next}-${focus.slice(8)}`;
    setFocus(high.has(same) ? same : step > 0 ? inMonth[0] : inMonth[inMonth.length - 1]);
  };

  const onGridKey = (e) => {
    const steps = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    if (e.key in steps) {
      e.preventDefault();
      let d = addDays(focus, steps[e.key]);
      // step over the gap between seasons
      for (let i = 0; i < 400 && !high.has(d) && d >= index.seasons.at(-1).from && d <= index.latest; i++) {
        d = addDays(d, Math.sign(steps[e.key]));
      }
      if (!high.has(d)) return;
      setFocus(d);
      setMonth(monthOf(d));
    } else if (e.key === 'PageUp' || e.key === 'PageDown') {
      e.preventDefault();
      goMonth(e.key === 'PageUp' ? -1 : 1);
    }
  };

  const shortcuts = [
    { date: index.latest, label: t('picker.latest') },
    ...index.seasons.map((s) => ({ date: s.peak, label: t('picker.peak', { year: num(s.year) }) })),
  ];
  const label = tag(date);

  // The day before or after, stepping over the gap between seasons
  const days = useMemo(() => [...high.keys()].sort(), [high]);
  const at = days.indexOf(date);
  const step = (n) => setIssue(days[at + n] === index.latest ? null : days[at + n]);
  const arrow = (n, path, name) => (
    <button type="button" className="issue__step" aria-label={name} disabled={!days[at + n]} onClick={() => step(n)}>
      <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d={path} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </button>
  );

  return (
    <div className="issue" ref={root} onKeyDown={(e) => e.key === 'Escape' && open && (e.stopPropagation(), close())}>
      <span className="issue__label">{t('bulletin.issued')}</span>
      <div className="issue__box">
        {arrow(-1, 'M11 3.5 5.5 9l5.5 5.5', t('ui.prevDay'))}
      <button
        ref={toggle}
        type="button"
        className="issue__toggle"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => (open ? close() : show())}
      >
        <span className="issue__date">{formatDate(date, lang, { day: 'numeric', month: 'long', year: 'numeric' })}</span>
        {label && <span className="issue__tag">{label}</span>}
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
          <rect x="1.5" y="2.5" width="13" height="12" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <path d="M1.5 6.5h13M5 1v3M11 1v3" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </button>
        {arrow(1, 'M7 3.5 12.5 9 7 14.5', t('ui.nextDay'))}
      </div>

      {open && (
        <div className="datepick" role="dialog" aria-label={t('picker.title')}>
          <div className="datepick__quick">
            {shortcuts.map((s) => (
              <button
                key={s.date}
                type="button"
                className="datepick__chip"
                aria-pressed={s.date === date}
                onClick={() => choose(s.date)}
              >
                {s.label} <span>{formatDate(s.date, lang, { day: 'numeric', month: 'short' })}</span>
              </button>
            ))}
          </div>

          <div className="datepick__head">
            <button type="button" className="datepick__nav" onClick={() => goMonth(-1)} disabled={m <= 0} aria-label={t('picker.prev')}>
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
            </button>
            <span className="datepick__month" aria-live="polite">
              {formatDate(`${month}-01`, lang, { month: 'long', year: 'numeric' })}
            </span>
            <button type="button" className="datepick__nav" onClick={() => goMonth(1)} disabled={m >= months.length - 1} aria-label={t('picker.next')}>
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3 5 5-5 5" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
            </button>
          </div>

          <table className="datepick__grid" role="grid" ref={grid} onKeyDown={onGridKey}>
            <thead>
              <tr>
                {/* 2024-01-01 was a Monday */}
                {WEEK.map((i) => {
                  const d = `2024-01-0${i + 1}`;
                  return (
                    <th key={i} scope="col" abbr={formatDate(d, lang, { weekday: 'long' })}>
                      {lang === 'km' ? formatDate(d, 'km', { weekday: 'short' }) : formatDate(d, 'en', { weekday: 'short' }).slice(0, 2)}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {weeksOf(month).map((week) => (
                <tr key={week.find(Boolean)}>
                  {week.map((d, i) => {
                    if (!d) return <td key={i} />;
                    const n = high.get(d);
                    const has = n !== undefined;
                    const extra = [tag(d), has && highText(n)].filter(Boolean).join(', ');
                    return (
                      <td key={d}>
                        <button
                          type="button"
                          data-date={d}
                          className="datepick__day"
                          disabled={!has}
                          tabIndex={d === focus ? 0 : -1}
                          aria-pressed={d === date}
                          aria-current={d === index.latest ? 'date' : undefined}
                          aria-label={`${formatDate(d, lang, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}${extra ? `, ${extra}` : ''}`}
                          title={has ? highText(n) : undefined}
                          onClick={() => choose(d)}
                          onFocus={() => setFocus(d)}
                        >
                          {num(Number(d.slice(8)))}
                          {n > 0 && <i style={{ '--h': n / most }} aria-hidden="true" />}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>

          <p className="datepick__key">
            <i aria-hidden="true" /> {t('picker.key')}
          </p>
        </div>
      )}
    </div>
  );
}
