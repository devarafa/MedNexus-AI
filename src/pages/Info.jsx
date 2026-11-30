import { ShieldCheck, Sparkles } from 'lucide-react';
import Disclaimer from '../components/Disclaimer.jsx';
import { useLang } from '../i18n/LanguageContext.jsx';

export function About() {
  const { t } = useLang();
  return (
    <div className="wrap page center about-page">
      <section className="card about-hero" aria-labelledby="about-title">
        <p className="eyebrow">{t('About the project')}</p>
        <span id="about-title" className="about-hero__word">{t('About')}</span>
        <p className="lead measure">
          {t('MedNexus AI is an independent educational interface for terms, research, health topics, trials and medication labels.')}
        </p>
      </section>

      <div className="about-grid about-grid--compact">
        <article className="card about-tile">
          <div className="source-panel__head"><Sparkles size={15} aria-hidden />{t('What MedNexus AI is')}</div>
          <p className="muted">
            {t('Search public medical records, then open an AI explanation when you want one.')}
          </p>
        </article>
        <article className="card about-tile">
          <div className="source-panel__head"><ShieldCheck size={15} aria-hidden />{t('Our approach')}</div>
          <p className="muted">{t('The source stays separate from AI text, in English or Arabic.')}</p>
        </article>
      </div>

      <div className="about-note"><Disclaimer /></div>

      <section className="about-section about-sources">
        <p className="eyebrow">{t('Transparent by design')}</p>
        <h2 className="h3">{t('Sources')}</h2>
        <p className="muted small">
          {t('Public material: NCBI MeSH · PubMed · MedlinePlus · ClinicalTrials.gov · openFDA. AI text is labeled separately.')}
        </p>
      </section>
    </div>
  );
}
