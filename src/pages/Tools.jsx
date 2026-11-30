import { Link } from 'react-router-dom';
import { ArrowUpRight, BookOpen, FlaskConical, Activity, HeartPulse, Library, MessageSquare, Pill, ScanLine, Sparkles } from 'lucide-react';
import { useLang } from '../i18n/LanguageContext.jsx';

const TOOLS = [
  {
    id: 'xray', number: '01', accent: 'ai', icon: ScanLine,
    title: 'Chest X-ray Insight', tag: 'Imaging', to: '/tools/xray',
    desc: 'Upload a chest radiograph and review structured findings inside MedNexus AI.',
  },
  {
    id: 'chat', number: '02', accent: 'ai', icon: MessageSquare,
    title: 'AI Chatbot', tag: 'AI', to: '/tools/chat',
    desc: 'Ask a medical question in plain language and continue the conversation here.',
  },
  {
    id: 'systems', number: '03', accent: 'source', icon: Activity,
    title: 'Body Systems Atlas', tag: 'Anatomy', to: '/tools/systems',
    desc: 'Illustrated heart, lungs, brain, kidney, stomach and neuron. Tap a part to learn it.',
  },
  {
    id: 'terms', number: '04', accent: 'source', icon: BookOpen,
    title: 'Medical Terms', tag: 'Source', to: '/tools/terms',
    desc: 'Search a medical term and read its original source record.',
  },
  {
    id: 'research', number: '05', accent: 'source', icon: Library,
    title: 'Medical Research', tag: 'Source', to: '/tools/research',
    desc: 'Search research records and read the abstract source.',
  },
  {
    id: 'health', number: '06', accent: 'source', icon: HeartPulse,
    title: 'General Health Information', tag: 'Source', to: '/tools/health',
    desc: 'Search public health topics from a national library source.',
  },
  {
    id: 'trials', number: '07', accent: 'source', icon: FlaskConical,
    title: 'Clinical Trial Finder', tag: 'Research', to: '/tools/trials',
    desc: 'Find public trial records by condition, stage and location.',
  },
  {
    id: 'drugs', number: '08', accent: 'source', icon: Pill,
    title: 'Medication Label Lookup', tag: 'Medication', to: '/tools/drugs',
    desc: 'Look up public label information by medication name.',
  },
];

export default function Tools() {
  const { t } = useLang();
  return (
    <div className="wrap page tools-page">
      <header className="page__head text-center">
        <p className="eyebrow"><Sparkles size={14} aria-hidden /> {t('Tools')}</p>
        <h1 className="h1">{t('Utilities')}</h1>
        <p className="lead measure">{t('Source tools, AI utilities and an illustrated atlas, each built into this site.')}</p>
      </header>

      <div className="tool-grid">
        {TOOLS.map(({ id, number, accent, icon: Icon, title, desc, tag, to }) => (
          <article className={`card pad tool-card tool-card--${accent}`} key={id}>
            <div className="tool-card__top">
              <span className="tool-card__icon"><Icon size={22} aria-hidden /></span>
              <span className="tool-card__num">{number}</span>
            </div>
            <span className={`tag ${accent === 'ai' ? 'tag--ai' : 'tag--teal'}`}>{t(tag)}</span>
            <h2 className="h3">{t(title)}</h2>
            <p className="muted small">{t(desc)}</p>
            <Link className="btn btn--primary tool-card__cta" to={to}>
              {t('Open tool')}<ArrowUpRight size={16} className="flip-rtl" aria-hidden />
            </Link>
          </article>
        ))}
      </div>
    </div>
  );
}
