import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Search as SearchGlyph } from 'lucide-react';
import { CARDS } from '../components/ResultCards.jsx';
import InlineExplanation from '../components/InlineExplanation.jsx';
import { CATEGORIES, SUGGESTIONS } from '../constants.js';
import { useLang } from '../i18n/LanguageContext.jsx';
import { api } from '../services/api.js';

const NUMBERS = { terms: '03', research: '04', health: '05', trials: '03', drugs: '04' };

/* A focused, standalone version of one Search source. Trials and drugs keep
 * their existing dedicated tools; this page covers the three original sources. */
export default function SourceTool({ type }) {
  const { t, lang } = useLang();
  const category = CATEGORIES.find((c) => c.id === type) ?? CATEGORIES[0];
  const Icon = category.icon;
  const Card = CARDS[type];
  const [text, setText] = useState('');
  const [state, setState] = useState({ status: 'idle' });
  const [inline, setInline] = useState({});

  const run = async (event, value = text) => {
    event?.preventDefault();
    const query = String(value ?? '').trim();
    if (!query) return;
    setState({ status: 'loading' });
    setInline({});
    try {
      const data = await api.search(type, query);
      setState({ status: 'done', data });
    } catch (e) {
      setState({ status: 'error', message: e.message });
    }
  };

  const keyFor = (item) => `${item.id}`;
  const toggleExplain = async (item) => {
    const key = keyFor(item);
    const job = inline[key];
    if (job && job.status !== 'error') {
      setInline((prev) => ({ ...prev, [key]: { ...job, hidden: !job.hidden } }));
      return;
    }
    setInline((prev) => ({ ...prev, [key]: { status: 'loading' } }));
    try {
      const data = await api.explain({
        type,
        language: lang,
        topic: item.title,
        source: { name: item.source, id: item.id, text: item.text, token: item.token },
      });
      setInline((prev) => ({ ...prev, [key]: { status: 'done', data } }));
    } catch (e) {
      setInline((prev) => ({ ...prev, [key]: { status: 'error', message: e.message } }));
    }
  };

  const results = state.status === 'done' ? state.data.results : [];

  return (
    <div className="wrap page tools-page">
      <Link to="/tools" className="tool-back">
        <ArrowLeft size={16} className="flip-rtl" aria-hidden />{t('All tools')}
      </Link>

      <header className="page__head text-center">
        <p className="eyebrow"><span className="tool-card__num">{NUMBERS[type]}</span> · {t('Source')}</p>
        <h1 className="h1">{t(category.label)}</h1>
        <p className="lead measure">{t(category.placeholder)}</p>
      </header>

      <form className="tool-search" onSubmit={run}>
        <label className="field">
          <span>{t(category.label)}</span>
          <input
            type="search"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={t(category.placeholder)}
          />
        </label>
        <button type="submit" className="btn btn--primary" disabled={!text.trim() || state.status === 'loading'}>
          <SearchGlyph size={16} aria-hidden />{state.status === 'loading' ? t('Searching…') : t('Search')}
        </button>
      </form>

      <div className="tool-suggestions">
        {SUGGESTIONS[type].map((s) => (
          <button key={s.q} type="button" onClick={() => { setText(s.q); run(undefined, s.q); }}>
            {t(s.label)}
          </button>
        ))}
      </div>

      <section className="tool-results" aria-live="polite" aria-busy={state.status === 'loading'}>
        {state.status === 'idle' && (
          <div className="card pad tool-empty">
            <Icon size={26} aria-hidden />
            <h2 className="h3">{t('Ready to explore')}</h2>
            <p className="muted small">{t('Enter a topic above to see records here.')}</p>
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
            <p className="muted small">{t('No results found. Try another term.')}</p>
          </div>
        )}

        {state.status === 'done' && results.length > 0 && (
          <div className="tool-results__head">
            <strong>{results.length} {t('results')}</strong>
            {state.data.englishQuery !== state.data.query && (
              <span className="tag tag--teal">{t('Searched as')}: {state.data.englishQuery}</span>
            )}
            <span className="tiny muted">{t('Optional AI explanation')}</span>
          </div>
        )}

        {results.map((item) => {
          const key = keyFor(item);
          const job = inline[key];
          const showing = Boolean(job && job.status !== 'error' && !job.hidden);
          return (
            <div className="result-wrap" key={key}>
              <Card item={item} onExplain={() => toggleExplain(item)} explaining={showing} />
              {job && !job.hidden && <InlineExplanation job={job} item={item} lang={lang} onRetry={() => toggleExplain(item)} />}
            </div>
          );
        })}
      </section>
    </div>
  );
}
