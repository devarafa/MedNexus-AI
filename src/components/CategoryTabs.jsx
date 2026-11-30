import { useRef } from 'react';
import { CATEGORIES } from '../constants.js';
import { useLang } from '../i18n/LanguageContext.jsx';

export default function CategoryTabs({
  value,
  onChange,
  items = CATEGORIES,
  controls = 'results-panel',
  idPrefix = 'tab',
  label,
}) {
  const { t } = useLang();
  const refs = useRef([]);

  const onKeyDown = (e, index) => {
    const delta = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (!delta) return;
    e.preventDefault();
    const next = (index + delta + items.length) % items.length;
    refs.current[next]?.focus();
    onChange(items[next].id);
  };

  return (
    <div className="tabs" role="tablist" aria-label={label || t('Source type')}>
      {items.map(({ id, label: text, icon: Icon, ai }, i) => (
        <button
          key={id}
          ref={(el) => (refs.current[i] = el)}
          type="button"
          role="tab"
          id={`${idPrefix}-${id}`}
          aria-selected={value === id}
          aria-controls={controls}
          tabIndex={value === id ? 0 : -1}
          className={`${value === id ? 'on' : ''} ${ai ? 'tab--ai' : ''}`.trim()}
          onClick={() => onChange(id)}
          onKeyDown={(e) => onKeyDown(e, i)}
        >
          <Icon size={17} aria-hidden /> {t(text)}
        </button>
      ))}
    </div>
  );
}
