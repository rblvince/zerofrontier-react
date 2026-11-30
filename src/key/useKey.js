import { useContext } from 'react';
import { KeyContext } from './context.js';

export const useKey = () => useContext(KeyContext);
