import { Search, X, LoaderCircle } from 'lucide-react';
import { useLang } from '../i18n/LanguageContext.jsx';

export default function SearchBar({ value, onChange, onSubmit, placeholder, submitLabel = 'Search', loading = false }) {
  const { t } = useLang();
  return (
    <form className="searchbar" onSubmit={(e) => { e.preventDefault(); if (value.trim()) onSubmit(value.trim()); }}>
      <Search size={21} aria-hidden />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={t(placeholder)}
        aria-label={t(placeholder)}
        maxLength={100}
        autoComplete="off"
      />
      {value && (
        <button type="button" className="searchbar__clear" aria-label={t('Clear search')} onClick={() => onChange('')}>
          <X size={15} aria-hidden />
        </button>
      )}
      <button type="submit" className="btn btn--primary" disabled={loading || !value.trim()}>
        {loading ? <LoaderCircle size={17} className="spin" aria-hidden /> : <Search size={17} aria-hidden />}
        {t(loading ? 'Searching…' : submitLabel)}
      </button>
    </form>
  );
}
