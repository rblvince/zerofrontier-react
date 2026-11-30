import { SIZE_UNLOCK } from '../constants.js';

/**
 * The level a size needs, when the volunteer does not have it yet; null when it is theirs to take
 * or when nobody is signed in.
 * @param {'S'|'M'|'L'} size
 * @param {{ trustLevel: number } | null} me
 * @returns {number|null}
 */
export const lockedUntil = (size, me) => (me && me.trustLevel < SIZE_UNLOCK[size] ? SIZE_UNLOCK[size] : null);
