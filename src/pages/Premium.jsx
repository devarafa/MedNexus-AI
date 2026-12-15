import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check } from 'lucide-react';
import { auth } from '../services/auth.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useLang } from '../i18n/LanguageContext.jsx';
import { PLANS } from '../data/plans.js';

export default function Premium() {
  const { t } = useLang();
  const { user, payment, refresh } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');

  async function choose(plan) {
    if (!user) return navigate('/register', { state: { from: '/premium' } });
    try { await auth.subscribe(plan); await refresh(); } catch (e) { setError(e.message); }
  }

  return (
    <div className="wrap page">
      <header className="plans__head">
        <h1>{t('Choose your plan')}</h1>
        {error && <p className="auth__error" role="alert">{t(error)}</p>}
      </header>
      {user?.requested && (
        <section className="card pad" role="status">
          <h2>{t('Your request was received')}</h2>
          <p dir="auto">{payment}</p>
          <p className="muted">{t('Your subscription starts after the admin confirms the payment.')}</p>
        </section>
      )}
      <div className="plans">
        {PLANS.map((p) => (
          <article key={p.id} className={`card pad plan${p.id === 'yearly' ? ' plan--best' : ''}`}>
            <h2>{t(p.name)}</h2>
            <p className="plan__price"><b>{p.price}</b> {t('EGP')} {p.period && t(p.period)}</p>
            <ul>{p.features.map((f) => <li key={f}><Check size={16} aria-hidden />{t(f)}</li>)}</ul>
            {p.id !== 'free' && (
              <button type="button" className="btn btn--primary" disabled={user?.plan === p.id || user?.requested === p.id} onClick={() => choose(p.id)}>
                {t(user?.plan === p.id ? 'Your current plan' : user?.requested === p.id ? 'Waiting for approval' : 'Subscribe')}
              </button>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
