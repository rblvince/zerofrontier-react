import { useSearchParams } from 'react-router-dom';

/**
 * Filters live in the address, so a filtered page can be shared.
 * @param {string[]} names the search params this page reads
 * @returns {{ params: URLSearchParams, query: string, setFilter: (name: string, value: string) => void }}
 */
export function useFilters(names) {
  const [params, setParams] = useSearchParams();
  const kept = names.filter((n) => params.get(n)).map((n) => [n, params.get(n)]);
  const query = kept.length ? `?${new URLSearchParams(kept)}` : '';

  const setFilter = (name, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(name, value);
    else next.delete(name);
    setParams(next);
  };

  return { params, query, setFilter };
}
