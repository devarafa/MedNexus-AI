import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import SystemViewer from '../components/SystemViewer.jsx';
import { SYSTEMS } from '../data/systems.js';
import { ART } from '../data/systemArt.js';
import { useLang } from '../i18n/LanguageContext.jsx';

/* Tool 08 — illustrated body systems. Click a part of the drawing to learn its name, Latin term and role. */
export default function SystemsTool() {
  const { t, lang } = useLang();
  const [id, setId] = useState('heart');
  const [active, setActive] = useState(null);
  const system = SYSTEMS.find((s) => s.id === id);
  return (
    <div className="wrap page tools-page">
      <Link to="/tools" className="tool-back">
        <ArrowLeft size={16} className="flip-rtl" aria-hidden />{t('All tools')}
      </Link>
      <header className="page__head text-center">
        <p className="eyebrow"><span className="tool-card__num">08</span> · {t('Anatomy')}</p>
        <h1 className="h1">{t('Body Systems Atlas')}</h1>
        <p className="lead measure">{t('Click any part of the drawing to see its name, Latin term and role.')}</p>
      </header>
      <div className="sys-tabs" role="tablist">
        {SYSTEMS.map((s) => (
          <button key={s.id} type="button" role="tab" aria-selected={s.id === id} className={s.id === id ? 'on' : ''} onClick={() => { setId(s.id); setActive(null); }}>
            <span className="sys-tabs__art" dangerouslySetInnerHTML={{ __html: ART[s.id] }} />
            {lang === 'ar' ? s.ar : s.en}
          </button>
        ))}
      </div>
      <SystemViewer system={system} active={active} onSelect={setActive} />
      <p className="muted small">{t('Anatomy illustrations are simplified for learning.')}</p>
    </div>
  );
}
