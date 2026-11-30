import { Link, NavLink } from 'react-router-dom';
import { useLang } from '../i18n/LanguageContext.jsx';

const LINKS = [
  ['/', 'Home'],
  ['/search', 'Search'],
  ['/study', 'Study'],
  ['/tools', 'Tools'],
  ['/about', 'About'],
];

export default function Header() {
  const { t, lang, setLang } = useLang();
  return (
    <header className="header">
      <div className="header__in">
        <Link to="/" className="logo-link" aria-label="MedNexus AI — home">
          <img src="/logo.png" alt="MedNexus AI" className="logo" />
        </Link>
        <nav aria-label={t('Main navigation')}>
          {LINKS.map(([to, label]) => (
            <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => (isActive ? 'active' : '')}>
              {t(label)}
            </NavLink>
          ))}
        </nav>
        <div className="lang" role="group" aria-label={t('Language')}>
          {[['en', 'EN'], ['ar', 'عربي']].map(([code, label]) => (
            <button
              key={code}
              type="button"
              className={lang === code ? 'on' : ''}
              aria-pressed={lang === code}
              onClick={() => setLang(code)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
}
