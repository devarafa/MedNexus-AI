import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { auth } from '../services/auth.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useLang } from '../i18n/LanguageContext.jsx';

export function Field({ label, ...props }) {
  return <label className="field"><span>{label}</span><input required {...props} /></label>;
}

export default function Auth({ mode }) {
  const isNew = mode === 'register';
  const { t } = useLang();
  const { user, refresh } = useAuth();
  const { state } = useLocation();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const bind = (k) => ({ value: form[k], onChange: (e) => setForm({ ...form, [k]: e.target.value }) });

  if (user) return <Navigate to={state?.from || '/account'} replace />;

  async function submit(e) {
    e.preventDefault();
    setError('');
    if (isNew && form.password !== form.confirm) return setError('Passwords do not match.');
    setBusy(true);
    try {
      await (isNew ? auth.register(form) : auth.login(form));
      refresh();
    } catch (err) { setError(err.message); setBusy(false); }
  }

  return (
    <div className="wrap page auth">
      <form className="card pad auth__card" onSubmit={submit}>
        <img src="/logo.png" alt="" className="auth__logo" />
        <h1>{t(isNew ? 'Create account' : 'Log in')}</h1>
        {isNew && <Field label={t('Full name')} autoComplete="name" {...bind('name')} />}
        <Field label={t('Email')} type="email" autoComplete="email" dir="ltr" {...bind('email')} />
        <Field label={t('Password')} type="password" minLength={8} autoComplete={isNew ? 'new-password' : 'current-password'} {...bind('password')} />
        {isNew && <Field label={t('Confirm password')} type="password" minLength={8} autoComplete="new-password" {...bind('confirm')} />}
        {error && <p className="auth__error" role="alert">{t(error)}</p>}
        <button className="btn btn--primary" disabled={busy}>{t(isNew ? 'Create account' : 'Log in')}</button>
        <p className="muted">
          {t(isNew ? 'Already have an account?' : 'New here?')}{' '}
          <Link to={isNew ? '/login' : '/register'} state={state}>{t(isNew ? 'Log in' : 'Create account')}</Link>
        </p>
      </form>
    </div>
  );
}
