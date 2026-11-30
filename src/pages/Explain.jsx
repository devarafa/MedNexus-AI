import { useEffect, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, ExternalLink, Sparkles, RotateCw, FileText, ShieldCheck } from 'lucide-react';
import Explanation, { ExplainSkeleton } from '../components/Explanation.jsx';
import { useLang } from '../i18n/LanguageContext.jsx';
import { api } from '../services/api.js';
import { shortUrl } from '../utils/format.js';

export default function Explain() {
  const { state } = useLocation();
  const nav = useNavigate();
  const { t, lang: siteLang } = useLang();
  const [lang, setLang] = useState(siteLang);
  const [out, setOut] = useState({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const item = state?.item;

  useEffect(() => {
    if (!item) return;
    let cancelled = false;
    setOut({ status: 'loading' });
    api.explain({
      type: state.type,
      language: lang,
      topic: item.title,
      source: { name: item.source, id: item.id, text: item.text, token: item.token },
    })
      .then((data) => !cancelled && setOut({ status: 'done', data }))
      .catch((e) => !cancelled && setOut({ status: 'error', message: e.message }));
    return () => { cancelled = true; };
  }, [item, lang, state?.type, attempt]);

  if (!item) return <Navigate to="/search" replace />;
  const d = out.data;

  return (
    <div className="wrap page">
      <button type="button" className="link-btn back" onClick={() => nav(-1)}>
        <ArrowLeft size={16} className="flip-rtl" aria-hidden />{t('Back to results')}
      </button>
      <header className="page__head row">
        <div>
          <p className="eyebrow"><Sparkles size={14} style={{ verticalAlign: '-2px', marginInlineEnd: 6 }} aria-hidden />{t('AI-assisted learning')}</p>
          <h1 className="h1">{t('Understanding')} {item.title}</h1>
          <p className="muted">{t('A structured explanation, with the original reference kept in view.')}</p>
        </div>
        <div className="lang" role="group" aria-label={t('Explanation language')}>
          {[['en', 'EN'], ['ar', 'عربي']].map(([c, l]) => (
            <button key={c} type="button" className={lang === c ? 'on' : ''} aria-pressed={lang === c} onClick={() => setLang(c)}>{l}</button>
          ))}
        </div>
      </header>

      <div className="split">
        <article className="card pad ai-card" aria-busy={out.status === 'loading'}>
          <div className="ai-card__head">
            <span className="tag tag--ai"><Sparkles size={13} aria-hidden />{t('AI-generated explanation')}</span>
            <span className="tiny muted">{t('AI · learning aid')}</span>
          </div>
          <p className="muted small">{t('A structured learning aid based on the reference shown.')}</p>
          <hr />

          {out.status === 'loading' && <ExplainSkeleton />}
          {out.status === 'error' && (
            <div className="state">
              <span className="state__icon"><RotateCw size={22} aria-hidden /></span>
              <h3>{t('Something went wrong. Please try again.')}</h3>
              <p className="muted small">{out.message}</p>
              <button type="button" className="btn btn--ghost" onClick={() => setAttempt((n) => n + 1)}>
                <RotateCw size={16} className="flip-rtl" aria-hidden />{t('Retry')}
              </button>
            </div>
          )}
          {d && <Explanation data={d} item={item} lang={lang} />}
        </article>

        <aside className="side">
          <div className="card pad">
            <span className="tag tag--teal"><FileText size={13} aria-hidden />{t('Original reference')}</span>
            <h3 style={{ marginBlockStart: 14 }}>{item.source} · {item.title}</h3>
            <p className="muted small">{shortUrl(item.link)}</p>
            <a className="btn btn--ghost" href={item.link} target="_blank" rel="noopener noreferrer">
              <ExternalLink size={16} aria-hidden />{t('Open original source')}
            </a>
          </div>

          <div className="card pad source-panel">
            <div className="source-panel__head"><ShieldCheck size={15} aria-hidden />{t('What this explanation is for')}</div>
            <p>{t('It explains terminology from the displayed source, in English or Arabic.')}</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
