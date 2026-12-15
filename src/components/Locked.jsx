import { Link } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { useLang } from '../i18n/LanguageContext.jsx';

export default function Locked({ guest, onClick }) {
  const { t } = useLang();
  return (
    <div className="locked">
      <Lock size={32} aria-hidden />
      <h2>{t('Subscribe first')}</h2>
      <p className="muted">{t(guest ? 'Log in and subscribe to use this feature.' : 'This feature is for Premium members.')}</p>
      <div className="actions">
        <Link className="btn btn--primary" to="/premium" onClick={onClick}>{t('See plans')}</Link>
        {guest && <Link className="btn btn--ghost" to="/login" onClick={onClick}>{t('Log in')}</Link>}
      </div>
    </div>
  );
}
