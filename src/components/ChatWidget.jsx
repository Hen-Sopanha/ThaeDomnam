import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useI18n } from '../i18n/I18nContext.jsx';
import { useSelection } from '../state/SelectionContext.jsx';
import { useChatPageInfo } from '../state/ChatContext.jsx';
import { useData, useForecast } from '../data/useData.js';
import { getActions, getDistricts, getDrivers, getForecastIndex, getModelTest } from '../data/api.js';
import { buildContext, pageOf } from './chatContext.js';
import styles from './ChatWidget.module.css';

// Address of the Cloudflare Worker (worker/). Set VITE_CHAT_URL when building; without it the chat says it isn't set up.
const CHAT_URL = import.meta.env.VITE_CHAT_URL;
const HISTORY = 8; // earlier messages sent with each question
const TIMEOUT_MS = 45000; // longer than the Worker's own 32 s limit, so its answer or 'busy' arrives first

/** A robot whose head is a speech bubble */
function Robot() {
  return (
    <svg width="34" height="34" viewBox="0 0 32 32" aria-hidden="true">
      <path d="M16 9V5M3 14.5v4M29 14.5v4" stroke="#f8faf9" strokeWidth="2.1" strokeLinecap="round" />
      <circle cx="16" cy="3.8" r="2.3" fill="#8fc0cd" />
      <path d="M11.5 8.5h9a5.5 5.5 0 0 1 5.5 5.5v5a5.5 5.5 0 0 1-5.5 5.5H15l-5.200 4.7a.7.7 0 0 1-1.200-.5v-4.800A5.5 5.5 0 0 1 6 19v-5a5.5 5.5 0 0 1 5.5-5.5Z" fill="#f8faf9" />
      <circle cx="12.3" cy="15.3" r="2" fill="#1c2f35" />
      <circle cx="19.7" cy="15.3" r="2" fill="#1c2f35" />
      <path d="M13 20q3 1.8 6 0" fill="none" stroke="#1c2f35" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

/** "Ask ThaeDomnam" chat, opened from the header on every page. Knows the page, the forecast on screen and the loaded client list (totals only). */
export default function ChatWidget() {
  const { t, lang } = useI18n();
  const { pathname } = useLocation();
  const page = pageOf(pathname);
  const { selectedId, portfolio, role } = useSelection();
  const pageInfo = useChatPageInfo();
  const { data } = useData({
    districts: getDistricts,
    forecastIndex: getForecastIndex,
    drivers: getDrivers,
    actions: getActions,
    modelTest: getModelTest,
  });
  const { forecast } = useForecast(data?.forecastIndex);

  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]); // [{ role: 'user' | 'model', text, error? }]
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const listRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, sending, open]);
  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  const send = async (text) => {
    const question = text.trim();
    if (!question || sending) return;
    const history = messages.filter((m) => !m.error).slice(-HISTORY);
    setMessages((m) => [...m, { role: 'user', text: question }]);
    setInput('');
    if (!CHAT_URL) {
      setMessages((m) => [...m, { role: 'model', text: t('chat.offline'), error: true }]);
      return;
    }
    setSending(true);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      const res = await fetch(`${CHAT_URL.replace(/\/$/, '')}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          lang,
          page,
          context: buildContext({ page, data, forecast, selectedId, portfolio, role, pageInfo }),
          messages: [...history.map(({ role: r, text: x }) => ({ role: r, text: x })), { role: 'user', text: question }],
        }),
      });
      const body = await res.json().catch(() => ({}));
      if (res.ok && body.reply) setMessages((m) => [...m, { role: 'model', text: body.reply }]);
      else setMessages((m) => [...m, { role: 'model', text: t(body.error === 'busy' ? 'chat.busy' : 'chat.failed'), error: true }]);
    } catch (error) {
      // gave up waiting (the Worker itself stops after about 32 s): Gemini is overloaded, not broken
      const slow = error?.name === 'AbortError';
      setMessages((m) => [...m, { role: 'model', text: t(slow ? 'chat.busy' : 'chat.failed'), error: true }]);
    } finally {
      clearTimeout(timer);
      setSending(false);
    }
  };

  const suggestions = t(`chat.suggestions.${page}`);

  return (
    <div className={styles.root} onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
      <button
        type="button"
        className={styles.launcher}
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={open ? t('chat.close') : t('chat.open')}
        title={open ? t('chat.close') : t('chat.open')}
      >
        {open ? (
          <svg width="34" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg>
        ) : (
          <Robot />
        )}
        <span className={styles.label}>{t('chat.open')}</span>
      </button>
      {open && (
        <section className={styles.panel} role="dialog" aria-label={t('chat.title')}>
          <header className={styles.header}>
            <div>
              <div className={styles.title}>{t('chat.title')}</div>
              <div className={styles.subtitle}>{t('chat.subtitle')}</div>
            </div>
            <div className={styles.headerButtons}>
              {messages.length > 0 && (
                <button type="button" className={styles.textButton} onClick={() => setMessages([])}>
                  {t('chat.clear')}
                </button>
              )}
              <button type="button" className={styles.close} onClick={() => setOpen(false)} aria-label={t('chat.close')}>
                ×
              </button>
            </div>
          </header>

          <div className={styles.list} ref={listRef} aria-live="polite">
            <p className={`${styles.message} ${styles.model}`}>{t('chat.hello')}</p>
            {messages.map((m, i) => (
              <p key={i} className={`${styles.message} ${styles[m.role]} ${m.error ? styles.error : ''}`}>
                {m.text}
              </p>
            ))}
            {sending && <p className={`${styles.message} ${styles.model} ${styles.thinking}`}>{t('chat.thinking')}</p>}
            {messages.length === 0 && Array.isArray(suggestions) && (
              <div className={styles.suggestions}>
                {suggestions.map((s) => (
                  <button key={s} type="button" className={styles.suggestion} onClick={() => send(s)}>
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>

          <form
            className={styles.form}
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
          >
            <textarea
              ref={inputRef}
              className={styles.input}
              value={input}
              rows={1}
              maxLength={1000}
              placeholder={t('chat.placeholder')}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  send(input);
                }
              }}
            />
            <button type="submit" className={styles.send} disabled={sending || !input.trim()}>
              {t('chat.send')}
            </button>
          </form>
          <p className={styles.note}>{t('chat.note')}</p>
        </section>
      )}
    </div>
  );
}
