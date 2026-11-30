import { RotateCw, Sparkles } from 'lucide-react';
import Explanation, { ExplainSkeleton } from './Explanation.jsx';
import { useLang } from '../i18n/LanguageContext.jsx';

/* AI stays attached to one retrieved record. It is opt-in: the search runs
 * first, and the model is called only when the visitor presses the button. */
export default function InlineExplanation({ job, item, lang, onRetry }) {
  const { t } = useLang();
  return (
    <div className="inline-explain" aria-live="polite">
      {job.status === 'loading' && <div className="card pad ai-card"><ExplainSkeleton /></div>}
      {job.status === 'error' && (
        <div className="state">
          <span className="state__icon"><Sparkles size={22} aria-hidden /></span>
          <h3>{t('Something went wrong. Please try again.')}</h3>
          <p className="muted small">{job.message}</p>
          <button type="button" className="btn btn--ghost" onClick={onRetry}>
            <RotateCw size={16} className="flip-rtl" aria-hidden />{t('Retry')}
          </button>
        </div>
      )}
      {job.status === 'done' && (
        <article className="card pad ai-card ai-result">
          <div className="ai-card__head">
            <span className="tag tag--ai"><Sparkles size={13} aria-hidden />{t('AI-generated explanation')}</span>
            <span className="tiny muted">{t('AI · learning aid')}</span>
          </div>
          <Explanation data={job.data} item={item} lang={lang} />
        </article>
      )}
    </div>
  );
}
