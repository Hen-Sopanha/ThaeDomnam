import { NavLink } from 'react-router-dom';
import { useI18n } from '../i18n/I18nContext.jsx';
import ChatWidget from './ChatWidget.jsx';
import LanguageToggle from './LanguageToggle.jsx';
import logoName from '../assets/logo-name.png';
import logoRice from '../assets/logo-rice.png';
import styles from './Navbar.module.css';

const LINKS = [
  { to: '/', key: 'nav.dashboard', end: true },
  { to: '/replay', key: 'nav.replay' },
  { to: '/partners', key: 'nav.partners' },
];

export default function Navbar() {
  const { t } = useI18n();
  return (
    <header className={styles.bar}>
      <NavLink to="/" className={styles.brand} aria-label={t('brand')}>
        <span className={styles.mark}><img src={logoRice} alt="" width="44" height="44" /></span>
        <img src={logoName} alt="" width="146" height="20" />
      </NavLink>
      <nav className={styles.links}>
        {LINKS.map((l) => (
          <NavLink key={l.to} to={l.to} end={l.end} className={({ isActive }) => (isActive ? `${styles.link} ${styles.active}` : styles.link)}>
            {t(l.key)}
          </NavLink>
        ))}
      </nav>
      <LanguageToggle />
      <ChatWidget />
    </header>
  );
}
