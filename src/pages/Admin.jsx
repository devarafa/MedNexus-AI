import { useEffect, useState } from 'react';
import { auth } from '../services/auth.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useLang } from '../i18n/LanguageContext.jsx';
import { PLANS } from '../data/plans.js';

export default function Admin() {
  const { t, lang } = useLang();
  const { user: me, refresh, openAccess } = useAuth();
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');
  const [confirmId, setConfirmId] = useState(null);

  const load = () => auth.list().then(setUsers).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);
  const act = async (promise) => {
    setError('');
    try { await promise; } catch (e) { setError(e.message); }
    await load(); refresh();
  };
  const change = (id, data) => act(auth.update(id, data));
  const remove = (id) => { setConfirmId(null); act(auth.remove(id)); };
  const toggleOpenAccess = () => act(auth.setOpenAccess(!openAccess));

  const count = (plan) => users.filter((u) => u.plan === plan).length;
  const monthly = Math.round(PLANS.reduce((sum, p) => sum + count(p.id) * (p.id === 'yearly' ? p.price / 12 : p.price), 0));
  const stats = [
    ['Total users', users.length],
    ['Premium users', users.length - count('free')],
    ['Blocked', users.filter((u) => u.blocked).length],
    ['Expected monthly revenue (EGP)', monthly],
  ];
  const shown = users.filter((u) => `${u.name} ${u.email}`.toLowerCase().includes(q.trim().toLowerCase()));

  return (
    <div className="wrap page">
      <h1>{t('Admin dashboard')}</h1>
      {error && <p className="auth__error" role="alert">{t(error)}</p>}
      <section className="card pad" style={{ marginBottom: 16 }}>
        <h2 style={{ marginTop: 0 }}>Site access</h2>
        <p className="muted" style={{ marginTop: 0 }}>
          {openAccess
            ? 'Open mode: anyone can use the site/tools without subscription approval.'
            : 'Approval mode: users must have an approved plan (admin approval) to use premium tools.'}
        </p>
        <button type="button" className={`btn ${openAccess ? 'btn--ghost' : 'btn--primary'}`} onClick={toggleOpenAccess}>
          {openAccess ? 'Turn ON approval mode' : 'Turn OFF approval mode (open site)'}
        </button>
      </section>
      <dl className="stats">
        {stats.map(([label, n]) => <div className="card pad" key={label}><dt>{t(label)}</dt><dd>{n}</dd></div>)}
      </dl>
      <section className="card pad">
        <label className="field"><span>{t('Search users')}</span><input type="search" value={q} onChange={(e) => setQ(e.target.value)} /></label>
        <div className="table-scroll">
          <table className="users">
            <thead><tr>{['User', 'Joined', 'Role', 'Plan', 'Actions'].map((h) => <th key={h}>{t(h)}</th>)}</tr></thead>
            <tbody>
              {shown.map((u) => (
                <tr key={u.id}>
                  <td><strong>{u.name}</strong><br /><span className="muted" dir="ltr">{u.email}</span></td>
                  <td>{new Date(u.createdAt).toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB')}</td>
                  <td>
                    <select aria-label={t('Role')} value={u.role} disabled={u.id === me.id} onChange={(e) => change(u.id, { role: e.target.value })}>
                      <option value="user">{t('User')}</option>
                      <option value="admin">{t('Admin')}</option>
                    </select>
                  </td>
                  <td>
                    <select aria-label={t('Plan')} value={u.plan} onChange={(e) => change(u.id, { plan: e.target.value })}>
                      {PLANS.map((p) => <option key={p.id} value={p.id}>{t(p.name)}</option>)}
                    </select>
                    {u.requested && (
                      <button type="button" className="btn btn--primary" onClick={() => change(u.id, { plan: u.requested })}>
                        {t('Approve')}: {t(PLANS.find((p) => p.id === u.requested).name)}
                      </button>
                    )}
                    {u.until && <div className="muted">{t('Ends')}: {new Date(u.until).toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB')}</div>}
                  </td>
                  <td>
                    {u.id !== me.id && (
                      <div className="actions">
                        <button type="button" className="btn btn--ghost" onClick={() => change(u.id, { blocked: !u.blocked })}>{t(u.blocked ? 'Unblock' : 'Block')}</button>
                        <button type="button" className="btn btn--ghost danger" onClick={() => (confirmId === u.id ? remove(u.id) : setConfirmId(u.id))}>{t(confirmId === u.id ? 'Confirm delete' : 'Delete')}</button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!shown.length && <p className="muted">{t('No users match this search.')}</p>}
      </section>
    </div>
  );
}
