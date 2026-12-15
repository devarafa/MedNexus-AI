import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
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
  const { user } = useAuth();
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
        <div className="header__end">
        {user?.role === 'admin' && <Link to="/admin" className="btn btn--ghost">{t('Admin')}</Link>}
        <Link to="/premium" className="btn btn--ai">{t('Premium')}</Link>
        <Link to={user ? '/account' : '/login'} className="btn btn--ghost">{t(user ? 'My account' : 'Log in')}</Link>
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
      </div>
    </header>
  );
}
