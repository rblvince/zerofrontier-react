import { MIN_MISSIONS } from '../constants.js';

/**
 * The live counter of /propose (SPEC §6): a project starts with at least MIN_MISSIONS missions,
 * half of them S, so newcomers always find a way in. Mirrors the API's `hasEnoughSmall`.
 * @param {string[]} sizes
 * @returns {{ small: number, total: number, isReady: boolean }}
 */
export function countSmall(sizes) {
  const small = sizes.filter((size) => size === 'S').length;
  const total = sizes.length;
  return { small, total, isReady: total >= MIN_MISSIONS && small * 2 >= total };
}
