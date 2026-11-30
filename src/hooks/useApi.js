import { useCallback, useEffect, useState } from 'react';
import { apiGet } from '../api/client.js';

/**
 * Reads one API path and follows it when it changes; the request is cancelled on change or unmount.
 * A null path reads nothing. `reload` asks again and keeps showing the old answer meanwhile.
 * @param {string|null} path
 * @param {{ key?: string|null }} [options] volunteer key for the pages that need one
 * @returns {{ data: unknown, error: Error|null, isLoading: boolean, reload: () => void }}
 */
export function useApi(path, { key = null } = {}) {
  const [state, setState] = useState({ id: null, data: null, error: null });
  const [version, setVersion] = useState(0);
  const id = path && `${key ?? ''} ${path}`;

  useEffect(() => {
    if (!path) return undefined;
    const controller = new AbortController();
    apiGet(path, { signal: controller.signal, key })
      .then((data) => setState({ id: `${key ?? ''} ${path}`, data, error: null }))
      .catch((error) => {
        if (error.name !== 'AbortError') setState({ id: `${key ?? ''} ${path}`, data: null, error });
      });
    return () => controller.abort();
  }, [path, key, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);

  // Until the answer for this path arrives, the previous one is not shown as if it were current.
  const isCurrent = id !== null && state.id === id;
  return {
    data: isCurrent ? state.data : null,
    error: isCurrent ? state.error : null,
    isLoading: Boolean(path) && !isCurrent,
    reload,
  };
}
