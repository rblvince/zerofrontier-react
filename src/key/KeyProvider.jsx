import { useMemo, useState } from 'react';
import { KeyContext } from './context.js';
import { readItem, writeItem } from '../storage.js';

// SPEC §2: the browser keeps the volunteer key; the API only its hash.
export const KEY_ITEM = 'zf.key';

export function KeyProvider({ children }) {
  const [key, setKey] = useState(() => readItem(KEY_ITEM));
  const value = useMemo(() => ({
    key,
    /** @returns {boolean} whether this browser will remember the key after a reload */
    saveKey: (next) => {
      if (typeof next !== 'string' || next === '') return false;
      setKey(next);
      return writeItem(KEY_ITEM, next);
    },
    forgetKey: () => { writeItem(KEY_ITEM, null); setKey(null); },
  }), [key]);
  return <KeyContext.Provider value={value}>{children}</KeyContext.Provider>;
}
