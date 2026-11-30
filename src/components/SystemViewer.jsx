import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ART } from '../data/systemArt.js';
import { useLang } from '../i18n/LanguageContext.jsx';

// Interactive illustration: click a region (or a list item) to highlight it and read about it.
export default function SystemViewer({ system, active, onSelect }) {
  const { t, lang } = useLang();
  const box = useRef(null);
  const ar = lang === 'ar';

  useEffect(() => {
    box.current?.querySelectorAll('[data-part]').forEach((el) => el.classList.toggle('on', el.dataset.part === active));
  }, [system, active]);

  const part = system.parts.find((x) => x.id === active);
  return (
    <div className="viewer">
      <div className="viewer__art card" ref={box} onClick={(e) => { const el = e.target.closest('[data-part]'); if (el) onSelect(el.dataset.part); }} dangerouslySetInnerHTML={{ __html: ART[system.id] }} />
      <div className="viewer__info">
        <p className="muted">{ar ? system.blurbAr : system.blurbEn}</p>
        <h3>{t('Parts')}</h3>
        <ul className="parts">
          {system.parts.map((x) => (
            <li key={x.id}>
              <button className={x.id === active ? 'on' : ''} onClick={() => onSelect(x.id)}>
                {ar ? x.ar : x.en}
                {ar && <small>{x.en}</small>}
              </button>
            </li>
          ))}
        </ul>
        <div className="card pad part-card" aria-live="polite">
          {part ? (
            <>
              <h3>{ar ? part.ar : part.en}</h3>
              <p className="small"><span className="tag tag--blue">{t('Latin')}</span> <em>{part.latin}</em></p>
              <p>{ar ? part.noteAr : part.noteEn}</p>
              <Link className="btn btn--ghost" to={`/search?${new URLSearchParams({ type: 'terms', q: part.en })}`}>{t('Look up a term')}</Link>
            </>
          ) : <p className="muted">{t('Pick a part to learn about it')}</p>}
        </div>
        <h3>{t('Look up related terms')}</h3>
        <div className="chips">{system.terms.map((x) => <Link key={x} className="chip" to={`/search?${new URLSearchParams({ type: 'terms', q: x })}`}>{x}</Link>)}</div>
      </div>
    </div>
  );
}
