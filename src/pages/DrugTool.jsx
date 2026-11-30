import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Pill, Search } from 'lucide-react';
import { useLang } from '../i18n/LanguageContext.jsx';
import { api } from '../services/api.js';

const SUGGESTIONS = ['lisinopril', 'metformin', 'atorvastatin'];
const SECTIONS = [
  ['indications', 'Uses'],
  ['dosage', 'Dosage and administration'],
  ['warnings', 'Warnings'],
  ['adverseReactions', 'Adverse reactions'],
  ['description', 'Description'],
];

export default function DrugTool() {
  const { t } = useLang();
  const [query, setQuery] = useState('');
  const [state, setState] = useState({ status: 'idle' });

  const run = async (event, value = query) => {
    event?.preventDefault();
    const clean = String(value ?? '').trim();
    if (!clean) return;
    setState({ status: 'loading' });
    try {
      const data = await api.drugs({ query: clean });
      setState({ status: 'done', data });
    } catch (e) {
      setState({ status: 'error', message: e.message });
    }
  };

  const results = state.status === 'done' ? state.data.results : [];

  return (
    <div className="wrap page tools-page">
      <Link to="/tools" className="tool-back">
        <ArrowLeft size={16} className="flip-rtl" aria-hidden />{t('All tools')}
      </Link>

      <header className="page__head text-center">
        <p className="eyebrow"><span className="tool-card__num">07</span> · {t('Medication')}</p>
        <h1 className="h1">{t('Medication Label Lookup')}</h1>
        <p className="lead measure">{t('Look up public label information by medication name.')}</p>
      </header>

      <form className="tool-search" onSubmit={run}>
        <label className="field">
          <span>{t('Medication name')}</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('Try “lisinopril” or “metformin”')}
          />
        </label>
        <button type="submit" className="btn btn--primary" disabled={!query.trim() || state.status === 'loading'}>
          <Search size={16} aria-hidden />{state.status === 'loading' ? t('Searching…') : t('Look up label')}
        </button>
      </form>

      <div className="tool-suggestions">
        {SUGGESTIONS.map((s) => (
          <button key={s} type="button" onClick={() => { setQuery(s); run(undefined, s); }}>
            {t(s)}
          </button>
        ))}
      </div>

      <section className="tool-results" aria-live="polite" aria-busy={state.status === 'loading'}>
        {state.status === 'idle' && (
          <div className="card pad tool-empty">
            <Pill size={26} aria-hidden />
            <h2 className="h3">{t('Ready to look up a label')}</h2>
            <p className="muted small">{t('Enter a medication name to see label sections here.')}</p>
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
            <p className="muted small">{t('No labels found. Try a generic name.')}</p>
          </div>
        )}

        {results.length > 0 && (
          <div className="tool-results__head">
            <strong>{state.data.total} {t('label records')}</strong>
            <span className="tiny muted">{t('Retrieved label text')}</span>
          </div>
        )}

        {results.map((drug, index) => (
          <article className="card pad drug-card" key={`${drug.id}-${index}`}>
            <div className="drug-card__top tags">
              <span className="tag tag--teal"><Pill size={13} aria-hidden />{t(drug.source)}</span>
              {drug.rxcui && <span className="tag">RxCUI {drug.rxcui}</span>}
            </div>
            <h2 className="drug-card__title">{drug.title}</h2>

            <div className="chips drug-card__chips">
              {drug.generic && <span className="chip">{drug.generic}</span>}
              {drug.brand && <span className="chip">{drug.brand}</span>}
              {drug.substance && <span className="chip">{drug.substance}</span>}
              {drug.manufacturer && <span className="chip">{drug.manufacturer}</span>}
              {drug.route && <span className="chip">{drug.route}</span>}
              {drug.ndc && <span className="chip">NDC {drug.ndc}</span>}
            </div>

            <div className="drug-card__sections">
              {SECTIONS.filter(([key]) => drug[key]).map(([key, label]) => (
                <details className="label-section" key={key}>
                  <summary>{t(label)}</summary>
                  <p>{drug[key]}</p>
                </details>
              ))}
            </div>

            {drug.effectiveDate && <p className="tiny muted">{t('Label updated')}: {drug.effectiveDate}</p>}
          </article>
        ))}
      </section>
    </div>
  );
}
