import { useApi } from '../hooks/useApi.js';
import { useKey } from './useKey.js';

/**
 * The volunteer behind the stored key, for pages that adapt to them (level, captaincy).
 * `isKeyRejected` is true when the API no longer knows the stored key (rotated elsewhere, revoked).
 * @returns {{ key: string|null, me: { id: number, nickname: string, trustLevel: number, isCurator: boolean } | null, isKeyRejected: boolean }}
 */
export function useMe() {
  const { key } = useKey();
  const { data, error } = useApi(key ? '/me' : null, { key });
  return { key, me: data?.volunteer ?? null, isKeyRejected: error?.code === 'INVALID_KEY' };
}
