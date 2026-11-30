import { useState } from 'react';
import { Sparkles, ThumbsDown, ThumbsUp, ShieldCheck } from 'lucide-react';
import { useLang } from '../i18n/LanguageContext.jsx';

export function ExplainSkeleton() {
  return (
    <div aria-hidden>
      {[62, 90, 78, 86, 54].map((w, i) => (
        <div key={i} className="skeleton" style={{ width: `${w}%`, marginBottom: 14, height: i === 0 ? 26 : 14 }} />
      ))}
      <div className="skeleton" style={{ height: 90, marginTop: 24 }} />
    </div>
  );
}

// One rendering of an AI response, shared by the inline Search view and Explain.
export default function Explanation({ data, item, lang }) {
  const { t } = useLang();
  const [vote, setVote] = useState(null);

  return (
    <div className="explain-body" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <p className="section-label">{t('Simple Explanation')}</p>
      <p>{data.simple}</p>
      <p className="section-label">{t('Medical Context')}</p>
      <p>{data.context}</p>

      {data.keyTerms?.length > 0 && (
        <>
          <p className="section-label">{t('Key Terms')}</p>
          <div className="terms">
            {data.keyTerms.map((k) => (
              <div key={k.term} className="term">
                <strong>{k.term}</strong>
                <span className="muted small">{k.definition}</span>
              </div>
            ))}
          </div>
        </>
      )}

      {data.example && (
        <div className="example">
          <h3><Sparkles size={16} style={{ verticalAlign: '-3px' }} aria-hidden /> {t('Example')}</h3>
          <p>{data.example}</p>
          {item && <small className="ai-text">{item.source} · {item.title}</small>}
        </div>
      )}

      <div className="notice">
        <ShieldCheck size={17} aria-hidden />
        <span>{t('AI output is labeled and kept separate from the retrieved source.')}</span>
      </div>

      <div className="feedback">
        <span className="muted small">{t('Was this explanation clear?')}</span>
        <span>
          {[['up', ThumbsUp], ['down', ThumbsDown]].map(([k, Icon]) => (
            <button
              key={k}
              type="button"
              className={`icon-btn ${vote === k ? 'on' : ''}`}
              aria-label={k === 'up' ? t('Yes, clear') : t('No, not clear')}
              aria-pressed={vote === k}
              onClick={() => setVote(k)}
            >
              <Icon size={16} aria-hidden />
            </button>
          ))}
          {vote && <span className="success small" style={{ marginInlineStart: 10 }}>{t('Thanks for the feedback.')}</span>}
        </span>
      </div>
    </div>
  );
}
