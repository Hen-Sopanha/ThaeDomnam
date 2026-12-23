import { useMemo, useRef, useState } from 'react';
import { useI18n } from '../i18n/I18nContext.jsx';
import { useSelection } from '../state/SelectionContext.jsx';
import { getSamplePortfolio } from '../data/api.js';
import { downloadCsv, downloadText } from './csv.js';
import { formatInt } from './format.js';
import { dueWindow, inUnit, needsRate, planPortfolio, readPortfolio, unitOf } from './portfolio.js';
import { formatDate, formatPct, formatShare } from './risk.js';
import RiskBadge from './RiskBadge.jsx';

const ROLES = ['lender', 'insurer'];
const list = (items, most) => items.slice(0, most).join(', ') + (items.length > most ? ', …' : '');

/** "4100", "4,100" or "៤១០០" -> 4100; null unless a positive number */
function readRate(text) {
  const v = Number(String(text).replace(/[០-៩]/g, (d) => d.charCodeAt(0) - 0x17e0).replace(/[,\s]/g, ''));
  return Number.isFinite(v) && v > 0 ? v : null;
}

/**
 * A lender or insurer loads its own client list and sees how much of it is in districts at risk, what falls due soon,
 * and what to do first. The file is read in the browser and kept in memory only.
 * Props: districts [GeoJSON properties], communes (getCommunes()), forecast (getForecast(date))
 */
export default function PortfolioCheck({ districts, communes, forecast }) {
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
  const plan = useMemo(() => (ready ? planPortfolio(portfolio, forecast, rate) : []), [ready, portfolio, forecast, rate]);

  const money = (n, u = unit) => (u === 'khr' ? `${formatInt(Math.round(n))} ៛` : `$${formatInt(Math.round(n))}`);
  const due = dueWindow(forecast);
  const period = `${formatDate(due.from, lang, { day: 'numeric', month: 'short' })}–${formatDate(due.to, lang, { day: 'numeric', month: 'short' })}`;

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

  return (
    <section className="check-portfolio" aria-labelledby="portfolio-title">
      <div className="check-portfolio__head">
        <div>
          <h2 id="portfolio-title">{k('title')}</h2>
          <p>{k('intro')}</p>
          <p className="muted">
            {k('private')}{' '}
            <button type="button" className="link" onClick={downloadTemplate}>{k('template')}</button>
          </p>
        </div>
        <div className="check-portfolio__buttons">
          <input ref={fileInput} type="file" accept=".csv,text/csv" hidden onChange={onFile} />
          <button type="button" className="btn" onClick={() => fileInput.current.click()}>{k('choose')}</button>
          {!portfolio?.sample && (
            <button type="button" className="btn btn--plain" onClick={useSample}>{k('useSample')}</button>
          )}
          {portfolio && (
            <button type="button" className="btn btn--plain" onClick={() => setPortfolio(null)}>{k('remove')}</button>
          )}
        </div>
      </div>

      <div role="status">
        {problem && (
          <div className="check-portfolio__problem">
            <p><b>{k(`errors.${problem.error}`)}</b></p>
            {outsideNote(problem.outside, null)}
            {rowsNote('unclear', problem.unclear)}
            {rowsNote('ambiguous', problem.ambiguous)}
          </div>
        )}
        {portfolio && !ready && (
          <div className="check-portfolio__finding">
            <p className="muted">{portfolio.name}</p>
            <h3>{k('rate.title')}</h3>
            <p>{k('rate.intro')}</p>
          </div>
        )}
        {ready && (
          <div className="check-portfolio__finding">
            <p className="muted">{portfolio.sample ? <b className="tag">{k('sampleNote')}</b> : portfolio.name}</p>
            <h3>{high ? k('headline', { amount: money(high.amount), total: money(total.amount) }) : k('headline_none', { total: money(total.amount) })}</h3>
            {watch.districts > 0 && (
              <p>{k(watch.districts === 1 ? 'watchLine_one' : 'watchLine', { amount: money(watch.amount), clients: formatInt(watch.clients), districts: watch.districts })}</p>
            )}
            {portfolio.hasDue && <p className="check-portfolio__due">{dueLine()}</p>}
            {outsideNote(portfolio.outside, total.amount)}
            {rowsNote('unclear', portfolio.unclear)}
            {rowsNote('ambiguous', portfolio.ambiguous)}
            {rowsNote('undated', portfolio.undated)}
            {!portfolio.counted && <p>{k('uncounted')}</p>}
          </div>
        )}
        {portfolio && needsRate(portfolio) && (
          <label className="check-portfolio__rate">
            {k('rate.label')}{' '}
            <input type="text" inputMode="decimal" value={rateText} onChange={onRate} placeholder="0" aria-describedby="rate-unit" />{' '}
            <span id="rate-unit">{k('rate.unit')}</span>
            {rate && <span className="muted"> · {k('rate.note', { rate: formatInt(rate) })}</span>}
          </label>
        )}
      </div>

      {ready && (
        <>
          <div className="share">
            <div className="share__bar" aria-hidden>
              {parts.map((p) => <div key={p.level} className={p.level} style={{ width: p.width }} />)}
            </div>
            <div className="share__labels">
              {parts.map((p) => (
                <div key={p.level} className={p.level} style={{ flexBasis: p.width }}>
                  <b>{num(money(p.amount))}</b>
                  {k(`share.${p.level}`)}
                  <br />
                  {detail(p)}
                </div>
              ))}
              <div>
                <b>{num(money(total.amount))}</b>
                {k('share.total')}
                <br />
                {detail(total)}
              </div>
            </div>
          </div>

          <div className="partners__bar">
            <div>
              <h2>{k('actFirst')}</h2>
              <p className="check-portfolio__order">{k('order')}</p>
              <label className="issue">
                {k('stepsFor')}{' '}
                <select value={role} onChange={(e) => setRole(e.target.value)}>
                  {ROLES.map((r) => <option key={r} value={r}>{k(`roles.${r}`)}</option>)}
                </select>
              </label>
            </div>
            <button type="button" className="btn btn--plain" onClick={exportPlan}>{k('export')}</button>
          </div>
          <div className="portfolio-wrap">
            <table className="portfolio portfolio--plan">
              <thead>
                <tr>
                  <th>{k('col.district')}</th>
                  <th>{k('col.province')}</th>
                  <th>{k('col.risk')}</th>
                  <th className="num">{k('col.flooded')}</th>
                  <th className="num">{k('col.clients')}</th>
                  <th className="num">{k('col.amount', { unit: k(`units.${unit}`) })}</th>
                  {portfolio.hasDue && <th className="num">{k('col.due', { period })}</th>}
                  <th>{k('col.step')}</th>
                </tr>
              </thead>
              <tbody>
                {plan.map((r) => (
                  <tr key={r.district_id}>
                    <td className="strong">{pick(props[r.district_id], 'name')}</td>
                    <td className="muted">{pick(props[r.district_id], 'province')}</td>
                    <td><RiskBadge level={r.risk_level} probability={r.probability} />{r.watch && <> <i className="watch-tag">{t('watch.tag')}</i></>}</td>
                    <td className="num">{num(formatShare(r.flooded_share))}</td>
                    <td className="num">{num(formatInt(r.clients))}</td>
                    <td className="num strong">{num(money(r.amount))}</td>
                    {portfolio.hasDue && <td className="num">{num(dueCell(r))}</td>}
                    <td className={r.situation === 'low' ? 'step muted' : 'step'}>{step(r)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="check-portfolio__limits">{k('limits')}</p>
        </>
      )}
    </section>
  );
}
