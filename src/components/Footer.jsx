import { useI18n } from '../i18n/I18nContext.jsx';

/** Credit for the open data the forecast is built from */
export default function Footer() {
  const { t } = useI18n();
  return <footer className="app-footer">{t('footer')}</footer>;
}
