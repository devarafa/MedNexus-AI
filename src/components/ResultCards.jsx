import { useState } from 'react';
import { BookmarkPlus, Check, ExternalLink, Sparkles, BookOpen, Library, HeartPulse, FlaskConical, Pill } from 'lucide-react';
import useDeck from '../hooks/useDeck.js';
import { useLang } from '../i18n/LanguageContext.jsx';
import { clip } from '../utils/format.js';

const SOURCE_ICON = {
  'NCBI MeSH': BookOpen,
  PubMed: Library,
  MedlinePlus: HeartPulse,
  'ClinicalTrials.gov': FlaskConical,
  'openFDA drug label': Pill,
};

function Actions({ link, openLabel, explainLabel, onExplain, explaining }) {
  const { t } = useLang();
  return (
    <div className="actions">
      <a className="btn btn--ghost" href={link} target="_blank" rel="noopener noreferrer">
        <ExternalLink size={16} aria-hidden />{t(openLabel)}
      </a>
      <button type="button" className="btn btn--ai" aria-expanded={Boolean(explaining)} onClick={onExplain}>
        <Sparkles size={16} aria-hidden />{t(explaining ? 'Hide AI explanation' : explainLabel)}
      </button>
    </div>
  );
}

function CardShell({ item, icon: Icon, badge, children, openLabel, explainLabel, onExplain, explaining }) {
  const { t } = useLang();
  return (
    <article className="card result" aria-label={item.title}>
      <div className="result__top tags">
        <span className={`tag ${badge}`}><Icon size={13} aria-hidden /> {item.source}</span>
        <span className="tag">{t('Retrieved content')}</span>
      </div>
      <h2 className="result__title">{item.title}</h2>
      {children}
      <Actions link={item.link} openLabel={openLabel} explainLabel={explainLabel} onExplain={onExplain} explaining={explaining} />
    </article>
  );
}

export function TermCard({ item, onExplain, explaining }) {
  const { t } = useLang();
  const deck = useDeck();
  const [saved, setSaved] = useState(() => deck.has(`mesh-${item.id}`));
  const save = () => {
    deck.add({ id: `mesh-${item.id}`, term: item.title, definition: clip(item.definition || '', 300), source: item.source, link: item.link });
    setSaved(true);
  };
  const synonyms = item.synonyms ?? [];
  return (
    <CardShell
      item={item}
      icon={SOURCE_ICON[item.source] ?? BookOpen}
      badge="tag--blue"
      openLabel="Open original source"
      explainLabel="Explain with AI"
      onExplain={onExplain}
      explaining={explaining}
    >
      <p className="lead">{item.definition ? clip(item.definition, 460) : t('No definition available for this record.')}</p>
      {item.definition && (
        <button type="button" className="link-btn" onClick={save} disabled={saved}>
          {saved ? <Check size={16} aria-hidden /> : <BookmarkPlus size={16} aria-hidden />} {t(saved ? 'Saved' : 'Save to flashcards')}
        </button>
      )}
      {synonyms.length > 0 && (
        <>
          <h4>{t('Also called')}</h4>
          <div className="chips">{synonyms.slice(0, 6).map((s) => <span key={s} className="chip">{s}</span>)}</div>
        </>
      )}
    </CardShell>
  );
}

export function ResearchCard({ item, onExplain, explaining }) {
  const { t } = useLang();
  const authors = item.authors ?? [];
  const shown = authors.slice(0, 3).join(' · ') + (authors.length > 3 ? ' et al.' : '');
  return (
    <CardShell
      item={item}
      icon={Library}
      badge="tag--blue"
      openLabel="Open PubMed"
      explainLabel="AI-assisted abstract explanation"
      onExplain={onExplain}
      explaining={explaining}
    >
      <p className="small muted">{shown || t('Authors not listed')}</p>
      <p className="muted small">{item.journal}{item.pubdate ? ` · ${item.pubdate}` : ''}</p>
      {(item.types ?? []).length > 0 && <div className="chips">{item.types.slice(0, 3).map((x) => <span key={x} className="tag">{x}</span>)}</div>}
    </CardShell>
  );
}

export function HealthCard({ item, onExplain, explaining }) {
  const { t } = useLang();
  return (
    <CardShell
      item={item}
      icon={HeartPulse}
      badge="tag--teal"
      openLabel="Read original page"
      explainLabel="Explain with AI"
      onExplain={onExplain}
      explaining={explaining}
    >
      <p className="lead">{item.summary}</p>
      <p className="muted small">U.S. National Library of Medicine</p>
    </CardShell>
  );
}

export function TrialCard({ item, onExplain, explaining }) {
  return (
    <CardShell
      item={item}
      icon={FlaskConical}
      badge="tag--teal"
      openLabel="Open original source"
      explainLabel="Explain with AI"
      onExplain={onExplain}
      explaining={explaining}
    >
      <div className="chips">
        {item.status && <span className="chip">{item.status}</span>}
        {(item.phases ?? []).map((phase) => <span className="chip" key={phase}>{phase}</span>)}
        {item.sponsor && <span className="chip">{item.sponsor}</span>}
      </div>
      <p className="lead">{clip(item.summary || item.text || '', 460)}</p>
      {item.locations?.length > 0 && <p className="muted small">{item.locations.slice(0, 3).join(' · ')}</p>}
    </CardShell>
  );
}

export function DrugCard({ item, onExplain, explaining }) {
  const { t } = useLang();
  return (
    <CardShell
      item={item}
      icon={Pill}
      badge="tag--teal"
      openLabel="Open original source"
      explainLabel="Explain with AI"
      onExplain={onExplain}
      explaining={explaining}
    >
      <div className="chips">
        {item.generic && <span className="chip">{item.generic}</span>}
        {item.brand && <span className="chip">{item.brand}</span>}
        {item.rxcui && <span className="chip">RxCUI {item.rxcui}</span>}
      </div>
      <p className="lead">{clip(item.indications || item.description || item.text || '', 460)}</p>
      {item.effectiveDate && <p className="muted small">{t('Label updated')}: {item.effectiveDate}</p>}
    </CardShell>
  );
}

export const CARDS = {
  terms: TermCard,
  research: ResearchCard,
  health: HealthCard,
  trials: TrialCard,
  drugs: DrugCard,
};
