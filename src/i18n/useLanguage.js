import { useContext } from 'react';
import { LanguageContext } from './context.js';

/** @returns {{ lang: string, t: (key: string, vars?: object) => string }} */
export const useLanguage = () => useContext(LanguageContext);
