import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Building2, CalendarDays, FlaskConical, MapPin, Search, Sparkles } from 'lucide-react';
import { useLang } from '../i18n/LanguageContext.jsx';
import { api } from '../services/api.js';

const STATUS_OPTIONS = [
  ['ALL', 'Any status'],
  ['RECRUITING', 'Recruiting'],
  ['NOT_YET_RECRUITING', 'Not yet recruiting'],
  ['ACTIVE_NOT_RECRUITING', 'Active'],
  ['COMPLETED', 'Completed'],
];

const SUGGESTIONS = ['hypertension', 'diabetes', 'asthma'];

export default function TrialsTool() {
  const { t, lang } = useLang();
  const [condition, setCondition] = useState('');
  const [status, setStatus] = useState('ALL');
  const [state, setState] = useState({ status: 'idle' });
  const [summaries, setSummaries] = useState({});
  const [busySummary, setBusySummary] = useState('');

  const run = async (event, value = condition) => {
    event?.preventDefault();
    const clean = String(value ?? '').trim();
    if (!clean) return;
    setState({ status: 'loading' });
    setSummaries({});
    try {
      const data = await api.trials({ condition: clean, status });
      setState({ status: 'done', data });
    } catch (e) {
      setState({ status: 'error', message: e.message });
    }
  };

  const summarize = async (trial) => {
    if (busySummary || summaries[trial.id]?.summary) return;
    setBusySummary(trial.id);
    try {
      const data = await api.trialSummary({ id: trial.id, language: lang });
      setSummaries((prev) => ({ ...prev, [trial.id]: data.summary }));
    } catch (e) {
      setSummaries((prev) => ({ ...prev, [trial.id]: { error: e.message } }));
    } finally {
      setBusySummary('');
    }
  };

  const results = state.status === 'done' ? state.data.results : [];

  return (
    <div className="wrap page tools-page">
      <Link to="/tools" className="tool-back">
        <ArrowLeft size={16} className="flip-rtl" aria-hidden />{t('All tools')}
      </Link>

      <header className="page__head text-center">
        <p className="eyebrow"><span className="tool-card__num">06</span> · {t('Research')}</p>
        <h1 className="h1">{t('Clinical Trial Finder')}</h1>
        <p className="lead measure">{t('Find public trial records by condition, stage and location.')}</p>
      </header>

      <form className="tool-search" onSubmit={run}>
        <label className="field">
          <span>{t('Condition or topic')}</span>
          <input
            type="search"
            value={condition}
            onChange={(e) => setCondition(e.target.value)}
            placeholder={t('Try “hypertension” or “asthma”')}
          />
        </label>
        <label className="field field--narrow">
          <span>{t('Status')}</span>
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            {STATUS_OPTIONS.map(([value, label]) => (
              <option key={value} value={value}>{t(label)}</option>
            ))}
          </select>
        </label>
        <button type="submit" className="btn btn--primary" disabled={!condition.trim() || state.status === 'loading'}>
          <Search size={16} aria-hidden />{state.status === 'loading' ? t('Searching…') : t('Find trials')}
        </button>
      </form>

      <div className="tool-suggestions">
        {SUGGESTIONS.map((s) => (
          <button key={s} type="button" onClick={() => { setCondition(s); run(undefined, s); }}>
            {t(s)}
          </button>
        ))}
      </div>

      <section className="tool-results" aria-live="polite" aria-busy={state.status === 'loading'}>
        {state.status === 'idle' && (
          <div className="card pad tool-empty">
            <FlaskConical size={26} aria-hidden />
            <h2 className="h3">{t('Ready to explore')}</h2>
            <p className="muted small">{t('Enter a condition above to see trial records here.')}</p>
          </div>
        )}

        {state.status === 'error' && (
          <div className="card pad tool-empty">
            <p className="muted small">{state.message}</p>
            <button type="button" className="btn btn--ghost" onClick={() => run()}>{t('Retry')}</button>
          </div>
        )}

        {state.status === 'done' && results.length === 0 && (
          <div className="card pad tool-empty">
            <p className="muted small">{t('No trials found. Try a broader condition.')}</p>
          </div>
        )}

        {results.length > 0 && (
          <div className="tool-results__head">
            <strong>{state.data.total} {t('trial records')}</strong>
            <span className="tiny muted">{t('AI summaries are optional')}</span>
          </div>
        )}

        {results.map((trial) => {
          const summary = summaries[trial.id];
          return (
            <article className="card pad trial-card" key={trial.id}>
              <div className="trial-card__top tags">
                <span className="tag tag--teal"><FlaskConical size={13} aria-hidden />{trial.id}</span>
                <span className="tag">{trial.status}</span>
              </div>
              <h2 className="trial-card__title">{trial.title}</h2>

              <div className="trial-card__meta">
                {trial.sponsor && <span><Building2 size={14} aria-hidden />{trial.sponsor}</span>}
                {trial.phases.length > 0 && <span><FlaskConical size={14} aria-hidden />{trial.phases.join(' · ')}</span>}
                {trial.locations.length > 0 && <span><MapPin size={14} aria-hidden />{trial.locations.join(' · ')}</span>}
                {trial.updated && <span><CalendarDays size={14} aria-hidden />{trial.updated}</span>}
              </div>

              {trial.summary && <p className="muted small trial-card__summary">{trial.summary}</p>}

              <div className="trial-card__actions">
                <button
                  type="button"
                  className="btn btn--ai"
                  onClick={() => summarize(trial)}
                  disabled={Boolean(summary?.summary) || busySummary === trial.id}
                >
                  <Sparkles size={16} aria-hidden />
                  {busySummary === trial.id ? t('Writing summary…') : summary?.summary ? t('Summary ready') : t('Explain with AI')}
                </button>
              </div>

              {summary?.error && <p className="tool-inline-error">{summary.error}</p>}
              {summary?.summary && (
                <div className="tool-ai-block">
                  <span className="tag tag--ai"><Sparkles size={13} aria-hidden />{t('AI · learning aid')}</span>
                  <p>{summary.summary}</p>
                  {summary.points?.length > 0 && (
                    <ul>{summary.points.map((point) => <li key={point}>{point}</li>)}</ul>
                  )}
                  <p className="tiny muted">{t('Built from the trial record retrieved above.')}</p>
                </div>
              )}
            </article>
          );
        })}
      </section>
    </div>
  );
}
