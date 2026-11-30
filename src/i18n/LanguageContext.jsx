import { useMemo } from 'react';
import en from './en.js';
import { translate } from './translate.js';
import { LanguageContext } from './context.js';

const STRINGS = { en };

/** English only until LAUNCH: the provider is the one place a second language will plug in. */
export function LanguageProvider({ children, lang = 'en' }) {
  const value = useMemo(() => {
    const strings = STRINGS[lang] ?? en;
    return { lang, t: (key, vars) => translate(strings, key, vars) };
  }, [lang]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}
