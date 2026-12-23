import { useMemo, useRef, useState } from 'react';
import { useI18n } from '../i18n/I18nContext.jsx';
import { useSelection } from '../state/SelectionContext.jsx';
import { getSamplePortfolio } from '../data/api.js';
import { downloadCsv, downloadText } from './csv.js';
import { formatInt } from './format.js';
import { dueWindow, inUnit, needsRate, planPortfolio, readPortfolio, unitOf } from './portfolio.js';
import { formatDate, formatPct, formatShare } from './risk.js';
import IssueSelect from './IssueSelect.jsx';
import { Chance, DistrictName, Segmented, ShowAll } from './ui.jsx';

const ROLES = ['lender', 'insurer'];
export const SHORT_LIST = 8; // rows before "Show all"
const list = (items, most) => items.slice(0, most).join(', ') + (items.length > most ? ', …' : '');

/** "4100", "4,100" or "៤១០០" -> 4100; null unless a positive number */
function readRate(text) {
  const v = Number(String(text).replace(/[០-៩]/g, (d) => d.charCodeAt(0) - 0x17e0).replace(/[,\s]/g, ''));
  return Number.isFinite(v) && v > 0 ? v : null;
}

/**
 * A lender or insurer loads its own client list and sees how much of it is in districts at risk, what falls due soon,
 * and what to do first. The file is read in the browser and kept in memory only.
 * This is the state behind it, shared by the summary at the top of Partners, the panel beside it and the action list.
 * Arguments: districts [GeoJSON properties], communes (getCommunes()), forecast (getForecast(date)); any may still be loading
 */
export function usePortfolio(districts, communes, forecast) {
  const { t, lang, num, pick } = useI18n();
  const { portfolio, setPortfolio, role, setRole } = useSelection();
  const [problem, setProblem] = useState(null);
  const [rateText, setRateText] = useState(portfolio?.rate ? String(portfolio.rate) : '');
  const fileInput = useRef(null);
  const k = (key, vars) => t(`partners.portfolio.${key}`, vars);

  const props = useMemo(() => Object.fromEntries(districts.map((d) => [d.district_id, d])), [districts]);
  const unit = portfolio ? unitOf(portfolio) : 'usd';
  const rate = portfolio?.rate ?? null;
  const ready = portfolio && (!needsRate(portfolio) || rate);
  const plan = useMemo(() => (ready && forecast ? planPortfolio(portfolio, forecast, rate) : []), [ready, portfolio, forecast, rate]);

  const money = (n, u = unit) => (u === 'khr' ? `${formatInt(Math.round(n))} ៛` : `$${formatInt(Math.round(n))}`);
  const due = forecast && dueWindow(forecast);
  const period = due && `${formatDate(due.from, lang, { day: 'numeric', month: 'short' })}–${formatDate(due.to, lang, { day: 'numeric', month: 'short' })}`;

  const load = (text, source) => {
    const result = readPortfolio(text, districts, communes);
    setProblem(result.error ? result : null);
    setRateText('');
    setPortfolio(result.error ? null : { ...result, ...source, rate: null });
  };
  const onFile = async (e) => {
    const file = e.target.files[0];
    e.target.value = ''; // so the same file can be chosen again after fixing it
    if (!file) return;
    try {
      load(await file.text(), { name: file.name, sample: false });
    } catch {
      setPortfolio(null);
      setProblem({ error: 'unreadable' });
    }
  };
  const useSample = async () => load(await getSamplePortfolio(), { name: k('sample'), sample: true });
  const downloadTemplate = async () => downloadText(await getSamplePortfolio(), 'thaedomnam_template.csv');
  const onRate = (e) => {
    setRateText(e.target.value);
    setPortfolio({ ...portfolio, rate: readRate(e.target.value) });
  };

  const sum = (rows) => ({
    amount: rows.reduce((s, r) => s + r.amount, 0),
    clients: rows.reduce((s, r) => s + r.clients, 0),
    dueAmount: rows.reduce((s, r) => s + (r.dueAmount ?? 0), 0),
    dueClients: rows.reduce((s, r) => s + r.dueClients, 0),
    districts: rows.length,
  });
  const total = sum(plan);
  const parts = ['high', 'medium']
    .map((level) => ({ level, ...sum(plan.filter((r) => r.risk_level === level)) }))
    .filter((p) => p.districts > 0)
    .map((p) => ({ ...p, width: `${total.amount ? (p.amount / total.amount) * 100 : 0}%` }));
  const high = parts.find((p) => p.level === 'high');
  const watch = sum(plan.filter((r) => r.situation === 'watch'));
  const detail = (g) => k('detail', { clients: formatInt(g.clients), districts: g.districts });
  const step = (r) => k(`steps.${role}.${r.situation}`);

  // payments falling due in the next 7 days, in districts at High and Medium risk
  const dueLine = () => {
    const at = (level) => sum(plan.filter((r) => r.risk_level === level));
    const [h, m] = [at('high'), at('medium')];
    if (!h.dueClients && !m.dueClients) return k('due.none', { period });
    // leave out a risk level with nothing due
    const levels = [h.dueClients && 'high', m.dueClients && 'medium'].filter(Boolean);
    const part = (level, g) =>
      k(`due.${portfolio.hasDueAmount ? 'amountPart' : 'clientsPart'}.${level}`, {
        amount: money(g.dueAmount),
        clients: g.dueClients === 1 ? k('due.client_one') : k('due.clients', { count: formatInt(g.dueClients) }),
      });
    return k('due.line', { period, parts: levels.map((l) => part(l, l === 'high' ? h : m)).join(` ${k('due.and')} `) });
  };
  const dueCell = (r) => {
    if (!r.dueClients) return '–';
    const clients = r.dueClients === 1 ? k('due.client_one') : k('due.clients', { count: formatInt(r.dueClients) });
    return r.dueAmount == null ? clients : `${money(r.dueAmount)} · ${clients}`;
  };

  const exportPlan = () => {
    const columns = ['district', 'province', 'risk', 'chance', 'watch', 'flooded', 'clients', 'amount', ...(portfolio.hasDue ? ['dueClients'] : []),
      ...(portfolio.hasDueAmount ? ['dueAmount'] : []), 'step'];
    downloadCsv(
      [
        columns.map((c) => k(`col.${c}`, { unit: k(`units.${unit}`), period })),
        ...plan.map((r) => [
          pick(props[r.district_id], 'name'), pick(props[r.district_id], 'province'), t(`risk.${r.risk_level}`),
          r.probability, r.watch ? 1 : 0, r.flooded_share, r.clients, Math.round(r.amount),
          ...(portfolio.hasDue ? [r.dueClients] : []),
          ...(portfolio.hasDueAmount ? [Math.round(r.dueAmount)] : []),
          step(r),
        ]),
        [],
        [`${t('bulletin.issued')} ${formatDate(forecast.generated_at, lang)}`],
        ...(rate && needsRate(portfolio) ? [[k('rate.note', { rate: formatInt(rate) })]] : []),
        ...(portfolio.sample ? [[k('sampleNote')]] : []),
        [k('order')],
        [k('limits')],
      ],
      `thaedomnam_actions_${portfolio.sample ? 'sample_' : ''}${forecast.generated_at}.csv`
    );
  };

  const outsideNote = (outside, counted) => {
    if (!outside?.rows) return null;
    const places = outside.provinces.length
      ? outside.provinces.slice(0, 6).map(([name, rows]) => k(rows === 1 ? 'outsideProvince_one' : 'outsideProvince', { name, rows: formatInt(rows) })).join(', ') +
        (outside.provinces.length > 6 ? ', …' : '')
      : list(outside.names, 8);
    // the amount is shown only when it can be added up in one currency
    const both = outside.money.usd > 0 && outside.money.khr > 0;
    const u = portfolio ? unit : outside.money.khr && !outside.money.usd ? 'khr' : 'usd';
    const amount = both && !rate ? null : inUnit(outside.money, u, rate);
    const share = amount != null && counted != null ? formatPct(amount / (amount + counted)) : null;
    return (
      <p>
        {amount == null
          ? k('outsideRows', { rows: k(outside.rows === 1 ? 'rows_one' : 'rows', { count: formatInt(outside.rows) }), places })
          : k(share ? 'outside' : 'outsideNoShare', { rows: k(outside.rows === 1 ? 'rows_one' : 'rows', { count: formatInt(outside.rows) }), amount: money(amount, u), share, places })}
      </p>
    );
  };
  const rowsNote = (key, rows) => rows?.length > 0 && <p>{k(key, { rows: list(rows, 12) })}</p>;

  return {
    portfolio, setPortfolio, problem, ready, plan, total, parts, high, watch, role, setRole, rate, rateText, onRate, period, props,
    k, money, detail, step, dueLine, dueCell, exportPlan, outsideNote, rowsNote, fileInput, onFile, useSample, downloadTemplate,
  };
}

/** The finding for the loaded client list, or how to load one. Props: check (usePortfolio()), index (getForecastIndex()) */
export function PortfolioSummary({ check, index }) {
  const { num } = useI18n();
  const { portfolio, problem, ready, total, parts, high, watch, k, money, detail, outsideNote, rowsNote, rate } = check;
  const asks = portfolio && !ready; // riel and dollars in one file: the totals wait for an exchange rate
  const title = asks
    ? k('rate.title')
    : ready
      ? high ? k('headline', { amount: money(high.amount), total: money(total.amount) }) : k('headline_none', { total: money(total.amount) })
      : k('title');

  return (
    <section className="panel panel--map panel--summary" aria-labelledby="portfolio-title">
      <h1 id="portfolio-title">{title}</h1>
      <div className="summary__finding" role="status">
        {!portfolio && !problem && <p>{k('intro')}</p>}
        {problem && (
          <div className="summary__problem">
            <p><b>{k(`errors.${problem.error}`)}</b></p>
            {outsideNote(problem.outside, null)}
            {rowsNote('unclear', problem.unclear)}
            {rowsNote('ambiguous', problem.ambiguous)}
          </div>
        )}
        {asks && <p>{k('rate.intro')}</p>}
        {ready && (
          <>
            {watch.districts > 0 && (
              <p>{k(watch.districts === 1 ? 'watchLine_one' : 'watchLine', { amount: money(watch.amount), clients: formatInt(watch.clients), districts: watch.districts })}</p>
            )}
            {portfolio.hasDue && <p><b>{check.dueLine()}</b></p>}
          </>
        )}
        {portfolio && needsRate(portfolio) && (
          <label className="summary__rate">
            {k('rate.label')}{' '}
            <input type="text" inputMode="decimal" value={check.rateText} onChange={check.onRate} placeholder="0" aria-describedby="rate-unit" />{' '}
            <span id="rate-unit">{k('rate.unit')}</span>
            {rate && <small>{k('rate.note', { rate: formatInt(rate) })}</small>}
          </label>
        )}
      </div>

      {ready && (
        <>
          <Share parts={parts} rest="light" />
          <dl className="share__figures">
            {parts.map((p) => (
              <div key={p.level}><dt><i className={`swatch swatch--${p.level}`} aria-hidden />{k(`share.${p.level}`)}<span>{detail(p)}</span></dt><dd>{num(money(p.amount))}</dd></div>
            ))}
            <div><dt>{k('share.total')}<span>{detail(total)}</span></dt><dd>{num(money(total.amount))}</dd></div>
          </dl>
          <div className="summary__notes">
            {outsideNote(portfolio.outside, total.amount)}
            {rowsNote('unclear', portfolio.unclear)}
            {rowsNote('ambiguous', portfolio.ambiguous)}
            {rowsNote('undated', portfolio.undated)}
            {!portfolio.counted && <p>{k('uncounted')}</p>}
          </div>
        </>
      )}

      <div className="summary__foot">
        <IssueSelect index={index} />
        <div className="summary__buttons">
          <input ref={check.fileInput} type="file" accept=".csv,text/csv" hidden onChange={check.onFile} />
          <button type="button" className="btn btn--tall" onClick={() => check.fileInput.current.click()}>{k('choose')}</button>
          {!portfolio?.sample && <button type="button" className="btn btn--light btn--tall" onClick={check.useSample}>{k('useSample')}</button>}
          {portfolio && <button type="button" className="btn btn--light btn--tall" onClick={() => check.setPortfolio(null)}>{k('remove')}</button>}
        </div>
      </div>
      <p className="summary__private">
        {portfolio && <b>{portfolio.sample ? k('sampleNote') : portfolio.name}. </b>}
        {k('private')} <button type="button" className="link" onClick={check.downloadTemplate}>{k('template')}</button>
      </p>
    </section>
  );
}

/** A whole split into its High- and Medium-risk parts. Props: parts [{ level, width }], rest: colour of what is left */
export function Share({ parts, rest }) {
  return <div className={`share share--${rest}`} aria-hidden="true">{parts.map((p) => <i key={p.level} className={`fill--${p.level}`} style={{ width: p.width }} />)}</div>;
}

/** The loaded client list district by district, the ones to act on first at the top. Props: check, selectedId, onSelect(id) */
export function PortfolioPlan({ check, selectedId, onSelect }) {
  const { t, num } = useI18n();
  const [open, setOpen] = useState(false);
  const { portfolio, plan, role, setRole, period, props, k, money, step, dueCell, exportPlan } = check;
  const unit = unitOf(portfolio);
  const long = plan.length > SHORT_LIST;

  return (
    <section className="panel" aria-labelledby="plan-title">
      <div className="panel__head">
        <div><h2 id="plan-title">{k('actFirst')}</h2><p className="panel__sub">{k('order')}</p></div>
        <div className="panel__tools">
          <Segmented label={k('stepsFor')} options={ROLES.map((r) => ({ value: r, label: k(`roles.${r}`) }))} value={role} onChange={setRole} />
          <button type="button" className="btn btn--soft" onClick={exportPlan}>{k('export')}</button>
        </div>
      </div>
      <div className="scroll">
        <table className="table table--plan">
          <thead>
            <tr>
              <th scope="col">{k('col.district')}</th>
              <th scope="col">{k('col.risk')}</th>
              <th scope="col">{k('col.floodedShort')}</th>
              <th scope="col">{k('col.clients')}</th>
              <th scope="col">{k('col.amount', { unit: k(`units.${unit}`) })}</th>
              {portfolio.hasDue && <th scope="col">{k('col.due', { period })}</th>}
              <th scope="col">{k('col.step')}</th>
            </tr>
          </thead>
          <tbody>
            {(open ? plan : plan.slice(0, SHORT_LIST)).map((r) => (
              <tr key={r.district_id}>
                <th scope="row"><DistrictName props={props[r.district_id]} selected={r.district_id === selectedId} onSelect={() => onSelect(r.district_id)} /></th>
                <td><Chance level={r.risk_level} probability={r.probability} watch={r.watch} /></td>
                <td>{num(formatShare(r.flooded_share))}</td>
                <td>{num(formatInt(r.clients))}</td>
                <td><b>{num(money(r.amount))}</b></td>
                {portfolio.hasDue && <td>{num(dueCell(r))}</td>}
                <td className={r.situation === 'low' ? 'muted' : undefined}>{step(r)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="panel__foot">{long && <ShowAll open={open} count={plan.length} onToggle={() => setOpen((o) => !o)} />}<p>{k('limits')}</p></div>
    </section>
  );
}
