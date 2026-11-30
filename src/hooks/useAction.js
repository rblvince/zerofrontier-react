import { useState } from 'react';

/**
 * One write at a time, with its failure kept for the form to show.
 * @param {(...args: unknown[]) => Promise<unknown>} action
 * @returns {{ run: (...args: unknown[]) => Promise<unknown>, isBusy: boolean, error: Error|null }}
 */
export function useAction(action) {
  const [isBusy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const run = async (...args) => {
    setBusy(true);
    setError(null);
    try {
      return await action(...args);
    } catch (err) {
      setError(err);
      return undefined;
    } finally {
      setBusy(false);
    }
  };

  return { run, isBusy, error };
}
