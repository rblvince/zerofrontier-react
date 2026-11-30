import { createContext } from 'react';

export const KeyContext = createContext({ key: null, saveKey: () => {}, forgetKey: () => {} });
