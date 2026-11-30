import { useMemo, useState } from 'react';
import { Check, Layers, ListChecks, RotateCcw, Scissors, Trash2, X } from 'lucide-react';
import useDeck from '../hooks/useDeck.js';
import { ROOTS } from '../data/roots.js';
import { STARTER_DECK } from '../data/starterDeck.js';
import { SYSTEMS } from '../data/systems.js';
import { useLang } from '../i18n/LanguageContext.jsx';
import { api } from '../services/api.js';

/* ---------- Flashcards ---------- */
function Flashcards() {
  const { t, lang } = useLang();
  const deck = useDeck();
  const [i, setI] = useState(0);
  const [flip, setFlip] = useState(false);
  const [draft, setDraft] = useState({ term: '', definition: '' });
  const ar = lang === 'ar';
  const cards = deck.cards;
  const card = cards[Math.min(i, cards.length - 1)];
  const known = cards.filter((c) => c.known).length;

  const next = (isKnown) => { deck.mark(card.id, isKnown); setFlip(false); setI((n) => (n + 1) % cards.length); };
  const addOwn = (e) => {
    e.preventDefault();
    if (!draft.term.trim() || !draft.definition.trim()) return;
    deck.add({ id: `own-${Date.now()}`, term: draft.term.trim(), definition: draft.definition.trim(), source: 'My card' });
    setDraft({ term: '', definition: '' });
  };

  return (
    <div className="split">
      <section>
        {cards.length === 0 ? (
          <div className="card pad empty">
            <h3>{t('Your deck is empty')}</h3>
            <p className="muted">{t('Save terms from search results, add your own, or start with ten common terms.')}</p>
            <button className="btn btn--primary" onClick={() => deck.addMany(STARTER_DECK)}>{t('Load starter deck')}</button>
          </div>
        ) : (
          <>
            <div className="progress" aria-label={`${known}/${cards.length}`}><i style={{ width: `${(known / cards.length) * 100}%` }} /></div>
            <p className="muted small">{t('Card')} {Math.min(i, cards.length - 1) + 1} {t('of')} {cards.length} · {t('Known')} {known}</p>
            <button className={`flash ${flip ? 'flash--back' : ''}`} onClick={() => setFlip(!flip)} aria-live="polite">
              {flip ? (
                <>
                  <span className="tag tag--blue">{t('Definition')}</span>
                  <p dir="auto">{ar && card.definitionAr ? card.definitionAr : card.definition}</p>
                  <small className="muted">{card.source}</small>
                </>
              ) : (
                <>
                  <span className="tag">{t('Term')}</span>
                  <strong dir="auto">{ar && card.ar ? card.ar : card.term}</strong>
                  {ar && card.ar && <small className="muted">{card.term}</small>}
                  <small className="muted">{t('Tap the card to flip')}</small>
                </>
              )}
            </button>
            <div className="actions actions--center">
              <button className="btn btn--danger" onClick={() => next(false)}><X size={16} /> {t('Again')}</button>
              <button className="btn btn--ok" onClick={() => next(true)}><Check size={16} /> {t('Got it')}</button>
              <button className="icon-btn" onClick={deck.reset} aria-label="reset"><RotateCcw size={16} /></button>
            </div>
          </>
        )}
      </section>
      <aside>
        <form className="card pad" onSubmit={addOwn}>
          <h3>{t('Add your own card')}</h3>
          <input className="x-field" value={draft.term} onChange={(e) => setDraft({ ...draft, term: e.target.value })} placeholder={t('Term')} dir="auto" />
          <textarea className="x-field" rows={3} value={draft.definition} onChange={(e) => setDraft({ ...draft, definition: e.target.value })} placeholder={t('Definition')} dir="auto" />
          <button className="btn btn--primary">{t('Add card')}</button>
        </form>
        {cards.length > 0 && (
          <div className="card pad">
            {cards.map((c) => (
              <div key={c.id} className="x-row row-between">
                <span>{c.known && <Check size={14} className="ok" />} {ar && c.ar ? c.ar : c.term}</span>
                <button className="icon-btn icon-btn--bare" onClick={() => deck.remove(c.id)} aria-label={t('Remove')}><Trash2 size={14} /></button>
              </div>
            ))}
          </div>
        )}
      </aside>
    </div>
  );
}

/* ---------- Quiz ---------- */
function Quiz() {
  const { t, lang } = useLang();
  const [topic, setTopic] = useState('');
  const [state, setState] = useState({ status: 'idle' });
  const [n, setN] = useState(0);
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState(0);

  const start = async (value) => {
    const tp = (value ?? topic).trim();
    if (!tp) return;
    setTopic(tp); setState({ status: 'loading' }); setN(0); setPicked(null); setScore(0);
    try { setState({ status: 'ready', ...(await api.quiz({ topic: tp, language: lang, count: 5 })) }); }
    catch (e) { setState({ status: 'error', message: e.message }); }
  };
  const q = state.questions?.[n];
  const done = state.status === 'ready' && n >= state.questions.length;

  return (
    <div className="split">
      <section>
        {state.status === 'loading' && <p className="muted">{t('Building your quiz…')}</p>}
        {state.status === 'error' && <p className="error">{state.message}</p>}
        {q && !done && (
          <div className="card pad">
            <p className="muted small">{t('Question')} {n + 1} {t('of')} {state.questions.length}</p>
            <h3 dir="auto">{q.q}</h3>
            <div className="opts">
              {q.options.map((o, idx) => {
                const cls = picked === null ? '' : idx === q.answer ? 'right' : idx === picked ? 'wrong' : 'dim';
                return <button key={idx} className={`opt ${cls}`} disabled={picked !== null} dir="auto" onClick={() => { setPicked(idx); if (idx === q.answer) setScore(score + 1); }}>{o}</button>;
              })}
            </div>
            {picked !== null && (
              <div className={`explain ${picked === q.answer ? 'explain--ok' : ''}`} dir="auto">
                <strong>{picked === q.answer ? t('Correct!') : t('Not quite.')}</strong> {q.explanation}
                <div><button className="btn btn--primary" onClick={() => { setN(n + 1); setPicked(null); }}>{n + 1 === state.questions.length ? t('See result') : t('Next question')}</button></div>
              </div>
            )}
          </div>
        )}
        {done && (
          <div className="card pad empty">
            <p className="eyebrow">{t('Your score')}</p>
            <div className="score">{score}<span>/{state.questions.length}</span></div>
            <button className="btn btn--primary" onClick={() => setState({ status: 'idle' })}>{t('Try another topic')}</button>
          </div>
        )}
      </section>
      <aside>
        <form className="card pad" onSubmit={(e) => { e.preventDefault(); start(); }}>
          <h3>{t('Make a quiz')}</h3>
          <input className="x-field" value={topic} onChange={(e) => setTopic(e.target.value)} placeholder={t('Topic, e.g. cardiac cycle')} maxLength={100} dir="auto" />
          <button className="btn btn--primary" disabled={state.status === 'loading'}>{t('Start quiz')}</button>
          <p className="muted small">{t('Quick topics')}</p>
          <div className="chips">{SYSTEMS.map((s) => <button type="button" key={s.id} className="chip" onClick={() => start(s.term)}>{lang === 'ar' ? s.ar : s.en}</button>)}</div>
        </form>
      </aside>
    </div>
  );
}

/* ---------- Word builder ---------- */
function WordBuilder() {
  const { t, lang } = useLang();
  const [term, setTerm] = useState('');
  const [state, setState] = useState({ status: 'idle' });
  const [filter, setFilter] = useState('');
  const [kind, setKind] = useState('all');
  const ar = lang === 'ar';

  const split = async (e) => {
    e.preventDefault();
    if (!term.trim()) return;
    setState({ status: 'loading' });
    try { setState({ status: 'done', data: await api.breakdown({ term, language: lang }) }); }
    catch (err) { setState({ status: 'error', message: err.message }); }
  };
  const rows = useMemo(() => ROOTS.filter((r) => (kind === 'all' || r.k === kind) && `${r.p} ${r.en} ${r.ar} ${r.ex}`.toLowerCase().includes(filter.toLowerCase())), [filter, kind]);
  const d = state.data;

  return (
    <>
      <form className="searchbar" onSubmit={split}>
        <Scissors size={20} aria-hidden />
        <input value={term} onChange={(e) => setTerm(e.target.value)} placeholder={t('Type a medical term, e.g. gastroenteritis')} aria-label={t('Word builder')} maxLength={60} />
        <button className="btn btn--primary" disabled={state.status === 'loading'}>{t('Split')}</button>
      </form>
      {state.status === 'loading' && <p className="muted">{t('Thinking…')}</p>}
      {state.status === 'error' && <p className="error">{state.message}</p>}
      {d && (
        <div className="card pad" dir={ar ? 'rtl' : 'ltr'}>
          <h2 className="h3" style={{ marginTop: 0 }}>{d.term} {d.pronunciation && <small className="muted">/{d.pronunciation}/</small>}</h2>
          <div className="blocks">
            {d.parts?.map((p, i) => (
              <div key={i} className={`block block--${p.kind}`}><strong dir="ltr">{p.part}</strong><span>{p.meaning}</span><small>{t(p.kind)} · {p.origin}</small></div>
            ))}
          </div>
          <p><b>{t('Literal meaning')}:</b> {d.literal}</p>
          {d.tip && <div className="example"><h3>{t('Memory tip')}</h3><p>{d.tip}</p></div>}
        </div>
      )}

      <h2 className="h3">{t('Word parts reference')}</h2>
      <div className="row-filter">
        <input className="x-field" value={filter} onChange={(e) => setFilter(e.target.value)} placeholder={t('Filter parts…')} dir="auto" />
        <div className="lang">{[['all', 'All'], ['prefix', 'Prefixes'], ['root', 'Roots'], ['suffix', 'Suffixes']].map(([k, l]) => <button key={k} className={kind === k ? 'on' : ''} onClick={() => setKind(k)}>{t(l)}</button>)}</div>
      </div>
      <div className="table-wrap card">
        <table className="roots">
          <tbody>
            {rows.map((r) => (
              <tr key={r.p}>
                <th scope="row" dir="ltr"><span className={`dot dot--${r.k}`} />{r.p}</th>
                <td>{ar ? r.ar : r.en}</td>
                <td className="muted" dir="ltr">{r.ex}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

const TABS = [['cards', 'Flashcards', Layers, Flashcards], ['quiz', 'Quiz', ListChecks, Quiz], ['words', 'Word builder', Scissors, WordBuilder]];

export default function Study() {
  const { t } = useLang();
  const [tab, setTab] = useState('cards');
  const View = TABS.find((x) => x[0] === tab)[3];
  return (
    <div className="wrap page">
      <header className="page__head">
        <p className="eyebrow">{t('Study tools for medical students')}</p>
        <h1 className="h1">{t('Study')}</h1>
      </header>
      <div className="tabs" role="tablist">
        {TABS.map(([id, label, Icon]) => (
          <button key={id} role="tab" aria-selected={tab === id} className={tab === id ? 'on' : ''} onClick={() => setTab(id)}><Icon size={16} /> {t(label)}</button>
        ))}
      </div>
      <View />
    </div>
  );
}
