import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import ar from './ar.js';

const Ctx = createContext(null);

// English strings are the keys; t('Search') returns the Arabic version when lang === 'ar'.
export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem('lang') || 'en');
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    localStorage.setItem('lang', lang);
  }, [lang]);
  const value = useMemo(() => ({ lang, setLang, t: (s) => (lang === 'ar' ? ar[s] ?? s : s) }), [lang]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useLang = () => useContext(Ctx);
