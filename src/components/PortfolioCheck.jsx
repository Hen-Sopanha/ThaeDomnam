import { useMemo, useRef, useState } from 'react';
import { useI18n } from '../i18n/I18nContext.jsx';
import { useSelection } from '../state/SelectionContext.jsx';
import { getSamplePortfolio } from '../data/api.js';
import { downloadCsv, downloadText } from './csv.js';
import { formatInt } from './format.js';
import { planPortfolio, readPortfolio } from './portfolio.js';
import { formatDate, formatPct } from './risk.js';
import RiskBadge from './RiskBadge.jsx';

const usd = (n) => `$${formatInt(Math.round(n))}`;
const ROLES = ['lender', 'insurer'];

/**
 * A lender or insurer loads its own client list and sees how much of it is in districts at risk, and what to do first.
 * The file is read in the browser and kept in memory only.
 * Props: districts [GeoJSON properties], forecast (getForecast(date))
 */
export default function PortfolioCheck({ districts, forecast }) {
  const { t, lang, num, pick } = useI18n();
  const { portfolio, setPortfolio, role, setRole } = useSelection();
  const [problem, setProblem] = useState(null);
  const fileInput = useRef(null);
  const k = (key, vars) => t(`partners.portfolio.${key}`, vars);

  const props = useMemo(() => Object.fromEntries(districts.map((d) => [d.district_id, d])), [districts]);
  const plan = useMemo(() => (portfolio ? planPortfolio(portfolio.rows, forecast) : []), [portfolio, forecast]);

  const load = (text, source) => {
    const result = readPortfolio(text, districts);
    setProblem(result.error ? result : null);
    setPortfolio(result.error ? null : { ...result, ...source });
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

  const sum = (list) => ({
    amount: list.reduce((s, r) => s + r.amount, 0),
    clients: list.reduce((s, r) => s + r.clients, 0),
    districts: list.length,
  });
  const total = sum(plan);
  const parts = ['high', 'medium']
    .map((level) => ({ level, ...sum(plan.filter((r) => r.risk_level === level)) }))
    .filter((p) => p.districts > 0)
    .map((p) => ({ ...p, width: `${total.amount ? (p.amount / total.amount) * 100 : 0}%` }));
  const high = parts.find((p) => p.level === 'high');
  const detail = (g) => k('detail', { clients: formatInt(g.clients), districts: g.districts });
  const step = (r) => k(`steps.${role}.${r.situation}`);

  const exportPlan = () => {
    const columns = ['district', 'province', 'risk', 'chance', 'flooded', 'clients', 'amount', 'step'];
    downloadCsv(
      [
        columns.map((c) => k(`col.${c}`)),
        ...plan.map((r) => [
          pick(props[r.district_id], 'name'), pick(props[r.district_id], 'province'), t(`risk.${r.risk_level}`),
          r.probability, r.flooded_share, r.clients, r.amount, step(r),
        ]),
        [],
        [`${t('bulletin.issued')} ${formatDate(forecast.generated_at, lang)}`],
        ...(portfolio.sample ? [[k('sampleNote')]] : []),
        [k('limits')],
      ],
      `thaedomnam_actions_${portfolio.sample ? 'sample_' : ''}${forecast.generated_at}.csv`
    );
  };

  const outsideNote = (outside) =>
    outside?.names.length > 0 && (
      <p>{k('outside', { names: outside.names.slice(0, 8).join(', ') + (outside.names.length > 8 ? ', …' : ''), amount: usd(outside.amount) })}</p>
    );
  const unclearNote = (rows) =>
    rows?.length > 0 && <p>{k('unclear', { rows: rows.slice(0, 12).join(', ') + (rows.length > 12 ? ', …' : '') })}</p>;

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
            {outsideNote(problem.outside)}
            {unclearNote(problem.unclear)}
          </div>
        )}
        {portfolio && (
          <div className="check-portfolio__finding">
            <p className="muted">{portfolio.sample ? <b className="tag">{k('sampleNote')}</b> : portfolio.name}</p>
            <h3>{high ? k('headline', { amount: usd(high.amount), total: usd(total.amount) }) : k('headline_none', { total: usd(total.amount) })}</h3>
            {outsideNote(portfolio.outside)}
            {unclearNote(portfolio.unclear)}
            {!portfolio.counted && <p>{k('uncounted')}</p>}
          </div>
        )}
      </div>

      {portfolio && (
        <>
          <div className="share">
            <div className="share__bar" aria-hidden>
              {parts.map((p) => <div key={p.level} className={p.level} style={{ width: p.width }} />)}
            </div>
            <div className="share__labels">
              {parts.map((p) => (
                <div key={p.level} className={p.level} style={{ flexBasis: p.width }}>
                  <b>{num(usd(p.amount))}</b>
                  {k(`share.${p.level}`)}
                  <br />
                  {detail(p)}
                </div>
              ))}
              <div>
                <b>{num(usd(total.amount))}</b>
                {k('share.total')}
                <br />
                {detail(total)}
              </div>
            </div>
          </div>

          <div className="partners__bar">
            <div>
              <h2>{k('actFirst')}</h2>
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
                  <th className="num">{k('col.amount')}</th>
                  <th>{k('col.step')}</th>
                </tr>
              </thead>
              <tbody>
                {plan.map((r) => (
                  <tr key={r.district_id}>
                    <td className="strong">{pick(props[r.district_id], 'name')}</td>
                    <td className="muted">{pick(props[r.district_id], 'province')}</td>
                    <td><RiskBadge level={r.risk_level} probability={r.probability} /></td>
                    <td className="num">{num(formatPct(r.flooded_share))}</td>
                    <td className="num">{num(formatInt(r.clients))}</td>
                    <td className="num strong">{num(usd(r.amount))}</td>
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
