import { useEffect, useState } from 'react';
import { apiGet } from '../api/client.js';

/**
 * Reads one API path and follows it when it changes; the request is cancelled on change or unmount.
 * @param {string} path
 * @returns {{ data: unknown, error: Error | null, isLoading: boolean }}
 */
export function useApi(path) {
  const [state, setState] = useState({ path: null, data: null, error: null });

  useEffect(() => {
    const controller = new AbortController();
    apiGet(path, { signal: controller.signal })
      .then((data) => setState({ path, data, error: null }))
      .catch((error) => {
        if (error.name !== 'AbortError') setState({ path, data: null, error });
      });
    return () => controller.abort();
  }, [path]);

  // Until the answer for this path arrives, the previous one is not shown as if it were current.
  const isCurrent = state.path === path;
  return {
    data: isCurrent ? state.data : null,
    error: isCurrent ? state.error : null,
    isLoading: !isCurrent,
  };
}
