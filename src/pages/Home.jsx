import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { BookOpen, Library, HeartPulse, FlaskConical, Pill, MessageCircle, Check, ScanLine, Activity, GraduationCap } from 'lucide-react';
import SearchBar from '../components/SearchBar.jsx';
import Disclaimer from '../components/Disclaimer.jsx';
import { SYSTEMS } from '../data/systems.js';
import { ART } from '../data/systemArt.js';
import { useLang } from '../i18n/LanguageContext.jsx';

const TERMS_OF_DAY = [
  { term: 'Gastroenteritis', ar: 'التهاب المعدة والأمعاء', parts: [['gastr/o', 'stomach', 'المعدة', 'root'], ['enter/o', 'intestine', 'الأمعاء', 'root'], ['-itis', 'inflammation', 'التهاب', 'suffix']], def: 'Inflammation of the stomach and intestines.', defAr: 'التهاب في المعدة والأمعاء.' },
  { term: 'Bradycardia', ar: 'بطء القلب', parts: [['brady-', 'slow', 'بطيء', 'prefix'], ['card/i', 'heart', 'القلب', 'root'], ['-ia', 'condition', 'حالة', 'suffix']], def: 'A slower than normal heart rate.', defAr: 'معدل ضربات قلب أبطأ من المعتاد.' },
  { term: 'Nephrectomy', ar: 'استئصال الكلية', parts: [['nephr/o', 'kidney', 'الكلية', 'root'], ['-ectomy', 'surgical removal', 'استئصال جراحي', 'suffix']], def: 'Surgical removal of a kidney.', defAr: 'استئصال الكلية جراحيًا.' },
  { term: 'Hemiplegia', ar: 'الشلل النصفي', parts: [['hemi-', 'half', 'نصف', 'prefix'], ['-plegia', 'paralysis', 'شلل', 'suffix']], def: 'Paralysis affecting one side of the body.', defAr: 'شلل يصيب جانبًا واحدًا من الجسم.' },
  { term: 'Hyperglycemia', ar: 'ارتفاع سكر الدم', parts: [['hyper-', 'above, excessive', 'فوق / زيادة', 'prefix'], ['glyc/o', 'sugar', 'السكر', 'root'], ['-emia', 'blood condition', 'حالة في الدم', 'suffix']], def: 'An abnormally high level of glucose in the blood.', defAr: 'ارتفاع غير طبيعي في مستوى الجلوكوز في الدم.' },
];

const SOURCES = [
  { icon: BookOpen, title: 'Medical Terminology', desc: 'Build understanding from a clear definition, related language, and a reference you can inspect.', cta: 'Look up a term', to: '/search?type=terms' },
  { icon: Library, title: 'Medical Research Explorer', desc: 'Discover publication details and abstract previews, then continue to the original PubMed record.', cta: 'Explore research', to: '/search?type=research' },
  { icon: HeartPulse, title: 'General Health Information', desc: 'Read general educational information from MedlinePlus.', cta: 'Explore explanations', to: '/search?type=health' },
];
const MORE_SOURCES = [
  { icon: FlaskConical, title: 'Clinical Trials', desc: 'Find public trial records by condition, stage and location.', cta: 'Find trials', to: '/search?type=trials' },
  { icon: Pill, title: 'Medication Labels', desc: 'Look up public label information by medication name.', cta: 'Look up a label', to: '/search?type=drugs' },
  { icon: Activity, title: 'Body Systems Atlas', desc: 'Illustrated systems: tap a part to learn its name and role.', cta: 'Open tool', to: '/tools/systems' },
  { icon: MessageCircle, title: 'AI Chatbot', desc: 'Ask a medical question in plain language and continue the conversation.', cta: 'Open tool', to: '/tools/chat' },
  { icon: ScanLine, title: 'Chest X-ray Insight', desc: 'Upload a radiograph and review structured findings.', cta: 'Open tool', to: '/tools/xray' },
  { icon: GraduationCap, title: 'Study & practice', desc: 'Flashcards, AI quizzes and a word builder.', cta: 'Open tool', to: '/study' },
];
const CHIPS = [['Hypertension', 'terms', 'Hypertension'], ['Medical AI', 'research', 'Artificial intelligence in medicine'], ['Sleep', 'health', 'Sleep']];

const Ecg = () => (
  <svg className="ecg" viewBox="0 0 600 80" preserveAspectRatio="none" aria-hidden="true">
    <path pathLength="1" d="M0 44 H150 L170 44 L186 14 L204 70 L222 4 L240 60 L254 44 H380 L396 44 L410 26 L424 62 L440 44 H600" />
  </svg>
);

export default function Home() {
  const { t, lang } = useLang();
  const nav = useNavigate();
  const [q, setQ] = useState('');
  const ar = lang === 'ar';
  const go = (type, text) => text && nav(`/search?${new URLSearchParams({ type, q: text })}`);
  const day = TERMS_OF_DAY[Math.floor(Date.now() / 864e5) % TERMS_OF_DAY.length];

  return (
    <>
      <section className="x-hero">
        <Ecg />
        <div className="wrap x-hero__grid">
          <div>
            <p className="eyebrow">{t('Study tools for medical students')}</p>
            <h1 className="display">{t('Learn the language of medicine.')}</h1>
            <p className="lead muted">{t('Search terms, see the body systems, quiz yourself and ask the tutor — in English and Arabic.')}</p>
            <div className="actions">
              <Link to="/tools/chat" className="btn btn--primary"><MessageCircle size={16} /> {t('Ask the tutor')}</Link>
              <Link to="/tools/systems" className="btn btn--ghost">{t('Explore body systems')}</Link>
            </div>
          </div>

          <aside className="tod card" aria-label={t('Term of the day')}>
            <span className="tag tag--blue">{t('Term of the day')}</span>
            <h2>{ar ? day.ar : day.term}</h2>
            {ar && <p className="muted small" dir="ltr">{day.term}</p>}
            <div className="blocks">
              {day.parts.map(([part, en, arm, kind]) => (
                <div key={part} className={`block block--${kind}`}><strong dir="ltr">{part}</strong><span>{ar ? arm : en}</span></div>
              ))}
            </div>
            <p>{ar ? day.defAr : day.def}</p>
            <Link to={`/search?${new URLSearchParams({ type: 'terms', q: day.term })}`} className="small">{t('Look up a term')}</Link>
          </aside>
        </div>
        <div className="wrap">
          <div className="card hero__search">
            <p>{t('What would you like to understand?')}</p>
            <SearchBar value={q} onChange={setQ} onSubmit={(v) => go('terms', v)} placeholder="Try “hypertension” or “artificial intelligence in medicine”" />
            <div className="chips"><span className="muted small">{t('Start with')}</span>
              {CHIPS.map(([label, type, query]) => <button key={label} className="chip" onClick={() => go(type, query)}>{t(label)}</button>)}
            </div>
          </div>
        </div>
      </section>

      <section className="wrap section">
        <h2 className="h2">{t('Illustrated systems')}</h2>
        <p className="muted">{t('Click any part of the drawing to see its name, Latin term and role.')}</p>
        <div className="sys-grid">
          {SYSTEMS.map((s) => (
            <Link key={s.id} to="/tools/systems" className="card sys-card">
              <span className="sys-card__art" dangerouslySetInnerHTML={{ __html: ART[s.id] }} />
              <strong>{ar ? s.ar : s.en}</strong>
              {ar && <small className="muted">{s.en}</small>}
            </Link>
          ))}
        </div>
      </section>

      <section className="wrap section">
        <h2 className="h2">{t('One workspace. Everything in one place.')}</h2>
        <div className="grid3 grid-auto">
          {[...SOURCES, ...MORE_SOURCES].map(({ icon: Icon, title, desc, cta, to }) => (
            <article key={title} className="card feature">
              <span className="icon"><Icon size={22} /></span>
              <h3>{t(title)}</h3>
              <p className="muted">{t(desc)}</p>
              <Link to={to}>{t(cta)}</Link>
            </article>
          ))}
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2 className="h2">{t('Know what you’re reading. Know where it came from.')}</h2>
          <p className="muted measure">{t('Source summaries and AI explanations serve different purposes. We keep them separate, so you can explore an idea without losing sight of its origin.')}</p>
          <ul className="checks">
            {['Original source links remain visible', 'AI output is labeled, not presented as source text', 'English and Arabic, with the same source context'].map((s) => (
              <li key={s}><Check size={16} /> {t(s)}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="wrap section">
        <div className="cta">
          <div>
            <h2 className="h2">{t('Built for learning. Not for medical decisions.')}</h2>
            <p className="muted measure">{t('Understand concepts, explore literature, and ask better academic questions. MedNexus AI does not diagnose conditions or recommend treatments.')}</p>
          </div>
          <Link to="/search" className="btn btn--primary">{t('Start exploring')}</Link>
        </div>
        <Disclaimer />
      </section>
    </>
  );
}
