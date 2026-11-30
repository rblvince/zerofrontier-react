import { createContext } from 'react';
import en from './en.js';
import { translate } from './translate.js';

// Outside a provider (a component tested alone) the site still speaks English.
export const LanguageContext = createContext({
  lang: 'en',
  t: (key, vars) => translate(en, key, vars),
});
