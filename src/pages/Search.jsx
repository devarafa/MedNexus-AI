import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowUpRight, History, RotateCw, Search as SearchGlyph, SearchX, Trash2,
  Sparkles, ChevronLeft, ChevronRight,
} from 'lucide-react';
import SearchBar from '../components/SearchBar.jsx';
import CategoryTabs from '../components/CategoryTabs.jsx';
import { CARDS } from '../components/ResultCards.jsx';
import InlineExplanation from '../components/InlineExplanation.jsx';
import useSessionHistory from '../hooks/useSessionHistory.js';
import { CATEGORIES, SUGGESTIONS } from '../constants.js';
import { useLang } from '../i18n/LanguageContext.jsx';
import { api } from '../services/api.js';

const PAGE_SIZE = 6;

function ResultSkeleton() {
  return (
    <div className="card skeleton-card" aria-hidden>
      <div className="skeleton skeleton--short" />
      <div className="skeleton skeleton--title" />
      <div className="skeleton skeleton--lead" />
      <div className="skeleton skeleton--lead" />
      <div className="skeleton skeleton--short" style={{ marginTop: 24 }} />
    </div>
  );
}

export default function Search() {
  const { t, lang } = useLang();
  const nav = useNavigate();
  const [params] = useSearchParams();
  const requested = params.get('type');
  const type = CATEGORIES.some((c) => c.id === requested) ? requested : 'terms';
  const q = params.get('q') || '';

  const [text, setText] = useState(q);
  const [state, setState] = useState({ status: 'idle' });
  const [inline, setInline] = useState({});
  const [page, setPage] = useState(1);
  const [attempt, setAttempt] = useState(0);
  const history = useSessionHistory();

  const cat = CATEGORIES.find((c) => c.id === type);
  const Card = CARDS[type];

  const go = (nextType, nextQ) => {
    if (nextQ) history.add(nextType, nextQ);
    nav(`/search?${new URLSearchParams({ type: nextType, ...(nextQ && { q: nextQ }) })}`);
  };

  useEffect(() => setText(q), [q]);
  useEffect(() => {
    setInline({});
    setPage(1);
  }, [q, type]);

  useEffect(() => {
    if (!q) return setState({ status: 'idle' });
    let cancelled = false;
    setState({ status: 'loading' });
    api.search(type, q)
      .then((data) => !cancelled && setState({ status: 'done', data }))
      .catch((e) => !cancelled && setState({ status: 'error', message: e.message }));
    return () => { cancelled = true; };
  }, [q, attempt, type]);

  const retry = () => setAttempt((n) => n + 1);

  const resultKey = (item) => `${type}:${item.id}`;
  const toggleExplain = async (item) => {
    const key = resultKey(item);
    const job = inline[key];
    // Hide keeps the answer cached so the next press shows it again instantly.
    // An error is retried instead, so the same button stays useful.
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
  const totalPages = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paged = results.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  return (
    <>
      <section className={`search-hero ${q ? 'search-hero--compact' : ''}`}>
        <div className="wrap center text-center">
          <h1 className="sr-only">MedNexus AI</h1>
          <div className="search-hero__art" aria-hidden="true">
            <span className="search-hero__ring search-hero__ring--one" />
            <span className="search-hero__ring search-hero__ring--two" />
            <span className="search-hero__glyph"><SearchGlyph size={190} strokeWidth={1.2} /></span>
            <span className="search-hero__spark search-hero__spark--one"><Sparkles size={18} /></span>
            <span className="search-hero__spark search-hero__spark--two"><Sparkles size={13} /></span>
            <img src="/logo.png" alt="" className="search-hero__logo" />
          </div>
        </div>
      </section>

      <div className="wrap page page--search">
        <div className="card pad search-shell">
          <CategoryTabs value={type} onChange={(id) => go(id, q)} items={CATEGORIES} />

          <SearchBar
            value={text}
            onChange={setText}
            onSubmit={(v) => go(type, v)}
            placeholder={cat.placeholder}
            loading={state.status === 'loading'}
          />

          {!q && (
            <div className="suggestions">
              <p className="tiny muted">{t('Find your starting point')}</p>
              <div className="suggestions__list">
                {SUGGESTIONS[type].map((s) => (
                  <button key={s.q} type="button" className="suggest" onClick={() => go(type, s.q)}>
                    {t(s.label)}
                    <ArrowUpRight size={14} className="flip-rtl" aria-hidden />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {q && (
          <div className="split">
            <section id="results-panel" role="tabpanel" aria-labelledby={`tab-${type}`} aria-live="polite" aria-busy={state.status === 'loading'}>
              {state.status === 'loading' && <><ResultSkeleton /><ResultSkeleton /></>}

              {state.status === 'error' && (
                <div className="state">
                  <span className="state__icon"><SearchX size={24} aria-hidden /></span>
                  <h3>{t('Something went wrong. Please try again.')}</h3>
                  <p className="muted small">{state.message}</p>
                  <button type="button" className="btn btn--ghost" onClick={retry}>
                    <RotateCw size={16} className="flip-rtl" aria-hidden />{t('Retry')}
                  </button>
                </div>
              )}

              {state.status === 'done' && results.length === 0 && (
                <div className="state">
                  <span className="state__icon"><SearchX size={24} aria-hidden /></span>
                  <h3>{t('No results found. Try another term.')}</h3>
                  <p className="muted">{t('A shorter or more general term often works better.')}</p>
                </div>
              )}

              {state.status === 'done' && results.length > 0 && (
                <>
                  <div className="result__top tags" style={{ marginBottom: 16 }}>
                    <strong>{results.length} {t('results')}</strong>
                    {state.data.englishQuery !== state.data.query && (
                      <span className="tag tag--teal">{t('Searched as')}: {state.data.englishQuery}</span>
                    )}
                  </div>
                  {paged.map((item) => {
                    const key = resultKey(item);
                    const job = inline[key];
                    const showing = Boolean(job && job.status !== 'error' && !job.hidden);
                    return (
                      <div className="result-wrap" key={key}>
                        <Card item={item} onExplain={() => toggleExplain(item)} explaining={showing} />
                        {job && !job.hidden && <InlineExplanation job={job} item={item} lang={lang} onRetry={() => toggleExplain(item)} />}
                      </div>
                    );
                  })}
                  {totalPages > 1 && (
                    <nav className="pager" aria-label={t('Search results pages')}>
                      <button type="button" className="btn btn--ghost" disabled={currentPage === 1} onClick={() => setPage((n) => Math.max(1, n - 1))}>
                        <ChevronLeft size={16} className="flip-rtl" aria-hidden />{t('Previous')}
                      </button>
                      <span className="pager__count">{currentPage} / {totalPages}</span>
                      <button type="button" className="btn btn--ghost" disabled={currentPage === totalPages} onClick={() => setPage((n) => Math.min(totalPages, n + 1))}>
                        {t('Next page')}<ChevronRight size={16} className="flip-rtl" aria-hidden />
                      </button>
                    </nav>
                  )}
                </>
              )}
            </section>

            <aside className="side">
              <div className="card pad history-card">
                <div className="history-card__head">
                  <h3><History size={17} aria-hidden /> {t('This session')}</h3>
                  {history.items.length > 0 && (
                    <button type="button" className="icon-btn" aria-label={t('Clear session queries')} onClick={history.clear}>
                      <Trash2 size={15} aria-hidden />
                    </button>
                  )}
                </div>
                {history.items.length > 0 ? (
                  <div className="history-card__list">
                    {history.items.map((h) => (
                      <button key={h.type + h.q} type="button" className="link-row" onClick={() => go(h.type, h.q)}>{t(h.q)}</button>
                    ))}
                  </div>
                ) : <p className="muted small" style={{ marginBottom: 0 }}>{t('Your searches will appear here.')}</p>}
              </div>
            </aside>
          </div>
        )}
      </div>
    </>
  );
}
