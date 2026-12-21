import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import en from './en.json';
import km from './km.json';
import { toKhmerDigits } from '../components/risk.js';

const DICTS = { en, km };
const I18nContext = createContext(null);

function lookup(dict, key) {
  return key.split('.').reduce((obj, part) => (obj == null ? undefined : obj[part]), dict);
}

export function I18nProvider({ children }) {
  // Default English; ?lang=km in the URL opens the app in Khmer (handy for recording/screenshots)
  const [lang, setLang] = useState(() =>
    new URLSearchParams(window.location.search).get('lang') === 'km' ? 'km' : 'en'
  );

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // Numbers in the reader's script: num(1250) -> '1250' in English, '១២៥០' in Khmer.
  // Takes numbers or already-formatted strings ('1,250', '45%'); only the digits change.
  const num = useCallback((n) => (lang === 'km' ? toKhmerDigits(n) : String(n)), [lang]);

  // t('nav.dashboard') -> string. Falls back to English, then to the key itself.
  // Supports simple {placeholders}: t('replay.caption', { count: 3 }); in Khmer their digits become Khmer digits.
  const t = useCallback(
    (key, vars) => {
      let str = lookup(DICTS[lang], key) ?? lookup(DICTS.en, key) ?? key;
      if (vars && typeof str === 'string') {
        str = str.replace(/\{(\w+)\}/g, (m, name) => (name in vars ? num(vars[name]) : m));
      }
      return str;
    },
    [lang, num]
  );

  // Pick the right-language field from a data object, e.g. name(obj, 'name') -> obj.name_km
  const pick = useCallback((obj, field) => obj?.[`${field}_${lang}`] ?? obj?.[`${field}_en`], [lang]);

  const value = useMemo(() => ({ lang, setLang, t, num, pick }), [lang, t, num, pick]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside <I18nProvider>');
  return ctx;
}
