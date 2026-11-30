// Fixed lists of SPEC §2, mirrored from the API's lib/constants.js.
export const ROLES = ['code', 'art', 'audio', 'writing', 'design', 'curation'];
export const SIZES = ['S', 'M', 'L'];
export const LANGUAGES = ['en', 'it', 'es', 'fr', 'de', 'pt'];

// SPEC §2: the level that unlocks each size, and the approvals that raise a level.
export const SIZE_UNLOCK = { S: 0, M: 1, L: 2 };
export const LEVEL_APPROVALS = { 1: 1, 2: 3 };
export const NICKNAME_PATTERN = '[A-Za-z0-9_\\-]{2,24}';
export const TOOLS_MAX = 200;
export const NOTE_MAX = 280;
