import { useState } from 'react';
import { Link } from 'react-router-dom';
import { auth } from '../services/auth.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useLang } from '../i18n/LanguageContext.jsx';
import { PLANS } from '../data/plans.js';
import { Field } from './Auth.jsx';

export default function Account() {
  const { t } = useLang();
  const { user, refresh, logout } = useAuth();
  const [name, setName] = useState(user.name);
  const [pw, setPw] = useState({ old: '', next: '' });
  const [msg, setMsg] = useState('');

  async function savePassword(e) {
    e.preventDefault();
    try {
      await auth.changePassword(pw.old, pw.next);
      setPw({ old: '', next: '' });
      setMsg('Password changed.');
    } catch (err) { setMsg(err.message); }
  }

  return (
    <div className="wrap page narrow">
      <h1>{t('My account')}</h1>
      <section className="card pad">
        <p dir="ltr" className="muted">{user.email}</p>
        <p>{t('Current plan')}: <strong>{t(PLANS.find((p) => p.id === user.plan).name)}</strong></p>
        <div className="actions">
          <Link className="btn btn--ai" to="/premium">{t('Manage plan')}</Link>
          {user.role === 'admin' && <Link className="btn btn--ghost" to="/admin">{t('Admin dashboard')}</Link>}
          <button type="button" className="btn btn--ghost" onClick={logout}>{t('Log out')}</button>
        </div>
      </section>
      <form className="card pad stack" onSubmit={async (e) => { e.preventDefault(); try { await auth.rename(name.trim()); await refresh(); setMsg('Name saved.'); } catch (err) { setMsg(err.message); } }}>
        <Field label={t('Full name')} value={name} onChange={(e) => setName(e.target.value)} />
        <button className="btn btn--primary">{t('Save name')}</button>
      </form>
      <form className="card pad stack" onSubmit={savePassword}>
        <Field label={t('Current password')} type="password" value={pw.old} onChange={(e) => setPw({ ...pw, old: e.target.value })} />
        <Field label={t('New password')} type="password" minLength={8} value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} />
        <button className="btn btn--primary">{t('Change password')}</button>
      </form>
      <p role="status">{msg && t(msg)}</p>
    </div>
  );
}
